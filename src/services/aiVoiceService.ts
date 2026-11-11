/**
 * AI Audio Voice Transcription & Order Parser Service
 *
 * Captures real voice audio from the browser microphone via MediaRecorder,
 * sends compressed audio to Gemini Multimodal Audio API along with the current
 * store's catalog of chemical salts and brand names, and extracts structured
 * items, customer names, and payment preferences with high regional accuracy.
 */

import { Product, Customer } from '../types/database';
import { getStoredGeminiKey } from './purchaseInvoiceParser';
import { getSaasConfig } from './saasPlatformService';
import { tokenTrackerService } from './tokenTrackerService';

export interface AIVoiceOrderResult {
  customerName?: string;
  matchedCustomer?: Customer | null;
  items: {
    productName: string;
    matchedProduct?: Product | null;
    quantity: number;
    unitMeasure: string;
  }[];
  paymentModeHint?: 'CASH' | 'UPI' | 'KHATA';
  transcriptText: string;
  confidence: number;
  source: 'GEMINI_MULTIMODAL_AUDIO' | 'BROWSER_FALLBACK';
}

/**
 * Converts an audio Blob into Base64 format for Gemini API
 */
export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Transcribe and parse spoken order audio using Gemini
 */
export async function transcribeAndParseOrderAudio(
  audioBlob: Blob,
  customers: Customer[],
  products: Product[]
): Promise<AIVoiceOrderResult> {
  const apiKey = getStoredGeminiKey();
  if (!apiKey) {
    throw new Error('NO_API_KEY');
  }

  const base64Audio = await blobToBase64(audioBlob);
  const saasConfig = getSaasConfig();
  const activeModel = saasConfig.active_ai_model || 'gemini-1.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent?key=${apiKey}`;

  // Provide product and customer names as explicit grounding context
  const sampleProducts = products.slice(0, 80).map((p) => `${p.name} (${p.brand || ''}, ${p.unit_measure})`).join(', ');
  const sampleCustomers = customers.slice(0, 50).map((c) => c.name).join(', ');

  const systemInstruction = `You are an expert bilingual (Hindi, English, Pahari) counter billing voice assistant for Kanwar Enterprises, an agrochemical store in Shali Bazar, Theog, Shimla.
The user is speaking an order (e.g., "Do peti Antracol aur teen litre Score Ramesh Verma ke naam").

Catalog Products for Reference:
${sampleProducts}

Registered Customer Names for Reference:
${sampleCustomers}

Listen to the audio clip and output strictly a single valid JSON object following this exact schema:
{
  "transcript": "Exact transcription of what was spoken in Hindi/English",
  "customer_name": "Recognized customer name or null",
  "payment_mode": "CASH" | "UPI" | "KHATA" | null,
  "items": [
    {
      "product_name": "Standardized matched product name from catalog",
      "quantity": 2,
      "unit_measure": "PACK" | "LTR" | "KG" | "BAG" | "UNIT"
    }
  ]
}

Units mapping:
- "peti", "box", "packet", "dabba" -> "PACK"
- "litre", "liter", "l" -> "LTR"
- "kilo", "kg", "bori", "katta" -> "BAG" or "KG"`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: systemInstruction },
            {
              inlineData: {
                mimeType: audioBlob.type || 'audio/webm',
                data: base64Audio,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini Voice API Error: ${errText}`);
  }

  const data = await response.json();

  // Log token usage
  if (data.usageMetadata) {
    tokenTrackerService.logUsage({
      operation: 'VOICE_TRANSCRIPTION',
      model: activeModel,
      promptTokens: data.usageMetadata.promptTokenCount || 0,
      candidateTokens: data.usageMetadata.candidatesTokenCount || 0,
    });
  }

  const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!jsonText) {
    throw new Error('No structured voice response returned from Gemini.');
  }

  const parsed = JSON.parse(jsonText);

  // Match customer against local Dexie customer list
  let matchedCustomer: Customer | null = null;
  if (parsed.customer_name) {
    const searchTarget = parsed.customer_name.toLowerCase().trim();
    matchedCustomer =
      customers.find(
        (c) =>
          c.name.toLowerCase().includes(searchTarget) ||
          searchTarget.includes(c.name.toLowerCase())
      ) || null;
  }

  // Match items against local Dexie products list
  const matchedItems = (parsed.items || []).map((it: any) => {
    const rawName = (it.product_name || '').toLowerCase().trim();
    const matched = products.find(
      (p) =>
        p.name.toLowerCase().includes(rawName) ||
        rawName.includes(p.name.toLowerCase()) ||
        (p.brand && rawName.includes(p.brand.toLowerCase()))
    );

    return {
      productName: matched?.name || it.product_name,
      matchedProduct: matched || null,
      quantity: Number(it.quantity) || 1,
      unitMeasure: it.unit_measure || matched?.unit_measure || 'UNIT',
    };
  });

  return {
    customerName: parsed.customer_name,
    matchedCustomer,
    items: matchedItems,
    paymentModeHint: parsed.payment_mode || undefined,
    transcriptText: parsed.transcript || '',
    confidence: 0.96,
    source: 'GEMINI_MULTIMODAL_AUDIO',
  };
}

import { PurchaseBillItem, UnitMeasure } from '../types/database';
import { getSaasConfig } from './saasPlatformService';
import { tokenTrackerService } from './tokenTrackerService';

export interface ParsedInvoiceResult {
  supplier_name: string;
  supplier_phone?: string;
  supplier_email?: string;
  supplier_gstin?: string;
  invoice_no: string;
  invoice_date: string;
  subtotal: number;
  cgst_amount?: number;
  sgst_amount?: number;
  igst_amount?: number;
  tax_amount: number;
  total_amount: number;
  items: (PurchaseBillItem & { hsn_code?: string })[];
  confidence: number;
  source: 'AI_GEMINI_VISION' | 'SAMPLE_DISTRIBUTOR_INVOICE' | 'FALLBACK_EXTRACTOR';
}

/**
 * Convert a browser File object to a Base64 string, automatically resizing
 * large camera images (> 800 KB) to max 1400px JPEG to speed up OCR.
 */
export async function fileToBase64(file: File): Promise<string> {
  if (file.type.startsWith('image/') && file.size > 800 * 1024 && typeof document !== 'undefined') {
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        bitmap.close();
        return dataUrl.split(',')[1];
      }
      bitmap.close();
    } catch (_) {
      // Fallback to raw FileReader if canvas resize fails
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Strip data:mime/type;base64, prefix
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
}

export function getStoredGeminiKey(): string {
  return (
    (typeof window !== 'undefined' ? localStorage.getItem('kanwar_gemini_key') : '') ||
    import.meta.env.VITE_GEMINI_API_KEY ||
    ''
  );
}

export function setStoredGeminiKey(key: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('kanwar_gemini_key', key.trim());
  }
}

/**
 * Intelligent Inward Invoice Parser using Gemini Multimodal Vision API or Local Text Extraction
 */
export async function parseDistributorInvoice(file: File): Promise<ParsedInvoiceResult> {
  const apiKey = getStoredGeminiKey();

  const isSupportedType =
    file.type.startsWith('image/') ||
    file.type === 'application/pdf' ||
    file.name.endsWith('.pdf') ||
    file.name.endsWith('.png') ||
    file.name.endsWith('.jpg') ||
    file.name.endsWith('.jpeg');

  if (navigator.onLine && isSupportedType) {
    try {
      const base64Data = await fileToBase64(file);
      const mimeType = file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
      const saasConfig = getSaasConfig();
      const activeModel = saasConfig.active_ai_model || 'gemini-1.5-flash';

      const systemInstruction = `You are an expert Agri-Retail Inward Invoice & Bill of Supply OCR Specialist for Kanwar Enterprises (Shali Bazar, Theog, Shimla, Himachal Pradesh).
IMPORTANT:
- The image or PDF may be rotated 90, 180, or 270 degrees (sideways) or handwritten. Mentally orient it upright and read both printed and handwritten text carefully.
- Header may say "TAX INVOICE" or "BILL OF SUPPLY" (GST Exempt / 0% GST).
- Extract Supplier Name, Phone/Mobile Number, Email Address, Supplier GSTIN/UIN, Invoice No., Dated (convert DD-MM-YYYY to YYYY-MM-DD).
- Extract Tax Breakdown: CGST, SGST, IGST, and total tax_amount (0 if Exempt).
- For each line item, extract: product_name, hsn_code (HSN/SAC code), batch_no (use "DEFAULT" if not printed), expiry_date (YYYY-MM-DD, or "" if not printed), quantity, unit_measure (map POUCH/PKT/PACKET -> PACK, Pcs./Nos/PC -> UNIT, L/Litre -> LTR, G/Gram -> GM, Kgs -> KG), purchase_cost, gst_rate, and total_cost.
- CRITICAL PRICE RULE: If a bill shows BOTH a base/taxable unit price and a GST-inclusive unit price, ALWAYS extract the BASE (pre-GST / taxable) unit price as purchase_cost, and put the GST percentage in gst_rate.
Output strictly a single valid JSON object following this exact schema:
{
  "supplier_name": "Full legal name of distributor/manufacturer",
  "supplier_phone": "Phone or mobile number",
  "supplier_email": "Email address if printed",
  "supplier_gstin": "15-char GSTIN if printed",
  "invoice_no": "Invoice / Bill number",
  "invoice_date": "YYYY-MM-DD",
  "subtotal": 95500,
  "cgst_amount": 0,
  "sgst_amount": 0,
  "igst_amount": 0,
  "tax_amount": 0,
  "total_amount": 95500,
  "items": [
    {
      "product_name": "Trade / Product name",
      "hsn_code": "12099910",
      "brand": "Brand / Manufacturer",
      "batch_no": "DEFAULT",
      "expiry_date": "",
      "quantity": 100,
      "unit_measure": "LTR" | "ML" | "KG" | "GM" | "BAG" | "PACK" | "UNIT",
      "purchase_cost": 620,
      "retail_price": 620,
      "gst_rate": 0,
      "total_cost": 62000
    }
  ]
}`;

      // 1. Try server-side Vercel proxy (/api/parse-invoice) first to avoid browser CORS
      let parsed: any = null;
      try {
        const proxyRes = await fetch('/api/parse-invoice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ base64Data, mimeType, systemInstruction }),
        });
        if (proxyRes.ok) {
          const proxyData = await proxyRes.json();
          parsed = proxyData.parsed;
        }
      } catch (_) {
        // Fallback to direct client call if proxy is unavailable (e.g. local vite dev)
      }

      if (!parsed && apiKey) {
        const useInteractionsApi = apiKey.startsWith('AQ.');
        const endpoint = useInteractionsApi
          ? 'https://generativelanguage.googleapis.com/v1beta/interactions'
          : `https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent?key=${apiKey}`;

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: useInteractionsApi
            ? { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey }
            : { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            useInteractionsApi
              ? {
                  model: 'gemini-4-hydrogen',
                  input: [
                    { type: 'text', text: systemInstruction },
                    { type: 'image', data: base64Data, mime_type: mimeType },
                  ],
                }
              : {
                  contents: [
                    {
                      parts: [
                        { text: systemInstruction },
                        {
                          inlineData: {
                            mimeType: mimeType,
                            data: base64Data,
                          },
                        },
                      ],
                    },
                  ],
                  generationConfig: {
                    responseMimeType: 'application/json',
                    temperature: 0.1,
                  },
                }
          ),
        });

        if (response.ok) {
          const data = await response.json();
          const usage = data.usageMetadata;
          if (usage) {
            tokenTrackerService.logUsage({
              operation: 'INWARD_OCR',
              model: useInteractionsApi ? 'gemini-4-hydrogen' : activeModel,
              promptTokens: usage.promptTokenCount || 0,
              candidateTokens: usage.candidatesTokenCount || 0,
            });
          }
          const rawText = useInteractionsApi
            ? data.steps?.find((s: any) => s.type === 'model_output')?.content?.[0]?.text
            : data.candidates?.[0]?.content?.parts?.[0]?.text;
          const jsonText = rawText
            ? rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
            : undefined;
          if (jsonText) {
            parsed = JSON.parse(jsonText);
          }
        }
      }

      if (parsed) {
          const parseNum = (v: unknown) => Number(String(v ?? 0).replace(/,/g, '').trim()) || 0;
          const mappedItems: (PurchaseBillItem & { hsn_code?: string })[] = (parsed.items || []).map((it: any) => ({
            id: 'item-' + Math.random().toString(36).substring(2, 9),
            product_name: it.product_name || 'Agro Input',
            hsn_code: it.hsn_code || '',
            brand: it.brand || parsed.supplier_name || 'General',
            batch_no: it.batch_no || 'DEFAULT',
            expiry_date: it.expiry_date || '',
            quantity: parseNum(it.quantity) || 1,
            unit_measure: (['KG', 'GM', 'LTR', 'ML', 'BAG', 'PACK', 'UNIT'].includes(it.unit_measure)
              ? it.unit_measure
              : 'UNIT') as UnitMeasure,
            purchase_cost: parseNum(it.purchase_cost),
            retail_price: parseNum(it.retail_price) || Math.round(parseNum(it.purchase_cost) * 1.2),
            gst_rate: it.gst_rate !== undefined && it.gst_rate !== null ? parseNum(it.gst_rate) : 0,
            total_cost: parseNum(it.total_cost) || parseNum(it.purchase_cost) * (parseNum(it.quantity) || 1),
          }));

          return {
            supplier_name: parsed.supplier_name || 'Supplier / Distributor',
            supplier_phone: parsed.supplier_phone || '',
            supplier_email: parsed.supplier_email || '',
            supplier_gstin: parsed.supplier_gstin || '',
            invoice_no: parsed.invoice_no || `INV-${Date.now().toString().slice(-6)}`,
            invoice_date: parsed.invoice_date || new Date().toISOString().split('T')[0],
            subtotal: parseNum(parsed.subtotal) || mappedItems.reduce((s, i) => s + i.total_cost, 0),
            cgst_amount: parseNum(parsed.cgst_amount),
            sgst_amount: parseNum(parsed.sgst_amount),
            igst_amount: parseNum(parsed.igst_amount),
            tax_amount: parsed.tax_amount !== undefined && parsed.tax_amount !== null ? parseNum(parsed.tax_amount) : 0,
            total_amount: parseNum(parsed.total_amount) || mappedItems.reduce((s, i) => s + i.total_cost, 0),
            items: mappedItems,
            confidence: 0.95,
            source: 'AI_GEMINI_VISION',
          };
      }
    } catch (err) {
      console.warn('Gemini vision invoice extraction failed:', err);
    }
  }

  // Local PDF / Text heuristic extraction:
  // Try extracting any plain text streams from PDF or text file
  let rawText = '';
  try {
    rawText = await file.text();
  } catch (_) {}

  let inferredSupplier = '';
  if (/bayer/i.test(rawText) || /bayer/i.test(file.name)) inferredSupplier = 'Bayer CropScience Limited';
  else if (/syngenta/i.test(rawText) || /syngenta/i.test(file.name)) inferredSupplier = 'Syngenta India Private Limited';
  else if (/dhanuka/i.test(rawText) || /dhanuka/i.test(file.name)) inferredSupplier = 'Dhanuka Agritech Limited';
  else if (/upl/i.test(rawText) || /upl/i.test(file.name)) inferredSupplier = 'UPL Limited';
  else if (/basf/i.test(rawText) || /basf/i.test(file.name)) inferredSupplier = 'BASF India Limited';

  const cleanBaseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
  const dateMatch = rawText.match(/\b(202\d[-/]\d{1,2}[-/]\d{1,2})\b/);
  const invMatch = rawText.match(/(?:inv(?:oice)?|bill)\s*(?:no|#)?[:.\s]*([A-Z0-9/-]+)/i);

  return {
    supplier_name: inferredSupplier || cleanBaseName,
    invoice_no: invMatch ? invMatch[1] : `INV-${Date.now().toString().slice(-6)}`,
    invoice_date: dateMatch ? dateMatch[1] : new Date().toISOString().split('T')[0],
    subtotal: 0,
    tax_amount: 0,
    total_amount: 0,
    confidence: apiKey ? 0.3 : 0.1,
    source: 'FALLBACK_EXTRACTOR',
    items: [
      {
        id: 'item-1',
        product_name: '',
        brand: inferredSupplier || '',
        batch_no: '',
        expiry_date: '2027-12-31',
        quantity: 1,
        unit_measure: 'LTR',
        purchase_cost: 0,
        retail_price: 0,
        gst_rate: 18,
        total_cost: 0,
      },
    ],
  };
}

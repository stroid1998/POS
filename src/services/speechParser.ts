import { Customer, Product, PaymentMode } from '../types/database';

export interface ParsedSpeechOrder {
  rawTranscript: string;
  detectedCustomer: Customer | null;
  detectedPaymentMode: PaymentMode | null;
  detectedItems: {
    product: Product;
    quantity: number;
    matchedPhrase: string;
  }[];
  unmatchedPhrases: string[];
}

const HINDI_NUMBER_MAP: { [word: string]: number } = {
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  chaar: 4,
  paanch: 5,
  panch: 5,
  chheh: 6,
  cheh: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  gyarah: 11,
  barah: 12,
  bees: 20,
  pachis: 25,
  pachaas: 50,
  aadha: 0.5,
  adha: 0.5,
  dedh: 1.5,
  dhai: 2.5,
};

function parseQuantityToken(token: string): number | null {
  const clean = token.toLowerCase().trim();
  if (HINDI_NUMBER_MAP[clean] !== undefined) {
    return HINDI_NUMBER_MAP[clean];
  }
  const num = parseFloat(clean);
  return isNaN(num) ? null : num;
}

/**
 * Intelligent Speech Entity Extractor for Himachal Agri-Counter Hindi/Hinglish Voice Input
 */
export function parseSpokenOrder(
  transcript: string,
  customers: Customer[],
  products: Product[]
): ParsedSpeechOrder {
  const cleanText = transcript.toLowerCase().trim();

  // 1. Detect Payment Mode
  let detectedPaymentMode: PaymentMode | null = null;
  if (/khata|khate|udhar|credit|baaki/i.test(cleanText)) {
    detectedPaymentMode = 'KHATA';
  } else if (/cash|nagad|rokad/i.test(cleanText)) {
    detectedPaymentMode = 'CASH';
  } else if (/upi|gpay|google pay|phonepe|paytm|qr/i.test(cleanText)) {
    detectedPaymentMode = 'UPI';
  }

  // 2. Detect Customer Name
  let detectedCustomer: Customer | null = null;
  for (const cust of customers) {
    const custParts = cust.name.toLowerCase().split(/\s+/);
    // Exact or first/last name match
    if (
      cleanText.includes(cust.name.toLowerCase()) ||
      custParts.some((part) => part.length >= 4 && cleanText.includes(part))
    ) {
      detectedCustomer = cust;
      break;
    }
  }

  // 3. Detect Items & Quantities
  // Common sentence splitters: "aur", "and", "or", comma, "bhi", "saath me"
  const itemSegments = cleanText
    .replace(/(khate\s*me|cash\s*me|upi\s*me|daal\s*do|bhejo|de\s*do|likho|banao)/gi, '')
    .split(/\s*(?:aur|and|,|\+)\s*/);

  const detectedItems: { product: Product; quantity: number; matchedPhrase: string }[] = [];
  const unmatchedPhrases: string[] = [];

  for (const segment of itemSegments) {
    const trimmed = segment.trim();
    if (!trimmed || (detectedCustomer && trimmed.includes(detectedCustomer.name.toLowerCase()))) {
      continue;
    }

    // Try extracting quantity
    const segWords = trimmed.split(/\s+/);
    let qty = 1;

    for (let i = 0; i < segWords.length; i++) {
      const parsedQty = parseQuantityToken(segWords[i]);
      if (parsedQty !== null && parsedQty > 0) {
        qty = parsedQty;
        break;
      }
    }

    // Match product against catalog
    let matchedProduct: Product | null = null;
    for (const prod of products) {
      const pName = prod.name.toLowerCase();
      const pBrand = prod.brand.toLowerCase();
      const pTech = (prod.technical_name || '').toLowerCase();

      // Check if product keywords appear in segment
      const keywords = pName.split(/\s+/).filter((k) => k.length >= 3);
      const isMatch =
        trimmed.includes(pName) ||
        trimmed.includes(pBrand) ||
        (pTech && trimmed.includes(pTech)) ||
        keywords.some((k) => trimmed.includes(k));

      if (isMatch) {
        matchedProduct = prod;
        break;
      }
    }

    if (matchedProduct) {
      // Prevent duplicate additions of the same product from noisy audio
      const existing = detectedItems.find((i) => i.product.id === matchedProduct!.id);
      if (existing) {
        existing.quantity += qty;
      } else {
        detectedItems.push({
          product: matchedProduct,
          quantity: qty,
          matchedPhrase: trimmed,
        });
      }
    } else if (trimmed.length > 3) {
      unmatchedPhrases.push(trimmed);
    }
  }

  return {
    rawTranscript: transcript,
    detectedCustomer,
    detectedPaymentMode,
    detectedItems,
    unmatchedPhrases,
  };
}

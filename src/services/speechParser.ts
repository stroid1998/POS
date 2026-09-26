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

const SPOKEN_NUMBER_MAP: { [word: string]: number } = {
  // English words & common speech homophones
  zero: 0,
  one: 1,
  won: 1,
  two: 2,
  to: 2,
  too: 2,
  three: 3,
  tree: 3,
  four: 4,
  for: 4,
  fore: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  ate: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  half: 0.5,
  quarter: 0.25,

  // Hinglish / Hindi spoken in Latin English script
  ek: 1,
  ik: 1,
  aik: 1,
  do: 2,
  doo: 2,
  teen: 3,
  tin: 3,
  char: 4,
  chaar: 4,
  paanch: 5,
  panch: 5,
  chheh: 6,
  cheh: 6,
  che: 6,
  saat: 7,
  sat: 7,
  aath: 8,
  ath: 8,
  nau: 9,
  no: 9,
  das: 10,
  dus: 10,
  gyarah: 11,
  barah: 12,
  terah: 13,
  chaudah: 14,
  pandrah: 15,
  solah: 16,
  satrah: 17,
  atharah: 18,
  unnis: 19,
  bees: 20,
  bis: 20,
  pachis: 25,
  tees: 30,
  chalis: 40,
  pachas: 50,
  pachaas: 50,
  sau: 100,
  so: 100,
  aadha: 0.5,
  adha: 0.5,
  dedh: 1.5,
  dhai: 2.5,
  pao: 0.25,
  paav: 0.25,
};

const UNIT_TOKENS = new Set([
  'bag',
  'bags',
  'kg',
  'kgs',
  'kilo',
  'kilos',
  'litre',
  'litres',
  'liter',
  'liters',
  'ltr',
  'ltrs',
  'ml',
  'mls',
  'gm',
  'gms',
  'gram',
  'grams',
  'pack',
  'packs',
  'packet',
  'packets',
  'pkt',
  'pkts',
  'bottle',
  'bottles',
  'btl',
  'box',
  'boxes',
  'drum',
  'drums',
  'dabba',
  'dabbe',
  'peti',
  'unit',
  'units',
  'piece',
  'pieces',
  'nos',
]);

function parseQuantityToken(token: string): number | null {
  const clean = token.toLowerCase().trim().replace(/[^a-z0-9.]/g, '');
  if (SPOKEN_NUMBER_MAP[clean] !== undefined) {
    return SPOKEN_NUMBER_MAP[clean];
  }
  const num = parseFloat(clean);
  return !isNaN(num) && num > 0 ? num : null;
}

function cleanTextForMatching(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Intelligent Speech Entity Extractor for Himachal Agri-Counter English & Hinglish Voice Input
 */
export function parseSpokenOrder(
  transcript: string,
  customers: Customer[],
  products: Product[]
): ParsedSpeechOrder {
  const cleanText = transcript.toLowerCase().trim();

  // 1. Detect Payment Mode
  let detectedPaymentMode: PaymentMode | null = null;
  if (/khata|khate|udhar|credit|baaki|on credit/i.test(cleanText)) {
    detectedPaymentMode = 'KHATA';
  } else if (/cash|nagad|rokad|by cash/i.test(cleanText)) {
    detectedPaymentMode = 'CASH';
  } else if (/upi|gpay|google pay|phonepe|paytm|qr|online/i.test(cleanText)) {
    detectedPaymentMode = 'UPI';
  }

  // 2. Detect Customer Name
  let detectedCustomer: Customer | null = null;
  for (const cust of customers) {
    const custClean = cleanTextForMatching(cust.name);
    const textClean = cleanTextForMatching(cleanText);
    const custParts = custClean.split(/\s+/).filter((p) => p.length >= 3);

    // Full name match or strong first/last name match
    if (textClean.includes(custClean) || custParts.some((part) => textClean.includes(part))) {
      detectedCustomer = cust;
      break;
    }
  }

  // 3. Remove known verb & noise phrases
  let workingText = cleanText
    .replace(/(khate\s*me|khata\s*me|cash\s*me|upi\s*me|online\s*me|on credit)/gi, '')
    .replace(/(daal\s*do|bhejo|de\s*do|likho|banao|add\s*karo|chahiye|please|bill\s*banao)/gi, '');

  if (detectedCustomer) {
    const custParts = cleanTextForMatching(detectedCustomer.name).split(/\s+/);
    for (const part of custParts) {
      if (part.length >= 3) {
        workingText = workingText.replace(new RegExp(`\\b${part}\\b`, 'gi'), '');
      }
    }
  }

  // Split on connectors: "aur", "and", comma, "plus", "+", "also", "saath me"
  const itemSegments = workingText.split(/\s*(?:aur|and|,|\+|\balso\b|saath\s*me)\s*/);

  const detectedItems: { product: Product; quantity: number; matchedPhrase: string }[] = [];
  const unmatchedPhrases: string[] = [];

  for (const segment of itemSegments) {
    const trimmed = segment.trim();
    if (!trimmed || trimmed.length < 2) continue;

    const words = trimmed.split(/\s+/).filter(Boolean);
    let qty = 1;
    let qtyIndex = -1;

    // Scan for quantity words or numbers
    for (let i = 0; i < words.length; i++) {
      const parsed = parseQuantityToken(words[i]);
      if (parsed !== null && parsed > 0) {
        qty = parsed;
        qtyIndex = i;
        break;
      }
    }

    // Build phrase without the quantity and without unit tokens
    const productSearchWords = words.filter((w, i) => {
      if (i === qtyIndex) return false;
      const cleanW = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (UNIT_TOKENS.has(cleanW)) return false;
      return cleanW.length > 0;
    });

    const searchPhrase = productSearchWords.join(' ').toLowerCase();

    // Match product against catalog
    let matchedProduct: Product | null = null;
    let highestScore = 0;

    for (const prod of products) {
      const pName = cleanTextForMatching(prod.name);
      const pBrand = cleanTextForMatching(prod.brand);
      const pTech = cleanTextForMatching(prod.technical_name || '');
      const pCategory = cleanTextForMatching(prod.category || '');

      let score = 0;

      // Exact substring match
      if (searchPhrase && pName.includes(searchPhrase)) {
        score += 10;
      } else if (searchPhrase && pBrand.includes(searchPhrase)) {
        score += 8;
      } else if (searchPhrase && pTech && pTech.includes(searchPhrase)) {
        score += 6;
      }

      // Keyword level matching
      const pTokens = pName.split(/\s+/).filter((t) => t.length >= 3);
      for (const sword of productSearchWords) {
        const cleanS = sword.replace(/[^a-z0-9]/g, '');
        if (cleanS.length < 3) continue;

        if (pTokens.some((pt) => pt === cleanS || pt.startsWith(cleanS) || cleanS.startsWith(pt))) {
          score += 5;
        } else if (pBrand.includes(cleanS)) {
          score += 3;
        } else if (pTech.includes(cleanS)) {
          score += 3;
        } else if (pCategory.includes(cleanS)) {
          score += 1;
        }
      }

      if (score > highestScore && score >= 3) {
        highestScore = score;
        matchedProduct = prod;
      }
    }

    if (matchedProduct) {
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
    } else if (trimmed.length > 2) {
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

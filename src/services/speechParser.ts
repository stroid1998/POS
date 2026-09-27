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

  // Devanagari Hindi Numerals
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पांच': 5,
  'पाँच': 5,
  'छह': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  'ग्यारह': 11,
  'बारह': 12,
  'पंद्रह': 15,
  'बीस': 20,
  'पच्चीस': 25,
  'तीस': 30,
  'चालीस': 40,
  'पचास': 50,
  'सौ': 100,
  'आधा': 0.5,
  'डेढ़': 1.5,
  'ढाई': 2.5,
  'पाव': 0.25,
};

const UNIT_TOKENS = new Set([
  'bag',
  'bags',
  'bori',
  'boriya',
  'boriye',
  'katta',
  'katte',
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
  'shishi',
  'sheeshi',
  'dabba',
  'dabbe',
  'dibba',
  'box',
  'boxes',
  'drum',
  'drums',
  'peti',
  'unit',
  'units',
  'piece',
  'pieces',
  'nos',

  // Devanagari Units
  'बैग',
  'बोरी',
  'कट्टा',
  'कट्‍टे',
  'डब्बा',
  'डिब्बा',
  'शीशी',
  'बोतल',
  'ड्रम',
  'पैकेट',
  'किलो',
  'लीटर',
  'मिली',
  'ग्राम',
]);

/**
 * Common speech-to-text misrecognitions in apple agrochemicals
 * Mapped directly to standard product search terms
 */
const AGRO_SOUNDALIKE_MAP: { [misheard: string]: string } = {
  'door dying': 'dodine',
  'door die': 'dodine',
  'dough dine': 'dodine',
  'dough dying': 'dodine',
  dodeen: 'dodine',
  dodin: 'dodine',
  'manco jab': 'mancozeb',
  'man coz app': 'mancozeb',
  'man coz': 'mancozeb',
  manko: 'mancozeb',
  mankozeb: 'mancozeb',
  'is core': 'score',
  skoor: 'score',
  scor: 'score',
  native: 'nativo',
  netivo: 'nativo',
  natio: 'nativo',
  'mary won': 'merivon',
  'meri won': 'merivon',
  marivon: 'merivon',
  loona: 'luna',
  'luna exp': 'luna experience',
  corazon: 'coragen',
  'kora gen': 'coragen',
  'con feed or': 'confidor',
  kanfidor: 'confidor',
  'bli tox': 'blitox',
  blightox: 'blitox',
  'cant off': 'contaf',
  'cont off': 'contaf',
  kontaf: 'contaf',
  ridomile: 'ridomil',
  redomil: 'ridomil',
  'rido mil': 'ridomil',
  curzet: 'curzate',
  karzate: 'curzate',
  'antra col': 'antracol',
  antercol: 'antracol',
  bavisteen: 'bavistin',
  bawistin: 'bavistin',
  kalmax: 'calmax',
  'kal meks': 'calmax',
  kalsium: 'calcium',
  kelcium: 'calcium',
  boran: 'boron',
  borone: 'boron',
  salfer: 'sulfur',
  salpher: 'sulfur',
  sulpher: 'sulfur',
  yuria: 'urea',
  takat: 'taqat',
  ektara: 'actara',
  'raund ap': 'roundup',
};

/**
 * Persist user-confirmed voice mapping to localStorage so the model remembers regional terms
 */
export function saveLearnedVoiceMapping(phrase: string, productName: string): void {
  try {
    const cleanPhrase = phrase.trim().toLowerCase();
    const cleanTarget = productName.trim().toLowerCase();
    if (!cleanPhrase || !cleanTarget) return;

    const existing = getLearnedVoiceMappings();
    existing[cleanPhrase] = cleanTarget;
    localStorage.setItem('kanwar_learned_phonetics', JSON.stringify(existing));
  } catch (err) {
    console.error('Failed to save learned voice mapping:', err);
  }
}

/**
 * Retrieve user-confirmed voice mappings
 */
export function getLearnedVoiceMappings(): Record<string, string> {
  try {
    const raw = localStorage.getItem('kanwar_learned_phonetics');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Standard Levenshtein edit distance for fuzzy phonetic matching
 */
export function levenshteinDistance(s1: string, s2: string): number {
  const m = s1.length;
  const n = s2.length;
  const dp: number[][] = [];

  for (let i = 0; i <= m; i++) {
    dp[i] = [i];
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1, // deletion
          dp[i][j - 1] + 1, // insertion
          dp[i - 1][j - 1] + 1 // substitution
        );
      }
    }
  }

  return dp[m][n];
}

/**
 * Computes fuzzy string similarity ratio [0.0 - 1.0]
 */
function fuzzySimilarity(s1: string, s2: string): number {
  if (s1 === s2) return 1.0;
  const maxLen = Math.max(s1.length, s2.length);
  if (maxLen === 0) return 1.0;
  const dist = levenshteinDistance(s1, s2);
  return 1 - dist / maxLen;
}

function parseQuantityToken(token: string): number | null {
  const clean = token.toLowerCase().trim();
  if (SPOKEN_NUMBER_MAP[clean] !== undefined) {
    return SPOKEN_NUMBER_MAP[clean];
  }
  // Try clean numeric
  const cleanNumeric = clean.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleanNumeric);
  return !isNaN(num) && num > 0 ? num : null;
}

function cleanTextForMatching(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s\u0900-\u097F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Intelligent Speech Entity Extractor with Inbuilt Hindi/Hinglish/English & Fuzzy Sound-Alike Correction
 */
export function parseSpokenOrder(
  transcript: string,
  customers: Customer[],
  products: Product[]
): ParsedSpeechOrder {
  let cleanText = transcript.toLowerCase().trim();

  // Pre-process learned user voice mappings first
  const learnedMap = getLearnedVoiceMappings();
  for (const [misheard, corrected] of Object.entries(learnedMap)) {
    const regex = new RegExp(`\\b${misheard}\\b`, 'gi');
    cleanText = cleanText.replace(regex, corrected);
  }

  // Pre-process known agrochemical speech distortions
  for (const [misheard, corrected] of Object.entries(AGRO_SOUNDALIKE_MAP)) {
    const regex = new RegExp(`\\b${misheard}\\b`, 'gi');
    cleanText = cleanText.replace(regex, corrected);
  }

  // 1. Detect Payment Mode (Supports English, Hinglish, and Hindi)
  let detectedPaymentMode: PaymentMode | null = null;
  if (/khata|khate|udhar|credit|baaki|खाता|खाते|उधार|बाकी|खाते में/i.test(cleanText)) {
    detectedPaymentMode = 'KHATA';
  } else if (/cash|nagad|rokad|by cash|कैश|नकद|नगद/i.test(cleanText)) {
    detectedPaymentMode = 'CASH';
  } else if (/upi|gpay|google pay|phonepe|paytm|qr|online|यूपीआई|ऑनलाइन/i.test(cleanText)) {
    detectedPaymentMode = 'UPI';
  }

  // 2. Detect Customer Name (Exact or Fuzzy Match)
  let detectedCustomer: Customer | null = null;
  let highestCustomerScore = 0;

  for (const cust of customers) {
    const custClean = cleanTextForMatching(cust.name);
    const textClean = cleanTextForMatching(cleanText);
    const custParts = custClean.split(/\s+/).filter((p) => p.length >= 3);

    // Exact substring match
    if (textClean.includes(custClean)) {
      detectedCustomer = cust;
      break;
    }

    // Part / Token match
    let matchedParts = 0;
    for (const part of custParts) {
      if (textClean.includes(part)) {
        matchedParts++;
      } else {
        // Try fuzzy token match
        const textWords = textClean.split(/\s+/);
        for (const tw of textWords) {
          if (tw.length >= 3 && fuzzySimilarity(tw, part) >= 0.8) {
            matchedParts += 0.8;
            break;
          }
        }
      }
    }

    const score = matchedParts / Math.max(1, custParts.length);
    if (score > highestCustomerScore && score >= 0.5) {
      highestCustomerScore = score;
      detectedCustomer = cust;
    }
  }

  // 3. Remove known verb & filler phrases
  let workingText = cleanText
    .replace(/(khate\s*me|khata\s*me|cash\s*me|upi\s*me|online\s*me|on credit)/gi, '')
    .replace(/(खाते\s*में|नकद\s*में|कैश\s*में|उधार\s*में)/gi, '')
    .replace(
      /(daal\s*do|dal\s*do|bhejo|de\s*do|likho|likh\s*do|banao|add\s*karo|chahiye|please|bill\s*banao|डाल\s*दो|लिख\s*दो|बनाओ|दे\s*दो)/gi,
      ''
    );

  if (detectedCustomer) {
    const custParts = cleanTextForMatching(detectedCustomer.name).split(/\s+/);
    for (const part of custParts) {
      if (part.length >= 3) {
        workingText = workingText.replace(new RegExp(`\\b${part}\\b`, 'gi'), '');
      }
    }
  }

  // Split on connectors: "aur", "and", ",", "+", "also", "saath me", "और", "तथा"
  const itemSegments = workingText.split(
    /\s*(?:aur|and|,|\+|\balso\b|saath\s*me|और|तथा)\s*/
  );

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
      const cleanW = w.toLowerCase().replace(/[^\w\u0900-\u097F]/g, '');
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
        score += 12;
      } else if (searchPhrase && pBrand.includes(searchPhrase)) {
        score += 9;
      } else if (searchPhrase && pTech && pTech.includes(searchPhrase)) {
        score += 7;
      }

      // Keyword token matching with Levenshtein fuzzy similarity
      const pTokens = pName.split(/\s+/).filter((t) => t.length >= 3);
      for (const sword of productSearchWords) {
        const cleanS = sword.replace(/[^\w]/g, '');
        if (cleanS.length < 3) continue;

        let tokenMatched = false;

        // Exact token match
        if (pTokens.some((pt) => pt === cleanS || pt.startsWith(cleanS) || cleanS.startsWith(pt))) {
          score += 5;
          tokenMatched = true;
        } else if (pBrand.includes(cleanS)) {
          score += 4;
          tokenMatched = true;
        } else if (pTech.includes(cleanS)) {
          score += 4;
          tokenMatched = true;
        } else if (pCategory.includes(cleanS)) {
          score += 1;
          tokenMatched = true;
        }

        // Fuzzy sound-alike match if not matched exactly
        if (!tokenMatched && cleanS.length >= 4) {
          for (const pt of pTokens) {
            if (pt.length >= 4) {
              const sim = fuzzySimilarity(cleanS, pt);
              if (sim >= 0.75) {
                score += 4; // High confidence fuzzy match!
                break;
              }
            }
          }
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

import { Product } from '../types/database';

export interface BundleItemRequirement {
  keyword: string;
  defaultQty: number;
  technicalDose: string;
}

export interface SprayBundle {
  id: string;
  title: string;
  hindiTitle: string;
  stageBadge: string;
  stageEmoji: string;
  timing: string;
  purpose: string;
  badgeColor: string;
  items: BundleItemRequirement[];
}

export const APPLE_SPRAY_BUNDLES: SprayBundle[] = [
  {
    id: 'pink-bud',
    title: 'Pink Bud Scab & Boron Combo',
    hindiTitle: 'पिंक बड (फूल खिलने से पहले)',
    stageBadge: 'Pink Bud',
    stageEmoji: '🌸',
    timing: 'April (Before Flower Opening)',
    purpose: 'Early scab protectant + Flower pollination boron boost',
    badgeColor: 'border-pink-300 bg-pink-50 text-pink-800 hover:bg-pink-100',
    items: [
      {
        keyword: 'M-45',
        defaultQty: 2,
        technicalDose: 'Indofil M-45 (Mancozeb 75%) - 600g / 200L',
      },
      {
        keyword: 'Boron',
        defaultQty: 1,
        technicalDose: 'Multiplex Boron 20% - 200g / 200L',
      },
    ],
  },
  {
    id: 'petal-fall',
    title: 'Petal Fall Scab & Calcium Combo',
    hindiTitle: 'पंखुड़ी झड़ने पर (पेटल फॉल)',
    stageBadge: 'Petal Fall',
    stageEmoji: '🍎',
    timing: 'Late April - Early May (80% Petal Drop)',
    purpose: 'Curative scab kickback + Fruitlet cell division strength',
    badgeColor: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
    items: [
      {
        keyword: 'Score',
        defaultQty: 1,
        technicalDose: 'Score 25% EC (Difenoconazole) - 30ml / 200L',
      },
      {
        keyword: 'Calcium Nitrate',
        defaultQty: 1,
        technicalDose: 'YaraLiva Calcium Nitrate - 1kg / 200L',
      },
    ],
  },
  {
    id: 'walnut-stage',
    title: 'Walnut Stage Blotch & Mite Combo',
    hindiTitle: 'अखरोट साइज (पतझड़ व माइट)',
    stageBadge: 'Walnut Size',
    stageEmoji: '🍏',
    timing: 'June - July (Monsoon / Fruit Size)',
    purpose: 'Marssonina leaf fall prevention + Red mite knockdown',
    badgeColor: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100',
    items: [
      {
        keyword: 'Nativo',
        defaultQty: 1,
        technicalDose: 'Nativo 75 WG (Tebuconazole+Trifloxystrobin) - 80g / 200L',
      },
      {
        keyword: 'Omite',
        defaultQty: 1,
        technicalDose: 'Omite 57% EC (Propargite) - 200ml / 200L',
      },
    ],
  },
  {
    id: 'post-harvest',
    title: 'Post-Harvest Canker & Sanitation Combo',
    hindiTitle: 'तुड़ाई के बाद (कैंकर व सफाई)',
    stageBadge: 'Post-Harvest',
    stageEmoji: '🍂',
    timing: 'October - November (After Apple Picking)',
    purpose: 'Canker prevention + Leaf hygiene wash before winter dormancy',
    badgeColor: 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100',
    items: [
      {
        keyword: 'Copper',
        defaultQty: 2,
        technicalDose: 'Copper Oxychloride 50% WP (Blitox) - 600g / 200L',
      },
      {
        keyword: 'Urea',
        defaultQty: 1,
        technicalDose: 'Urea Fertilizer 46% N - 1kg / 200L',
      },
    ],
  },
];

/**
 * Resolves spray bundle items against local catalog products
 */
export function resolveBundleProducts(
  bundle: SprayBundle,
  catalog: Product[]
): { product: Product; quantity: number; doseInfo: string }[] {
  const matches: { product: Product; quantity: number; doseInfo: string }[] = [];

  for (const itemReq of bundle.items) {
    const kw = itemReq.keyword.toLowerCase();
    const found = catalog.find((p) => {
      const pName = p.name.toLowerCase();
      const pTech = (p.technical_name || '').toLowerCase();
      const pBrand = p.brand.toLowerCase();
      return pName.includes(kw) || pTech.includes(kw) || pBrand.includes(kw);
    });

    if (found) {
      matches.push({
        product: found,
        quantity: itemReq.defaultQty,
        doseInfo: itemReq.technicalDose,
      });
    }
  }

  return matches;
}

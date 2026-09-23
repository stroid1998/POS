import { Product, CustomSprayBundle } from '../types/database';
import { db, getAllLocalBundles, saveLocalBundle } from '../lib/db';

export const FACTORY_SPRAY_BUNDLES: CustomSprayBundle[] = [
  {
    id: 'pink-bud-1',
    title: 'Pink Bud Combo 1 (Standard Scab & Boron)',
    hindi_title: 'पिंक बड कॉम्बो 1 (मैनकोज़ेब + बोरॉन)',
    stage: 'Pink Bud',
    stage_emoji: '🌸',
    timing: 'April (Before Flower Opening)',
    purpose: 'Standard protective scab shield + Flower pollination boron boost',
    badge_color: 'border-pink-300 bg-pink-50 text-pink-800 hover:bg-pink-100',
    is_factory_preset: true,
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
    id: 'pink-bud-2',
    title: 'Pink Bud Combo 2 (Heavy Scab Risk / Dodine)',
    hindi_title: 'पिंक बड कॉम्बो 2 (डोडिन 65% - भारी बारिश)',
    stage: 'Pink Bud',
    stage_emoji: '🌸',
    timing: 'Early April (High Primary Scab Pressure)',
    purpose: 'Wash-resistant translaminar protectant for orchards with severe scab history',
    badge_color: 'border-pink-400 bg-pink-100/70 text-pink-900 hover:bg-pink-200',
    is_factory_preset: true,
    items: [
      {
        keyword: 'Dodine',
        defaultQty: 1,
        technicalDose: 'Syllit / Dodine 65% WP - 150g / 200L',
      },
      {
        keyword: 'Boron',
        defaultQty: 1,
        technicalDose: 'Multiplex Boron 20% - 200g / 200L',
      },
    ],
  },
  {
    id: 'petal-fall-1',
    title: 'Petal Fall Combo 1 (Curative Scab & Calcium)',
    hindi_title: 'पंखुड़ी झड़ने पर (स्कोर + कैल्सीनाइट)',
    stage: 'Petal Fall',
    stage_emoji: '🍎',
    timing: 'Late April - Early May (80% Petal Drop)',
    purpose: 'Curative scab kickback + Fruitlet cell division strength',
    badge_color: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
    is_factory_preset: true,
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
    id: 'walnut-stage-1',
    title: 'Walnut Stage Combo 1 (Blotch & Mite Shield)',
    hindi_title: 'अखरोट साइज (नेटीवो + ओमाइट)',
    stage: 'Walnut Stage',
    stage_emoji: '🍏',
    timing: 'June - July (Monsoon / Fruit Size)',
    purpose: 'Marssonina leaf fall prevention + Red mite knockdown',
    badge_color: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100',
    is_factory_preset: true,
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
    id: 'post-harvest-1',
    title: 'Post-Harvest Sanitation (Copper Canker Wash)',
    hindi_title: 'तुड़ाई के बाद (ब्लाइटॉक्स + यूरिया)',
    stage: 'Post-Harvest',
    stage_emoji: '🍂',
    timing: 'October - November (After Apple Picking)',
    purpose: 'Canker prevention + Leaf hygiene wash before winter dormancy',
    badge_color: 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100',
    is_factory_preset: true,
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
 * Seed factory presets into Dexie IndexedDB if table is empty
 */
export async function seedFactoryBundlesIfEmpty(): Promise<void> {
  try {
    const count = await db.spray_bundles.count();
    if (count === 0) {
      for (const bundle of FACTORY_SPRAY_BUNDLES) {
        await saveLocalBundle(bundle);
      }
    }
  } catch (err) {
    console.warn('Error checking/seeding spray bundles:', err);
  }
}

/**
 * Load all bundles from Dexie, automatically ensuring defaults exist
 */
export async function loadAllSprayBundles(): Promise<CustomSprayBundle[]> {
  await seedFactoryBundlesIfEmpty();
  const all = await getAllLocalBundles();
  return all.length > 0 ? all : FACTORY_SPRAY_BUNDLES;
}

/**
 * Resolves spray bundle items against local catalog products
 */
export function resolveBundleProducts(
  bundle: CustomSprayBundle,
  catalog: Product[]
): { product: Product; quantity: number; doseInfo: string }[] {
  const matches: { product: Product; quantity: number; doseInfo: string }[] = [];

  for (const itemReq of bundle.items) {
    const kw = itemReq.keyword.toLowerCase();
    const found = catalog.find((p) => {
      if (itemReq.productId && p.id === itemReq.productId) return true;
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

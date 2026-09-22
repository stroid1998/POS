/**
 * Agri-Doctor Agronomy Compendium
 * Specialized Apple Pathology and Chemical Knowledge Base for Shimla / Kullu / Kinnaur Apple Belt
 * Formulations and dosages verified against Dr. Y.S. Parmar University of Horticulture (Nauni, Solan)
 * and HP State Department of Horticulture Apple Spray Schedule.
 */

export interface AppleDiseaseOrPest {
  id: string;
  name: string;
  hindi_name: string;
  scientific_name?: string;
  category: 'FUNGAL' | 'PEST' | 'DEFICIENCY' | 'GROWTH';
  stages: string[];
  symptoms: string;
  favorable_weather: string;
  recommended_salts: {
    technical_name: string;
    standard_dosage_per_200l: string;
    primary_brands: string[];
    action_type: 'Preventive' | 'Curative' | 'Eradicant';
    notes: string;
  }[];
}

export interface TechnicalSalt {
  id: string;
  name: string;
  category: 'Fungicide' | 'Insecticide' | 'Miticide' | 'Nutrient' | 'PGR';
  mode_of_action: string;
  target_issues: string[];
  standard_dosage_per_200l: string;
  popular_brands: string[];
  tank_mix_compatibility: string;
}

export const APPLE_DISEASES_AND_PESTS: AppleDiseaseOrPest[] = [
  {
    id: 'apple-scab',
    name: 'Apple Scab',
    hindi_name: 'सेब का स्कैब / पपड़ी रोग',
    scientific_name: 'Venturia inaequalis',
    category: 'FUNGAL',
    stages: ['Silver Tip', 'Green Tip', 'Pink Bud', 'Petal Fall', 'Fruit Set'],
    symptoms: 'Olive-green to black velvety spots on young leaves and fruit skins. Fruit develops dark corky fissures and deforms.',
    favorable_weather: 'Frequent wet rain spells with temperatures between 16°C and 24°C (Mills infection period).',
    recommended_salts: [
      {
        technical_name: 'Difenoconazole 25% EC',
        standard_dosage_per_200l: '30 ml - 40 ml (15-20 ml per 100L)',
        primary_brands: ['Score (Syngenta)', 'Rubigan', 'Difeno 25'],
        action_type: 'Curative',
        notes: 'Best post-infection spray. Strong curative kick-back within 72-96 hours of wet spell.',
      },
      {
        technical_name: 'Mancozeb 75% WP',
        standard_dosage_per_200l: '600 gm (3 gm per Litre)',
        primary_brands: ['Indofil M-45', 'Dithane M-45', 'UPL Saaf'],
        action_type: 'Preventive',
        notes: 'Broad-spectrum contact protectant. Apply strictly before incoming rain showers.',
      },
      {
        technical_name: 'Dodine 65% WP',
        standard_dosage_per_200l: '150 gm - 200 gm',
        primary_brands: ['Syllit (Arysta)', 'Dodine 65'],
        action_type: 'Preventive',
        notes: 'Top tier green tip / pink bud scab protectant with good wash-off resistance.',
      },
      {
        technical_name: 'Captan 50% WP',
        standard_dosage_per_200l: '600 gm (300 gm per 100L)',
        primary_brands: ['Captaf (Rallis)', 'Captan 50'],
        action_type: 'Preventive',
        notes: 'Classic contact fungicide. Excellent finish on apple skin, prevents russeting.',
      },
    ],
  },
  {
    id: 'marssonina-blotch',
    name: 'Premature Leaf Fall / Marssonina Blotch',
    hindi_name: 'पतझड़ रोग / मार्सोनिना धब्बा',
    scientific_name: 'Marssonina coronaria',
    category: 'FUNGAL',
    stages: ['Walnut Stage', 'Fruit Development', 'Pre-Harvest'],
    symptoms: 'Dark brown circular patches on upper leaf surface, coalescing into large necrotic spots. Leaves turn bright yellow and drop prematurely in July-August, starving apple fruit.',
    favorable_weather: 'Heavy monsoon rains (July-August) with high humidity (>85%) and temperature 20-25°C.',
    recommended_salts: [
      {
        technical_name: 'Tebuconazole 50% + Trifloxystrobin 25% WG',
        standard_dosage_per_200l: '80 gm (0.4 gm per Litre)',
        primary_brands: ['Nativo 75 WG (Bayer)'],
        action_type: 'Curative',
        notes: 'Market standard for premature leaf fall. Provides mesostemic translaminar rain-fast barrier.',
      },
      {
        technical_name: 'Hexaconazole 5% SC / 5% EC',
        standard_dosage_per_200l: '200 ml (1 ml per Litre)',
        primary_brands: ['Contaf Plus (Tata Rallis)', 'Sitara'],
        action_type: 'Curative',
        notes: 'Economical systemic triazole fungicide against leaf blotch and powdery mildew.',
      },
      {
        technical_name: 'Pyraclostrobin 20% WG',
        standard_dosage_per_200l: '100 gm - 120 gm',
        primary_brands: ['Cabrio Top', 'Headline'],
        action_type: 'Preventive',
        notes: 'Strobilurin with plant health & greening effect; prevents leaf shedding.',
      },
    ],
  },
  {
    id: 'european-red-mite',
    name: 'European Red Mite & Two-Spotted Spider Mite',
    hindi_name: 'लाल मकड़ी / माइट का प्रकोप',
    scientific_name: 'Panonychus ulmi / Tetranychus urticae',
    category: 'PEST',
    stages: ['Petal Fall', 'Walnut Stage', 'Fruit Development'],
    symptoms: 'Leaves exhibit bronze, dusty, silver-speckled appearance (bronzing). Heavy infestation causes complete leaf desiccation and poor fruit size/color.',
    favorable_weather: 'Dry, warm sunny conditions (May-July) with low humidity and road dust.',
    recommended_salts: [
      {
        technical_name: 'Propargite 57% EC',
        standard_dosage_per_200l: '200 ml (1 ml per Litre)',
        primary_brands: ['Omite (Dhanuka)', 'Simbaa'],
        action_type: 'Curative',
        notes: 'Quick knockdown of active nymph and adult mites. Best sprayed in early morning or evening.',
      },
      {
        technical_name: 'Spiromesifen 22.9% SC',
        standard_dosage_per_200l: '60 ml - 80 ml',
        primary_brands: ['Oberon (Bayer)', 'Voltage'],
        action_type: 'Preventive',
        notes: 'Lipid synthesis inhibitor with exceptional ovicidal activity on mite eggs.',
      },
      {
        technical_name: 'Fenazaquin 10% EC',
        standard_dosage_per_200l: '200 ml (1 ml per Litre)',
        primary_brands: ['Magister (Tata Rallis)'],
        action_type: 'Curative',
        notes: 'Rapid contact miticide targeting respiratory chain in mites.',
      },
    ],
  },
  {
    id: 'woolly-apple-aphid',
    name: 'Woolly Apple Aphid',
    hindi_name: 'रूईदार एफिड / माहू',
    scientific_name: 'Eriosoma lanigerum',
    category: 'PEST',
    stages: ['Pink Bud', 'Petal Fall', 'Fruit Growth', 'Post-Harvest'],
    symptoms: 'White cottony or woolly waxy clumps on tree twigs, pruning wounds, and root collar. Feeds on sap, causing gall formation and tree stunting.',
    favorable_weather: 'Moderate temperatures in spring and post-monsoon autumn.',
    recommended_salts: [
      {
        technical_name: 'Chlorpyrifos 20% EC',
        standard_dosage_per_200l: '400 ml (2 ml per Litre)',
        primary_brands: ['Radar', 'Tricel', 'Dursban'],
        action_type: 'Curative',
        notes: 'Strong vapor action penetrates waxy wool covering. Also effective for root drenching.',
      },
      {
        technical_name: 'Imidacloprid 17.8% SL',
        standard_dosage_per_200l: '60 ml - 80 ml',
        primary_brands: ['Confidor (Bayer)', 'Tatamida'],
        action_type: 'Curative',
        notes: 'Systemic neonicotinoid absorbed into leaf sap for long residual control.',
      },
    ],
  },
  {
    id: 'san-jose-scale',
    name: 'San Jose Scale & Bark Lichen',
    hindi_name: 'संजोज स्केल / पपड़ी कीट',
    scientific_name: 'Quadraspidiotus perniciosus',
    category: 'PEST',
    stages: ['Dormant Stage', 'Delayed Dormancy', 'Silver Tip'],
    symptoms: 'Grey ash-like crust covering tree bark and limbs. Causes red circular halos on infested fruit at harvest.',
    favorable_weather: 'Overwinters under bark scales; active in early spring warmup.',
    recommended_salts: [
      {
        technical_name: 'Horticultural Mineral Oil (HMO) / Spray Oil',
        standard_dosage_per_200l: '4 Litres (2% concentration in 200L)',
        primary_brands: ['Servo Orchard Spray Oil', 'HPCL Tree Spray Oil'],
        action_type: 'Preventive',
        notes: 'Suffocates overwintering scale insects and mite eggs before bud break.',
      },
    ],
  },
  {
    id: 'calcium-deficiency',
    name: 'Bitter Pit & Corky Core (Calcium Deficiency)',
    hindi_name: 'कड़वा गड्ढा / कैल्शियम की कमी',
    category: 'DEFICIENCY',
    stages: ['Walnut Stage', 'Fruit Development', 'Pre-Harvest'],
    symptoms: 'Depressed brown corky pits under apple skin near the calyx end. Spongy, bitter tasting flesh during cold store storage.',
    favorable_weather: 'Excessive nitrogen vegetative growth, erratic watering, heavy pruning.',
    recommended_salts: [
      {
        technical_name: 'Calcium Nitrate (15.5% N + 18.8% Ca)',
        standard_dosage_per_200l: '1 kg per 200 Litres (0.5% spray)',
        primary_brands: ['YaraLiva Calcinit', 'Mahadhan Calcium Nitrate'],
        action_type: 'Preventive',
        notes: 'Crucial for cell wall firmness, crispness, and cold storage shelf-life.',
      },
      {
        technical_name: 'Chelated Calcium (Ca-EDTA 10%)',
        standard_dosage_per_200l: '200 gm per 200 Litres',
        primary_brands: ['Multiplex ChelaCa', 'Agro-Cal'],
        action_type: 'Curative',
        notes: 'Highly bioavailable foliar calcium for instant fruit assimilation.',
      },
    ],
  },
  {
    id: 'fruit-color-brix',
    name: 'Poor Fruit Color & Late Sugar Development',
    hindi_name: 'रंग और मिठास की कमी (पोटाश)',
    category: 'GROWTH',
    stages: ['Fruit Development', 'Pre-Harvest (30 days before picking)'],
    symptoms: 'Dull greenish-yellow shade failing to achieve characteristic Shimla Royal red blush. Low fruit firmness and low TSS (Brix).',
    favorable_weather: 'High night temperatures, excessive nitrogen, cloudy weather in July-August.',
    recommended_salts: [
      {
        technical_name: 'Potassium Sulphate (00:00:50 + 17.5% S)',
        standard_dosage_per_200l: '1 kg to 1.5 kg per 200 Litres',
        primary_brands: ['SOP 00:00:50 (Yara / Haifa)', 'Mahadhan SOP'],
        action_type: 'Preventive',
        notes: 'Accelerates anthocyanin pigment synthesis for rich deep red apple color.',
      },
      {
        technical_name: 'Di-Potassium Phosphate (00:52:34 MKP)',
        standard_dosage_per_200l: '1 kg per 200 Litres',
        primary_brands: ['MKP 00:52:34 (Haifa / ICL)'],
        action_type: 'Preventive',
        notes: 'Boosts fruit size, sugar content, and prepares wood for winter bud initiation.',
      },
    ],
  },
];

export const TECHNICAL_SALTS: TechnicalSalt[] = [
  {
    id: 'difenoconazole',
    name: 'Difenoconazole 25% EC',
    category: 'Fungicide',
    mode_of_action: 'Systemic sterol demethylation inhibitor (DMI / Triazole)',
    target_issues: ['Apple Scab', 'Powdery Mildew', 'Leaf Spot'],
    standard_dosage_per_200l: '30 ml - 40 ml per 200 Litres',
    popular_brands: ['Score (Syngenta)', 'Rubigan', 'Difeno'],
    tank_mix_compatibility: 'Compatible with Mancozeb, Calcium Nitrate, and Miticides. Do not mix with alkaline sulfur or Bordeaux mixture.',
  },
  {
    id: 'mancozeb',
    name: 'Mancozeb 75% WP',
    category: 'Fungicide',
    mode_of_action: 'Multi-site contact protectant (Dithiocarbamate)',
    target_issues: ['Apple Scab', 'Alternaria', 'Marssonina Blotch', 'Sooty Blotch'],
    standard_dosage_per_200l: '600 gm per 200 Litres (300g per 100L)',
    popular_brands: ['Indofil M-45', 'Dithane M-45', 'UPL Saaf'],
    tank_mix_compatibility: 'Widely compatible with insecticides, boron, and foliar fertilizers. Avoid lime sulphur.',
  },
  {
    id: 'tebuconazole-trifloxystrobin',
    name: 'Tebuconazole 50% + Trifloxystrobin 25% WG',
    category: 'Fungicide',
    mode_of_action: 'Dual action: Systemic Triazole + Mesostemic Strobilurin',
    target_issues: ['Premature Leaf Fall (Marssonina)', 'Apple Scab', 'Powdery Mildew'],
    standard_dosage_per_200l: '80 gm per 200 Litres',
    popular_brands: ['Nativo 75 WG (Bayer)'],
    tank_mix_compatibility: 'Excellent compatibility with most miticides (Omite, Oberon) and foliar micro-nutrients.',
  },
  {
    id: 'propargite',
    name: 'Propargite 57% EC',
    category: 'Miticide',
    mode_of_action: 'Sulfite ester contact miticide with vapor action',
    target_issues: ['European Red Mite', 'Two-Spotted Spider Mite'],
    standard_dosage_per_200l: '200 ml per 200 Litres',
    popular_brands: ['Omite (Dhanuka)', 'Simbaa'],
    tank_mix_compatibility: 'Do not tank mix with alkaline materials, oil sprays, or captan (causes phytotoxicity).',
  },
  {
    id: 'calcium-nitrate',
    name: 'Calcium Nitrate (15.5% N + 18.8% Ca)',
    category: 'Nutrient',
    mode_of_action: 'Water-soluble calcium and nitrate nitrogen',
    target_issues: ['Bitter Pit', 'Fruit Softening', 'Storage Breakdown'],
    standard_dosage_per_200l: '1 kg per 200 Litres',
    popular_brands: ['YaraLiva Calcinit', 'Mahadhan Calcium'],
    tank_mix_compatibility: 'NEVER mix in the same tank with Sulphate fertilizers (00:00:50) or Phosphates (00:52:34) - causes insoluble gypsum precipitation!',
  },
  {
    id: 'copper-oxychloride',
    name: 'Copper Oxychloride 50% WP',
    category: 'Fungicide',
    mode_of_action: 'Broad spectrum inorganic copper contact fungicide / bactericide',
    target_issues: ['Stem Canker', 'Collar Rot', 'Post-Harvest Orchard Sanitation'],
    standard_dosage_per_200l: '600 gm per 200 Litres',
    popular_brands: ['Blitox 50 (Rallis)', 'Blue Copper'],
    tank_mix_compatibility: 'Apply alone or with Urea (1kg/200L) after apple harvest. Do not mix with organophosphates.',
  },
];

/**
 * Rapid search across apple diseases, Hindi terms, technical salts, and popular trade brands
 */
export function searchAgronomyCompendium(query: string) {
  const clean = query.trim().toLowerCase();
  if (!clean) {
    return {
      diseases: APPLE_DISEASES_AND_PESTS,
      salts: TECHNICAL_SALTS,
    };
  }

  const matchedDiseases = APPLE_DISEASES_AND_PESTS.filter((d) => {
    return (
      d.name.toLowerCase().includes(clean) ||
      d.hindi_name.toLowerCase().includes(clean) ||
      d.symptoms.toLowerCase().includes(clean) ||
      d.stages.some((s) => s.toLowerCase().includes(clean)) ||
      d.recommended_salts.some(
        (r) =>
          r.technical_name.toLowerCase().includes(clean) ||
          r.primary_brands.some((b) => b.toLowerCase().includes(clean))
      )
    );
  });

  const matchedSalts = TECHNICAL_SALTS.filter((s) => {
    return (
      s.name.toLowerCase().includes(clean) ||
      s.category.toLowerCase().includes(clean) ||
      s.mode_of_action.toLowerCase().includes(clean) ||
      s.target_issues.some((t) => t.toLowerCase().includes(clean)) ||
      s.popular_brands.some((b) => b.toLowerCase().includes(clean))
    );
  });

  return {
    diseases: matchedDiseases,
    salts: matchedSalts,
  };
}

/**
 * Calculates chemical dilution requirement for typical mountain orchard drum setups (200 Litres per drum)
 */
export function calculateDrumRequirement(
  standardDosagePer200L: string,
  drumsCount: number
): string {
  if (drumsCount <= 1) return standardDosagePer200L;

  // Extract leading digits/amount if standard pattern e.g. "200 ml" or "600 gm"
  const match = standardDosagePer200L.match(/^([\d.]+)\s*(ml|gm|kg|ltr)/i);
  if (match) {
    const baseValue = parseFloat(match[1]);
    const unit = match[2];
    const total = baseValue * drumsCount;

    if (unit.toLowerCase() === 'gm' && total >= 1000) {
      return `${(total / 1000).toFixed(2)} kg (${total} gm) for ${drumsCount} drums (200L each)`;
    }
    if (unit.toLowerCase() === 'ml' && total >= 1000) {
      return `${(total / 1000).toFixed(2)} Ltr (${total} ml) for ${drumsCount} drums (200L each)`;
    }
    return `${total} ${unit} for ${drumsCount} drums (200L each)`;
  }

  return `${standardDosagePer200L} × ${drumsCount} drums`;
}

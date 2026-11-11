/**
 * Comprehensive Crop, Fruit, Vegetable & Herb Database
 *
 * Provides deep offline agronomy profiles:
 * - Optimal elevation, soil pH, temperature range, chilling hours
 * - Key diseases and insect pests
 * - Recommended cures, active chemical salts, and dosage per 200L drum
 * - Preventive spray timing & harvest handling
 */

export interface CropDisease {
  name: string;
  scientificName?: string;
  symptoms: string;
  preventiveTiming: string;
  recommendedCure: {
    chemicalSalt: string;
    popularBrands: string[];
    dosagePer200L: string;
    phiDays: number;
  };
}

export interface DetailedCropProfile {
  id: string;
  commonName: string;
  hindiName: string;
  botanicalName: string;
  category: 'FRUIT' | 'VEGETABLE' | 'HERB_SPICE' | 'PLANTATION';
  icon: string;
  isPerennial: boolean;
  optimalElevation: string;
  temperatureRange: string;
  soilRequirements: string;
  chillingHours?: string;
  waterRequirement: string;
  varieties: string[];
  growingSeason: string;
  harvestWindow: string;
  about: string;
  diseases: CropDisease[];
  nutritionalAdvisory: string;
}

export const BOTANICAL_CROPS_DATABASE: DetailedCropProfile[] = [
  {
    id: 'crop-apple',
    commonName: 'Apple',
    hindiName: 'सेब',
    botanicalName: 'Malus domestica',
    category: 'FRUIT',
    icon: '🍎',
    isPerennial: true,
    optimalElevation: '1,800m - 2,800m MASL (Shimla, Kullu, Kinnaur)',
    temperatureRange: '-5°C to 26°C',
    soilRequirements: 'Deep, well-drained loamy soil, pH 5.5 to 6.8',
    chillingHours: '800 - 1,200 hours below 7°C',
    waterRequirement: '1,000 - 1,200 mm annual rainfall or drip fertigation',
    varieties: ['Royal Delicious', 'Red Velox', 'Dark Baron Gala', 'Jeromine', 'Golden Delicious', 'Scarlet Spur'],
    growingSeason: 'Bud break in March through harvest in August-October',
    harvestWindow: 'July 15 (Early Gala) to October 20 (High Altitude Royal/Kinnaur)',
    about:
      'Apple is the economic backbone of Himachal Pradesh horticulture. Commercial success depends on elevation, proper rootstocks (M9/MM106), spur pruning, cross-pollination (20-25% pollinizer ratio), and adherence to the seasonal spray schedule.',
    diseases: [
      {
        name: 'Apple Scab',
        scientificName: 'Venturia inaequalis',
        symptoms: 'Olive-green to black velvety spots on leaves, followed by scabby cracked fruit surfaces.',
        preventiveTiming: 'Silver tip to Pink bud and petal fall stages (rain-triggered).',
        recommendedCure: {
          chemicalSalt: 'Difenoconazole 25% EC or Fluopyram + Tebuconazole',
          popularBrands: ['Score 25 EC', 'Luna Experience', 'Antracol 70 WP'],
          dosagePer200L: '30 ml (Score) / 100 ml (Luna) per 200 Litres',
          phiDays: 21,
        },
      },
      {
        name: 'Premature Leaf Fall / Marssonina Blotch',
        scientificName: 'Marssonina coronaria',
        symptoms: 'Dark circular patches on upper leaf surface leading to complete leaf yellowing and defoliation in July-August.',
        preventiveTiming: 'Pre-monsoon and post-bloom canopy sprays.',
        recommendedCure: {
          chemicalSalt: 'Mancozeb 75% WP or Fluxapyroxad + Pyraclostrobin',
          popularBrands: ['Indofil M-45', 'Merivon 500 SC'],
          dosagePer200L: '600 g (M-45) or 80 ml (Merivon) per 200 Litres',
          phiDays: 28,
        },
      },
      {
        name: 'European Red Mite',
        scientificName: 'Panonychus ulmi',
        symptoms: 'Bronzing of foliage, speckling on leaves, severe reduction in fruit size and tree vigor.',
        preventiveTiming: 'Half-inch green stage (Tree Spray Oil) and post-bloom summer sprays.',
        recommendedCure: {
          chemicalSalt: 'Fenazaquin 10% EC or Spiromesifen 22.9% SC',
          popularBrands: ['Magister 10 EC', 'Oberon 240 SC'],
          dosagePer200L: '200 ml (Magister) or 60 ml (Oberon) per 200 Litres',
          phiDays: 30,
        },
      },
    ],
    nutritionalAdvisory: 'Apply Boron at Pink Bud; Calcium Nitrate + Boron 30 days after petal fall for cell wall firmness and bitter pit prevention.',
  },
  {
    id: 'crop-pear',
    commonName: 'Pear (Nakh & Bartlett)',
    hindiName: 'नाशपाती',
    botanicalName: 'Pyrus communis / Pyrus pyrifolia',
    category: 'FRUIT',
    icon: '🍐',
    isPerennial: true,
    optimalElevation: '1,200m - 2,200m MASL (Solan, Shimla, Mandi)',
    temperatureRange: '-2°C to 30°C',
    soilRequirements: 'Fertile sandy clay loam with deep rooting depth, pH 6.0 - 7.5',
    chillingHours: '600 - 900 hours',
    waterRequirement: '800 - 1,000 mm',
    varieties: ['Bartlett (William)', 'Kashmir Nakh', 'Conference', 'Red Bartlett'],
    growingSeason: 'March to August',
    harvestWindow: 'July to September',
    about:
      'Pear is more resilient to waterlogging than apple and thrives in mid-hill zones. Primary focus is managing Fire Blight and Pear Psylla.',
    diseases: [
      {
        name: 'Fire Blight',
        scientificName: 'Erwinia amylovora',
        symptoms: 'Shoots appear scorched black like fired with blowtorch; droplets of bacterial ooze.',
        preventiveTiming: 'Full bloom spray.',
        recommendedCure: {
          chemicalSalt: 'Streptomycin Sulphate + Tetracycline Hydrochloride',
          popularBrands: ['Plantomycin', 'Streptocycline'],
          dosagePer200L: '40 g + Copper Oxychloride 500 g per 200 Litres',
          phiDays: 30,
        },
      },
      {
        name: 'Fabraea Leaf Spot',
        scientificName: 'Fabraea maculata',
        symptoms: 'Small purplish-black spots on foliage and fruit with raised centers.',
        preventiveTiming: 'Post-bloom fruit formation.',
        recommendedCure: {
          chemicalSalt: 'Propineb 70% WP',
          popularBrands: ['Antracol'],
          dosagePer200L: '600 g per 200 Litres',
          phiDays: 15,
        },
      },
    ],
    nutritionalAdvisory: 'Moderate nitrogen; high nitrogen increases susceptibility to fire blight.',
  },
  {
    id: 'crop-cherry',
    commonName: 'Sweet Cherry',
    hindiName: 'चेरी',
    botanicalName: 'Prunus avium',
    category: 'FRUIT',
    icon: '🍒',
    isPerennial: true,
    optimalElevation: '2,000m - 2,700m MASL (Narkanda, Baghi, Thanedhar, Kinnaur)',
    temperatureRange: '-8°C to 24°C',
    soilRequirements: 'Well-drained light gravelly soil, highly intolerant of standing water',
    chillingHours: '1,000 - 1,400 hours',
    waterRequirement: '700 - 900 mm; rain during harvest causes catastrophic fruit cracking',
    varieties: ['Stella', 'Bing', 'Merchant', 'Napoleon', 'Lapins (Self-fertile)'],
    growingSeason: 'April bud break to June harvest',
    harvestWindow: 'May 20 to June 30',
    about:
      'High-value cash fruit with an ultra-short harvest window. Highly sensitive to rain-induced cracking at ripening; requires calcium sprays and quick dispatch.',
    diseases: [
      {
        name: 'Brown Rot & Blossom Blight',
        scientificName: 'Monilinia fructicola',
        symptoms: 'Blossoms wither and collapse; ripening cherries develop soft brown rot with grayish spore pustules.',
        preventiveTiming: 'White bud stage and 2 weeks prior to fruit harvest.',
        recommendedCure: {
          chemicalSalt: 'Tebuconazole 25.9% EC',
          popularBrands: ['Folicur', 'Orius'],
          dosagePer200L: '100 ml to 150 ml per 200 Litres',
          phiDays: 7,
        },
      },
      {
        name: 'Shot Hole',
        scientificName: 'Wilsonomyces carpophilus',
        symptoms: 'Small circular holes punched through leaves as necrotic spots drop out.',
        preventiveTiming: 'Post-harvest dormant and early leaf emergence.',
        recommendedCure: {
          chemicalSalt: 'Copper Oxychloride 50% WP',
          popularBrands: ['Blitox 50', 'Fytolan'],
          dosagePer200L: '600 g per 200 Litres',
          phiDays: 14,
        },
      },
    ],
    nutritionalAdvisory: 'Foliar Calcium Chloride sprays 3-4 times prior to harvest to enhance skin elasticity and reduce rain cracking.',
  },
  {
    id: 'crop-tomato',
    commonName: 'Tomato (Off-Season Hill Vegetable)',
    hindiName: 'टमाटर',
    botanicalName: 'Solanum lycopersicum',
    category: 'VEGETABLE',
    icon: '🍅',
    isPerennial: false,
    optimalElevation: '900m - 2,000m MASL (Solan, Giri Pul, Theog Valley)',
    temperatureRange: '15°C to 30°C',
    soilRequirements: 'Rich loamy soil with high organic matter, pH 6.0 - 7.0',
    waterRequirement: 'Frequent furrow or drip irrigation; sensitive to drought stress',
    varieties: ['Himsona', 'Abhinav (Syngenta)', 'Heemsohna', 'US-440', 'Arka Rakshak'],
    growingSeason: 'April nursery planting to August-September harvest',
    harvestWindow: 'June to October (Off-season premium in mainland mandis)',
    about:
      'Himachal produces off-season tomatoes when plains endure monsoon heat. Key to high yield is trellis training and controlling Late Blight and Fruit Borer.',
    diseases: [
      {
        name: 'Late Blight',
        scientificName: 'Phytophthora infestans',
        symptoms: 'Water-soaked irregular lesions on leaves that turn greasy black; white fungal growth under humid mornings.',
        preventiveTiming: 'Onset of monsoon rains.',
        recommendedCure: {
          chemicalSalt: 'Dimethomorph 50% WP or Cymoxanil + Mancozeb',
          popularBrands: ['Acrobat (BASF)', 'Curzate (Corteva)', 'Sectin'],
          dosagePer200L: '200 g (Acrobat) or 400 g (Curzate) per 200 Litres',
          phiDays: 7,
        },
      },
      {
        name: 'Tomato Fruit Borer / Leaf Miner',
        scientificName: 'Helicoverpa armigera / Tuta absoluta',
        symptoms: 'Caterpillars bore circular holes into green and ripe fruit; mines inside leaf epidermis.',
        preventiveTiming: 'At flowering and first fruit set.',
        recommendedCure: {
          chemicalSalt: 'Chlorantraniliprole 18.5% SC or Emamectin Benzoate 5% SG',
          popularBrands: ['Coragen (FMC)', 'Proclaim (Syngenta)'],
          dosagePer200L: '40 ml (Coragen) or 80 g (Proclaim) per 200 Litres',
          phiDays: 3,
        },
      },
    ],
    nutritionalAdvisory: 'Apply 19:19:19 at vegetative phase; switch to Calcium Nitrate and 0:0:50 (Potassium Sulphate) during fruit enlargement.',
  },
  {
    id: 'crop-capsicum',
    commonName: 'Capsicum / Bell Pepper (Shimla Mirch)',
    hindiName: 'शिमला मिर्च',
    botanicalName: 'Capsicum annuum',
    category: 'VEGETABLE',
    icon: '🫑',
    isPerennial: false,
    optimalElevation: '1,000m - 2,200m MASL (Solan, Kandaghat, Theog, Rohru)',
    temperatureRange: '16°C to 28°C',
    soilRequirements: 'Well aerated sandy loam rich in humus, pH 6.0 - 6.8',
    waterRequirement: 'Regular light watering; avoid water stagnation',
    varieties: ['Indra (Syngenta)', 'California Wonder', 'Tanvi', 'Bombi (Yellow/Red)'],
    growingSeason: 'May to October in open field and polyhouse',
    harvestWindow: 'July to November',
    about:
      'Famous green vegetable of the mid-hills with strong demand in Delhi and Chandigarh mandis. Thrips and Anthracnose are principal yield limiting factors.',
    diseases: [
      {
        name: 'Anthracnose / Fruit Rot',
        scientificName: 'Colletotrichum capsici',
        symptoms: 'Circular sunken lesions on pods with concentric rings of dark spore masses.',
        preventiveTiming: 'Flowering and early fruit formation.',
        recommendedCure: {
          chemicalSalt: 'Azoxystrobin 18.2% + Difenoconazole 11.4% SC',
          popularBrands: ['Amistar Top (Syngenta)'],
          dosagePer200L: '200 ml per 200 Litres',
          phiDays: 7,
        },
      },
      {
        name: 'Chilli Thrips & Mites (Murda Leaf Curl)',
        scientificName: 'Scirtothrips dorsalis / Polyphagotarsonemus latus',
        symptoms: 'Leaves curl upward or downward like boats, brittle thickening, stunted canopy.',
        preventiveTiming: 'Early vegetative and budding stage.',
        recommendedCure: {
          chemicalSalt: 'Fipronil 5% SC or Diafenthiuron 50% WP',
          popularBrands: ['Regent', 'Pegasus (Syngenta)'],
          dosagePer200L: '200 ml (Regent) or 200 g (Pegasus) per 200 Litres',
          phiDays: 7,
        },
      },
    ],
    nutritionalAdvisory: 'Micro-nutrient cocktail sprays (Zinc + Boron + Magnesium) prevent blossom drop and misshapen fruit.',
  },
  {
    id: 'crop-garlic',
    commonName: 'Garlic (Karsog & Giri Valley)',
    hindiName: 'लहसुन',
    botanicalName: 'Allium sativum',
    category: 'HERB_SPICE',
    icon: '🧄',
    isPerennial: false,
    optimalElevation: '800m - 2,000m MASL (Mandi Karsog, Sirmour, Solan)',
    temperatureRange: '12°C to 25°C',
    soilRequirements: 'Loose, friable sandy loam with excellent drainage, pH 6.2 - 7.2',
    waterRequirement: 'Moderate; stop irrigation 15 days before bulb lifting',
    varieties: ['G-41', 'G-50', 'Himachal Local Snow White', 'Yamuna Safed'],
    growingSeason: 'Rabi sowing in October-November; summer harvest in May-June',
    harvestWindow: 'May 1 to June 15',
    about:
      'Himachal garlic commands high prices across South Indian markets due to high pungent allicin content and large white cloves. Purple Blotch is the main disease.',
    diseases: [
      {
        name: 'Purple Blotch',
        scientificName: 'Alternaria porri',
        symptoms: 'Small water-soaked lesions that turn purplish-brown with yellow halo, causing foliage collapse.',
        preventiveTiming: '60 days after sowing or first sign of leaf spots.',
        recommendedCure: {
          chemicalSalt: 'Tebuconazole 50% + Trifloxystrobin 25% WG',
          popularBrands: ['Nativo (Bayer)'],
          dosagePer200L: '120 g per 200 Litres',
          phiDays: 14,
        },
      },
      {
        name: 'Onion / Garlic Thrips',
        scientificName: 'Thrips tabaci',
        symptoms: 'Silvery white blotches and streaks on leaves with distorted twisted tips.',
        preventiveTiming: 'February-March warming.',
        recommendedCure: {
          chemicalSalt: 'Acetamiprid 20% SP',
          popularBrands: ['Pride', 'Manik'],
          dosagePer200L: '40 g to 50 g per 200 Litres',
          phiDays: 10,
        },
      },
    ],
    nutritionalAdvisory: 'Apply Sulphur (Bentonite Sulphur 90%) 10 kg/bigha at planting to boost pungency and bulb firmness.',
  },
];

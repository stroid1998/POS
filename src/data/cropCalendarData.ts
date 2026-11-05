import { AgroClimaticZone, MasterCrop, WeatherDayForecast, ScheduledTask } from '../types/cropCalendar';

export const AGRO_CLIMATIC_ZONES: AgroClimaticZone[] = [
  {
    id: 'WESTERN_HIMALAYAN_TEMPERATE',
    name: 'Western Himalayan Temperate (HP / J&K / UK)',
    states: ['Himachal Pradesh', 'Jammu & Kashmir', 'Uttarakhand'],
    description: 'High altitude temperate zone with high winter chilling, frost risk, and monsoon wet spells.',
    elevationRange: '1,500m - 2,900m MASL',
    typicalSeasonality: 'Winter Dormancy (Dec-Feb), Spring Bloom (Apr-May), Summer Harvest (Jul-Sep)',
  },
  {
    id: 'EASTERN_HIMALAYAN_HUMID',
    name: 'Eastern Himalayan & Brahmaputra Valley (Assam / NE)',
    states: ['Assam', 'Meghalaya', 'Arunachal Pradesh', 'Sikkim'],
    description: 'Humid sub-tropical climate with heavy monsoon rainfall, acidic alluvial soils, and year-round vegetative activity.',
    elevationRange: '50m - 800m MASL',
    typicalSeasonality: 'Pre-monsoon flush (Mar-Apr), Heavy monsoon flushes (Jun-Aug), Winter pruning (Dec-Jan)',
  },
  {
    id: 'DECCAN_SEMI_ARID',
    name: 'Deccan Semi-Arid Tropics (MH / KA)',
    states: ['Maharashtra', 'Karnataka'],
    description: 'Semi-arid tropical belt with black cotton soils, canal/drip irrigation reliance, and high solar radiation.',
    elevationRange: '300m - 800m MASL',
    typicalSeasonality: 'Kharif (Jun-Oct), Rabi (Oct-Feb), Summer (Mar-May)',
  },
];

export const MASTER_CROPS: MasterCrop[] = [
  // 1. APPLE (Himachal Temperate)
  {
    id: 'crop-apple',
    commonName: 'Apple',
    hindiName: 'सेब (Malus domestica)',
    botanicalName: 'Malus domestica',
    category: 'FRUIT',
    isPerennial: true,
    icon: '🍎',
    applicableZones: ['WESTERN_HIMALAYAN_TEMPERATE'],
    varieties: ['Royal Delicious', 'Red Velox', 'Dark Baron Gala', 'Jeromine', 'Golden Delicious'],
    optimalElevation: '1,800m - 2,800m',
    temperatureRange: '-5°C to 26°C',
    plantingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [1, 2], // Rootstock planting / graft benching in Dormancy
      EASTERN_HIMALAYAN_HUMID: [],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    growingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [3, 4, 5, 6], // Bud burst, flowering, fruit set, walnut stage
      EASTERN_HIMALAYAN_HUMID: [],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    harvestMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [7, 8, 9, 10], // Early Gala in July -> Royal peak in Aug-Sep -> Kinnaur in Oct
      EASTERN_HIMALAYAN_HUMID: [],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    priceTrends: [
      { monthIndex: 1, monthName: 'Jan', estimatedPricePerUnit: 3400, unitLabel: '20kg Box', trend: 'PEAK', percentageVsBase: 42, mandiBenchmark: 'CA Cold Storage Outflow (Delhi/Dhalli)' },
      { monthIndex: 2, monthName: 'Feb', estimatedPricePerUnit: 3600, unitLabel: '20kg Box', trend: 'PEAK', percentageVsBase: 50, mandiBenchmark: 'Ex-Cold Store Premium Spur' },
      { monthIndex: 3, monthName: 'Mar', estimatedPricePerUnit: 3500, unitLabel: '20kg Box', trend: 'PEAK', percentageVsBase: 45, mandiBenchmark: 'Final CA Stock Clear-out' },
      { monthIndex: 4, monthName: 'Apr', estimatedPricePerUnit: 3200, unitLabel: '20kg Box', trend: 'ABOVE_AVG', percentageVsBase: 33, mandiBenchmark: 'Imported / Off-season trade' },
      { monthIndex: 5, monthName: 'May', estimatedPricePerUnit: 3000, unitLabel: '20kg Box', trend: 'ABOVE_AVG', percentageVsBase: 25, mandiBenchmark: 'Low domestic supply' },
      { monthIndex: 6, monthName: 'Jun', estimatedPricePerUnit: 2800, unitLabel: '20kg Box', trend: 'AVERAGE', percentageVsBase: 16, mandiBenchmark: 'Pre-harvest contract bookings' },
      { monthIndex: 7, monthName: 'Jul', estimatedPricePerUnit: 2500, unitLabel: '20kg Box', trend: 'AVERAGE', percentageVsBase: 4, mandiBenchmark: 'Early varieties arrival (Gala, Tydeman)' },
      { monthIndex: 8, monthName: 'Aug', estimatedPricePerUnit: 2100, unitLabel: '20kg Box', trend: 'LOW', percentageVsBase: -12, mandiBenchmark: 'Peak Season Flood (Shimla / Theog Mandi)' },
      { monthIndex: 9, monthName: 'Sep', estimatedPricePerUnit: 1900, unitLabel: '20kg Box', trend: 'BOTTOM', percentageVsBase: -21, mandiBenchmark: 'Glut arrivals at Parwanoo & Azadpur' },
      { monthIndex: 10, monthName: 'Oct', estimatedPricePerUnit: 2600, unitLabel: '20kg Box', trend: 'ABOVE_AVG', percentageVsBase: 8, mandiBenchmark: 'High altitude Kinnaur harvest' },
      { monthIndex: 11, monthName: 'Nov', estimatedPricePerUnit: 2900, unitLabel: '20kg Box', trend: 'ABOVE_AVG', percentageVsBase: 21, mandiBenchmark: 'Diwali festive demand uplift' },
      { monthIndex: 12, monthName: 'Dec', estimatedPricePerUnit: 3200, unitLabel: '20kg Box', trend: 'PEAK', percentageVsBase: 33, mandiBenchmark: 'Controlled Atmosphere (CA) storage entry' },
    ],
    stagesByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [
        {
          stageKey: 'DORMANCY',
          name: 'Winter Dormancy & Chilling',
          startMonth: 12,
          startDay: 1,
          durationDays: 85,
          colorHex: '#64748b',
          badgeBg: 'bg-slate-100',
          badgeText: 'text-slate-800',
          keyActivities: ['Winter pruning', 'Basal FYM + NPK incorporation', 'TSO / HMO tree spray oil'],
          recommendedSpraysOrNutrients: [
            { productName: 'Tree Spray Oil (HMO)', saltName: 'Horticultural Mineral Oil', dosagePer200L: '4 Litres', purpose: 'Smothers San Jose Scale & overwintering mite eggs' },
            { productName: 'Copper Oxychloride 50% WP', saltName: 'COC 50% WP', dosagePer200L: '600 gm', purpose: 'Winter sanitation against Canker' }
          ]
        },
        {
          stageKey: 'ESTABLISHMENT',
          name: 'Silver Tip & Green Tip',
          startMonth: 3,
          startDay: 1,
          durationDays: 30,
          colorHex: '#10b981',
          badgeBg: 'bg-emerald-100',
          badgeText: 'text-emerald-800',
          keyActivities: ['Scab primary protectant spray', 'Bud-break activation', 'Micronutrient application'],
          recommendedSpraysOrNutrients: [
            { productName: 'Dodine 65% WP', saltName: 'Dodine 65% WP', dosagePer200L: '150 gm', purpose: 'Primary Apple Scab preventive' },
            { productName: 'Captan 50% WP', saltName: 'Captan 50% WP', dosagePer200L: '600 gm', purpose: 'Broad-spectrum contact protective barrier' }
          ]
        },
        {
          stageKey: 'FLOWERING_FRUIT_SET',
          name: 'Pink Bud & Petal Fall',
          startMonth: 4,
          startDay: 1,
          durationDays: 45,
          colorHex: '#f59e0b',
          badgeBg: 'bg-amber-100',
          badgeText: 'text-amber-800',
          keyActivities: ['Pollinator protection (no harsh insecticides)', 'Boron foliar spray', 'Curative systemic fungicide'],
          recommendedSpraysOrNutrients: [
            { productName: 'Nativo 75 WG', saltName: 'Tebuconazole 50% + Trifloxystrobin 25%', dosagePer200L: '80 gm', phiDays: 21, purpose: 'Scab + Powdery Mildew control' },
            { productName: 'Solubor Boron 20%', saltName: 'Disodium Octaborate Tetrahydrate', dosagePer200L: '200 gm', purpose: 'Pollen tube germination & fruit set' }
          ]
        },
        {
          stageKey: 'VEGETATIVE',
          name: 'Fruit Growth & Walnut Stage',
          startMonth: 5,
          startDay: 16,
          durationDays: 60,
          colorHex: '#3b82f6',
          badgeBg: 'bg-blue-100',
          badgeText: 'text-blue-800',
          keyActivities: ['Fruit thinning', 'Calcium nitrate foliar sprays', 'Miticide spray for European Red Mite'],
          recommendedSpraysOrNutrients: [
            { productName: 'Water Soluble Calcium Nitrate', saltName: 'Ca(NO3)2 + Boron', dosagePer200L: '1 kg', purpose: 'Prevents Bitter Pit & fruit corking' },
            { productName: 'Magister / Maiden Miticide', saltName: 'Fenpyroximate 5% EC', dosagePer200L: '200 ml', phiDays: 14, purpose: 'European Red Mite eradication' }
          ]
        },
        {
          stageKey: 'HARVEST_WINDOW',
          name: 'Fruit Sizing, Color & Harvest',
          startMonth: 7,
          startDay: 16,
          durationDays: 60,
          colorHex: '#ea580c',
          badgeBg: 'bg-orange-100',
          badgeText: 'text-orange-800',
          keyActivities: ['Grading, picking in 20kg boxes', 'Cold chain dispatch', 'Mandi Arhtiya settlements'],
          recommendedSpraysOrNutrients: [
            { productName: 'Potassium Nitrate 00:00:50', saltName: 'Potassium Sulphate (SOP)', dosagePer200L: '1 kg', purpose: 'Promotes anthocyanin red skin pigment' }
          ]
        }
      ],
      EASTERN_HIMALAYAN_HUMID: [],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: []
    }
  },

  // 2. TEA (Assam Humid Sub-Tropical)
  {
    id: 'crop-tea',
    commonName: 'Tea',
    hindiName: 'चाय (Camellia sinensis)',
    botanicalName: 'Camellia sinensis',
    category: 'PLANTATION',
    isPerennial: true,
    icon: '🍵',
    applicableZones: ['EASTERN_HIMALAYAN_HUMID'],
    varieties: ['Assamica', 'TV-1', 'TV-20', 'S.3A/3', 'Tocklai Clones'],
    optimalElevation: '50m - 600m',
    temperatureRange: '15°C to 35°C',
    plantingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [],
      EASTERN_HIMALAYAN_HUMID: [10, 11, 12], // Autumn young bush infilling / nursery planting
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    growingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [],
      EASTERN_HIMALAYAN_HUMID: [1, 2, 3], // Early vegetative flushing & skiffing
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    harvestMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [],
      EASTERN_HIMALAYAN_HUMID: [3, 4, 5, 6, 7, 8, 9, 10], // First Flush (Mar-Apr) -> Second Flush (May-Jun) -> Monsoon Teas (Jul-Oct)
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    priceTrends: [
      { monthIndex: 1, monthName: 'Jan', estimatedPricePerUnit: 210, unitLabel: 'kg (Made Tea)', trend: 'LOW', percentageVsBase: -15, mandiBenchmark: 'Winter Dormant Auction' },
      { monthIndex: 2, monthName: 'Feb', estimatedPricePerUnit: 220, unitLabel: 'kg (Made Tea)', trend: 'LOW', percentageVsBase: -10, mandiBenchmark: 'Guwahati Auction Reserve' },
      { monthIndex: 3, monthName: 'Mar', estimatedPricePerUnit: 380, unitLabel: 'kg (Made Tea)', trend: 'PEAK', percentageVsBase: 55, mandiBenchmark: 'First Flush Premium Golden Tips' },
      { monthIndex: 4, monthName: 'Apr', estimatedPricePerUnit: 360, unitLabel: 'kg (Made Tea)', trend: 'PEAK', percentageVsBase: 46, mandiBenchmark: 'Early Spring Orthodox Demand' },
      { monthIndex: 5, monthName: 'May', estimatedPricePerUnit: 340, unitLabel: 'kg (Made Tea)', trend: 'ABOVE_AVG', percentageVsBase: 38, mandiBenchmark: 'Second Flush Muscatel Arrival' },
      { monthIndex: 6, monthName: 'Jun', estimatedPricePerUnit: 320, unitLabel: 'kg (Made Tea)', trend: 'ABOVE_AVG', percentageVsBase: 30, mandiBenchmark: 'CTC High Grown Export' },
      { monthIndex: 7, monthName: 'Jul', estimatedPricePerUnit: 240, unitLabel: 'kg (Made Tea)', trend: 'AVERAGE', percentageVsBase: -2, mandiBenchmark: 'Heavy Rain Teas Volume Inflow' },
      { monthIndex: 8, monthName: 'Aug', estimatedPricePerUnit: 220, unitLabel: 'kg (Made Tea)', trend: 'LOW', percentageVsBase: -10, mandiBenchmark: 'Monsoon Volume Peak' },
      { monthIndex: 9, monthName: 'Sep', estimatedPricePerUnit: 260, unitLabel: 'kg (Made Tea)', trend: 'AVERAGE', percentageVsBase: 6, mandiBenchmark: 'Autumn Flush Begins' },
      { monthIndex: 10, monthName: 'Oct', estimatedPricePerUnit: 290, unitLabel: 'kg (Made Tea)', trend: 'ABOVE_AVG', percentageVsBase: 18, mandiBenchmark: 'Festive Pre-Diwali Blending' },
      { monthIndex: 11, monthName: 'Nov', estimatedPricePerUnit: 270, unitLabel: 'kg (Made Tea)', trend: 'AVERAGE', percentageVsBase: 10, mandiBenchmark: 'Final Auction Lots' },
      { monthIndex: 12, monthName: 'Dec', estimatedPricePerUnit: 230, unitLabel: 'kg (Made Tea)', trend: 'LOW', percentageVsBase: -6, mandiBenchmark: 'Factory Winter Shutdown' },
    ],
    stagesByZone: {
      EASTERN_HIMALAYAN_HUMID: [
        {
          stageKey: 'DORMANCY',
          name: 'Cold Weather Pruning & Skiffing',
          startMonth: 12,
          startDay: 1,
          durationDays: 75,
          colorHex: '#64748b',
          badgeBg: 'bg-slate-100',
          badgeText: 'text-slate-800',
          keyActivities: ['Light pruning (LP) or Deep Skiffing', 'Cleaning bush frame', 'Winter wash with lime sulphur'],
          recommendedSpraysOrNutrients: [
            { productName: 'Lime Sulphur Wash', saltName: 'Calcium Polysulfide', dosagePer200L: '5 Litres', purpose: 'Eliminates scale insects and lichen' }
          ]
        },
        {
          stageKey: 'ESTABLISHMENT',
          name: 'Spring First Flush (Tippy Teas)',
          startMonth: 3,
          startDay: 1,
          durationDays: 45,
          colorHex: '#10b981',
          badgeBg: 'bg-emerald-100',
          badgeText: 'text-emerald-800',
          keyActivities: ['First tender two-leaves-and-a-bud plucking', 'Tipping', 'Basal Urea + MOP broadcasting'],
          recommendedSpraysOrNutrients: [
            { productName: 'Urea (46% N) + Zinc Sulphate', saltName: 'Zinc EDTA 12%', dosagePer200L: '200 gm', purpose: 'Quick spring flush vegetative push' }
          ]
        },
        {
          stageKey: 'FLOWERING_FRUIT_SET',
          name: 'Second Flush (Muscatel / Malty)',
          startMonth: 5,
          startDay: 1,
          durationDays: 45,
          colorHex: '#f59e0b',
          badgeBg: 'bg-amber-100',
          badgeText: 'text-amber-800',
          keyActivities: ['Premium quality golden tip harvesting', 'Helopeltis (tea mosquito bug) monitoring'],
          recommendedSpraysOrNutrients: [
            { productName: 'Thiamethoxam 25% WG', saltName: 'Thiamethoxam', dosagePer200L: '100 gm', phiDays: 7, purpose: 'Helopeltis (Tea Mosquito Bug) prevention' }
          ]
        },
        {
          stageKey: 'VEGETATIVE',
          name: 'Monsoon Flush Plucking (Rain Teas)',
          startMonth: 6,
          startDay: 16,
          durationDays: 75,
          colorHex: '#3b82f6',
          badgeBg: 'bg-blue-100',
          badgeText: 'text-blue-800',
          keyActivities: ['Heavy volume plucking cycles (every 6-8 days)', 'Red spider mite spray', 'Drainage maintenance'],
          recommendedSpraysOrNutrients: [
            { productName: 'Spiromesifen 22.9% SC', saltName: 'Spiromesifen', dosagePer200L: '100 ml', phiDays: 7, purpose: 'Red Spider Mite eradication' },
            { productName: 'Copper Oxychloride', saltName: 'COC 50% WP', dosagePer200L: '500 gm', purpose: 'Blister blight fungal suppression' }
          ]
        },
        {
          stageKey: 'HARVEST_WINDOW',
          name: 'Autumn Flush & Bush Resting',
          startMonth: 9,
          startDay: 1,
          durationDays: 75,
          colorHex: '#ea580c',
          badgeBg: 'bg-orange-100',
          badgeText: 'text-orange-800',
          keyActivities: ['Final autumn plucking rounds', 'Carbohydrate reserve buildup in rootstock'],
          recommendedSpraysOrNutrients: [
            { productName: 'Potassium Schoenite / SOP', saltName: 'Potassium Magnesium Sulphate', dosagePer200L: '1 kg', purpose: 'Winter hardiness fortification' }
          ]
        }
      ],
      WESTERN_HIMALAYAN_TEMPERATE: [],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: []
    }
  },

  // 3. CAPSICUM (Polyhouse & Open Field)
  {
    id: 'crop-capsicum',
    commonName: 'Capsicum (Shimla Mirch)',
    hindiName: 'शिमला मिर्च (Capsicum annuum)',
    botanicalName: 'Capsicum annuum var. grossum',
    category: 'VEGETABLE',
    isPerennial: false,
    icon: '🫑',
    applicableZones: ['WESTERN_HIMALAYAN_TEMPERATE', 'EASTERN_HIMALAYAN_HUMID'],
    varieties: ['Syngenta Indra', 'Seminis Asha', 'Nunhems Orobelle (Yellow)', 'Bomby (Red)'],
    optimalElevation: '1,200m - 2,200m',
    temperatureRange: '18°C to 28°C',
    plantingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [3, 4], // Nursery in Mar, transplant in Apr
      EASTERN_HIMALAYAN_HUMID: [9, 10],   // Post-monsoon winter sowing
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    growingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [5, 6],
      EASTERN_HIMALAYAN_HUMID: [11, 12],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    harvestMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [7, 8, 9, 10], // Off-season peak when plains cannot produce
      EASTERN_HIMALAYAN_HUMID: [1, 2, 3],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    priceTrends: [
      { monthIndex: 1, monthName: 'Jan', estimatedPricePerUnit: 25, unitLabel: 'kg', trend: 'LOW', percentageVsBase: -28, mandiBenchmark: 'Plains Winter Glut in Delhi' },
      { monthIndex: 2, monthName: 'Feb', estimatedPricePerUnit: 28, unitLabel: 'kg', trend: 'LOW', percentageVsBase: -20, mandiBenchmark: 'High Supply from Punjab/Haryana' },
      { monthIndex: 3, monthName: 'Mar', estimatedPricePerUnit: 35, unitLabel: 'kg', trend: 'AVERAGE', percentageVsBase: 0, mandiBenchmark: 'Transition month' },
      { monthIndex: 4, monthName: 'Apr', estimatedPricePerUnit: 42, unitLabel: 'kg', trend: 'ABOVE_AVG', percentageVsBase: 20, mandiBenchmark: 'Heat starts burning open field plains' },
      { monthIndex: 5, monthName: 'May', estimatedPricePerUnit: 55, unitLabel: 'kg', trend: 'PEAK', percentageVsBase: 57, mandiBenchmark: 'Severe scarcity in North Indian plains' },
      { monthIndex: 6, monthName: 'Jun', estimatedPricePerUnit: 68, unitLabel: 'kg', trend: 'PEAK', percentageVsBase: 94, mandiBenchmark: 'Peak Summer Off-Season Demand' },
      { monthIndex: 7, monthName: 'Jul', estimatedPricePerUnit: 62, unitLabel: 'kg', trend: 'PEAK', percentageVsBase: 77, mandiBenchmark: 'HP Hill Capsicum dominating Azadpur Mandi' },
      { monthIndex: 8, monthName: 'Aug', estimatedPricePerUnit: 52, unitLabel: 'kg', trend: 'ABOVE_AVG', percentageVsBase: 48, mandiBenchmark: 'High Rain Season Supply' },
      { monthIndex: 9, monthName: 'Sep', estimatedPricePerUnit: 40, unitLabel: 'kg', trend: 'AVERAGE', percentageVsBase: 14, mandiBenchmark: 'Stable mountain supply' },
      { monthIndex: 10, monthName: 'Oct', estimatedPricePerUnit: 32, unitLabel: 'kg', trend: 'LOW', percentageVsBase: -8, mandiBenchmark: 'Plains early sowing enters market' },
      { monthIndex: 11, monthName: 'Nov', estimatedPricePerUnit: 26, unitLabel: 'kg', trend: 'LOW', percentageVsBase: -25, mandiBenchmark: 'Winter crop arrival' },
      { monthIndex: 12, monthName: 'Dec', estimatedPricePerUnit: 24, unitLabel: 'kg', trend: 'BOTTOM', percentageVsBase: -31, mandiBenchmark: 'Abundant supply from polyhouses & plains' },
    ],
    stagesByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [
        {
          stageKey: 'PROPAGATION',
          name: 'Pro-tray Seedling Nursery',
          startMonth: 3,
          startDay: 1,
          durationDays: 35,
          colorHex: '#a855f7',
          badgeBg: 'bg-purple-100',
          badgeText: 'text-purple-800',
          keyActivities: ['Coco-peat germination trays', 'Damping-off fungicide drench', 'Trichoderma inoculation'],
          recommendedSpraysOrNutrients: [
            { productName: 'Metalaxyl + Mancozeb (Ridomil MZ)', saltName: 'Metalaxyl 8% + Mancozeb 64%', dosagePer200L: '500 gm', purpose: 'Prevents nursery damping-off' }
          ]
        },
        {
          stageKey: 'ESTABLISHMENT',
          name: 'Transplanting & Rooting',
          startMonth: 4,
          startDay: 5,
          durationDays: 25,
          colorHex: '#10b981',
          badgeBg: 'bg-emerald-100',
          badgeText: 'text-emerald-800',
          keyActivities: ['Silver-black mulch laying', 'Drip fertigation with 12:61:00 (MAP)', 'Humic acid drench'],
          recommendedSpraysOrNutrients: [
            { productName: 'Mono Ammonium Phosphate (12:61:00)', saltName: 'MAP WSF', dosagePer200L: '1 kg', purpose: 'Explosive root development' }
          ]
        },
        {
          stageKey: 'VEGETATIVE',
          name: 'Trellising & Vegetative Canopy',
          startMonth: 5,
          startDay: 1,
          durationDays: 35,
          colorHex: '#3b82f6',
          badgeBg: 'bg-blue-100',
          badgeText: 'text-blue-800',
          keyActivities: ['Two-leader pruning and nylon twine trellising', 'Thrips & Broad Mite monitoring'],
          recommendedSpraysOrNutrients: [
            { productName: 'Spinetoram 11.7% SC (Delegate)', saltName: 'Spinetoram', dosagePer200L: '180 ml', phiDays: 3, purpose: 'Thrips and leaf miner control' }
          ]
        },
        {
          stageKey: 'FLOWERING_FRUIT_SET',
          name: 'First Fruit Sizing & Bloom',
          startMonth: 6,
          startDay: 5,
          durationDays: 30,
          colorHex: '#f59e0b',
          badgeBg: 'bg-amber-100',
          badgeText: 'text-amber-800',
          keyActivities: ['Calcium Chelate spray (prevents Blossom End Rot)', 'Pollination vibration'],
          recommendedSpraysOrNutrients: [
            { productName: 'Chelated Calcium EDTA 10%', saltName: 'Ca-EDTA', dosagePer200L: '200 gm', purpose: 'Zero Blossom End Rot (BER) protection' }
          ]
        },
        {
          stageKey: 'HARVEST_WINDOW',
          name: 'Continuous Harvesting Cycles',
          startMonth: 7,
          startDay: 5,
          durationDays: 90,
          colorHex: '#ea580c',
          badgeBg: 'bg-orange-100',
          badgeText: 'text-orange-800',
          keyActivities: ['Weekly pickings (300-500 kg per polyhouse)', 'Strict PHI tracking before picking days'],
          recommendedSpraysOrNutrients: [
            { productName: 'Azoxystrobin + Difenoconazole', saltName: 'Amistar Top', dosagePer200L: '200 ml', phiDays: 5, purpose: 'Powdery mildew & anthracnose protection' }
          ]
        }
      ],
      EASTERN_HIMALAYAN_HUMID: [],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: []
    }
  },

  // 4. ARECA NUT / BETEL NUT (Assam / Coastal)
  {
    id: 'crop-arecanut',
    commonName: 'Areca Nut (Tamul / Supari)',
    hindiName: 'सुपारी / तमूल (Areca catechu)',
    botanicalName: 'Areca catechu',
    category: 'PLANTATION',
    isPerennial: true,
    icon: '🌴',
    applicableZones: ['EASTERN_HIMALAYAN_HUMID'],
    varieties: ['Kahikuchi', 'Mangala', 'Mohitnagar', 'Sumangala'],
    optimalElevation: '50m - 750m',
    temperatureRange: '14°C to 36°C',
    plantingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [],
      EASTERN_HIMALAYAN_HUMID: [5, 6], // Monsoon seedling field planting
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    growingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [],
      EASTERN_HIMALAYAN_HUMID: [7, 8],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    harvestMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [],
      EASTERN_HIMALAYAN_HUMID: [9, 10, 11, 12, 1], // Extended winter picking
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    priceTrends: [
      { monthIndex: 1, monthName: 'Jan', estimatedPricePerUnit: 440, unitLabel: 'kg (Dry Chali)', trend: 'AVERAGE', percentageVsBase: 2, mandiBenchmark: 'Local Guwahati Wholesale' },
      { monthIndex: 2, monthName: 'Feb', estimatedPricePerUnit: 470, unitLabel: 'kg (Dry Chali)', trend: 'ABOVE_AVG', percentageVsBase: 9, mandiBenchmark: 'Post-Harvest Cured Stock' },
      { monthIndex: 3, monthName: 'Mar', estimatedPricePerUnit: 520, unitLabel: 'kg (Dry Chali)', trend: 'PEAK', percentageVsBase: 20, mandiBenchmark: 'Off-Season High Value Demand' },
      { monthIndex: 4, monthName: 'Apr', estimatedPricePerUnit: 550, unitLabel: 'kg (Dry Chali)', trend: 'PEAK', percentageVsBase: 27, mandiBenchmark: 'Bihu Festival Surge' },
      { monthIndex: 5, monthName: 'May', estimatedPricePerUnit: 510, unitLabel: 'kg (Dry Chali)', trend: 'ABOVE_AVG', percentageVsBase: 18, mandiBenchmark: 'Stable Inter-state Trade' },
      { monthIndex: 6, monthName: 'Jun', estimatedPricePerUnit: 460, unitLabel: 'kg (Dry Chali)', trend: 'AVERAGE', percentageVsBase: 7, mandiBenchmark: 'Pre-Monsoon Regular Rate' },
      { monthIndex: 7, monthName: 'Jul', estimatedPricePerUnit: 430, unitLabel: 'kg (Dry Chali)', trend: 'AVERAGE', percentageVsBase: 0, mandiBenchmark: 'Monsoon Slower Movement' },
      { monthIndex: 8, monthName: 'Aug', estimatedPricePerUnit: 400, unitLabel: 'kg (Dry Chali)', trend: 'LOW', percentageVsBase: -7, mandiBenchmark: 'Drying difficulties in rains' },
      { monthIndex: 9, monthName: 'Sep', estimatedPricePerUnit: 390, unitLabel: 'kg (Dry Chali)', trend: 'LOW', percentageVsBase: -9, mandiBenchmark: 'Early Green Tamul Arrivals' },
      { monthIndex: 10, monthName: 'Oct', estimatedPricePerUnit: 410, unitLabel: 'kg (Dry Chali)', trend: 'AVERAGE', percentageVsBase: -4, mandiBenchmark: 'Pooja Festive Consumption' },
      { monthIndex: 11, monthName: 'Nov', estimatedPricePerUnit: 430, unitLabel: 'kg (Dry Chali)', trend: 'AVERAGE', percentageVsBase: 0, mandiBenchmark: 'Main Winter Harvest Starts' },
      { monthIndex: 12, monthName: 'Dec', estimatedPricePerUnit: 420, unitLabel: 'kg (Dry Chali)', trend: 'AVERAGE', percentageVsBase: -2, mandiBenchmark: 'Heavy Fresh Arrival Pressure' },
    ],
    stagesByZone: {
      EASTERN_HIMALAYAN_HUMID: [
        {
          stageKey: 'FLOWERING_FRUIT_SET',
          name: 'Inflorescence Emergence & Flowering',
          startMonth: 2,
          startDay: 1,
          durationDays: 60,
          colorHex: '#f59e0b',
          badgeBg: 'bg-amber-100',
          badgeText: 'text-amber-800',
          keyActivities: ['Irrigation during dry spell', 'Foliar Boron spray for button shedding control'],
          recommendedSpraysOrNutrients: [
            { productName: 'Solubor Boron 20%', saltName: 'Disodium Octaborate', dosagePer200L: '200 gm', purpose: 'Prevents nut cracking & button shedding' }
          ]
        },
        {
          stageKey: 'VEGETATIVE',
          name: 'Monsoon Fruit Swelling & Mahali Spray',
          startMonth: 5,
          startDay: 1,
          durationDays: 90,
          colorHex: '#3b82f6',
          badgeBg: 'bg-blue-100',
          badgeText: 'text-blue-800',
          keyActivities: ['Pre-monsoon 1% Bordeaux mixture bunch spray', 'Preventing Mahali / Fruit Rot (Koleroga)'],
          recommendedSpraysOrNutrients: [
            { productName: 'Bordeaux Mixture 1%', saltName: 'Copper Sulphate + Slaked Lime', dosagePer200L: '2 kg', purpose: 'Critical protection against Mahali fruit rot' }
          ]
        },
        {
          stageKey: 'HARVEST_WINDOW',
          name: 'Green & Ripe Nut Harvesting',
          startMonth: 9,
          startDay: 1,
          durationDays: 90,
          colorHex: '#ea580c',
          badgeBg: 'bg-orange-100',
          badgeText: 'text-orange-800',
          keyActivities: ['Climbing harvesting rounds', 'Fermentation / sun-drying on bamboo mats'],
          recommendedSpraysOrNutrients: []
        }
      ],
      WESTERN_HIMALAYAN_TEMPERATE: [],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: []
    }
  },

  // 5. GINGER & TURMERIC (Herbs & Spices)
  {
    id: 'crop-ginger-turmeric',
    commonName: 'Ginger & Turmeric',
    hindiName: 'अदरक और हल्दी (Zingiber officinale)',
    botanicalName: 'Zingiber officinale / Curcuma longa',
    category: 'HERB_SPICE',
    isPerennial: false,
    icon: '🫚',
    applicableZones: ['EASTERN_HIMALAYAN_HUMID', 'WESTERN_HIMALAYAN_TEMPERATE'],
    varieties: ['Nadia (Assam)', 'Meghalaya Lakadong', 'Himachal Giri', 'IISR Varada'],
    optimalElevation: '300m - 1,500m',
    temperatureRange: '18°C to 32°C',
    plantingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [4, 5],
      EASTERN_HIMALAYAN_HUMID: [3, 4], // Pre-monsoon rhizome planting
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    growingMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [6, 7, 8, 9],
      EASTERN_HIMALAYAN_HUMID: [5, 6, 7, 8, 9, 10],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    harvestMonthsByZone: {
      WESTERN_HIMALAYAN_TEMPERATE: [10, 11],
      EASTERN_HIMALAYAN_HUMID: [11, 12, 1], // Digging rhizomes in winter
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: [],
    },
    priceTrends: [
      { monthIndex: 1, monthName: 'Jan', estimatedPricePerUnit: 52, unitLabel: 'kg (Fresh Green)', trend: 'AVERAGE', percentageVsBase: -5, mandiBenchmark: 'Assam / Shillong Mandi' },
      { monthIndex: 2, monthName: 'Feb', estimatedPricePerUnit: 58, unitLabel: 'kg (Fresh Green)', trend: 'AVERAGE', percentageVsBase: 5, mandiBenchmark: 'Seed Rhizome Booking' },
      { monthIndex: 3, monthName: 'Mar', estimatedPricePerUnit: 72, unitLabel: 'kg (Fresh Green)', trend: 'PEAK', percentageVsBase: 30, mandiBenchmark: 'Planting Material Shortage' },
      { monthIndex: 4, monthName: 'Apr', estimatedPricePerUnit: 78, unitLabel: 'kg (Fresh Green)', trend: 'PEAK', percentageVsBase: 41, mandiBenchmark: 'Peak Sowing Season Spike' },
      { monthIndex: 5, monthName: 'May', estimatedPricePerUnit: 65, unitLabel: 'kg (Fresh Green)', trend: 'ABOVE_AVG', percentageVsBase: 18, mandiBenchmark: 'Post-planting Normalization' },
      { monthIndex: 6, monthName: 'Jun', estimatedPricePerUnit: 60, unitLabel: 'kg (Fresh Green)', trend: 'AVERAGE', percentageVsBase: 9, mandiBenchmark: 'Inter-state Transport' },
      { monthIndex: 7, monthName: 'Jul', estimatedPricePerUnit: 55, unitLabel: 'kg (Fresh Green)', trend: 'AVERAGE', percentageVsBase: 0, mandiBenchmark: 'Steady Monsoon Trade' },
      { monthIndex: 8, monthName: 'Aug', estimatedPricePerUnit: 50, unitLabel: 'kg (Fresh Green)', trend: 'LOW', percentageVsBase: -9, mandiBenchmark: 'Early Green Digging' },
      { monthIndex: 9, monthName: 'Sep', estimatedPricePerUnit: 48, unitLabel: 'kg (Fresh Green)', trend: 'LOW', percentageVsBase: -12, mandiBenchmark: 'Vegetable Market Inflow' },
      { monthIndex: 10, monthName: 'Oct', estimatedPricePerUnit: 45, unitLabel: 'kg (Fresh Green)', trend: 'BOTTOM', percentageVsBase: -18, mandiBenchmark: 'Start of Main Harvest Glut' },
      { monthIndex: 11, monthName: 'Nov', estimatedPricePerUnit: 42, unitLabel: 'kg (Fresh Green)', trend: 'BOTTOM', percentageVsBase: -23, mandiBenchmark: 'Peak Harvest Depressed Prices' },
      { monthIndex: 12, monthName: 'Dec', estimatedPricePerUnit: 48, unitLabel: 'kg (Fresh Green)', trend: 'LOW', percentageVsBase: -12, mandiBenchmark: 'Export to Mainland Mandis' },
    ],
    stagesByZone: {
      EASTERN_HIMALAYAN_HUMID: [
        {
          stageKey: 'PROPAGATION',
          name: 'Rhizome Selection & Seed Treatment',
          startMonth: 3,
          startDay: 1,
          durationDays: 30,
          colorHex: '#a855f7',
          badgeBg: 'bg-purple-100',
          badgeText: 'text-purple-800',
          keyActivities: ['Rhizome dip in Mancozeb + Carbendazim', 'Shade curing before planting'],
          recommendedSpraysOrNutrients: [
            { productName: 'Saaf Fungicide', saltName: 'Carbendazim 12% + Mancozeb 63%', dosagePer200L: '500 gm', purpose: 'Rhizome rot pre-planting disinfection' }
          ]
        },
        {
          stageKey: 'ESTABLISHMENT',
          name: 'Ridge Planting & First Leaf Mulch',
          startMonth: 4,
          startDay: 1,
          durationDays: 45,
          colorHex: '#10b981',
          badgeBg: 'bg-emerald-100',
          badgeText: 'text-emerald-800',
          keyActivities: ['Broad ridge planting (30cm height)', 'Green leaf mulching (5-8 tonnes/ha)'],
          recommendedSpraysOrNutrients: [
            { productName: 'Trichoderma viride', saltName: 'Bio-fungicide 1% WP', dosagePer200L: '1 kg', purpose: 'Biological soil pathogen suppression' }
          ]
        },
        {
          stageKey: 'VEGETATIVE',
          name: 'Active Vegetative Tillering & Earthing Up',
          startMonth: 6,
          startDay: 1,
          durationDays: 75,
          colorHex: '#3b82f6',
          badgeBg: 'bg-blue-100',
          badgeText: 'text-blue-800',
          keyActivities: ['Shoot borer monitoring', 'Second and third green leaf mulch', 'Earthing up soil around rhizomes'],
          recommendedSpraysOrNutrients: [
            { productName: 'Dimethoate 30% EC', saltName: 'Rogor', dosagePer200L: '300 ml', phiDays: 14, purpose: 'Shoot borer larva control' }
          ]
        },
        {
          stageKey: 'HARVEST_WINDOW',
          name: 'Maturity, Leaf Yellowing & Harvesting',
          startMonth: 11,
          startDay: 1,
          durationDays: 60,
          colorHex: '#ea580c',
          badgeBg: 'bg-orange-100',
          badgeText: 'text-orange-800',
          keyActivities: ['Digging rhizomes when leaves wither', 'Washing, sorting, and drying or seed storage'],
          recommendedSpraysOrNutrients: []
        }
      ],
      WESTERN_HIMALAYAN_TEMPERATE: [],
      DECCAN_SEMI_ARID: [],
      INDO_GANGETIC_PLAINS: []
    }
  }
];

export const MOCK_WEATHER_RIBBON: WeatherDayForecast[] = [
  {
    dateStr: '2026-11-05',
    dayName: 'Today (Thu)',
    tempMaxC: 17,
    tempMinC: 4,
    rainProbPct: 10,
    rainfallMm: 0,
    windSpeedKmh: 6,
    humidityPct: 45,
    sprayCondition: 'OPTIMAL',
    advisoryNote: 'Clear mountain skies. Excellent window for dormant sanitation sprays.',
  },
  {
    dateStr: '2026-11-06',
    dayName: 'Fri',
    tempMaxC: 16,
    tempMinC: 3,
    rainProbPct: 15,
    rainfallMm: 0,
    windSpeedKmh: 8,
    humidityPct: 50,
    sprayCondition: 'OPTIMAL',
    advisoryNote: 'Calm winds. Safe for foliar applications.',
  },
  {
    dateStr: '2026-11-07',
    dayName: 'Sat',
    tempMaxC: 14,
    tempMinC: 2,
    rainProbPct: 65,
    rainfallMm: 12.5,
    windSpeedKmh: 19,
    humidityPct: 82,
    sprayCondition: 'HAZARDOUS',
    advisoryNote: 'Western Disturbance incoming. High drift (>15 km/h) & rain wash-off risk.',
  },
  {
    dateStr: '2026-11-08',
    dayName: 'Sun',
    tempMaxC: 12,
    tempMinC: 1,
    rainProbPct: 70,
    rainfallMm: 18.0,
    windSpeedKmh: 16,
    humidityPct: 88,
    sprayCondition: 'HAZARDOUS',
    advisoryNote: 'Continuous rain & leaf wetness. Mills period active for fungal spore release.',
  },
  {
    dateStr: '2026-11-09',
    dayName: 'Mon',
    tempMaxC: 13,
    tempMinC: 2,
    rainProbPct: 35,
    rainfallMm: 2.1,
    windSpeedKmh: 11,
    humidityPct: 68,
    sprayCondition: 'MARGINAL',
    advisoryNote: 'Rain clearing. Foliage damp. Wait for leaves to dry before systemic sprays.',
  },
  {
    dateStr: '2026-11-10',
    dayName: 'Tue',
    tempMaxC: 15,
    tempMinC: 3,
    rainProbPct: 10,
    rainfallMm: 0,
    windSpeedKmh: 7,
    humidityPct: 52,
    sprayCondition: 'OPTIMAL',
    advisoryNote: 'Post-rain curative spray window open (within 48-72h of rain cessation).',
  },
  {
    dateStr: '2026-11-11',
    dayName: 'Wed',
    tempMaxC: 16,
    tempMinC: 4,
    rainProbPct: 5,
    rainfallMm: 0,
    windSpeedKmh: 5,
    humidityPct: 48,
    sprayCondition: 'OPTIMAL',
    advisoryNote: 'Stable weather. High nutrient absorption efficiency.',
  },
];

export const SAMPLE_SCHEDULED_TASKS: ScheduledTask[] = [
  {
    id: 'task-apple-dormant-tso',
    cropId: 'crop-apple',
    stageKey: 'DORMANCY',
    title: 'Tree Spray Oil (TSO) + COC Winter Wash',
    dateStr: '2026-12-15',
    type: 'SPRAY',
    chemicalSalt: 'Horticultural Mineral Oil (HMO) + Copper Oxychloride',
    productName: 'HP Mineral Spray Oil + COC 50% WP',
    weatherConstraint: { maxWindKmh: 12, maxRainProbPct: 20 },
    isCompleted: false,
  },
  {
    id: 'task-apple-green-tip',
    cropId: 'crop-apple',
    stageKey: 'ESTABLISHMENT',
    title: 'Primary Apple Scab Protectant Spray',
    dateStr: '2026-03-10',
    type: 'SPRAY',
    chemicalSalt: 'Dodine 65% WP',
    productName: 'Dodine Super 65',
    weatherConstraint: { maxWindKmh: 15, maxRainProbPct: 30 },
    isCompleted: false,
  },
  {
    id: 'task-apple-pink-bud',
    cropId: 'crop-apple',
    stageKey: 'FLOWERING_FRUIT_SET',
    title: 'Pre-Bloom Solubor Boron + Systemic Fungicide',
    dateStr: '2026-04-12',
    type: 'SPRAY',
    chemicalSalt: 'Difenoconazole 25% EC + Solubor 20%',
    productName: 'Score 25 EC + Solubor',
    phiDays: 14,
    phiExpiryDate: '2026-04-26',
    weatherConstraint: { maxWindKmh: 12, maxRainProbPct: 25 },
    isCompleted: false,
  },
  {
    id: 'task-apple-petal-fall',
    cropId: 'crop-apple',
    stageKey: 'FLOWERING_FRUIT_SET',
    title: 'Petal Fall Curative Combo (Nativo + 19:19:19)',
    dateStr: '2026-05-05',
    type: 'SPRAY',
    chemicalSalt: 'Tebuconazole 50% + Trifloxystrobin 25% WG',
    productName: 'Nativo 75 WG',
    phiDays: 21,
    phiExpiryDate: '2026-05-26',
    weatherConstraint: { maxWindKmh: 10, maxRainProbPct: 20 },
    isCompleted: false,
  }
];

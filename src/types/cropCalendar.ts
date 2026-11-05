export type PhenologicalStageKey =
  | 'PROPAGATION'
  | 'ESTABLISHMENT'
  | 'VEGETATIVE'
  | 'FLOWERING_FRUIT_SET'
  | 'HARVEST_WINDOW'
  | 'DORMANCY';

export type CropCategory = 'FRUIT' | 'VEGETABLE' | 'HERB_SPICE' | 'PLANTATION' | 'FLORICULTURE';

export type AgroClimaticZoneId =
  | 'WESTERN_HIMALAYAN_TEMPERATE'      // Himachal Pradesh, Jammu & Kashmir, Uttarakhand
  | 'EASTERN_HIMALAYAN_HUMID'          // Assam, Meghalaya, North East
  | 'DECCAN_SEMI_ARID'                 // Maharashtra, Karnataka
  | 'INDO_GANGETIC_PLAINS';            // Punjab, Haryana, UP

export interface AgroClimaticZone {
  id: AgroClimaticZoneId;
  name: string;
  states: string[];
  description: string;
  elevationRange: string;
  typicalSeasonality: string;
}

export interface PhenologicalStageTemplate {
  stageKey: PhenologicalStageKey;
  name: string;
  startMonth: number; // 1 to 12
  startDay: number;   // 1 to 31
  durationDays: number;
  colorHex: string;
  badgeBg: string;
  badgeText: string;
  keyActivities: string[];
  recommendedSpraysOrNutrients?: {
    productName: string;
    saltName: string;
    dosagePer200L: string;
    phiDays?: number;
    purpose: string;
  }[];
}

export interface CropMonthlyPriceTrend {
  monthIndex: number; // 1 to 12
  monthName: string;
  estimatedPricePerUnit: number; // in INR (₹)
  unitLabel: string; // e.g., '20kg Box', 'Quintal', 'kg'
  trend: 'PEAK' | 'ABOVE_AVG' | 'AVERAGE' | 'LOW' | 'BOTTOM';
  percentageVsBase: number; // e.g. +35% or -20%
  mandiBenchmark: string;
}

export interface MasterCrop {
  id: string;
  commonName: string;
  hindiName?: string;
  botanicalName: string;
  category: CropCategory;
  isPerennial: boolean;
  icon: string;
  applicableZones: AgroClimaticZoneId[];
  varieties: string[];
  optimalElevation: string;
  temperatureRange: string;
  stagesByZone: Record<AgroClimaticZoneId, PhenologicalStageTemplate[]>;
  // Direct month-by-month grid indicators for FS25 style matrix
  plantingMonthsByZone: Record<AgroClimaticZoneId, number[]>; // Array of months (1-12)
  harvestMonthsByZone: Record<AgroClimaticZoneId, number[]>;  // Array of months (1-12)
  growingMonthsByZone: Record<AgroClimaticZoneId, number[]>;  // Array of months (1-12)
  // 12-month Mandi price trend curve
  priceTrends: CropMonthlyPriceTrend[];
}

export interface ScheduledTask {
  id: string;
  cropId: string;
  stageKey: PhenologicalStageKey;
  title: string;
  dateStr: string; // YYYY-MM-DD
  type: 'SPRAY' | 'FERTIGATION' | 'PRUNING' | 'HARVEST' | 'IRRIGATION';
  chemicalSalt?: string;
  productName?: string;
  phiDays?: number;
  phiExpiryDate?: string;
  weatherConstraint?: {
    maxWindKmh?: number;
    maxRainProbPct?: number;
    requiresDryFoliageHours?: number;
  };
  isCompleted: boolean;
}

export interface WeatherDayForecast {
  dateStr: string;
  dayName: string;
  tempMaxC: number;
  tempMinC: number;
  rainProbPct: number;
  rainfallMm: number;
  windSpeedKmh: number;
  humidityPct: number;
  sprayCondition: 'OPTIMAL' | 'MARGINAL' | 'HAZARDOUS';
  advisoryNote: string;
}

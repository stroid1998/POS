export type AppleSeasonStage =
  | 'DORMANCY'
  | 'GREEN_TIP'
  | 'PINK_BUD'
  | 'PETAL_FALL'
  | 'FRUIT_GROWTH'
  | 'HARVEST';

export interface StageMetric {
  stage: AppleSeasonStage;
  label: string;
  months: string;
  primaryChemicals: string;
  revenue: number;
  marginPercent: number;
  orderCount: number;
}

export interface CategoryBreakdown {
  category: string;
  revenue: number;
  grossMarginPercent: number;
  unitsSold: number;
  topBrand: string;
}

export interface VillageRevenue {
  village: string;
  altitudeMeters: number;
  revenue: number;
  activeGrowers: number;
  avgOrderValue: number;
  percentageOfTotal: number;
}

export interface ProductVelocity {
  id: string;
  name: string;
  brand: string;
  category: string;
  unitsSold: number;
  revenue: number;
  currentStock: number;
  daysOfInventoryLeft: number;
  runoutRisk: 'CRITICAL' | 'WARNING' | 'HEALTHY';
}

export interface BiExecutiveSummary {
  seasonName: string;
  totalTurnover: number;
  blendedMarginPercent: number;
  totalOrders: number;
  activeGrowersCount: number;
  totalKhataCreditOutstanding: number;
  cashRealizationPercent: number;
  stages: StageMetric[];
  categories: CategoryBreakdown[];
  villages: VillageRevenue[];
  topProducts: ProductVelocity[];
}

export type ExceptionTreeStatus = 'DEFICIENCY' | 'DISEASED' | 'DEAD_GAP' | 'REPLANTED';
export type AdvisoryIssueCategory = 'DISEASE' | 'PEST' | 'DEFICIENCY' | 'WEATHER_DAMAGE' | 'OTHER';
export type AdvisoryTicketStatus = 'OPEN' | 'PRESCRIBED' | 'RESOLVED';
export type HarvestProcurementStatus = 'MONITORING' | 'READY_FOR_INSPECTION' | 'PURCHASED';

export interface RecommendedProduct {
  product_name: string;
  dosage_per_200l: string;
  unit: string;
}

export interface OrchardBlock {
  id: string;
  tenant_id: string;
  customer_id: string;
  name: string;
  crop: string;
  variety?: string | null;
  rootstock?: string | null;
  tree_count?: number | null;
  elevation_ft?: number | null;
  area_bigha?: number | null;
  created_at: string;
}

export interface OrchardExceptionTree {
  id: string;
  tenant_id: string;
  block_id: string;
  customer_id: string;
  tree_label: string;
  status: ExceptionTreeStatus;
  notes?: string | null;
  photo_url?: string | null;
  updated_at: string;
}

export interface SoilTest {
  id: string;
  tenant_id: string;
  customer_id: string;
  block_id?: string | null;
  test_date: string;
  ph_level?: number | null;
  organic_carbon?: number | null;
  nitrogen_status?: string | null;
  phosphorus_status?: string | null;
  potassium_status?: string | null;
  micronutrient_notes?: string | null;
  shop_recommendation?: string | null;
  report_pdf_url?: string | null;
  created_at: string;
}

export interface AdvisoryTicket {
  id: string;
  tenant_id: string;
  customer_id: string;
  block_id?: string | null;
  client_ticket_id: string;
  issue_category: AdvisoryIssueCategory;
  farmer_notes?: string | null;
  photo_url?: string | null;
  status: AdvisoryTicketStatus;
  shop_prescription?: string | null;
  recommended_products: RecommendedProduct[];
  prescribed_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface HarvestPipeline {
  id: string;
  tenant_id: string;
  customer_id: string;
  block_id: string;
  season_year: number;
  expected_harvest_date?: string | null;
  estimated_crates?: number | null;
  estimated_grade?: string | null;
  procurement_status: HarvestProcurementStatus;
  notes?: string | null;
  updated_at: string;
}

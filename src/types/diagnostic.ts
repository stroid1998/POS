export interface DiagnosticEntity {
  id: string;
  tenant_id?: string | null; // null = Global Platform Library; uuid = Store Proprietary
  sector: 'agri' | 'pharmacy' | 'hardware' | 'grocery';
  name: string; // e.g. "Capsicum (Shimla Mirch)", "Apple", "Paracetamol", "Paddy"
  variety_or_model?: string; // e.g. "Indra / Seminis Asha / Orobelle"
  category: 'Fruit' | 'Vegetable' | 'Cash Crop' | 'Grain' | 'Medicine Salt' | 'Spare Part';
  climatic_profile?: {
    elevation_range?: string; // e.g. "1,200m - 2,200m"
    optimal_months?: string[]; // e.g. ["Apr", "May", "Jun", "Jul", "Aug", "Sep"]
    soil_ph?: string; // e.g. "6.0 - 6.8"
    temperature_range?: string; // e.g. "18°C - 30°C"
  };
  growth_stages?: string[]; // ["Nursery", "Vegetative", "Flowering & Fruit Set", "Harvest"]
  notes?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface DiagnosticProblem {
  id: string;
  entity_id: string;
  tenant_id?: string | null;
  problem_name: string; // e.g. "Thrips / Mites (Leaf Curl)"
  vernacular_name?: string; // e.g. "Kukda Rog / Chittang"
  severity: 'mild' | 'moderate' | 'critical';
  affected_stage?: string; // e.g. "Flowering & Fruit Set"
  symptoms: string[]; // ["Leaves curling upward", "Flower dropping", "Stunted terminal growth"]
  visual_cues?: string[]; // Image hints or descriptions
}

export interface DiagnosticRemedy {
  id: string;
  problem_id: string;
  entity_id: string;
  tenant_id?: string | null; // null = Global University/Manufacturer standard; uuid = Store proprietary discovery
  remedy_type: 'standard_protocol' | 'field_tested_hack' | 'generic_substitute';
  title: string; // e.g. "Pegasus + Silicon Spreader Evening Spray"
  description: string;
  dosage_instructions: string; // e.g. "1.25g per Liter water, spray strictly during post-4 PM hours"
  recommended_product_ids: string[]; // UUIDs of active inventory products in the store
  recommended_products_payload?: Array<{
    name: string;
    brand: string;
    dosage: string;
    pack_size: string;
    estimated_price: number;
  }>;
  farmer_attribution?: string; // e.g. "Field-tested by Ramesh Verma (Sandhu)"
  efficacy_rating?: number; // 1 to 5 stars
  verified_by_operator: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface DiagnosticSearchResult {
  entity: DiagnosticEntity;
  problem: DiagnosticProblem;
  remedies: DiagnosticRemedy[];
  relevanceScore: number;
}

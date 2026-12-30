export type UserRole = 'super_admin' | 'owner' | 'manager' | 'staff' | 'field';

export type UnitMeasure = 'KG' | 'GM' | 'LTR' | 'ML' | 'BAG' | 'PACK' | 'UNIT';

export type PaymentMode = 'CASH' | 'UPI' | 'KHATA' | 'SPLIT';

export type LedgerType = 'DEBIT_PURCHASE' | 'CREDIT_PAYMENT';

export type TrackingType = 'NONE' | 'BATCH' | 'SERIAL_IMEI' | 'VARIANT_MATRIX';

export interface ProductVariant {
  id: string;
  tenant_id?: string;
  parent_product_id: string;
  sku: string;
  barcode?: string | null;
  attributes: Record<string, string>; // e.g. { size: 'XL', color: 'Navy Blue', material: 'Cotton' }
  wholesale_cost?: number;
  retail_price: number;
  current_stock: number;
  min_stock_level?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SerialRegistry {
  id: string;
  tenant_id?: string;
  product_id: string;
  variant_id?: string | null;
  serial_or_imei: string;
  status: 'IN_STOCK' | 'SOLD' | 'RETURNED' | 'DEFECTIVE';
  warranty_months?: number;
  sold_in_order_id?: string | null;
  customer_id?: string | null;
  purchase_date?: string | null;
  sold_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface StoreBranch {
  id: string;
  tenant_id?: string;
  code: string;
  name: string;
  address: string;
  phone?: string;
  gstin?: string;
  is_main_hub: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface StockTransfer {
  id: string;
  tenant_id?: string;
  transfer_no: string;
  source_branch_id: string;
  target_branch_id: string;
  status: 'PENDING' | 'IN_TRANSIT' | 'RECEIVED' | 'CANCELLED';
  dispatched_by: string;
  received_by?: string | null;
  items: Array<{
    product_id: string;
    variant_id?: string | null;
    batch_no?: string;
    quantity: number;
    unit_cost?: number;
  }>;
  notes?: string | null;
  dispatched_at: string;
  received_at?: string | null;
  created_at?: string;
}

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  tenant_id?: string;
  pin_hash?: string | null;
  created_at?: string;
}

export interface Product {
  id: string;
  tenant_id?: string;
  sku: string;
  barcode?: string | null;
  name: string;
  technical_name?: string | null;
  brand: string;
  category: string;
  unit_measure: UnitMeasure;
  pack_size: number;
  wholesale_cost?: number;
  retail_price: number;
  credit_price?: number;
  min_selling_price?: number;
  bulk_price?: number;
  bulk_min_qty?: number;
  gst_rate: number;
  hsn_code?: string | null;
  dose?: string | null;
  description?: string | null;
  current_stock: number;
  min_stock_level?: number;
  batch_no: string;
  expiry_date: string;
  is_active: boolean;
  tracking_type?: TrackingType;
  has_variants?: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export interface ProductMargin {
  id: string;
  product_id: string;
  distributor_name?: string | null;
  wholesale_cost: number;
  landed_cost: number;
  margin_percentage: number;
  retail_price_cache: number;
  updated_at?: string;
}

export interface Customer {
  id: string;
  tenant_id?: string;
  name: string;
  phone: string;
  village: string;
  orchard_name?: string | null;
  credit_limit: number;
  current_balance: number;
  credit_markup_percent?: number; // Dynamic grower tier (e.g. 10%, 15%, 20%, 22%)
  mandi_name?: string | null;
  arhtiya_name?: string | null;
  is_active: boolean;
  blind_tokens?: string[];
  _is_encrypted?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Order {
  id: string;
  tenant_id?: string;
  client_order_id: string;
  invoice_no?: number | string;
  financial_year?: string;
  cashier_id?: string | null;
  customer_id?: string | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  net_amount: number;
  subtotal_paise?: number;
  discount_paise?: number;
  tax_paise?: number;
  round_off_paise?: number;
  net_amount_paise?: number;
  payment_mode: PaymentMode;
  status?: 'COMPLETED' | 'VOIDED';
  void_reason?: string | null;
  voided_at?: string | null;
  voided_by?: string | null;
  items?: OrderItem[];
  notes?: string | null;
  created_at?: string;
  additional_charges?: number;
  additional_charges_label?: string;
  round_off_amount?: number;
  split_breakdown?: { cash: number; upi: number; khata: number };
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id?: string | null;
  variant_label?: string | null;
  product_name?: string;
  batch_no: string;
  serial_or_imei?: string | null;
  attributes_summary?: string | null;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  total_amount: number;
}

export interface KhataLedgerEntry {
  id: string;
  tenant_id?: string;
  customer_id: string;
  order_id?: string | null;
  entry_type: LedgerType;
  amount: number;
  balance_after: number;
  notes?: string | null;
  recorded_by?: string | null;
  created_at?: string;
}

export interface BundleItemRequirement {
  keyword: string;
  defaultQty: number;
  technicalDose: string;
  productId?: string;
}

export interface CustomSprayBundle {
  id: string;
  title: string;
  hindi_title?: string;
  stage: string;
  stage_emoji?: string;
  timing?: string;
  purpose?: string;
  badge_color?: string;
  items: BundleItemRequirement[];
  is_factory_preset?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UniversityAdvisory {
  id: string;
  title: string;
  source: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  alert_text: string;
  recommended_chemicals?: string[];
  is_active: boolean;
  published_date?: string;
  created_at?: string;
}

export interface ShiftReport {
  id: string;
  shift_date: string;
  cashier_id: string;
  cashier_name: string;
  opening_float: number;
  expected_cash: number;
  actual_cash: number;
  cash_variance: number;
  total_upi: number;
  total_khata: number;
  total_sales: number;
  petty_expenses: number;
  notes?: string | null;
  closed_at: string;
}

export interface Supplier {
  id: string;
  tenant_id?: string;
  name: string;
  contact_person?: string | null;
  phone: string;
  email?: string | null;
  gstin?: string | null;
  license_no?: string | null;
  address?: string | null;
  current_balance: number;
  category_specialty?: string | null;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export interface PurchaseBillItem {
  id: string;
  purchase_bill_id?: string;
  product_id?: string;
  product_name: string;
  brand?: string;
  batch_no: string;
  expiry_date: string;
  quantity: number;
  unit_measure: UnitMeasure;
  purchase_cost: number;
  retail_price: number;
  gst_rate: number;
  total_cost: number;
  variant_attributes?: Record<string, string>;
  serials_or_imeis?: string[];
}

export interface PurchaseBill {
  id: string;
  tenant_id?: string;
  supplier_id?: string;
  supplier_name: string;
  invoice_no: string;
  invoice_date: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  pdf_url?: string | null;
  notes?: string | null;
  items: PurchaseBillItem[];
  created_at?: string;
}

export interface StoreSettings {
  store_name: string;
  tagline: string;
  address: string;
  phone: string;
  email?: string;
  gstin: string;
  pan_no?: string;
  license_no: string;
  fssai_license?: string;
  drug_license?: string;
  pesticide_license?: string;
  upi_vpa: string;
  static_qr_image_url?: string; // Optional custom static merchant QR image uploaded by store owner
  default_paper_width: '80mm' | '58mm';
  sound_enabled: boolean;
  default_credit_markup: number;
  bank_name?: string;
  bank_account_no?: string;
  bank_ifsc?: string;
  bank_account_holder?: string;
  invoice_prefix?: string;
  default_invoice_format?: 'bill_of_supply' | 'thermal';
  invoice_theme_id?: 'classic_gst' | 'modern_emerald' | 'executive_dark' | 'minimal_compact' | 'retail_thermal';
  custom_receipt_header?: string;
  custom_receipt_footer?: string;
  thermal_logo_print?: boolean;
  terms_and_conditions?: string;
  state?: string;
  state_code?: string;
  pincode?: string;
}

export type ExpenseCategory =
  | 'TEA_REFRESHMENT'
  | 'HAMALI_LABOR'
  | 'FREIGHT_TRANSPORT'
  | 'PACKAGING'
  | 'ELECTRICITY_UTILITY'
  | 'REPAIR_MAINTENANCE'
  | 'MISC';

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  category_label?: string;
  paid_to?: string | null;
  notes?: string | null;
  recorded_by?: string | null;
  created_at: string;
}

export interface CreditNoteItem {
  product_id: string;
  product_name: string;
  batch_no: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  total_amount: number;
}

export interface CreditNote {
  id: string;
  credit_note_no: string;
  original_invoice_no?: string | null;
  customer_id?: string | null;
  customer_name?: string | null;
  refund_mode: PaymentMode;
  total_amount: number;
  tax_amount: number;
  reason?: string | null;
  items: CreditNoteItem[];
  recorded_by?: string | null;
  created_at: string;
}

export interface EstimateItem {
  product_id: string;
  product_name: string;
  brand: string;
  batch_no?: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  total_amount: number;
  unit_measure?: string;
}

export interface Estimate {
  id: string;
  estimate_no: string;
  customer_id?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_village?: string | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  net_amount: number;
  items: EstimateItem[];
  notes?: string | null;
  status: 'PENDING' | 'CONVERTED';
  created_at: string;
}

// ==============================================================================
// CRM & GROWER PIPELINE
// ==============================================================================
export type LeadStage = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'WON' | 'LOST';
export type LeadSource = 'WALK_IN' | 'REFERRAL' | 'FIELD_VISIT' | 'PHONE' | 'CAMPAIGN' | 'OTHER';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  village?: string | null;
  orchard_name?: string | null;
  crop_type?: string | null;
  land_size_acres?: number;
  stage: LeadStage;
  source?: LeadSource | string;
  notes?: string | null;
  assigned_to?: string | null;
  expected_value?: number;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export type CrmInteractionType = 'CALL' | 'VISIT' | 'WHATSAPP' | 'NOTE' | 'ADVISORY';

export interface CrmInteraction {
  id: string;
  lead_id?: string | null;
  customer_id?: string | null;
  interaction_type: CrmInteractionType;
  summary: string;
  next_follow_up?: string | null;
  created_by?: string | null;
  created_at?: string;
}

// ==============================================================================
// MARKETING & LOYALTY
// ==============================================================================
export type LoyaltyPointTransactionType = 'EARNED' | 'REDEEMED' | 'ADJUSTED';

export interface LoyaltyPoint {
  id: string;
  customer_id: string;
  points: number;
  transaction_type: LoyaltyPointTransactionType;
  reference_order_id?: string | null;
  reason?: string | null;
  created_at?: string;
}

export type DiscountType = 'PERCENTAGE' | 'FLAT';

export interface DiscountCode {
  id: string;
  code: string;
  description?: string | null;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount?: number;
  max_discount_amount?: number | null;
  valid_from?: string;
  valid_to?: string | null;
  usage_limit?: number | null;
  times_used?: number;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
}

// ==============================================================================
// MULTI-WAREHOUSE & INVENTORY MOVEMENTS
// ==============================================================================
export interface Warehouse {
  id: string;
  name: string;
  code: string;
  location?: string | null;
  manager_name?: string | null;
  phone?: string | null;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
}

export type StockMovementStatus = 'PENDING' | 'IN_TRANSIT' | 'RECEIVED' | 'CANCELLED';

export interface StockMovement {
  id: string;
  movement_no: string;
  source_warehouse_id?: string | null;
  dest_warehouse_id?: string | null;
  product_id: string;
  batch_no?: string | null;
  quantity: number;
  unit_measure: string;
  status: StockMovementStatus;
  notes?: string | null;
  created_by?: string | null;
  created_at?: string;
  updated_at?: string;
}

// ==============================================================================
// GENERAL LEDGER & CHART OF ACCOUNTS
// ==============================================================================
export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

export interface Account {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parent_id?: string | null;
  balance: number;
  is_active: boolean;
  sector_attributes?: Record<string, any>;
  created_at?: string;
}

export interface JournalEntry {
  id: string;
  entry_no: string;
  date: string;
  account_id: string;
  debit: number;
  credit: number;
  reference_type?: string | null;
  reference_id?: string | null;
  description?: string | null;
  created_by?: string | null;
  created_at?: string;
}

// ==============================================================================
// HELP DESK & SUPPORT TICKETS
// ==============================================================================
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface SupportTicket {
  id: string;
  ticket_number: string;
  customer_id?: string | null;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  category?: string;
  resolution_notes?: string | null;
  assigned_to?: string | null;
  created_at?: string;
  updated_at?: string;
}


export interface ProductBatch {
  id: string;
  tenant_id?: string | null;
  product_id: string;
  batch_no: string;
  expiry_date: string;
  qty_on_hand: number;
  cost_price?: number | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type StockVoucherType =
  | 'SALE'
  | 'PURCHASE'
  | 'SALES_RETURN'
  | 'PURCHASE_RETURN'
  | 'ADJUSTMENT'
  | 'DAMAGE_EXPIRY'
  | 'OPENING_STOCK';

export interface StockLedgerEntry {
  id: string;
  tenant_id?: string | null;
  product_id: string;
  batch_id?: string | null;
  voucher_type: StockVoucherType;
  voucher_id: string;
  qty_delta: number;
  balance_after: number;
  unit_measure: UnitMeasure;
  notes?: string | null;
  created_by?: string | null;
  created_at: string;
}

export interface UomConversion {
  id: string;
  tenant_id?: string | null;
  product_id?: string | null;
  from_unit: UnitMeasure;
  to_unit: UnitMeasure;
  conversion_factor: number;
  is_active: boolean;
  created_at?: string;
}

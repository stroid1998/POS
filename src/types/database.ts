export type UserRole = 'owner' | 'staff';

export type UnitMeasure = 'KG' | 'GM' | 'LTR' | 'ML' | 'BAG' | 'PACK' | 'UNIT';

export type PaymentMode = 'CASH' | 'UPI' | 'KHATA' | 'SPLIT';

export type LedgerType = 'DEBIT_PURCHASE' | 'CREDIT_PAYMENT';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  pin_hash?: string | null;
  created_at?: string;
}

export interface Product {
  id: string;
  sku: string;
  barcode?: string | null;
  name: string;
  technical_name?: string | null;
  brand: string;
  category: string;
  unit_measure: UnitMeasure;
  pack_size: number;
  retail_price: number;
  credit_price?: number;
  min_selling_price?: number;
  bulk_price?: number;
  bulk_min_qty?: number;
  gst_rate: number;
  current_stock: number;
  batch_no: string;
  expiry_date: string;
  is_active: boolean;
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
  name: string;
  phone: string;
  village: string;
  orchard_name?: string | null;
  credit_limit: number;
  current_balance: number;
  mandi_name?: string | null;
  arhtiya_name?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Order {
  id: string;
  client_order_id: string;
  invoice_no?: number;
  cashier_id?: string | null;
  customer_id?: string | null;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  net_amount: number;
  payment_mode: PaymentMode;
  notes?: string | null;
  created_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  batch_no: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  total_amount: number;
}

export interface KhataLedgerEntry {
  id: string;
  customer_id: string;
  order_id?: string | null;
  entry_type: LedgerType;
  amount: number;
  balance_after: number;
  notes?: string | null;
  recorded_by?: string | null;
  created_at?: string;
}

-- ==============================================================================
-- Kanwar Enterprises Agri-Retail POS & Mini-ERP
-- Phase 5 Migration: Dual Pricing, Min Selling Floor, and Mandi Arhtiya Tagging
-- ==============================================================================

-- 1. Products Pricing Enhancements (Non-destructive)
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS credit_price NUMERIC(12,2),
ADD COLUMN IF NOT EXISTS min_selling_price NUMERIC(12,2),
ADD COLUMN IF NOT EXISTS bulk_price NUMERIC(12,2),
ADD COLUMN IF NOT EXISTS bulk_min_qty NUMERIC(10,2);

-- Update default credit and floor prices for seeded products
UPDATE products 
SET credit_price = ROUND(retail_price * 1.15, 2),
    min_selling_price = ROUND(retail_price * 0.90, 2)
WHERE credit_price IS NULL;

-- 2. Customers Mandi & Arhtiya Harvest Tagging (Non-destructive)
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS mandi_name TEXT,
ADD COLUMN IF NOT EXISTS arhtiya_name TEXT;

CREATE INDEX IF NOT EXISTS idx_customers_mandi ON customers(mandi_name);
CREATE INDEX IF NOT EXISTS idx_customers_arhtiya ON customers(arhtiya_name);

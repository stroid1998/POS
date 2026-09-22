-- Allow POS terminal to read active products and customers using anon key
-- Wholesale costs and margins (product_margins) remain STRICTLY locked behind owner RLS.

DROP POLICY IF EXISTS "Allow anon read active products" ON products;
CREATE POLICY "Allow anon read active products"
ON products FOR SELECT TO anon
USING (is_active = true);

DROP POLICY IF EXISTS "Allow anon read active customers" ON customers;
CREATE POLICY "Allow anon read active customers"
ON customers FOR SELECT TO anon
USING (is_active = true);

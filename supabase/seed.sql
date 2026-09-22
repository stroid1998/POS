-- ==============================================================================
-- Kanwar Enterprises Agri-Retail Seed Data
-- High-Grade Apple Orchard Inputs & Upper Shimla Growers
-- ==============================================================================

-- 1. Insert Products
INSERT INTO products (id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size, retail_price, gst_rate, current_stock, batch_no, expiry_date, is_active)
VALUES
    -- Fungicides
    ('a0000000-0000-0000-0000-000000000001', 'FUNG-SCORE-250ML', '890123400001', 'Score 25% EC', 'Difenoconazole 25% EC', 'Syngenta', 'Fungicide', 'ML', 250.00, 1450.00, 18.00, 85.00, 'SY-2024-81', '2026-10-31', TRUE),
    ('a0000000-0000-0000-0000-000000000002', 'FUNG-CONTAF-1LTR', '890123400002', 'Contaf Plus 5% SC', 'Hexaconazole 5% SC', 'Tata Rallis', 'Fungicide', 'LTR', 1.00, 890.00, 18.00, 42.00, 'TR-4421', '2026-06-30', TRUE),
    ('a0000000-0000-0000-0000-000000000003', 'FUNG-INDOFIL-1KG', '890123400003', 'Indofil M-45 (Mancozeb)', 'Mancozeb 75% WP', 'Indofil', 'Fungicide', 'KG', 1.00, 420.00, 18.00, 120.00, 'IND-9023', '2027-02-28', TRUE),
    ('a0000000-0000-0000-0000-000000000004', 'FUNG-NATIVO-100GM', '890123400004', 'Nativo 75 WG', 'Tebuconazole 50% + Trifloxystrobin 25% WG', 'Bayer CropScience', 'Fungicide', 'GM', 100.00, 780.00, 18.00, 60.00, 'BY-7718', '2026-12-31', TRUE),

    -- Insecticides & Miticides
    ('a0000000-0000-0000-0000-000000000005', 'INSECT-CORAGEN-60ML', '890123400005', 'Coragen', 'Chlorantraniliprole 18.5% SC', 'FMC', 'Insecticide', 'ML', 60.00, 1220.00, 18.00, 50.00, 'FMC-3312', '2027-05-31', TRUE),
    ('a0000000-0000-0000-0000-000000000006', 'MIT-OMITE-1LTR', '890123400006', 'Omite 57% EC', 'Propargite 57% EC', 'Dhanuka', 'Miticide', 'LTR', 1.00, 1350.00, 18.00, 35.00, 'DH-6651', '2026-08-31', TRUE),

    -- Nutrients & Fertilizers
    ('a0000000-0000-0000-0000-000000000007', 'FERT-YARA-CALC-25KG', '890123400007', 'YaraLiva Nitrabor (Calcium Nitrate + Boron)', 'Calcium Nitrate with Boron', 'Yara', 'Fertilizer', 'BAG', 25.00, 1850.00, 5.00, 140.00, 'YR-1022', '2028-03-31', TRUE),
    ('a0000000-0000-0000-0000-000000000008', 'FERT-POTASH-50KG', '890123400008', 'Muriate of Potash (MOP)', 'Potassium Chloride (60% K2O)', 'IPL', 'Fertilizer', 'BAG', 50.00, 1750.00, 5.00, 95.00, 'IPL-8834', '2028-06-30', TRUE),
    ('a0000000-0000-0000-0000-000000000009', 'NUTR-BORON-1KG', '890123400009', 'Multiplex Boron 20%', 'Di-Sodium Octa Borate Tetra Hydrate 20%', 'Multiplex', 'Nutrient', 'KG', 1.00, 380.00, 12.00, 75.00, 'MP-5541', '2027-11-30', TRUE),

    -- Tools & Packing Supplies
    ('a0000000-0000-0000-0000-000000000010', 'TOOL-FELCO-2', '890123400010', 'Felco 2 Classic Pruning Secateurs', 'High Carbon Steel Bypass Shears', 'Felco Switzerland', 'Tools', 'UNIT', 1.00, 4800.00, 18.00, 24.00, 'FL-8890', '2032-12-31', TRUE)
ON CONFLICT (sku) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    current_stock = EXCLUDED.current_stock,
    batch_no = EXCLUDED.batch_no,
    expiry_date = EXCLUDED.expiry_date;

-- 2. Insert Product Margins (Confidential - Owner eyes only)
INSERT INTO product_margins (product_id, distributor_name, wholesale_cost, landed_cost, retail_price_cache)
VALUES
    ('a0000000-0000-0000-0000-000000000001', 'Himachal Agro Agencies (Shimla)', 1180.00, 1220.00, 1450.00),
    ('a0000000-0000-0000-0000-000000000002', 'Northern Seeds & Chemicals (Chandigarh)', 690.00, 720.00, 890.00),
    ('a0000000-0000-0000-0000-000000000003', 'Himachal Agro Agencies (Shimla)', 320.00, 340.00, 420.00),
    ('a0000000-0000-0000-0000-000000000004', 'Bayer Direct Hub (Baddi)', 610.00, 630.00, 780.00),
    ('a0000000-0000-0000-0000-000000000005', 'FMC Logistics (Solan)', 980.00, 1010.00, 1220.00),
    ('a0000000-0000-0000-0000-000000000006', 'Dhanuka Distributors (Dharampur)', 1050.00, 1090.00, 1350.00),
    ('a0000000-0000-0000-0000-000000000007', 'Yara Fertilizer Depot (Kalka)', 1580.00, 1640.00, 1850.00),
    ('a0000000-0000-0000-0000-000000000008', 'Himfed Theog Warehouse', 1510.00, 1560.00, 1750.00),
    ('a0000000-0000-0000-0000-000000000009', 'Multiplex Bio Depot (Solan)', 270.00, 290.00, 380.00),
    ('a0000000-0000-0000-0000-000000000010', 'Swiss Importers India Ltd (Delhi)', 3700.00, 3850.00, 4800.00)
ON CONFLICT (product_id) DO UPDATE SET
    wholesale_cost = EXCLUDED.wholesale_cost,
    landed_cost = EXCLUDED.landed_cost,
    retail_price_cache = EXCLUDED.retail_price_cache;

-- 3. Insert Sample Upper Shimla Apple Orchardists (Khata Accounts)
INSERT INTO customers (id, name, phone, village, orchard_name, credit_limit, current_balance, is_active)
VALUES
    ('c0000000-0000-0000-0000-000000000001', 'Ramesh Verma', '9816012345', 'Sandhu', 'Verma Apple Orchards', 150000.00, 34500.00, TRUE),
    ('c0000000-0000-0000-0000-000000000002', 'Suresh Thakur', '9816023456', 'Fagu', 'Himalayan Golden Heights', 100000.00, 18200.00, TRUE),
    ('c0000000-0000-0000-0000-000000000003', 'Chet Ram Sharma', '9816034567', 'Theog', 'Shali Peak Orchard', 80000.00, 5600.00, TRUE),
    ('c0000000-0000-0000-0000-000000000004', 'Virender Kanwar', '9816045678', 'Narkanda', 'Hatu Valley Plantations', 200000.00, 89000.00, TRUE),
    ('c0000000-0000-0000-0000-000000000005', 'Kuldeep Chandel', '9816056789', 'Matiana', 'Chandel Royal Gala Estate', 120000.00, 0.00, TRUE)
ON CONFLICT (phone) DO UPDATE SET
    name = EXCLUDED.name,
    village = EXCLUDED.village,
    credit_limit = EXCLUDED.credit_limit;

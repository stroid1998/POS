-- ==============================================================================
-- Migration 06: Seed Real Product Catalog & Agrochemical Suppliers
-- Kanwar Enterprises Agri-Retail POS & Mini-ERP (Theog, Shimla)
-- Ingests 473 inventory items from previous shop billing system & 18 distributors
-- ==============================================================================

-- 1. Agrochemical Suppliers Seed
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000001', 'AGRICARE CORPORATION', 'AGRICARE Representative', '9971109952', 'agricareco@distributor.in', '02AAACK1000M1Z5', 'HP-SML-AGRI-2024', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000002', 'AGRI-TECH ORGANICS INDIA', 'AGRI-TECH Representative', '9857211127', 'agritechor@distributor.in', '02AAACK1001M1Z5', 'HP-SML-AGRI-2025', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000003', 'AJAY ENTERPRISES', 'AJAY Representative', '9816638096', 'ajayenterp@distributor.in', '02AAACK1002M1Z5', 'HP-SML-AGRI-2026', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000004', 'ANVAY BEEJ COMPANY', 'ANVAY Representative', '9816000004', 'anvaybeejc@distributor.in', '02AAACK1003M1Z5', 'HP-SML-AGRI-2027', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000005', 'GULAB SEEDS PESTICIDES', 'GULAB Representative', '9816474808', 'gulabseeds@distributor.in', '02AAACK1004M1Z5', 'HP-SML-AGRI-2028', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000006', 'INGENE ORGANICS PRIVATE LIMITED', 'INGENE Representative', '8454074488', 'ingeneorga@distributor.in', '02AAACK1005M1Z5', 'HP-SML-AGRI-2029', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000007', 'KAMAL KOMAL & COMPANY', 'KAMAL Representative', '9418055455', 'kamalkomal@distributor.in', '02AAACK1006M1Z5', 'HP-SML-AGRI-2030', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000008', 'KRUSHI BIO-CHEM', 'KRUSHI Representative', '7744878611', 'krushibioc@distributor.in', '02AAACK1007M1Z5', 'HP-SML-AGRI-2031', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000009', 'MATE INDIA PVT L TD', 'MATE Representative', '9811525360', 'mateindiap@distributor.in', '02AAACK1008M1Z5', 'HP-SML-AGRI-2032', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000010', 'NARKANDA SALES CORPORATION', 'NARKANDA Representative', '9816042408', 'narkandasa@distributor.in', '02AAACK1009M1Z5', 'HP-SML-AGRI-2033', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000011', 'NOBEL SEEDS', 'NOBEL Representative', '9816442544', 'nobelseeds@distributor.in', '02AAACK1010M1Z5', 'HP-SML-AGRI-2034', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000012', 'PURI BROTHER', 'PURI Representative', '9816237037', 'puribrothe@distributor.in', '02AAACK1011M1Z5', 'HP-SML-AGRI-2035', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000013', 'R K SEEDS', 'R Representative', '9816000013', 'rkseeds@distributor.in', '02AAACK1012M1Z5', 'HP-SML-AGRI-2036', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000014', 'ROYAL TOUCH PAINTS', 'ROYAL Representative', '9888444791', 'royaltouch@distributor.in', '02AAACK1013M1Z5', 'HP-SML-AGRI-2037', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000015', 'SONI ENTERPRISES DHALLI', 'SONI Representative', '9816000015', 'sonienterp@distributor.in', '02AAACK1014M1Z5', 'HP-SML-AGRI-2038', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000016', 'SULPHUR MILLS', 'SULPHUR Representative', '9816000016', 'sulphurmil@distributor.in', '02AAACK1015M1Z5', 'HP-SML-AGRI-2039', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000017', 'Suttind Seed Pvt.Ltd', 'Suttind Representative', '9816000017', 'suttindsee@distributor.in', '02AAACK1016M1Z5', 'HP-SML-AGRI-2040', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;
INSERT INTO public.suppliers (id, name, contact_person, phone, email, gstin, license_no, address, current_balance, is_active)
VALUES ('e0000000-0000-0000-0000-000000000018', 'TAJTA ENTERPRISES', 'TAJTA Representative', '9816055770', 'tajtaenter@distributor.in', '02AAACK1017M1Z5', 'HP-SML-AGRI-2041', 'Theog / Shimla Agrochemical Market, HP', 0.0, true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, phone = EXCLUDED.phone;

-- 2. Real Product Catalog (473 Inventory Items)

INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000001', 'FERT-191919-1LTR-001', '890800000001', '19-19-19 NPK 1L', 'NPK 19-19-19 Water Soluble Fertilizer', 'General', 'Fertilizer', 'LTR', 1.0,
    307.5, 375.0, 431.25, 322.88, 356.25, 10,
    5, 0.0, 5, 'KE-2026-001', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000002', 'INSE-ABIC1K-1KG-002', '890800000002', 'Abic 1Kg', 'Agrochemical Insecticide Formulation', 'General', 'Insecticide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-002', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000003', 'FUNG-ACERBO-100ML-003', '890800000003', 'Acerbo 100ml', 'Pyraclostrobin 13.3% + Epoxiconazole 5.0% SE', 'BASF', 'Fungicide', 'ML', 100.0,
    810.0, 850.0, 977.5, 850.5, 807.5, 20,
    18, 45.0, 5, 'KE-2026-003', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000004', 'FUNG-ACERBO-1LTR-004', '890800000004', 'Acerbo 1L', 'Pyraclostrobin 13.3% + Epoxiconazole 5.0% SE', 'BASF', 'Fungicide', 'LTR', 1.0,
    7649.0, 8400.0, 9660.0, 8031.45, 7980.0, 10,
    18, 5.0, 5, 'KE-2026-004', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000005', 'FUNG-ACERBO-200ML-005', '890800000005', 'Acerbo 200ml', 'Pyraclostrobin 13.3% + Epoxiconazole 5.0% SE', 'BASF', 'Fungicide', 'ML', 200.0,
    1316.95, 1850.0, 2127.5, 1382.8, 1757.5, 20,
    18, 25.5, 5, 'KE-2026-005', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000006', 'FUNG-ACREBO-1LTR-006', '890800000006', 'Acrebo Sc500 1L', 'Pyraclostrobin 13.3% + Epoxiconazole 5.0% SE', 'BASF', 'Fungicide', 'LTR', 1.0,
    6482.2, 8450.0, 9717.5, 6806.31, 8027.5, 10,
    18, 6.0, 5, 'KE-2026-006', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000007', 'FUNG-ADAMAO-1LTR-007', '890800000007', 'Adama Orius 1L Tebuconzole 25.9%', 'Tebuconazole 25.9% EC', 'ADAMA', 'Fungicide', 'LTR', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 4.0, 5, 'KE-2026-007', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000008', 'SEED-ADVANT-10GM-008', '890800000008', 'Advanta (GS385) (Cauliflower) 10g', 'F1 Hybrid Vegetable Seed', 'Advanta Seeds', 'Seeds', 'GM', 10.0,
    550.0, 570.0, 655.5, 577.5, 541.5, 20,
    0, 18.0, 5, 'KE-2026-008', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000009', 'SEED-ADVANT-10GM-009', '890800000009', 'Advanta Vigro (Cabbage) 10g', 'F1 Hybrid Vegetable Seed', 'Advanta Seeds', 'Seeds', 'GM', 10.0,
    360.0, 400.0, 460.0, 378.0, 380.0, 20,
    0, 185.0, 5, 'KE-2026-009', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000010', 'ADJU-AGRI82-100GM-010', '890800000010', 'Agri 82 100 g/ml', 'Non-ionic Surfactant & Spreader 82%', 'Vestige', 'Adjuvant/Spreader', 'GM', 100.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-010', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000011', 'ADJU-AGRI82-500GM-011', '890800000011', 'Agri 82 500 g/ml', 'Non-ionic Surfactant & Spreader 82%', 'Vestige', 'Adjuvant/Spreader', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-011', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000012', 'FERT-AGRICA-1KG-012', '890800000012', 'Agricare (0-0-50) 1Kg', 'Potassium Sulphate (SOP 0-0-50)', 'Agricare Corporation', 'Fertilizer', 'KG', 1.0,
    200.0, 250.0, 287.5, 210.0, 237.5, 10,
    5, 8.0, 5, 'KE-2026-012', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000013', 'FERT-AGRICA-1KG-013', '890800000013', 'Agricare (0-52-34) 1Kg', 'Mono Potassium Phosphate (MKP 0-52-34)', 'Agricare Corporation', 'Fertilizer', 'KG', 1.0,
    230.0, 250.0, 287.5, 241.5, 237.5, 10,
    5, 0.0, 5, 'KE-2026-013', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000014', 'FERT-AGRICA-1LTR-014', '890800000014', 'Agricare FlowCon 1L Calcium 35%', 'Nutrient / Water Soluble Fertilizer', 'Agricare Corporation', 'Fertilizer', 'LTR', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    5, 11.0, 5, 'KE-2026-014', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000015', 'FUNG-AGRICA-500ML-015', '890800000015', 'Agricare FlowNCam 500ml N + Ca + Mg', 'Plant Protection Formulation', 'Agricare Corporation', 'Fungicide', 'ML', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 10.0, 5, 'KE-2026-015', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000016', 'FERT-AGRICA-500ML-016', '890800000016', 'Agricare FlowPot50 500ml Potash 50%', 'Nutrient / Water Soluble Fertilizer', 'Agricare Corporation', 'Fertilizer', 'ML', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    5, 9.0, 5, 'KE-2026-016', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000017', 'FUNG-ALIETT-500GM-017', '890800000017', 'Aliette 500gm', 'Fosetyl-Aluminium 80% WP', 'Bayer CropScience', 'Fungicide', 'GM', 500.0,
    1389.0, 1500.0, 1725.0, 1458.45, 1425.0, 20,
    18, 10.0, 5, 'KE-2026-017', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000018', 'INSE-ALIKA2-250ML-018', '890800000018', 'Alika 250ml', 'Thiamethoxam 12.6% + Lambda Cyhalothrin 9.5% ZC', 'Syngenta', 'Insecticide', 'ML', 250.0,
    656.0, 800.0, 920.0, 688.8, 760.0, 20,
    18, 0.0, 5, 'KE-2026-018', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000019', 'INSE-ALIKA5-500ML-019', '890800000019', 'Alika 500ml', 'Thiamethoxam 12.6% + Lambda Cyhalothrin 9.5% ZC', 'Syngenta', 'Insecticide', 'ML', 500.0,
    1394.0, 1700.0, 1955.0, 1463.7, 1615.0, 20,
    18, 9.0, 5, 'KE-2026-019', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000020', 'BIO -AMAZEX-1LTR-020', '890800000020', 'Amaze XL 1L', 'Amino Acids + Seaweed Ascophyllum Nodosum', 'Biostadt', 'Bio Stimulant', 'LTR', 1.0,
    1550.0, 1630.0, 1874.5, 1627.5, 1548.5, 10,
    5, 0.0, 5, 'KE-2026-020', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000021', 'BIO -AMBITI-1LTR-021', '890800000021', 'Ambition 1L', 'Amino Acids 46.9% + Fulvic Acid 2.0%', 'Bayer CropScience', 'Bio Stimulant', 'LTR', 1.0,
    943.0, 1150.0, 1322.5, 990.15, 1092.5, 10,
    5, 0.0, 5, 'KE-2026-021', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000022', 'TONI-AMIFOL-1LTR-022', '890800000022', 'Amifol K 1L', 'Potassium Solution with Free Amino Acids', 'General', 'Tonic', 'LTR', 1.0,
    1250.0, 1500.0, 1725.0, 1312.5, 1425.0, 10,
    5, 10.0, 5, 'KE-2026-022', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000023', 'FUNG-AMISTA-15ML-023', '890800000023', 'Amistar 15ml Azoxystrobin 23%', 'Azoxystrobin 23% SC', 'Syngenta', 'Fungicide', 'ML', 15.0,
    115.0, 130.0, 149.5, 120.75, 123.5, 20,
    18, 16.0, 5, 'KE-2026-023', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000024', 'FUNG-ANTRAC-500GM-024', '890800000024', 'Antracol 500gm', 'Propineb 70% WP', 'Bayer CropScience', 'Fungicide', 'GM', 500.0,
    389.0, 450.0, 517.5, 408.45, 427.5, 20,
    18, 0.0, 5, 'KE-2026-024', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000025', 'SEED-ANVAYA-1KG-025', '890800000025', 'Anvay AS-10 (Peas) 1Kg', 'Certified High-yielding Pea Seeds', 'Anvay Beej Company', 'Seeds', 'KG', 1.0,
    100.0, 130.0, 149.5, 105.0, 123.5, 10,
    0, 0.0, 5, 'KE-2026-025', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000026', 'SEED-ANVAYS-1KG-026', '890800000026', 'Anvay Samrat (Peas) 1kg', 'Certified High-yielding Pea Seeds', 'Anvay Beej Company', 'Seeds', 'KG', 1.0,
    240.0, 270.0, 310.5, 252.0, 256.5, 10,
    0, 9.0, 5, 'KE-2026-026', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000027', 'SEED-ANWAYK-1KG-027', '890800000027', 'Anway Karishma 1Kg', 'Certified High-yielding Pea Seeds', 'Anvay Beej Company', 'Seeds', 'KG', 1.0,
    95.0, 120.0, 138.0, 99.75, 114.0, 10,
    0, 0.0, 5, 'KE-2026-027', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000028', 'PGR-APLOMA-250ML-028', '890800000028', 'Aplomax 250ml', 'Plant Growth Regulator (Gibberellins + Cytokinins)', 'Agrinos', 'PGR', 'ML', 250.0,
    1420.0, 1600.0, 1840.0, 1491.0, 1520.0, 20,
    18, 4.0, 5, 'KE-2026-028', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000029', 'PGR-APLOMA-500ML-029', '890800000029', 'Aplomax 500ml', 'Plant Growth Regulator (Gibberellins + Cytokinins)', 'Agrinos', 'PGR', 'ML', 500.0,
    2760.0, 3100.0, 3565.0, 2898.0, 2945.0, 20,
    18, 7.0, 5, 'KE-2026-029', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000030', 'SEED-APPLES-1KG-030', '890800000030', 'Apple Seed 1Kg', 'Indigenous Apple Seedling Rootstock Seed', 'Local Farm Harvest', 'Seeds', 'KG', 1.0,
    1640.0, 2000.0, 2300.0, 1722.0, 1900.0, 10,
    0, 13.25, 5, 'KE-2026-030', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000031', 'PGR-APPLIN-500ML-031', '890800000031', 'Applin 500ml', 'Gibberellic Acid GA 4+7 + 6-Benzyladenine 1.8%', 'Sumitomo Chemical', 'PGR', 'ML', 500.0,
    5400.0, 5800.0, 6670.0, 5670.0, 5510.0, 20,
    18, 18.0, 5, 'KE-2026-031', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000032', 'PGR-APPLIT-250ML-032', '890800000032', 'Applite 250ml', 'Apple Fruit Development Promoter', 'Aries Agro', 'PGR', 'ML', 250.0,
    1650.0, 1850.0, 2127.5, 1732.5, 1757.5, 20,
    18, 8.0, 5, 'KE-2026-032', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000033', 'TONI-AQUACA-1LTR-033', '890800000033', 'Aquacal 1L Ca + Mg + N + B + Mo', 'Liquid Calcium + Magnesium + Boron + Nitrogen', 'General', 'Tonic', 'LTR', 1.0,
    330.0, 550.0, 632.5, 346.5, 522.5, 10,
    5, 4.0, 5, 'KE-2026-033', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000034', 'TONI-ARIESA-1LTR-034', '890800000034', 'Aries AgriPotash 1L Liq. Potassium', 'Liquid Potassium Citrate 20%', 'Aries Agro', 'Tonic', 'LTR', 1.0,
    615.3, 750.0, 862.5, 646.06, 712.5, 10,
    5, 10.0, 5, 'KE-2026-034', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000035', 'TONI-ARIESA-1LTR-035', '890800000035', 'Aries Agromin 1L Micronutrient Liquid', 'Multi-Micronutrient Liquid (Zn, Fe, Cu, Mn, B, Mo)', 'Aries Agro', 'Tonic', 'LTR', 1.0,
    235.0, 300.0, 345.0, 246.75, 285.0, 10,
    12, 4.0, 5, 'KE-2026-035', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000036', 'TONI-ARIESA-500ML-036', '890800000036', 'Aries Agromin 500ml Micronutrients Liquid', 'Multi-Micronutrient Liquid (Zn, Fe, Cu, Mn, B, Mo)', 'Aries Agro', 'Tonic', 'ML', 500.0,
    130.0, 180.0, 207.0, 136.5, 171.0, 20,
    12, 49.0, 5, 'KE-2026-036', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000037', 'TONI-ARIESA-500ML-037', '890800000037', 'Aries Aquacol 500ml Ca + Mg + N + B + Mo', 'Liquid Calcium + Magnesium + Boron + Nitrogen', 'Aries Agro', 'Tonic', 'ML', 500.0,
    175.0, 300.0, 345.0, 183.75, 285.0, 20,
    5, 0.0, 5, 'KE-2026-037', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000038', 'FERT-ARIESB-250GM-038', '890800000038', 'Aries Boron 250g Boron 20% Micronutrient Nutrient', 'Disodium Octaborate Tetrahydrate (Boron 20%)', 'Aries Agro', 'Fertilizer', 'GM', 250.0,
    95.0, 150.0, 172.5, 99.75, 142.5, 20,
    5, 136.0, 5, 'KE-2026-038', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000039', 'FERT-ARIESC-100GM-039', '890800000039', 'Aries Calcium 100g', 'Nutrient / Water Soluble Fertilizer', 'Aries Agro', 'Fertilizer', 'GM', 100.0,
    120.0, 150.0, 172.5, 126.0, 142.5, 20,
    5, 10.0, 5, 'KE-2026-039', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000040', 'TONI-ARIESC-100GM-040', '890800000040', 'Aries Chelacal (Calcium ) 100gm Chelated Calcium', 'Chelated Calcium (EDTA Ca 10%)', 'Aries Agro', 'Tonic', 'GM', 100.0,
    130.0, 150.0, 172.5, 136.5, 142.5, 20,
    5, 85.0, 5, 'KE-2026-040', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000041', 'TONI-ARIESC-100GM-041', '890800000041', 'Aries Chelamin(Zinc) 100g Chillated Zinc', 'Chelated Zinc (EDTA Zn 12%)', 'Aries Agro', 'Tonic', 'GM', 100.0,
    105.0, 150.0, 172.5, 110.25, 142.5, 20,
    12, 269.0, 5, 'KE-2026-041', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000042', 'FERT-ARIESF-1KG-042', '890800000042', 'Aries Fertimax(12-61-0) (Ammonium Phosphate) 1Kg NPK 12-61-0', 'Mono Ammonium Phosphate (MAP 12-61-0)', 'Aries Agro', 'Fertilizer', 'KG', 1.0,
    180.0, 200.0, 230.0, 189.0, 190.0, 10,
    5, 47.0, 5, 'KE-2026-042', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000043', 'FERT-ARIESF-1KG-043', '890800000043', 'Aries Fertisol 1kg', 'Water Soluble NPK + Micronutrients', 'Aries Agro', 'Fertilizer', 'KG', 1.0,
    245.0, 280.0, 322.0, 257.25, 266.0, 10,
    5, 20.0, 5, 'KE-2026-043', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000044', 'FUNG-ARIESH-1LTR-044', '890800000044', 'Aries HorticaB 1L Organic Br + Ca + N', 'Plant Protection Formulation', 'Aries Agro', 'Fungicide', 'LTR', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 3.0, 5, 'KE-2026-044', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000045', 'FERT-ARIESP-1LTR-045', '890800000045', 'Aries Pro Calcium 1L', 'Nutrient / Water Soluble Fertilizer', 'Aries Agro', 'Fertilizer', 'LTR', 1.0,
    570.0, 850.0, 977.5, 598.5, 807.5, 10,
    5, 25.0, 5, 'KE-2026-045', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000046', 'SEED-ASHOKA-1KG-046', '890800000046', 'Ashoka (Black Bean) 1Kg', 'High Yield Black French Bean Seeds', 'Ashoka Seeds', 'Seeds', 'KG', 1.0,
    615.0, 750.0, 862.5, 645.75, 712.5, 10,
    0, 13.0, 5, 'KE-2026-046', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000047', 'SEED-ASIAN-1KG-047', '890800000047', 'Asian', 'Certified Pea Seeds Selection', 'Asian Seeds', 'Seeds', 'KG', 1.0,
    100.0, 140.0, 161.0, 105.0, 133.0, 10,
    0, 0.0, 5, 'KE-2026-047', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000048', 'FUNG-AVATAR-1KG-048', '890800000048', 'Avatar 1 kg', 'Hexaconazole 4% + Zineb 68% WP', 'Indofil', 'Fungicide', 'KG', 1.0,
    965.0, 1025.0, 1178.75, 1013.25, 973.75, 10,
    18, 10.0, 5, 'KE-2026-048', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000049', 'FUNG-BASFCA-300GM-049', '890800000049', 'BASF Cabrio Top 300g Metiram 55% Pyraclostrobin 5%', 'Metiram 55% + Pyraclostrobin 5% WG', 'BASF', 'Fungicide', 'GM', 300.0,
    639.6, 780.0, 897.0, 671.58, 741.0, 20,
    18, 14.0, 5, 'KE-2026-049', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000050', 'FUNG-BASFCA-600GM-050', '890800000050', 'BASF Cabrio Top 600g Metiram 55% Pyraclostrobin 5%', 'Metiram 55% + Pyraclostrobin 5% WG', 'BASF', 'Fungicide', 'GM', 600.0,
    1425.0, 1550.0, 1782.5, 1496.25, 1472.5, 20,
    18, 10.0, 5, 'KE-2026-050', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000051', 'FUNG-BASFME-80ML-051', '890800000051', 'BASF Merivon 80ml Fluxapyroxad + Pyraclostrobin', 'Fluxapyroxad 250 g/L + Pyraclostrobin 250 g/L SC', 'BASF', 'Fungicide', 'ML', 80.0,
    1025.0, 1250.0, 1437.5, 1076.25, 1187.5, 20,
    18, 23.0, 5, 'KE-2026-051', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000052', 'TONI-BASFOL-1LTR-052', '890800000052', 'Basfoliar CaBMag SL 1L N + Ca + B + Mg', 'N + Ca + B + Mg Foliar Suspension', 'BASF', 'Tonic', 'LTR', 1.0,
    638.1, 800.0, 920.0, 670.0, 760.0, 10,
    5, 6.0, 5, 'KE-2026-052', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000053', 'FUNG-BAVIST-100GM-053', '890800000053', 'Bavistin 100gm', 'Carbendazim 50% WP', 'Crystal Crop Protection', 'Fungicide', 'GM', 100.0,
    100.0, 150.0, 172.5, 105.0, 142.5, 20,
    18, 256.0, 5, 'KE-2026-053', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000054', 'INSE-BAYERA-100ML-054', '890800000054', 'Bayer Alanto 100ml Systemic', 'Thiacloprid 21.7% SC', 'Bayer CropScience', 'Insecticide', 'ML', 100.0,
    317.8, 420.0, 483.0, 333.69, 399.0, 20,
    18, 60.0, 5, 'KE-2026-054', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000055', 'INSE-BAYERA-1LTR-055', '890800000055', 'Bayer Alanto 1L Systemic', 'Thiacloprid 21.7% SC', 'Bayer CropScience', 'Insecticide', 'LTR', 1.0,
    2644.92, 3200.0, 3680.0, 2777.17, 3040.0, 10,
    18, 20.0, 5, 'KE-2026-055', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000056', 'INSE-BAYERA-250ML-056', '890800000056', 'Bayer Alanto 250ml Systemic', 'Thiacloprid 21.7% SC', 'Bayer CropScience', 'Insecticide', 'ML', 250.0,
    697.0, 850.0, 977.5, 731.85, 807.5, 20,
    18, 1.0, 5, 'KE-2026-056', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000057', 'INSE-BAYERA-500ML-057', '890800000057', 'Bayer Alanto 500ml', 'Thiacloprid 21.7% SC', 'Bayer CropScience', 'Insecticide', 'ML', 500.0,
    1395.76, 1605.12, 1845.89, 1465.55, 1524.86, 20,
    18, 14.0, 5, 'KE-2026-057', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000058', 'FUNG-BAYERB-1LTR-058', '890800000058', 'Bayer Buonous 1L Systemic', 'Tebuconazole 38.39% SC', 'Bayer CropScience', 'Fungicide', 'LTR', 1.0,
    1640.0, 2000.0, 2300.0, 1722.0, 1900.0, 10,
    18, 8.0, 5, 'KE-2026-058', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000059', 'FUNG-BAYERB-250ML-059', '890800000059', 'Bayer Buonous 250ml Systemic', 'Tebuconazole 38.39% SC', 'Bayer CropScience', 'Fungicide', 'ML', 250.0,
    451.0, 550.0, 632.5, 473.55, 522.5, 20,
    18, 2.0, 5, 'KE-2026-059', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000060', 'FUNG-BAYERB-500ML-060', '890800000060', 'Bayer Buonous 500ml Systemic', 'Tebuconazole 38.39% SC', 'Bayer CropScience', 'Fungicide', 'ML', 500.0,
    940.0, 1000.0, 1150.0, 987.0, 950.0, 20,
    18, 20.0, 5, 'KE-2026-060', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000061', 'FUNG-BAYERL-1LTR-061', '890800000061', 'Bayer Luna 1L Systemic', 'Fluopyram 17.7% + Tebuconazole 17.7% SC', 'Bayer CropScience', 'Fungicide', 'LTR', 1.0,
    6400.0, 6500.0, 7475.0, 6720.0, 6175.0, 10,
    18, 12.0, 5, 'KE-2026-061', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000062', 'FUNG-BAYERL-250ML-062', '890800000062', 'Bayer Luna 250ml Systemic', 'Fluopyram 17.7% + Tebuconazole 17.7% SC', 'Bayer CropScience', 'Fungicide', 'ML', 250.0,
    1650.0, 1700.0, 1955.0, 1732.5, 1615.0, 20,
    18, 38.0, 5, 'KE-2026-062', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000063', 'SEED-BEHMI1-1KG-063', '890800000063', 'Behmi 1Kg', 'Wild Peach (Behmi) Hard Seedling Rootstock Seed', 'Local Forest Harvest', 'Seeds', 'KG', 1.0,
    200.0, 500.0, 575.0, 210.0, 475.0, 10,
    0, 2.9, 5, 'KE-2026-063', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000064', 'SEED-BEJOGI-10GM-064', '890800000064', 'Bejo Gideon (Cauliflower) 10g', 'Gideon F1 Hybrid Cauliflower Seed', 'Bejo Sheetal', 'Seeds', 'GM', 10.0,
    355.0, 400.0, 460.0, 372.75, 380.0, 20,
    0, 60.0, 5, 'KE-2026-064', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000065', 'FUNG-BHAGAM-1KG-065', '890800000065', 'Bhagam Bhag 1Kg', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    100.0, 150.0, 172.5, 105.0, 142.5, 10,
    18, 20.0, 5, 'KE-2026-065', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000066', 'SEED-BHINDI-50GM-066', '890800000066', 'Bhindi Seed 50g', 'Okra / Bhindi High Yield Hybrid Seed', 'General', 'Seeds', 'GM', 50.0,
    82.0, 100.0, 115.0, 86.1, 95.0, 20,
    0, 8.0, 5, 'KE-2026-066', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000067', 'BIO -BINOL2-20GM-067', '890800000067', 'Binol 20 g', 'Triacontanol / Brassinolide Bio-stimulant', 'General', 'Bio Stimulant', 'GM', 20.0,
    35.0, 60.0, 69.0, 36.75, 57.0, 20,
    18, 482.0, 5, 'KE-2026-067', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000068', 'FUNG-BIORAP-500ML-068', '890800000068', 'Bio Rapid 500ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'ML', 500.0,
    180.0, 250.0, 287.5, 189.0, 237.5, 20,
    18, 0.0, 5, 'KE-2026-068', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000069', 'FERT-BIORAP-1PACK-069', '890800000069', 'Bio rapido 19-19-19', 'NPK 19-19-19 Water Soluble Fertilizer', 'General', 'Fertilizer', 'PACK', 1.0,
    139.4, 170.0, 195.5, 146.37, 161.5, 20,
    5, 1.0, 5, 'KE-2026-069', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000070', 'PGR-BIOSTA-1LTR-070', '890800000070', 'Biostadt Dormex 1L Hydrogen Cyanamide 49%', 'Hydrogen Cyanamide 49% Bud Breaker', 'Biostadt', 'PGR', 'LTR', 1.0,
    500.0, 700.0, 805.0, 525.0, 665.0, 10,
    18, 10.0, 5, 'KE-2026-070', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000071', 'FUNG-BIOSTA-100GM-071', '890800000071', 'BioStadt Roko 100g', 'Thiophanate Methyl 70% WP', 'Biostadt', 'Fungicide', 'GM', 100.0,
    125.0, 175.0, 201.25, 131.25, 166.25, 20,
    18, 0.0, 5, 'KE-2026-071', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000072', 'BIO -BIOVIT-1KG-072', '890800000072', 'Biovita 1 Kg/L', 'Ascophyllum Nodosum Seaweed Extract Liquid', 'PI Industries', 'Bio Stimulant', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    5, 0.0, 5, 'KE-2026-072', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000073', 'BIO -BIOZYM-1LTR-073', '890800000073', 'Biozyme Fruit+ 1L Seaweed Extract Amino acids', 'Seaweed Extract + Hydrolysed Protein Amino Acids', 'Biostadt', 'Bio Stimulant', 'LTR', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    5, 1.0, 5, 'KE-2026-073', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000074', 'FUNG-BODOMI-4KG-074', '890800000074', 'Bodomixture Supreme 4Kg', 'Bordeaux Mixture (Copper Sulphate + Lime)', 'General', 'Fungicide', 'KG', 4.0,
    450.0, 550.0, 632.5, 472.5, 522.5, 10,
    18, 0.0, 5, 'KE-2026-074', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000075', 'FUNG-BODOMI-5KG-075', '890800000075', 'Bodomixture Supreme 5Kg', 'Bordeaux Mixture (Copper Sulphate + Lime)', 'General', 'Fungicide', 'KG', 5.0,
    500.0, 625.0, 718.75, 525.0, 593.75, 10,
    18, 3.0, 5, 'KE-2026-075', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000076', 'FUNG-BONANZ-500GM-076', '890800000076', 'Bonanza 500 g/ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 500.0,
    492.0, 600.0, 690.0, 516.6, 570.0, 20,
    18, 0.0, 5, 'KE-2026-076', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000077', 'FUNG-BONANZ-500ML-077', '890800000077', 'Bonanza 500ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'ML', 500.0,
    512.5, 625.0, 718.75, 538.12, 593.75, 20,
    18, 0.0, 5, 'KE-2026-077', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000078', 'FUNG-BOON1L-1LTR-078', '890800000078', 'Boon 1L', 'Plant Protection Formulation', 'General', 'Fungicide', 'LTR', 1.0,
    900.0, 950.0, 1092.5, 945.0, 902.5, 10,
    18, 0.0, 5, 'KE-2026-078', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000079', 'FUNG-BOON50-500ML-079', '890800000079', 'Boon 500ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'ML', 500.0,
    500.0, 530.0, 609.5, 525.0, 503.5, 20,
    18, 0.0, 5, 'KE-2026-079', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000080', 'FERT-BORICA-1KG-080', '890800000080', 'Boric acid 1Kg', 'Boric Acid Micronutrient (Boron 17%)', 'General', 'Fertilizer', 'KG', 1.0,
    172.2, 210.0, 241.5, 180.81, 199.5, 10,
    5, 0.0, 5, 'KE-2026-080', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000081', 'FUNG-BOUNOU-1LTR-081', '890800000081', 'Bounous 1L', 'Tebuconazole 38.39% SC', 'Bayer CropScience', 'Fungicide', 'LTR', 1.0,
    1558.0, 1900.0, 2185.0, 1635.9, 1805.0, 10,
    18, 0.0, 5, 'KE-2026-081', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000082', 'SEED-BROCOL-10GM-082', '890800000082', 'Brocoli Lucky 10g', 'Broccoli Exotic Vegetable Seed', 'Sakata / Bejo', 'Seeds', 'GM', 10.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    0, 0.0, 5, 'KE-2026-082', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000083', 'FUNG-BROMAT-1LTR-083', '890800000083', 'Bromate 1L', 'Plant Protection Formulation', 'General', 'Fungicide', 'LTR', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-083', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000084', 'PGR-BSL4AG-1LTR-084', '890800000084', 'BSL4 - Agri 1L Ortho Silicic Acid 2%', 'Ortho Silicic Acid 2%', 'General', 'PGR', 'LTR', 1.0,
    942.86, 1100.0, 1265.0, 990.0, 1045.0, 10,
    5, 14.0, 5, 'KE-2026-084', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000085', 'FUNG-BUDMAK-1KG-085', '890800000085', 'Bud Maker 1Kg', 'Plant Protection Formulation', 'MAK Lubes', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 1.0, 5, 'KE-2026-085', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000086', 'FERT-CALCIU-100GM-086', '890800000086', 'Calcium 100g', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'GM', 100.0,
    123.0, 150.0, 172.5, 129.15, 142.5, 20,
    5, 0.0, 5, 'KE-2026-086', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000087', 'FERT-CALCIU-1PACK-087', '890800000087', 'Calcium Chloride', 'Calcium Chloride Flakes for Bitter Pit in Apples', 'General', 'Fertilizer', 'PACK', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-087', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000088', 'FERT-CALCIU-25KG-088', '890800000088', 'Calcium Nitrate 25kg', 'Calcium Nitrate (N 15.5% + Ca 18.8%) 100% Water Soluble', 'General', 'Fertilizer', 'KG', 25.0,
    1550.0, 1600.0, 1840.0, 1627.5, 1520.0, 10,
    5, 0.0, 5, 'KE-2026-088', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000089', 'TONI-CALIFA-1LTR-089', '890800000089', 'Cali-Fall 1L', 'Liquid Calcium + Nitrogen + Boron Apple Tonic', 'General', 'Tonic', 'LTR', 1.0,
    910.0, 1050.0, 1207.5, 955.5, 997.5, 10,
    5, 20.0, 5, 'KE-2026-089', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000090', 'TONI-CALIFA-500ML-090', '890800000090', 'Cali-Fall 500ml', 'Liquid Calcium + Nitrogen + Boron Apple Tonic', 'General', 'Tonic', 'ML', 500.0,
    470.0, 550.0, 632.5, 493.5, 522.5, 20,
    5, 19.0, 5, 'KE-2026-090', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000091', 'TONI-CALITE-1LTR-091', '890800000091', 'Calitech 1L', 'Calcium Chelate + Nitrogen + Trace Elements', 'General', 'Tonic', 'LTR', 1.0,
    1133.33, 1330.0, 1529.5, 1190.0, 1263.5, 10,
    5, 9.0, 5, 'KE-2026-091', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000092', 'TONI-CALMAG-1LTR-092', '890800000092', 'Calmag 5% 1L', 'Liquid Calcium + Magnesium Nitrate', 'General', 'Tonic', 'LTR', 1.0,
    809.52, 1250.0, 1437.5, 850.0, 1187.5, 10,
    5, 10.0, 5, 'KE-2026-092', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000093', 'FUNG-CALMIN-1KG-093', '890800000093', 'Calmin B 1 Kg/L', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-093', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000094', 'FUNG-CAPTAF-500GM-094', '890800000094', 'Captaf 500 g/ml', 'Captan 50% WP', 'Rallis Tata', 'Fungicide', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-094', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000095', 'PACK-CARDBO-1UNIT-095', '890800000095', 'Cardboard (13'') Single', 'Apple Telescopic Corrugated Export Carton', 'General', 'Packaging', 'UNIT', 1.0,
    61.0, 63.0, 72.45, 64.05, 59.85, 20,
    12, 9.0, 5, 'KE-2026-095', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000096', 'PACK-CARDBO-1UNIT-096', '890800000096', 'Cardboard', 'Apple Telescopic Corrugated Export Carton', 'General', 'Packaging', 'UNIT', 1.0,
    58.0, 61.0, 70.15, 60.9, 57.95, 20,
    12, 0.0, 5, 'KE-2026-096', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000097', 'PACK-CARDBO-1UNIT-097', '890800000097', 'Cardboard', 'Apple Telescopic Corrugated Export Carton', 'General', 'Packaging', 'UNIT', 1.0,
    44.0, 46.0, 52.9, 46.2, 43.7, 20,
    12, 0.0, 5, 'KE-2026-097', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000098', 'FUNG-CAUSTI-1KG-098', '890800000098', 'Caustic Soda 1 kg', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    110.0, 160.0, 184.0, 115.5, 152.0, 10,
    18, 10.0, 5, 'KE-2026-098', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000099', 'FUNG-CHAMAK-1KG-099', '890800000099', 'Chamak+ 1 Kg/L', 'Plant Protection Formulation', 'MAK Lubes', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-099', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000100', 'TONI-CHELAC-100GM-100', '890800000100', 'ChelaCop 100gm', 'Chelated Copper (EDTA Cu 12%)', 'General', 'Tonic', 'GM', 100.0,
    135.0, 155.25, 178.54, 141.75, 147.49, 20,
    5, 50.0, 5, 'KE-2026-100', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000101', 'TONI-CHELAM-250GM-101', '890800000101', 'ChelaMag 250gm', 'Chelated Magnesium (EDTA Mg 6%)', 'General', 'Tonic', 'GM', 250.0,
    295.0, 339.25, 390.14, 309.75, 322.29, 20,
    5, 40.0, 5, 'KE-2026-101', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000102', 'FERT-CHELLA-100GM-102', '890800000102', 'Chellamine(zinc) 100 g/ml', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'GM', 100.0,
    131.2, 160.0, 184.0, 137.76, 152.0, 20,
    5, 0.0, 5, 'KE-2026-102', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000103', 'SEED-CLAUSE-10GM-103', '890800000103', 'Clause HimDev (Cauliflower) 10g', 'HimDev F1 Hybrid Snowball Cauliflower Seed', 'HM Clause', 'Seeds', 'GM', 10.0,
    540.0, 620.0, 713.0, 567.0, 589.0, 20,
    0, 40.0, 5, 'KE-2026-103', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000104', 'HARD-CLIP1K-1KG-104', '890800000104', 'Clip 1 kg', 'Apple Branch Training & Fruit Thinning Clips', 'General', 'Hardware', 'KG', 1.0,
    120.0, 130.0, 149.5, 126.0, 123.5, 10,
    18, 0.0, 5, 'KE-2026-104', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000105', 'FUNG-COMPAN-1KG-105', '890800000105', 'Companion 1Kg', 'Carbendazim 12% + Mancozeb 63% WP', 'Indofil', 'Fungicide', 'KG', 1.0,
    490.0, 550.0, 632.5, 514.5, 522.5, 10,
    18, 0.0, 5, 'KE-2026-105', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000106', 'FUNG-COMPAN-500GM-106', '890800000106', 'Companion 500gm', 'Carbendazim 12% + Mancozeb 63% WP', 'Indofil', 'Fungicide', 'GM', 500.0,
    280.0, 340.0, 391.0, 294.0, 323.0, 20,
    18, 28.0, 5, 'KE-2026-106', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000107', 'FUNG-CORALW-1PACK-107', '890800000107', 'Coral White', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-107', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000108', 'INSE-COSAVE-500GM-108', '890800000108', 'Cosavet (Sulphur 80%) 500gm Sulphur 80%', 'Sulphur 80% WDG (Fungicide & Acaricide)', 'Sulphur Mills', 'Insecticide', 'GM', 500.0,
    60.0, 90.0, 103.5, 63.0, 85.5, 20,
    18, 65.0, 5, 'KE-2026-108', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000109', 'FUNG-CUMANL-1LTR-109', '890800000109', 'Cuman L 1L', 'Ziram 27% SC', 'Bayer CropScience', 'Fungicide', 'LTR', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-109', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000110', 'PACK-CUTPIE-1UNIT-110', '890800000110', 'Cut pieces', 'Apple Packing Material', 'General', 'Packaging', 'UNIT', 1.0,
    410.0, 500.0, 575.0, 430.5, 475.0, 20,
    12, 4.0, 5, 'KE-2026-110', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000111', 'INSE-CYPERX-1KG-111', '890800000111', 'Cyperx 1 Kg/L', 'Cypermethrin 10% / 25% EC', 'General', 'Insecticide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-111', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000112', 'INSE-CYPERX-250GM-112', '890800000112', 'Cyperx 250 g/ml', 'Cypermethrin 10% / 25% EC', 'General', 'Insecticide', 'GM', 250.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-112', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000113', 'INSE-CYPERX-500GM-113', '890800000113', 'Cyperx 500 g/ml', 'Cypermethrin 10% / 25% EC', 'General', 'Insecticide', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-113', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000114', 'INSE-DECISI-100ML-114', '890800000114', 'Decision EC101 100ml', 'Chlorpyriphos 50% + Cypermethrin 5% EC', 'General', 'Insecticide', 'ML', 100.0,
    232.2, 320.0, 368.0, 243.81, 304.0, 20,
    18, 48.0, 5, 'KE-2026-114', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000115', 'INSE-DECISI-250ML-115', '890800000115', 'Decision EC101 250ml', 'Chlorpyriphos 50% + Cypermethrin 5% EC', 'General', 'Insecticide', 'ML', 250.0,
    532.3, 700.0, 805.0, 558.91, 665.0, 20,
    18, 39.0, 5, 'KE-2026-115', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000116', 'FERT-DELTA1-1KG-116', '890800000116', 'Delta 18-18-18 1Kg', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'KG', 1.0,
    150.0, 172.5, 198.37, 157.5, 163.88, 10,
    5, 20.0, 5, 'KE-2026-116', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000117', 'FUNG-DISCOV-1PACK-117', '890800000117', 'Discovery', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-117', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000118', 'FERT-DOLOMI-25KG-118', '890800000118', 'Dolomite 25Kg', 'Dolomite (Calcium Magnesium Carbonate Soil Amendment)', 'General', 'Fertilizer', 'KG', 25.0,
    190.0, 300.0, 345.0, 199.5, 285.0, 10,
    5, 15.0, 5, 'KE-2026-118', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000119', 'INSE-DURMET-500ML-119', '890800000119', 'Durmet 500ml', 'Chlorpyriphos 20% EC', 'FMC', 'Insecticide', 'ML', 500.0,
    164.0, 200.0, 230.0, 172.2, 190.0, 20,
    18, 0.0, 5, 'KE-2026-119', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000120', 'INSE-DURSBA-1LTR-120', '890800000120', 'Dursban 1L Chlorpyriphos 20%EC', 'Chlorpyriphos 20% EC', 'Corteva', 'Insecticide', 'LTR', 1.0,
    320.0, 400.0, 460.0, 336.0, 380.0, 10,
    18, 4.0, 5, 'KE-2026-120', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000121', 'PGR-EP50ET-500ML-121', '890800000121', 'EP-50 (Etheral) 500ml Etheral', 'Ethephon 39% SL Color & Ripening', 'Bayer CropScience', 'PGR', 'ML', 500.0,
    370.0, 450.0, 517.5, 388.5, 427.5, 20,
    18, 8.0, 5, 'KE-2026-121', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000122', 'PGR-ETHERA-100ML-122', '890800000122', 'Etheral 100ml', 'Ethephon 39% SL Color & Ripening', 'Bayer CropScience', 'PGR', 'ML', 100.0,
    190.0, 220.0, 253.0, 199.5, 209.0, 20,
    18, 50.0, 5, 'KE-2026-122', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000123', 'PGR-ETHREL-1LTR-123', '890800000123', 'Ethrel 1L', 'Ethephon 39% SL Color & Ripening', 'Bayer CropScience', 'PGR', 'LTR', 1.0,
    1370.0, 1580.0, 1817.0, 1438.5, 1501.0, 10,
    18, 20.0, 5, 'KE-2026-123', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000124', 'PGR-ETHREL-500ML-124', '890800000124', 'Ethrel 500ml', 'Ethephon 39% SL Color & Ripening', 'Bayer CropScience', 'PGR', 'ML', 500.0,
    745.0, 900.0, 1035.0, 782.25, 855.0, 20,
    18, 19.0, 5, 'KE-2026-124', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000125', 'FUNG-EZANGA-1PACK-125', '890800000125', 'Ezangad', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-125', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000126', 'TOOL-FALCO1-1PACK-126', '890800000126', 'Falco 160', 'Heavy Duty Orchard Pruning Secateur Shears', 'Falcon Garden Tools', 'Tools', 'PACK', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-126', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000127', 'TOOL-FALCO7-1PACK-127', '890800000127', 'Falco 7', 'Heavy Duty Orchard Pruning Secateur Shears', 'Falcon Garden Tools', 'Tools', 'PACK', 1.0,
    3750.0, 3900.0, 4485.0, 3937.5, 3705.0, 20,
    18, 0.0, 5, 'KE-2026-127', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000128', 'TOOL-FALCON-1PACK-128', '890800000128', 'Falcon Saw', 'Heavy Duty Orchard Pruning Secateur Shears', 'Falcon Garden Tools', 'Tools', 'PACK', 1.0,
    650.0, 700.0, 805.0, 682.5, 665.0, 20,
    18, 2.0, 5, 'KE-2026-128', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000129', 'SEED-FALGUN-1KG-129', '890800000129', 'Falguni(Bean) 1Kg', 'Falguni High Yield Pole French Bean Seed', 'General', 'Seeds', 'KG', 1.0,
    875.0, 1050.0, 1207.5, 918.75, 997.5, 10,
    0, 173.5, 5, 'KE-2026-129', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000130', 'INSE-FASTCA-25LTR-130', '890800000130', 'Fast Cartap Hydrochloride 50% Pissu k lea..... For 25 L - 30 L water', 'Cartap Hydrochloride 50% SP', 'General', 'Insecticide', 'LTR', 25.0,
    81.0, 100.0, 115.0, 85.05, 95.0, 10,
    18, 100.0, 5, 'KE-2026-130', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000131', 'FERT-FINOFE-100GM-131', '890800000131', 'Finofert (Calcium) 100gm', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'GM', 100.0,
    80.0, 130.0, 149.5, 84.0, 123.5, 20,
    5, 100.0, 5, 'KE-2026-131', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000132', 'FERT-FINOFE-100GM-132', '890800000132', 'Finofert (Magnesium) 100gm', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'GM', 100.0,
    85.0, 150.0, 172.5, 89.25, 142.5, 20,
    5, 100.0, 5, 'KE-2026-132', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000133', 'FUNG-FLORA1-100GM-133', '890800000133', 'Flora 100 g/ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 100.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-133', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000134', 'FUNG-FLORA1-1KG-134', '890800000134', 'Flora 1 Kg/L', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-134', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000135', 'FUNG-FMCCAZ-1LTR-135', '890800000135', 'FMC CaZBo 1L', 'Plant Protection Formulation', 'FMC', 'Fungicide', 'LTR', 1.0,
    1107.0, 1350.0, 1552.5, 1162.35, 1282.5, 10,
    18, 0.0, 5, 'KE-2026-135', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000136', 'INSE-FMCDUR-1LTR-136', '890800000136', 'FMC Durmet 1L Chlorpyriphos 20%EC', 'Chlorpyriphos 20% EC', 'FMC', 'Insecticide', 'LTR', 1.0,
    320.0, 400.0, 460.0, 336.0, 380.0, 10,
    18, 3.0, 5, 'KE-2026-136', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000137', 'FUNG-FMCPET-1LTR-137', '890800000137', 'FMC Petra 1L', 'Plant Protection Formulation', 'FMC', 'Fungicide', 'LTR', 1.0,
    1100.0, 1200.0, 1380.0, 1155.0, 1140.0, 10,
    18, 9.0, 5, 'KE-2026-137', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000138', 'SEED-FORTAL-10GM-138', '890800000138', 'Fortaleza (Cauliflower) 10g', 'Fortaleza F1 Hybrid Tropical Cauliflower Seed', 'Seminis', 'Seeds', 'GM', 10.0,
    570.0, 650.0, 747.5, 598.5, 617.5, 20,
    0, 58.0, 5, 'KE-2026-138', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000139', 'FUNG-FORTEX-1PACK-139', '890800000139', 'Forte XL', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    1271.0, 1550.0, 1782.5, 1334.55, 1472.5, 20,
    18, 3.3, 5, 'KE-2026-139', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000140', 'FUNG-GEDION-10GM-140', '890800000140', 'Gedion 10g', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 10.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-140', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000141', 'PGR-GIBBER-1PACK-141', '890800000141', 'Gibberalic Acid', 'Gibberellic Acid 0.001% / 90% Powder', 'General', 'PGR', 'PACK', 1.0,
    65.6, 80.0, 92.0, 68.88, 76.0, 20,
    18, 0.0, 5, 'KE-2026-141', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000142', 'SEED-GIEWON-1PACK-142', '890800000142', 'Giewont (Cauliflower)', 'Giewont Hybrid High Altitude Cauliflower Seed', 'Syngenta', 'Seeds', 'PACK', 1.0,
    680.0, 750.0, 862.5, 714.0, 712.5, 20,
    0, 100.0, 5, 'KE-2026-142', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000143', 'SAFE-GLOVES-1PACK-143', '890800000143', 'Gloves', 'Chemical Resistant Nitrile/Rubber Spraying Gloves', 'General', 'Safety', 'PACK', 1.0,
    123.0, 150.0, 172.5, 129.15, 142.5, 20,
    18, 17.0, 5, 'KE-2026-143', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000144', 'SAFE-GLOVES-1PACK-144', '890800000144', 'Gloves Black', 'Chemical Resistant Nitrile/Rubber Spraying Gloves', 'General', 'Safety', 'PACK', 1.0,
    77.9, 95.0, 109.25, 81.8, 90.25, 20,
    18, 0.0, 5, 'KE-2026-144', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000145', 'PACK-GRAFTI-1UNIT-145', '890800000145', 'Grafting Roll', 'Elastic Polyethylene Grafting Tape', 'General', 'Packaging', 'UNIT', 1.0,
    45.0, 60.0, 69.0, 47.25, 57.0, 20,
    18, 41.0, 5, 'KE-2026-145', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000146', 'PACK-GRAFTI-1KG-146', '890800000146', 'Grafting Roll 1Kg', 'Elastic Polyethylene Grafting Tape', 'General', 'Packaging', 'KG', 1.0,
    225.0, 280.0, 322.0, 236.25, 266.0, 10,
    18, 0.0, 5, 'KE-2026-146', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000147', 'HERB-GRAMEX-1LTR-147', '890800000147', 'GrameX 1L', 'Paraquat Dichloride 24% SL', 'General', 'Herbicide', 'LTR', 1.0,
    475.6, 580.0, 667.0, 499.38, 551.0, 10,
    18, 3.0, 5, 'KE-2026-147', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000148', 'HERB-GRAMOX-1KG-148', '890800000148', 'Gramoxone 1 Kg/L', 'Paraquat Dichloride 24% SL', 'Syngenta', 'Herbicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-148', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000149', 'HERB-GRAMOX-250GM-149', '890800000149', 'Gramoxone 250 g/ml', 'Paraquat Dichloride 24% SL', 'Syngenta', 'Herbicide', 'GM', 250.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-149', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000150', 'FERT-HIGHK2-1LTR-150', '890800000150', 'High K-20 1L', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'LTR', 1.0,
    890.0, 1000.0, 1150.0, 934.5, 950.0, 10,
    5, 20.0, 5, 'KE-2026-150', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000151', 'PACK-HIMPAC-1PACK-151', '890800000151', 'himpack', 'Apple Telescopic Corrugated 5-Ply Carton', 'Himpack', 'Packaging', 'PACK', 1.0,
    60.0, 65.0, 74.75, 63.0, 61.75, 20,
    12, 0.0, 5, 'KE-2026-151', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000152', 'PACK-HIMPAC-1UNIT-152', '890800000152', 'himpack', 'Apple Telescopic Corrugated 5-Ply Carton', 'Himpack', 'Packaging', 'UNIT', 1.0,
    58.0, 63.0, 72.45, 60.9, 59.85, 20,
    12, 0.0, 5, 'KE-2026-152', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000153', 'OILS-HMOVAY-20LTR-153', '890800000153', 'HMO (VAYU) 20L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'VAYU', 'Oils', 'LTR', 20.0,
    2500.0, 2650.0, 3047.5, 2625.0, 2517.5, 10,
    18, 0.0, 5, 'KE-2026-153', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000154', 'OILS-HMOVAY-5LTR-154', '890800000154', 'HMO (VAYU) 5L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'VAYU', 'Oils', 'LTR', 5.0,
    750.0, 680.0, 782.0, 787.5, 646.0, 10,
    18, 13.0, 5, 'KE-2026-154', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000155', 'OILS-HPTSO2-20LTR-155', '890800000155', 'HP TSO 20L TSO Oil', 'Tree Spray Oil (Dormant San Jose Scale Control)', 'HPCL', 'Oils', 'LTR', 20.0,
    2500.0, 2620.0, 3013.0, 2625.0, 2489.0, 10,
    18, 9.0, 5, 'KE-2026-155', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000156', 'INSE-HYDROG-500ML-156', '890800000156', 'Hydrogen Peroxide 30% 500ml', 'Agrochemical Insecticide Formulation', 'General', 'Insecticide', 'ML', 500.0,
    400.0, 450.0, 517.5, 420.0, 427.5, 20,
    18, 17.0, 5, 'KE-2026-156', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000157', 'INSE-INCOME-500GM-157', '890800000157', 'Income 500gm', 'Acetamiprid 20% SP', 'General', 'Insecticide', 'GM', 500.0,
    205.5, 270.0, 310.5, 215.78, 256.5, 20,
    18, 0.0, 5, 'KE-2026-157', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000158', 'FUNG-INDEX1-100GM-158', '890800000158', 'Index 100g', 'Myclobutanil 10% WP', 'Indofil', 'Fungicide', 'GM', 100.0,
    150.0, 160.0, 184.0, 157.5, 152.0, 20,
    18, 35.0, 5, 'KE-2026-158', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000159', 'FUNG-INDOFI-500GM-159', '890800000159', 'Indofil Avatar 500g Hexaconazole 4% Zineb 68% Systemic and Contact', 'Hexaconazole 4% + Zineb 68% WP', 'Indofil', 'Fungicide', 'GM', 500.0,
    500.0, 550.0, 632.5, 525.0, 522.5, 20,
    18, 19.0, 5, 'KE-2026-159', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000160', 'INSE-INDOFI-500ML-160', '890800000160', 'Indofil Ceasemite 500ml Propargite 42% Hexythiazox 2%', 'Propargite 42% + Hexythiazox 2% EC', 'Indofil', 'Insecticide', 'ML', 500.0,
    930.0, 1200.0, 1380.0, 976.5, 1140.0, 20,
    18, 5.0, 5, 'KE-2026-160', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000161', 'INSE-INDOFI-1LTR-161', '890800000161', 'Indofil Ceasmite 1L Propargite 42% Hexythiazox 2%', 'Propargite 42% + Hexythiazox 2% EC', 'Indofil', 'Insecticide', 'LTR', 1.0,
    1820.0, 2100.0, 2415.0, 1911.0, 1995.0, 10,
    18, 5.0, 5, 'KE-2026-161', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000162', 'FUNG-INDOSM-1LTR-162', '890800000162', 'Indosmart (Dodine) 1L Liq.Dodine', 'Dodine 65% WP', 'Indofil', 'Fungicide', 'LTR', 1.0,
    2000.0, 2150.0, 2472.5, 2100.0, 2042.5, 10,
    18, 7.0, 5, 'KE-2026-162', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000163', 'FUNG-INDOSM-500ML-163', '890800000163', 'Indosmart (Dodine) 500ml Liq. Dodine', 'Dodine 65% WP', 'Indofil', 'Fungicide', 'ML', 500.0,
    1020.0, 1150.0, 1322.5, 1071.0, 1092.5, 20,
    18, 18.0, 5, 'KE-2026-163', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000164', 'ADJU-INDOTR-1LTR-164', '890800000164', 'Indotron Sticker 1L', 'Sticker & Spreader Adjuvant', 'Indofil', 'Adjuvant/Spreader', 'LTR', 1.0,
    262.71, 400.0, 460.0, 275.85, 380.0, 10,
    18, 10.0, 5, 'KE-2026-164', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000165', 'FUNG-INDREA-250ML-165', '890800000165', 'Indream 250ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'ML', 250.0,
    291.0, 380.0, 437.0, 305.55, 361.0, 20,
    18, 40.0, 5, 'KE-2026-165', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000166', 'INSE-INGENE-100ML-166', '890800000166', 'InGene Thiomax 100ml Thiamethoxam Systemic', 'Thiamethoxam 25% WG', 'InGene Organics', 'Insecticide', 'ML', 100.0,
    164.0, 200.0, 230.0, 172.2, 190.0, 20,
    18, 4.0, 5, 'KE-2026-166', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000167', 'INSE-INGENT-250ML-167', '890800000167', 'Ingen Thiomax 250ml', 'Thiamethoxam 25% WG', 'InGene Organics', 'Insecticide', 'ML', 250.0,
    246.0, 300.0, 345.0, 258.3, 285.0, 20,
    18, 0.0, 5, 'KE-2026-167', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000168', 'FUNG-INSYS1-100GM-168', '890800000168', 'Insys 100 g/mlt', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 100.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-168', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000169', 'FUNG-INTOP1-100GM-169', '890800000169', 'Intop 100gm', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 100.0,
    96.0, 175.0, 201.25, 100.8, 166.25, 20,
    18, 6.0, 5, 'KE-2026-169', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000170', 'FUNG-INTOP5-50GM-170', '890800000170', 'Intop 50g', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 50.0,
    50.0, 90.0, 103.5, 52.5, 85.5, 20,
    18, 16.0, 5, 'KE-2026-170', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000171', 'PAST-JKBLAC-1KG-171', '890800000171', 'JK Black Japan 1 Kg', 'Pruning Wound Bituminous Stem Dressing', 'JK Paints', 'Paste', 'KG', 1.0,
    160.0, 220.0, 253.0, 168.0, 209.0, 10,
    18, 10.0, 5, 'KE-2026-171', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000172', 'PAST-JKBLAC-500GM-172', '890800000172', 'JK Black Japan 500g', 'Pruning Wound Bituminous Stem Dressing', 'JK Paints', 'Paste', 'GM', 500.0,
    80.0, 120.0, 138.0, 84.0, 114.0, 20,
    18, 0.0, 5, 'KE-2026-172', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000173', 'PAST-JKEPEX-1KG-173', '890800000173', 'JK Epex WB', 'Water Based Antifungal Stem Wound Paste', 'JK Paints', 'Paste', 'KG', 1.0,
    220.0, 270.0, 310.5, 231.0, 256.5, 10,
    18, 0.0, 5, 'KE-2026-173', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000174', 'PAST-JKEPEX-500GM-174', '890800000174', 'JK Epex WB', 'Water Based Antifungal Stem Wound Paste', 'JK Paints', 'Paste', 'GM', 500.0,
    110.0, 150.0, 172.5, 115.5, 142.5, 20,
    18, 7.0, 5, 'KE-2026-174', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000175', 'FUNG-JKPAST-1KG-175', '890800000175', 'JK Past 1 Kg/L', 'Plant Protection Formulation', 'JK Paints', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-175', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000176', 'FUNG-JKPAST-500GM-176', '890800000176', 'JK Past 500 g/ml', 'Plant Protection Formulation', 'JK Paints', 'Fungicide', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-176', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000177', 'PAST-JKSTEM-10KG-177', '890800000177', 'JK Stem', 'Antiseptic Apple Trunk & Wound Healing Paste', 'JK Paints', 'Paste', 'KG', 10.0,
    550.0, 700.0, 805.0, 577.5, 665.0, 10,
    18, 5.0, 5, 'KE-2026-177', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000178', 'PAST-JKSTEM-20KG-178', '890800000178', 'JK Stem', 'Antiseptic Apple Trunk & Wound Healing Paste', 'JK Paints', 'Paste', 'KG', 20.0,
    1100.0, 1300.0, 1495.0, 1155.0, 1235.0, 10,
    18, 0.0, 5, 'KE-2026-178', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000179', 'PAST-JKSTEM-5KG-179', '890800000179', 'JK Stem', 'Antiseptic Apple Trunk & Wound Healing Paste', 'JK Paints', 'Paste', 'KG', 5.0,
    275.0, 350.0, 402.5, 288.75, 332.5, 10,
    18, 0.0, 5, 'KE-2026-179', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000180', 'PAST-JKSUPR-1KG-180', '890800000180', 'JK Supreme', 'Chaubatia / Copper Stem Dressing Orange Paste', 'JK Paints', 'Paste', 'KG', 1.0,
    190.0, 230.0, 264.5, 199.5, 218.5, 10,
    18, 9.0, 5, 'KE-2026-180', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000181', 'PAST-JKSUPR-500GM-181', '890800000181', 'JK Supreme', 'Chaubatia / Copper Stem Dressing Orange Paste', 'JK Paints', 'Paste', 'GM', 500.0,
    95.0, 120.0, 138.0, 99.75, 114.0, 20,
    18, 5.0, 5, 'KE-2026-181', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000182', 'PAST-JKTREE-500ML-182', '890800000182', 'JK Tree Seal 500ml', 'Tree Pruning Cut Sealant & Grafting Coating', 'JK Paints', 'Paste', 'ML', 500.0,
    229.6, 280.0, 322.0, 241.08, 266.0, 20,
    18, 15.0, 5, 'KE-2026-182', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000183', 'INSE-JUMP2G-2GM-183', '890800000183', 'Jump 2gm', 'Fipronil 80% WG', 'Bayer CropScience', 'Insecticide', 'GM', 2.0,
    36.44, 60.0, 69.0, 38.26, 57.0, 20,
    18, 788.0, 5, 'KE-2026-183', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000184', 'SEED-KANCHE-1KG-184', '890800000184', 'Kanchenjunga 1Kg', 'Kanchenjunga High Elevation Pea Seed', 'Noble Seeds', 'Seeds', 'KG', 1.0,
    139.4, 170.0, 195.5, 146.37, 161.5, 10,
    0, 8.0, 5, 'KE-2026-184', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000185', 'FUNG-KARATH-140ML-185', '890800000185', 'Karathane Gold 140ml', 'Meptyldinocap 35.7% EC', 'Corteva', 'Fungicide', 'ML', 140.0,
    398.31, 540.0, 621.0, 418.23, 513.0, 20,
    18, 40.0, 5, 'KE-2026-185', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000186', 'SEED-KAVERI-10KG-186', '890800000186', 'Kaveri 10kg', 'Kaveri KS-10 Hybrid Garden Pea Seed', 'Kaveri Seeds', 'Seeds', 'KG', 10.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    0, 0.0, 5, 'KE-2026-186', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000187', 'SEED-KAVERI-1KG-187', '890800000187', 'Kaveri KS10 1Kg', 'Kaveri KS-10 Hybrid Garden Pea Seed', 'Kaveri Seeds', 'Seeds', 'KG', 1.0,
    95.0, 160.0, 184.0, 99.75, 152.0, 10,
    0, 11.0, 5, 'KE-2026-187', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000188', 'SEED-KAVERI-1KG-188', '890800000188', 'Kaveri KS-1110 (Peas) 1Kg', 'Kaveri KS-10 Hybrid Garden Pea Seed', 'Kaveri Seeds', 'Seeds', 'KG', 1.0,
    123.0, 150.0, 172.5, 129.15, 142.5, 10,
    0, 28.0, 5, 'KE-2026-188', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000189', 'SEED-KAVERI-1KG-189', '890800000189', 'Kaveri (Peas) 1kg', 'Kaveri KS-10 Hybrid Garden Pea Seed', 'Kaveri Seeds', 'Seeds', 'KG', 1.0,
    150.0, 170.0, 195.5, 157.5, 161.5, 10,
    0, 0.0, 5, 'KE-2026-189', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000190', 'FUNG-KFIX1K-1KG-190', '890800000190', 'K-Fix 1 Kg/L', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-190', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000191', 'SEED-KHIRA1-10GM-191', '890800000191', 'Khira 10g', 'Green Cucumber Seed Selection', 'General', 'Seeds', 'GM', 10.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    0, 0.0, 5, 'KE-2026-191', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000192', 'SEED-KITCHE-1PACK-192', '890800000192', 'Kitchen Garden Seed', 'Certified Agricultural Seed Variety', 'General', 'Seeds', 'PACK', 1.0,
    20.0, 45.0, 51.75, 21.0, 42.75, 20,
    0, 0.0, 5, 'KE-2026-192', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000193', 'INSE-KUNOIC-250ML-193', '890800000193', 'Kunoichi 250ml', 'Cyflumetofen 20% SC (Miticide)', 'Insecticides India', 'Insecticide', 'ML', 250.0,
    2700.0, 2850.0, 3277.5, 2835.0, 2707.5, 20,
    18, 15.0, 5, 'KE-2026-193', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000194', 'INSE-KUNOIC-500ML-194', '890800000194', 'Kunoichi 500ml', 'Cyflumetofen 20% SC (Miticide)', 'Insecticides India', 'Insecticide', 'ML', 500.0,
    5350.0, 5500.0, 6325.0, 5617.5, 5225.0, 20,
    18, 6.0, 5, 'KE-2026-194', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000195', 'FUNG-LABOUR-1PACK-195', '890800000195', 'Labour', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    82.0, 100.0, 115.0, 86.1, 95.0, 20,
    18, 0.0, 5, 'KE-2026-195', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000196', 'PGR-LEGEND-48GM-196', '890800000196', 'Legend 48gm Potash', 'Potassium Bio-stimulant & Fruit Finisher', 'General', 'PGR', 'GM', 48.0,
    485.0, 600.0, 690.0, 509.25, 570.0, 20,
    18, 68.0, 5, 'KE-2026-196', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000197', 'FERT-LIMECH-10KG-197', '890800000197', 'Lime (Chuna) 10Kg', 'Hydrated Calcium Hydroxide / Quicklime', 'General', 'Fertilizer', 'KG', 10.0,
    155.0, 210.0, 241.5, 162.75, 199.5, 10,
    5, 9.0, 5, 'KE-2026-197', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000198', 'FERT-LIMECH-5KG-198', '890800000198', 'Lime (Chuna) 5Kg', 'Hydrated Calcium Hydroxide / Quicklime', 'General', 'Fertilizer', 'KG', 5.0,
    85.0, 120.0, 138.0, 89.25, 114.0, 10,
    5, 14.0, 5, 'KE-2026-198', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000199', 'OILS-LINSEE-1LTR-199', '890800000199', 'Linseed Oil 1L', 'Double Boiled Linseed Oil for Wound Seal', 'General', 'Oils', 'LTR', 1.0,
    170.0, 230.0, 264.5, 178.5, 218.5, 10,
    5, 17.0, 5, 'KE-2026-199', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000200', 'OILS-LINSEE-500ML-200', '890800000200', 'Linseed Oil 500ml', 'Double Boiled Linseed Oil for Wound Seal', 'General', 'Oils', 'ML', 500.0,
    90.0, 130.0, 149.5, 94.5, 123.5, 20,
    5, 4.0, 5, 'KE-2026-200', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000201', 'OILS-LINSEE-5LTR-201', '890800000201', 'Linseed Oil 5L', 'Double Boiled Linseed Oil for Wound Seal', 'General', 'Oils', 'LTR', 5.0,
    943.0, 1150.0, 1322.5, 990.15, 1092.5, 10,
    5, 2.0, 5, 'KE-2026-201', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000202', 'INSE-LIQUIF-1LTR-202', '890800000202', 'Liquiflo (Sulphur 55%) 1L Sulphur 55%', 'Colloidal Sulphur 55% SC', 'General', 'Insecticide', 'LTR', 1.0,
    225.0, 280.0, 322.0, 236.25, 266.0, 10,
    18, 0.0, 5, 'KE-2026-202', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000203', 'INSE-LIQUIF-500ML-203', '890800000203', 'Liquiflo (Sulphur 55%) 500ml', 'Colloidal Sulphur 55% SC', 'General', 'Insecticide', 'ML', 500.0,
    120.0, 170.0, 195.5, 126.0, 161.5, 20,
    18, 34.0, 5, 'KE-2026-203', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000204', 'FUNG-M45DIT-500GM-204', '890800000204', 'M-45 (Dithen) 500g Mancozeb 75', 'Mancozeb 75% WP', 'Indofil', 'Fungicide', 'GM', 500.0,
    225.0, 250.0, 287.5, 236.25, 237.5, 20,
    18, 115.0, 5, 'KE-2026-204', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000205', 'OILS-MACKHM-20LTR-205', '890800000205', 'Mack HMO 20L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'VAYU / HP', 'Oils', 'LTR', 20.0,
    2296.0, 2800.0, 3220.0, 2410.8, 2660.0, 10,
    18, 0.0, 5, 'KE-2026-205', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000206', 'FUNG-MAGIC1-100ML-206', '890800000206', 'Magic 100ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'ML', 100.0,
    287.0, 350.0, 402.5, 301.35, 332.5, 20,
    18, 0.0, 5, 'KE-2026-206', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000207', 'INSE-MAGIST-100ML-207', '890800000207', 'Magister 100ml Fenazaquin', 'Fenazaquin 10% EC (Miticide)', 'Eagle Plant Protect', 'Insecticide', 'ML', 100.0,
    300.0, 350.0, 402.5, 315.0, 332.5, 20,
    18, 11.0, 5, 'KE-2026-207', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000208', 'INSE-MAGIST-250ML-208', '890800000208', 'Magister 250ml Fenazaquin', 'Fenazaquin 10% EC (Miticide)', 'Eagle Plant Protect', 'Insecticide', 'ML', 250.0,
    635.0, 750.0, 862.5, 666.75, 712.5, 20,
    18, 25.0, 5, 'KE-2026-208', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000209', 'FUNG-MAGNES-10GM-209', '890800000209', 'Magnesium 10g', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 10.0,
    130.0, 160.0, 184.0, 136.5, 152.0, 20,
    18, 16.0, 5, 'KE-2026-209', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000210', 'SEED-MAHRAN-10GM-210', '890800000210', 'Mahrani (Cauliflower) 10g', 'Mahrani Snow White Cauliflower Seed', 'General', 'Seeds', 'GM', 10.0,
    620.0, 700.0, 805.0, 651.0, 665.0, 20,
    0, 39.0, 5, 'KE-2026-210', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000211', 'INSE-MAIDEN-1LTR-211', '890800000211', 'Maiden 1L', 'Hexythiazox 5.45% EC (Miticide)', 'Biostadt', 'Insecticide', 'LTR', 1.0,
    1700.0, 2000.0, 2300.0, 1785.0, 1900.0, 10,
    18, 10.0, 5, 'KE-2026-211', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000212', 'INSE-MAIDEN-500ML-212', '890800000212', 'Maiden 500ml', 'Hexythiazox 5.45% EC (Miticide)', 'Biostadt', 'Insecticide', 'ML', 500.0,
    870.0, 1000.0, 1150.0, 913.5, 950.0, 20,
    18, 19.0, 5, 'KE-2026-212', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000213', 'FUNG-MAKKIC-1KG-213', '890800000213', 'Makki (corn) 1Kg', 'Plant Protection Formulation', 'MAK Lubes', 'Fungicide', 'KG', 1.0,
    130.0, 150.0, 172.5, 136.5, 142.5, 10,
    18, 5.0, 5, 'KE-2026-213', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000214', 'OILS-MAKOIL-10LTR-214', '890800000214', 'MAK Oil HMO 10L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'MAK Lubes', 'Oils', 'LTR', 10.0,
    1390.0, 1450.0, 1667.5, 1459.5, 1377.5, 10,
    18, 1.0, 5, 'KE-2026-214', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000215', 'OILS-MAKOIL-20LTR-215', '890800000215', 'MAK Oil HMO 20L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'MAK Lubes', 'Oils', 'LTR', 20.0,
    2700.0, 2750.0, 3162.5, 2835.0, 2612.5, 10,
    18, 0.0, 5, 'KE-2026-215', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000216', 'OILS-MAKOIL-5LTR-216', '890800000216', 'MAK Oil HMO 5L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'MAK Lubes', 'Oils', 'LTR', 5.0,
    720.0, 750.0, 862.5, 756.0, 712.5, 10,
    18, 6.0, 5, 'KE-2026-216', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000217', 'FUNG-MALGUR-1PACK-217', '890800000217', 'Malguri', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    574.0, 700.0, 805.0, 602.7, 665.0, 20,
    18, 0.0, 5, 'KE-2026-217', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000218', 'FUNG-MARKER-1PACK-218', '890800000218', 'marker', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    20.5, 25.0, 28.75, 21.53, 23.75, 20,
    18, 0.0, 5, 'KE-2026-218', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000219', 'PACK-MARKER-1UNIT-219', '890800000219', 'Marker (Single)', 'Apple Packing Material', 'General', 'Packaging', 'UNIT', 1.0,
    14.0, 30.0, 34.5, 14.7, 28.5, 20,
    12, 0.0, 5, 'KE-2026-219', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000220', 'INSE-MARSHA-1LTR-220', '890800000220', 'Marshal 1L Carbosulfan 25%', 'Carbosulfan 25% EC', 'FMC', 'Insecticide', 'LTR', 1.0,
    1180.0, 1300.0, 1495.0, 1239.0, 1235.0, 10,
    18, 24.0, 5, 'KE-2026-220', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000221', 'INSE-MARSHA-250ML-221', '890800000221', 'Marshal 250ml Carbosulfqn 25%', 'Carbosulfan 25% EC', 'FMC', 'Insecticide', 'ML', 250.0,
    328.0, 400.0, 460.0, 344.4, 380.0, 20,
    18, 8.0, 5, 'KE-2026-221', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000222', 'FUNG-MATCAL-1KG-222', '890800000222', 'Matcal 1 Kg/L', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-222', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000223', 'FUNG-MATEK3-1LTR-223', '890800000223', 'Mate K-35 1L', 'Plant Protection Formulation', 'General', 'Fungicide', 'LTR', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-223', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000224', 'FUNG-MATRIX-100GM-224', '890800000224', 'Matrix 100gm', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 100.0,
    125.0, 180.0, 207.0, 131.25, 171.0, 20,
    18, 0.0, 5, 'KE-2026-224', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000225', 'FERT-MAXOZI-500ML-225', '890800000225', 'Maxo-Zinc 500ml Liq. Zinc', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'ML', 500.0,
    400.0, 500.0, 575.0, 420.0, 475.0, 20,
    5, 7.0, 5, 'KE-2026-225', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000226', 'TONI-MEGACA-1LTR-226', '890800000226', 'Megacare 1L', 'Foliar Calcium + Magnesium + Boron + Nitrogen', 'General', 'Tonic', 'LTR', 1.0,
    780.0, 1050.0, 1207.5, 819.0, 997.5, 10,
    5, 17.0, 5, 'KE-2026-226', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000227', 'TONI-MEGACA-500ML-227', '890800000227', 'Megacare 500ml Ca + Mg + B + N', 'Foliar Calcium + Magnesium + Boron + Nitrogen', 'General', 'Tonic', 'ML', 500.0,
    405.0, 550.0, 632.5, 425.25, 522.5, 20,
    5, 2.0, 5, 'KE-2026-227', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000228', 'FUNG-MEGHA-1PACK-228', '890800000228', 'Megha', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-228', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000229', 'INSE-MELAFI-1LTR-229', '890800000229', 'Melafithion 1L', 'Malathion 50% EC', 'General', 'Insecticide', 'LTR', 1.0,
    364.41, 500.0, 575.0, 382.63, 475.0, 10,
    18, 0.0, 5, 'KE-2026-229', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000230', 'FUNG-MERIVO-250ML-230', '890800000230', 'Merivon 250ml', 'Fluxapyroxad 250 g/L + Pyraclostrobin 250 g/L SC', 'BASF', 'Fungicide', 'ML', 250.0,
    2850.0, 3200.0, 3680.0, 2992.5, 3040.0, 20,
    18, 16.0, 5, 'KE-2026-230', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000231', 'PGR-MIRACU-1LTR-231', '890800000231', 'Miraculan 1L', 'Triacontanol 0.05% EC Plant Growth Booster', 'Lupin / Dhanuka', 'PGR', 'LTR', 1.0,
    364.41, 500.0, 575.0, 382.63, 475.0, 10,
    18, 0.0, 5, 'KE-2026-231', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000232', 'FUNG-MIRAVI-1LTR-232', '890800000232', 'Miravis Duo 1L', 'Pydiflumetofen 75 g/L + Difenoconazole 125 g/L SC', 'Syngenta', 'Fungicide', 'LTR', 1.0,
    4900.0, 5200.0, 5980.0, 5145.0, 4940.0, 10,
    18, 9.0, 5, 'KE-2026-232', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000233', 'SEED-MORALE-1PACK-233', '890800000233', 'Moraleda (Pole Bean) 1Kg5', 'Moraleda Stringless Pole Bean Seed', 'Clause / Syngenta', 'Seeds', 'PACK', 1.0,
    1640.0, 2000.0, 2300.0, 1722.0, 1900.0, 20,
    0, 0.0, 5, 'KE-2026-233', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000234', 'FERT-MULTIB-250GM-234', '890800000234', 'Multiboric 250gm Boron 17%', 'Disodium Octaborate Tetrahydrate (Boron 20%)', 'General', 'Fertilizer', 'GM', 250.0,
    110.0, 150.0, 172.5, 115.5, 142.5, 20,
    5, 120.0, 5, 'KE-2026-234', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000235', 'BIO -NANOZI-250ML-235', '890800000235', 'Nanozime 250ml', 'Seaweed Ascophyllum Nodosum Extract Formula', 'Biostadt', 'Bio Stimulant', 'ML', 250.0,
    205.0, 250.0, 287.5, 215.25, 237.5, 20,
    5, 0.0, 5, 'KE-2026-235', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000236', 'BIO -NANOZI-500ML-236', '890800000236', 'Nanozime 500ml', 'Seaweed Ascophyllum Nodosum Extract Formula', 'Biostadt', 'Bio Stimulant', 'ML', 500.0,
    389.5, 475.0, 546.25, 408.98, 451.25, 20,
    5, 0.0, 5, 'KE-2026-236', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000237', 'BIO -NANOZI-1LTR-237', '890800000237', 'Nanozime Fruit 1L', 'Seaweed Ascophyllum Nodosum Extract Formula', 'Biostadt', 'Bio Stimulant', 'LTR', 1.0,
    697.0, 850.0, 977.5, 731.85, 807.5, 10,
    5, 0.0, 5, 'KE-2026-237', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000238', 'BIO -NANOZI-1LTR-238', '890800000238', 'Nanozime Veg 1L', 'Seaweed Ascophyllum Nodosum Extract Formula', 'Biostadt', 'Bio Stimulant', 'LTR', 1.0,
    697.0, 850.0, 977.5, 731.85, 807.5, 10,
    5, 0.0, 5, 'KE-2026-238', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000239', 'BIO -NANOZI-100ML-239', '890800000239', 'Nanozim NXT 100ml', 'Seaweed Ascophyllum Nodosum Extract Formula', 'Biostadt', 'Bio Stimulant', 'ML', 100.0,
    120.0, 150.0, 172.5, 126.0, 142.5, 20,
    5, 50.0, 5, 'KE-2026-239', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000240', 'BIO -NANOZI-1LTR-240', '890800000240', 'Nanozim NXT 1L', 'Seaweed Ascophyllum Nodosum Extract Formula', 'Biostadt', 'Bio Stimulant', 'LTR', 1.0,
    920.0, 1500.0, 1725.0, 966.0, 1425.0, 10,
    5, 0.0, 5, 'KE-2026-240', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000241', 'BIO -NANOZI-250ML-241', '890800000241', 'Nanozim NXT 250ml', 'Seaweed Ascophyllum Nodosum Extract Formula', 'Biostadt', 'Bio Stimulant', 'ML', 250.0,
    270.0, 400.0, 460.0, 283.5, 380.0, 20,
    5, 31.0, 5, 'KE-2026-241', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000242', 'BIO -NANOZI-500ML-242', '890800000242', 'Nanozim NXT 500ml', 'Seaweed Ascophyllum Nodosum Extract Formula', 'Biostadt', 'Bio Stimulant', 'ML', 500.0,
    500.0, 850.0, 977.5, 525.0, 807.5, 20,
    5, 0.0, 5, 'KE-2026-242', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000243', 'INSE-NATIVE-1PACK-243', '890800000243', 'Native Neem Oil', 'Cold Pressed Neem Oil (Azadirachtin)', 'General', 'Insecticide', 'PACK', 1.0,
    1570.0, 1750.0, 2012.5, 1648.5, 1662.5, 20,
    5, 17.0, 5, 'KE-2026-243', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000244', 'FUNG-NATIVO-100GM-244', '890800000244', 'Nativo 100g', 'Tebuconazole 50% + Trifloxystrobin 25% WG', 'Bayer CropScience', 'Fungicide', 'GM', 100.0,
    870.0, 950.0, 1092.5, 913.5, 902.5, 20,
    18, 21.0, 5, 'KE-2026-244', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000245', 'FUNG-NATIVO-1KG-245', '890800000245', 'Nativo 1 Kg/L', 'Tebuconazole 50% + Trifloxystrobin 25% WG', 'Bayer CropScience', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-245', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000246', 'FUNG-NATIVO-500GM-246', '890800000246', 'Nativo 500 g/ml', 'Tebuconazole 50% + Trifloxystrobin 25% WG', 'Bayer CropScience', 'Fungicide', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-246', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000247', 'BIO -NENIZI-100GM-247', '890800000247', 'Nenizim 100 g/ml', 'Seaweed Extract Bio-stimulant', 'Biostadt', 'Bio Stimulant', 'GM', 100.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    5, 0.0, 5, 'KE-2026-247', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000248', 'BIO -NENIZI-500GM-248', '890800000248', 'Nenizim 500 g/ml', 'Seaweed Extract Bio-stimulant', 'Biostadt', 'Bio Stimulant', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    5, 0.0, 5, 'KE-2026-248', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000249', 'BIO -NENOZI-100GM-249', '890800000249', 'Nenozim 100 g/ml', 'Seaweed Extract Bio-stimulant', 'Biostadt', 'Bio Stimulant', 'GM', 100.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    5, 0.0, 5, 'KE-2026-249', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000250', 'BIO -NENOZI-1KG-250', '890800000250', 'Nenozim 1 Kg/L', 'Seaweed Extract Bio-stimulant', 'Biostadt', 'Bio Stimulant', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    5, 0.0, 5, 'KE-2026-250', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000251', 'BIO -NENOZI-500GM-251', '890800000251', 'Nenozim 500 g/ml', 'Seaweed Extract Bio-stimulant', 'Biostadt', 'Bio Stimulant', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    5, 0.0, 5, 'KE-2026-251', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000252', 'FERT-NILATH-1KG-252', '890800000252', 'Nila Thota (Copper Sulpate) 1kg', 'Copper Sulphate Pentahydrate (Blue Vitriol)', 'General', 'Fertilizer', 'KG', 1.0,
    380.0, 420.0, 483.0, 399.0, 399.0, 10,
    18, 1.0, 5, 'KE-2026-252', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000253', 'SEED-NOBLES-1PACK-253', '890800000253', 'Noble Seed (CRIO)(Capsicum)10gHybrid Capsicum', 'F1 Hybrid Vegetable Seed', 'Noble Seeds', 'Seeds', 'PACK', 1.0,
    1200.0, 1400.0, 1610.0, 1260.0, 1330.0, 20,
    0, 9.0, 5, 'KE-2026-253', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000254', 'SEED-NOBLES-1PACK-254', '890800000254', 'Noble Seed (LARA) (Capsicum) 10gCapsicum', 'F1 Hybrid Vegetable Seed', 'Noble Seeds', 'Seeds', 'PACK', 1.0,
    700.0, 900.0, 1035.0, 735.0, 855.0, 20,
    0, 30.0, 5, 'KE-2026-254', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000255', 'SEED-NOBLE-1BAG-255', '890800000255', 'Noble', 'F1 Hybrid Vegetable Seed', 'Noble Seeds', 'Seeds', 'BAG', 1.0,
    230.0, 300.0, 345.0, 241.5, 285.0, 10,
    0, 45.0, 5, 'KE-2026-255', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000256', 'FUNG-NOORDO-100GM-256', '890800000256', 'Noor (dodine)100 g/ml', 'Dodine 65% WP', 'Biostadt', 'Fungicide', 'GM', 100.0,
    155.8, 190.0, 218.5, 163.59, 180.5, 20,
    18, 6.0, 5, 'KE-2026-256', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000257', 'FUNG-NPK052-1PACK-257', '890800000257', 'N:PK (0:52:34)', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    180.0, 200.0, 230.0, 189.0, 190.0, 20,
    18, 0.0, 5, 'KE-2026-257', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000258', 'FUNG-NPK1KG-1KG-258', '890800000258', 'N P K 1 Kg/L', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-258', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000259', 'ADJU-NUROWE-1LTR-259', '890800000259', 'Nurowet 1L', 'Silicon Based Wetting Agent & Spreader', 'General', 'Adjuvant/Spreader', 'LTR', 1.0,
    850.0, 950.0, 1092.5, 892.5, 902.5, 10,
    18, 12.0, 5, 'KE-2026-259', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000260', 'ADJU-NUROWE-500GM-260', '890800000260', 'Nurowet 500g', 'Silicon Based Wetting Agent & Spreader', 'General', 'Adjuvant/Spreader', 'GM', 500.0,
    385.59, 443.43, 509.94, 404.87, 421.26, 20,
    18, 20.0, 5, 'KE-2026-260', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000261', 'FUNG-NUTROM-3KG-261', '890800000261', 'Nutromax 3 Kg', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 3.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-261', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000262', 'INSE-OBERON-100ML-262', '890800000262', 'Oberon 100ml', 'Spiromesifen 22.9% SC (Miticide)', 'Bayer CropScience', 'Insecticide', 'ML', 100.0,
    499.15, 650.0, 747.5, 524.11, 617.5, 20,
    18, 41.0, 5, 'KE-2026-262', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000263', 'INSE-OBERON-1LTR-263', '890800000263', 'Oberon 1L', 'Spiromesifen 22.9% SC (Miticide)', 'Bayer CropScience', 'Insecticide', 'LTR', 1.0,
    4382.2, 5500.0, 6325.0, 4601.31, 5225.0, 10,
    18, 10.0, 5, 'KE-2026-263', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000264', 'INSE-OBERON-500ML-264', '890800000264', 'Oberon 500ml', 'Spiromesifen 22.9% SC (Miticide)', 'Bayer CropScience', 'Insecticide', 'ML', 500.0,
    2262.71, 2950.0, 3392.5, 2375.85, 2802.5, 20,
    18, 18.0, 5, 'KE-2026-264', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000265', 'FUNG-OMYCIN-500GM-265', '890800000265', 'O mycine 500 g/ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-265', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000266', 'SEED-ONIONN-1PACK-266', '890800000266', 'Onion (Nasik red)', 'Nasik Red High Pungency Onion Seed', 'National Seeds', 'Seeds', 'PACK', 1.0,
    850.0, 1200.0, 1380.0, 892.5, 1140.0, 20,
    0, 0.0, 5, 'KE-2026-266', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000267', 'OILS-OPENMA-1LTR-267', '890800000267', 'Open MAK Oil 1L', 'Horticultural Mineral Oil HMO', 'MAK Lubes', 'Oils', 'LTR', 1.0,
    123.0, 150.0, 172.5, 129.15, 142.5, 10,
    18, 0.0, 5, 'KE-2026-267', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000268', 'OILS-ORCHOL-10LTR-268', '890800000268', 'Orchol 10L', 'Winter Orchard Spray Oil TSO / HMO', 'Orchol', 'Oils', 'LTR', 10.0,
    1300.0, 1400.0, 1610.0, 1365.0, 1330.0, 10,
    18, 0.0, 5, 'KE-2026-268', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000269', 'OILS-ORCHOL-5LTR-269', '890800000269', 'Orchol 5L', 'Winter Orchard Spray Oil TSO / HMO', 'Orchol', 'Oils', 'LTR', 5.0,
    675.0, 750.0, 862.5, 708.75, 712.5, 10,
    18, 0.0, 5, 'KE-2026-269', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000270', 'OILS-ORCHOL-10LTR-270', '890800000270', 'Orchol HMO 10L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'Orchol', 'Oils', 'LTR', 10.0,
    1340.0, 1400.0, 1610.0, 1407.0, 1330.0, 10,
    18, 9.0, 5, 'KE-2026-270', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000271', 'OILS-ORCHOL-20LTR-271', '890800000271', 'Orchol HMO 20L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'Orchol', 'Oils', 'LTR', 20.0,
    2600.0, 2750.0, 3162.5, 2730.0, 2612.5, 10,
    18, 4.0, 5, 'KE-2026-271', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000272', 'OILS-ORCHOL-5LTR-272', '890800000272', 'Orchol HMO 5L', 'Horticultural Mineral Oil (Tree Spray Oil)', 'Orchol', 'Oils', 'LTR', 5.0,
    690.0, 750.0, 862.5, 724.5, 712.5, 10,
    18, 13.0, 5, 'KE-2026-272', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000273', 'OILS-ORCHOL-20LTR-273', '890800000273', 'Orchol TSO Winter 20L', 'Winter Orchard Spray Oil TSO / HMO', 'Orchol', 'Oils', 'LTR', 20.0,
    2550.0, 2650.0, 3047.5, 2677.5, 2517.5, 10,
    18, 4.0, 5, 'KE-2026-273', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000274', 'SEED-PAHUJA-1KG-274', '890800000274', 'Pahuja', 'PS-10 Golden Pea Seed Variety', 'Pahuja Seeds', 'Seeds', 'KG', 1.0,
    160.0, 180.0, 207.0, 168.0, 171.0, 10,
    0, 5.0, 5, 'KE-2026-274', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000275', 'SEED-PAHUJA-1KG-275', '890800000275', 'Pahuja', 'PS-10 Golden Pea Seed Variety', 'Pahuja Seeds', 'Seeds', 'KG', 1.0,
    130.0, 160.0, 184.0, 136.5, 152.0, 10,
    0, 70.0, 5, 'KE-2026-275', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000276', 'TOOL-PAINTB-1PACK-276', '890800000276', 'Paint Brush Mid', 'Tree Stem Wound Paint Applicator Brush', 'General', 'Tools', 'PACK', 1.0,
    20.0, 30.0, 34.5, 21.0, 28.5, 20,
    18, 10.0, 5, 'KE-2026-276', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000277', 'TOOL-PAINTB-1PACK-277', '890800000277', 'Paint Brush Small', 'Tree Stem Wound Paint Applicator Brush', 'General', 'Tools', 'PACK', 1.0,
    16.4, 20.0, 23.0, 17.22, 19.0, 20,
    18, 5.0, 5, 'KE-2026-277', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000278', 'FUNG-PAUSHA-1KG-278', '890800000278', 'Paushak Super 1 Kg/L', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-278', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000279', 'FUNG-PAUSHA-500GM-279', '890800000279', 'Paushak Super 500 g/ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-279', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000280', 'FUNG-PEARL1-100ML-280', '890800000280', 'Pearl 100ml Carbendazim 46.27%SC', 'Carbendazim 46.27% SC', 'General', 'Fungicide', 'ML', 100.0,
    72.0, 140.0, 161.0, 75.6, 133.0, 20,
    18, 0.0, 5, 'KE-2026-280', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000281', 'FUNG-PEARL5-500ML-281', '890800000281', 'Pearl 500ml Carbendazim 46.27%Sc', 'Carbendazim 46.27% SC', 'General', 'Fungicide', 'ML', 500.0,
    325.0, 450.0, 517.5, 341.25, 427.5, 20,
    18, 0.0, 5, 'KE-2026-281', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000282', 'SEED-PEASOP-1KG-282', '890800000282', 'Peas(Open) 1Kg', 'Commercial Cleaned Garden Pea Seed', 'General', 'Seeds', 'KG', 1.0,
    130.0, 150.0, 172.5, 136.5, 142.5, 10,
    0, 0.0, 5, 'KE-2026-282', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000283', 'FUNG-PICXEL-1KG-283', '890800000283', 'Picxel 1 Kg/L', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-283', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000284', 'PGR-PLANOF-100ML-284', '890800000284', 'Planofix 100ml', 'Alpha Naphthyl Acetic Acid (NAA 4.5% SL)', 'Bayer CropScience', 'PGR', 'ML', 100.0,
    116.0, 130.0, 149.5, 121.8, 123.5, 20,
    18, 95.0, 5, 'KE-2026-284', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000285', 'BACT-PLANTO-100GM-285', '890800000285', 'Plantomycin 100g', 'Streptomycin Sulphate 9% + Tetracycline 1% SP', 'Aries Agro', 'Bactericide', 'GM', 100.0,
    195.0, 280.0, 322.0, 204.75, 266.0, 20,
    18, 94.0, 5, 'KE-2026-285', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000286', 'BACT-PLANTO-50GM-286', '890800000286', 'Plantomycin 50g', 'Streptomycin Sulphate 9% + Tetracycline 1% SP', 'Aries Agro', 'Bactericide', 'GM', 50.0,
    150.0, 140.0, 161.0, 157.5, 133.0, 20,
    18, 85.0, 5, 'KE-2026-286', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000287', 'INSE-POLITR-250GM-287', '890800000287', 'Politrine 250 g/ml', 'Profenofos 40% + Cypermethrin 4% EC', 'Syngenta', 'Insecticide', 'GM', 250.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-287', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000288', 'INSE-POLITR-500GM-288', '890800000288', 'Politrine 500 g/ml', 'Profenofos 40% + Cypermethrin 4% EC', 'Syngenta', 'Insecticide', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-288', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000289', 'FUNG-POLYRA-400GM-289', '890800000289', 'Polyram 400g', 'Metiram 70% WG', 'BASF', 'Fungicide', 'GM', 400.0,
    425.0, 470.0, 540.5, 446.25, 446.5, 20,
    18, 0.0, 5, 'KE-2026-289', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000290', 'PGR-PROMAL-250GM-290', '890800000290', 'Promalin 250g', 'Gibberellin A4+A7 + 6-BA (Apple Typiness)', 'Sumitomo Chemical', 'PGR', 'GM', 250.0,
    3241.0, 4200.0, 4830.0, 3403.05, 3990.0, 20,
    18, 0.0, 5, 'KE-2026-290', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000291', 'PGR-PROMAL-500ML-291', '890800000291', 'Promalin 500ml', 'Gibberellin A4+A7 + 6-BA (Apple Typiness)', 'Sumitomo Chemical', 'PGR', 'ML', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-291', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000292', 'INSE-PRONTO-30GM-292', '890800000292', 'Pronto 30gm Imidacloprid 70%', 'Imidacloprid 70% WG', 'General', 'Insecticide', 'GM', 30.0,
    100.0, 180.0, 207.0, 105.0, 171.0, 20,
    18, 212.0, 5, 'KE-2026-292', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000293', 'FUNG-QUICKM-500GM-293', '890800000293', 'Quickmate 500 g/ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 500.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-293', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000294', 'SEED-RAINBO-1KG-294', '890800000294', 'Rainbow (Bean) 1Kg', 'Rainbow Hybrid Bush Bean Seed', 'General', 'Seeds', 'KG', 1.0,
    750.0, 800.0, 920.0, 787.5, 760.0, 10,
    0, 36.5, 5, 'KE-2026-294', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000295', 'SEED-RAJ-1KG-295', '890800000295', 'Raj', 'Commercial Cleaned Garden Pea Seed', 'Raj Seeds', 'Seeds', 'KG', 1.0,
    125.0, 160.0, 184.0, 131.25, 152.0, 10,
    0, 12.0, 5, 'KE-2026-295', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000296', 'SEED-RAJ-5KG-296', '890800000296', 'Raj', 'Commercial Cleaned Garden Pea Seed', 'Raj Seeds', 'Seeds', 'KG', 5.0,
    115.0, 150.0, 172.5, 120.75, 142.5, 10,
    0, 42.0, 5, 'KE-2026-296', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000297', 'INSE-RALLIN-1LTR-297', '890800000297', 'Ralli Neem 1500ppm 1L', 'Azadirachtin 1500 PPM Neem Oil', 'Rallis Tata', 'Insecticide', 'LTR', 1.0,
    676.19, 800.0, 920.0, 710.0, 760.0, 10,
    5, 8.0, 5, 'KE-2026-297', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000298', 'FUNG-RAMBA1-1KG-298', '890800000298', 'Ramba 1Kg', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    600.0, 750.0, 862.5, 630.0, 712.5, 10,
    18, 10.0, 5, 'KE-2026-298', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000299', 'INSE-RATOL-1PACK-299', '890800000299', 'Ratol', 'Zinc Phosphide / Glue Trap Rodenticide', 'United Phosphorus', 'Insecticide', 'PACK', 1.0,
    40.0, 60.0, 69.0, 42.0, 57.0, 20,
    18, 107.0, 5, 'KE-2026-299', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000300', 'INSE-RATOLG-1PACK-300', '890800000300', 'Ratol Glue Trap 1pc Non Toxic Easy to Dispose Pre-Baited Adhesive Extra Strength Glue', 'Zinc Phosphide / Glue Trap Rodenticide', 'United Phosphorus', 'Insecticide', 'PACK', 1.0,
    25.0, 60.0, 69.0, 26.25, 57.0, 20,
    18, 43.0, 5, 'KE-2026-300', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000301', 'FUNG-REGALW-1PACK-301', '890800000301', 'Regal white', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    459.2, 560.0, 644.0, 482.16, 532.0, 20,
    18, 0.0, 5, 'KE-2026-301', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000302', 'SEED-RK62CA-10GM-302', '890800000302', 'RK 62 (Cabbage) 10g', 'RK-62 Export Quality Cauliflower Seed', 'R K Seeds', 'Seeds', 'GM', 10.0,
    300.0, 330.0, 379.5, 315.0, 313.5, 20,
    0, 0.0, 5, 'KE-2026-302', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000303', 'SEED-RK62CA-10GM-303', '890800000303', 'Rk 62 (Cauliflower) 10g', 'RK-62 Export Quality Cauliflower Seed', 'R K Seeds', 'Seeds', 'GM', 10.0,
    300.0, 330.0, 379.5, 315.0, 313.5, 20,
    0, 2.0, 5, 'KE-2026-303', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000304', 'SEED-RK-1KG-304', '890800000304', 'RK', 'Commercial Cleaned Garden Pea Seed', 'R K Seeds', 'Seeds', 'KG', 1.0,
    150.0, 180.0, 207.0, 157.5, 171.0, 10,
    0, 42.0, 5, 'KE-2026-304', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000305', 'SEED-RKSIMM-10GM-305', '890800000305', 'RK Simmba (Cucumber) 10g', 'Certified Agricultural Seed Variety', 'General', 'Seeds', 'GM', 10.0,
    250.0, 350.0, 402.5, 262.5, 332.5, 20,
    0, 9.0, 5, 'KE-2026-305', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000306', 'INSE-ROGOR1-1LTR-306', '890800000306', 'Rogor 1L', 'Dimethoate 30% EC', 'FMC', 'Insecticide', 'LTR', 1.0,
    600.0, 700.0, 805.0, 630.0, 665.0, 10,
    18, 17.0, 5, 'KE-2026-306', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000307', 'HARD-ROPE1K-1KG-307', '890800000307', 'Rope 1kg', 'Heavy Duty Polypropylene Orchard Staking Twine Rope', 'General', 'Hardware', 'KG', 1.0,
    246.0, 300.0, 345.0, 258.3, 285.0, 10,
    18, 0.0, 5, 'KE-2026-307', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000308', 'HARD-ROPEGR-1KG-308', '890800000308', 'Rope Green 1Kg', 'Heavy Duty Polypropylene Orchard Staking Twine Rope', 'General', 'Hardware', 'KG', 1.0,
    150.0, 250.0, 287.5, 157.5, 237.5, 10,
    18, 0.0, 5, 'KE-2026-308', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000309', 'INSE-ROYALC-10GM-309', '890800000309', 'Royal Challenger 10g', 'Cypermethrin 25% EC', 'Tropical Agro', 'Insecticide', 'GM', 10.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-309', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000310', 'FUNG-SAMRAT-1PACK-310', '890800000310', 'Samrat', 'Plant Protection Formulation', 'General', 'Fungicide', 'PACK', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-310', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000311', 'FUNG-SARCAD-320GM-311', '890800000311', 'Sarcadis Plus 320gm', 'Fluxapyroxad + Difenoconazole', 'BASF', 'Fungicide', 'GM', 320.0,
    1080.0, 1250.0, 1437.5, 1134.0, 1187.5, 20,
    18, 19.0, 5, 'KE-2026-311', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000312', 'INSE-SEDNA1-1LTR-312', '890800000312', 'Sedna 1L', 'Tebufenpyrad 20% WP (Miticide)', 'Sumitomo Chemical', 'Insecticide', 'LTR', 1.0,
    1330.0, 1475.0, 1696.25, 1396.5, 1401.25, 10,
    18, 0.0, 5, 'KE-2026-312', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000313', 'SEED-SEEDLE-10GM-313', '890800000313', 'Seedless Khera 10g', 'Certified Agricultural Seed Variety', 'General', 'Seeds', 'GM', 10.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    0, 0.0, 5, 'KE-2026-313', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000314', 'SEED-SEEDRA-1PACK-314', '890800000314', 'Seed (Radish)', 'White Long Crisp Radish Seed', 'General', 'Seeds', 'PACK', 1.0,
    30.0, 40.0, 46.0, 31.5, 38.0, 20,
    0, 17.0, 5, 'KE-2026-314', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000315', 'SEED-SEEDSM-1PACK-315', '890800000315', 'seed small', 'Certified Agricultural Seed Variety', 'General', 'Seeds', 'PACK', 1.0,
    41.0, 50.0, 57.5, 43.05, 47.5, 20,
    0, 24.0, 5, 'KE-2026-315', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000316', 'SEED-SEEDSP-1PACK-316', '890800000316', 'Seed (Spinach)', 'All Green Broad Leaf Spinach Seed', 'General', 'Seeds', 'PACK', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    0, 18.0, 5, 'KE-2026-316', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000317', 'PACK-SEPERA-7KG-317', '890800000317', 'Seperator 7 kg', 'Corrugated Cardboard Apple Layer Separator', 'General', 'Packaging', 'KG', 7.0,
    325.0, 375.0, 431.25, 341.25, 356.25, 10,
    12, 13.0, 5, 'KE-2026-317', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000318', 'PACK-SEPERA-9KG-318', '890800000318', 'Seperator 9Kg', 'Corrugated Cardboard Apple Layer Separator', 'General', 'Packaging', 'KG', 9.0,
    425.0, 475.0, 546.25, 446.25, 451.25, 10,
    12, 0.0, 5, 'KE-2026-318', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000319', 'PACK-SEPERA-1UNIT-319', '890800000319', 'Seperator (Single)', 'Corrugated Cardboard Apple Layer Separator', 'General', 'Packaging', 'UNIT', 1.0,
    3.28, 4.0, 4.6, 3.44, 3.8, 20,
    12, 0.0, 5, 'KE-2026-319', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000320', 'FUNG-SHAMEE-1LTR-320', '890800000320', 'Shameer 1L', 'Plant Protection Formulation', 'General', 'Fungicide', 'LTR', 1.0,
    779.0, 950.0, 1092.5, 817.95, 902.5, 10,
    18, 0.0, 5, 'KE-2026-320', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000321', 'FERT-SHINER-1LTR-321', '890800000321', 'Shiner Potash 1L Liquid Potassium', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'LTR', 1.0,
    880.0, 1000.0, 1150.0, 924.0, 950.0, 10,
    5, 20.0, 5, 'KE-2026-321', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000322', 'FERT-SHINER-500ML-322', '890800000322', 'Shiner Potash 500ml', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'ML', 500.0,
    450.0, 550.0, 632.5, 472.5, 522.5, 20,
    5, 0.0, 5, 'KE-2026-322', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000323', 'SEED-SHIVAB-1KG-323', '890800000323', 'Shiva (Bean) 1Kg', 'Shiva High Bearing Pole Bean Seed', 'General', 'Seeds', 'KG', 1.0,
    450.0, 650.0, 747.5, 472.5, 617.5, 10,
    0, 0.0, 5, 'KE-2026-323', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000324', 'SEED-SHIVAP-1PACK-324', '890800000324', 'Shiva Pole Bean', 'Shiva High Bearing Pole Bean Seed', 'General', 'Seeds', 'PACK', 1.0,
    700.0, 1300.0, 1495.0, 735.0, 1235.0, 20,
    0, 2.7, 5, 'KE-2026-324', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000325', 'SEED-SIERRA-10GM-325', '890800000325', 'Sierra Madre RZ (Cauliflower) 10g', 'Certified Agricultural Seed Variety', 'General', 'Seeds', 'GM', 10.0,
    600.0, 680.0, 782.0, 630.0, 646.0, 20,
    0, 0.0, 5, 'KE-2026-325', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000326', 'ADJU-SILOWE-100ML-326', '890800000326', 'Silowet 100ml', 'Organosilicone Super Spreader & Penetrant', 'General', 'Adjuvant/Spreader', 'ML', 100.0,
    110.0, 150.0, 172.5, 115.5, 142.5, 20,
    18, 43.0, 5, 'KE-2026-326', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000327', 'ADJU-SILOWE-1LTR-327', '890800000327', 'Silowet 1L', 'Organosilicone Super Spreader & Penetrant', 'General', 'Adjuvant/Spreader', 'LTR', 1.0,
    820.0, 1000.0, 1150.0, 861.0, 950.0, 10,
    18, 0.0, 5, 'KE-2026-327', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000328', 'ADJU-SILOWE-250ML-328', '890800000328', 'Silowet 250ml', 'Organosilicone Super Spreader & Penetrant', 'General', 'Adjuvant/Spreader', 'ML', 250.0,
    300.0, 350.0, 402.5, 315.0, 332.5, 20,
    18, 10.0, 5, 'KE-2026-328', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000329', 'ADJU-SILOWE-500ML-329', '890800000329', 'Silowet 500ml', 'Organosilicone Super Spreader & Penetrant', 'General', 'Adjuvant/Spreader', 'ML', 500.0,
    430.0, 550.0, 632.5, 451.5, 522.5, 20,
    18, 75.0, 5, 'KE-2026-329', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000330', 'SEED-SKATAB-10GM-330', '890800000330', 'Skata(Brocolli) (Green Crown) 10g', 'Green Crown / Saki Premium Broccoli Seed', 'Sakata Seeds', 'Seeds', 'GM', 10.0,
    1060.0, 1200.0, 1380.0, 1113.0, 1140.0, 20,
    0, 5.0, 5, 'KE-2026-330', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000331', 'SEED-SKATAB-10GM-331', '890800000331', 'Skata(Brocolli) (Saki) 10g', 'Green Crown / Saki Premium Broccoli Seed', 'Sakata Seeds', 'Seeds', 'GM', 10.0,
    880.0, 1000.0, 1150.0, 924.0, 950.0, 20,
    0, 0.0, 5, 'KE-2026-331', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000332', 'SEED-SKATAG-10GM-332', '890800000332', 'Skata (Green Soccer)(Cauliflower)10g', 'Green Crown / Saki Premium Broccoli Seed', 'Sakata Seeds', 'Seeds', 'GM', 10.0,
    260.0, 320.0, 368.0, 273.0, 304.0, 20,
    0, 91.0, 5, 'KE-2026-332', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000333', 'SEED-SKATAR-10GM-333', '890800000333', 'Skata Red Jewel (Red Cabbage) 10g', 'Green Crown / Saki Premium Broccoli Seed', 'Sakata Seeds', 'Seeds', 'GM', 10.0,
    425.0, 470.0, 540.5, 446.25, 446.5, 20,
    0, 33.0, 5, 'KE-2026-333', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000334', 'INSE-SNAILK-1KG-334', '890800000334', 'Snail Killer 1 Kg/L', 'Metaldehyde 2.5% Pellets', 'General', 'Insecticide', 'KG', 1.0,
    900.0, 1100.0, 1265.0, 945.0, 1045.0, 10,
    18, 18.0, 5, 'KE-2026-334', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000335', 'INSE-SOLOMO-100ML-335', '890800000335', 'Solomon 100 ml', 'Beta-cyfluthrin 8.49% + Imidacloprid 19.81% SC', 'Bayer CropScience', 'Insecticide', 'ML', 100.0,
    270.0, 300.0, 345.0, 283.5, 285.0, 20,
    18, 0.0, 5, 'KE-2026-335', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000336', 'INSE-SOLOMO-500ML-336', '890800000336', 'Solomon 500ml Betacyfluthrin 8.49% Imidacloprid 19.81%', 'Beta-cyfluthrin 8.49% + Imidacloprid 19.81% SC', 'Bayer CropScience', 'Insecticide', 'ML', 500.0,
    1039.83, 1300.0, 1495.0, 1091.82, 1235.0, 20,
    18, 13.0, 5, 'KE-2026-336', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000337', 'PACK-STEPRO-2KG-337', '890800000337', 'Step roll 2 kg (Single)', 'Corrugated Foam Cushion Roll for Apple Boxes', 'General', 'Packaging', 'KG', 2.0,
    195.0, 200.0, 230.0, 204.75, 190.0, 10,
    18, 0.0, 5, 'KE-2026-337', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000338', 'PACK-STEPRO-1BAG-338', '890800000338', 'Step Roll (katta)', 'Corrugated Foam Cushion Roll for Apple Boxes', 'General', 'Packaging', 'BAG', 1.0,
    2460.0, 3000.0, 3450.0, 2583.0, 2850.0, 10,
    18, 0.0, 5, 'KE-2026-338', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000339', 'PACK-STEPRO-3KG-339', '890800000339', 'Step Roll (Single) 3Kg', 'Corrugated Foam Cushion Roll for Apple Boxes', 'General', 'Packaging', 'KG', 3.0,
    295.0, 300.0, 345.0, 309.75, 285.0, 10,
    18, 0.0, 5, 'KE-2026-339', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000340', 'BACT-STEPTO-6GM-340', '890800000340', 'Steptocycline 6g', 'Streptomycin Sulphate 90% + Tetracycline 10% SP', 'Hindustan Antibiotics', 'Bactericide', 'GM', 6.0,
    45.0, 50.0, 57.5, 47.25, 47.5, 20,
    18, 0.0, 5, 'KE-2026-340', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000341', 'FUNG-STRIKE-1LTR-341', '890800000341', 'Strike+ 1L', 'Plant Protection Formulation', 'General', 'Fungicide', 'LTR', 1.0,
    687.5, 790.62, 909.21, 721.88, 751.09, 10,
    18, 12.0, 5, 'KE-2026-341', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000342', 'FUNG-SULABU-250GM-342', '890800000342', 'Sulabur 250 g/ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 250.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-342', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000343', 'FUNG-SULBAM-1KG-343', '890800000343', 'Sulbam + 1 Kg/L', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-343', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000344', 'BIO -SUMITO-1LTR-344', '890800000344', 'Sumitomo Hoshi Ultra 1L Gibberellic Acid Seaweed Extract', 'Gibberellic Acid + Seaweed Extract Tonic', 'Sumitomo Chemical', 'Bio Stimulant', 'LTR', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    5, 1.0, 5, 'KE-2026-344', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000345', 'SEED-SUTTEN-10GM-345', '890800000345', 'Sutten Bharti 10g', 'Certified Agricultural Seed Variety', 'General', 'Seeds', 'GM', 10.0,
    250.0, 290.0, 333.5, 262.5, 275.5, 20,
    0, 0.0, 5, 'KE-2026-345', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000346', 'FUNG-SUTTEN-2KG-346', '890800000346', 'Sutten Bucket 2.5 kg', 'Plant Protection Formulation', 'General', 'Fungicide', 'KG', 2.5,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 0.0, 5, 'KE-2026-346', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000347', 'SEED-SUTTIN-10GM-347', '890800000347', 'Suttind 10g', 'Certified Cabbage, Capsicum & Pea Seed', 'Suttind Seeds', 'Seeds', 'GM', 10.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    0, 0.0, 5, 'KE-2026-347', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000348', 'SEED-SUTTIN-100GM-348', '890800000348', 'Suttind (Capsicum)California wonder 100g', 'Certified Cabbage, Capsicum & Pea Seed', 'Suttind Seeds', 'Seeds', 'GM', 100.0,
    950.0, 1200.0, 1380.0, 997.5, 1140.0, 20,
    0, 6.01, 5, 'KE-2026-348', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000349', 'SEED-SUTTIN-50GM-349', '890800000349', 'Suttind (Coriander) 50g', 'Certified Cabbage, Capsicum & Pea Seed', 'Suttind Seeds', 'Seeds', 'GM', 50.0,
    50.0, 100.0, 115.0, 52.5, 95.0, 20,
    0, 0.0, 5, 'KE-2026-349', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000350', 'SEED-SUTTIN-100GM-350', '890800000350', 'Suttind Him Wonder (Capsicum) 100g', 'Certified Cabbage, Capsicum & Pea Seed', 'Suttind Seeds', 'Seeds', 'GM', 100.0,
    700.0, 1000.0, 1150.0, 735.0, 950.0, 20,
    0, 9.5, 5, 'KE-2026-350', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000351', 'SEED-SUTTIN-10GM-351', '890800000351', 'Suttind Hina Hybrid (Capsicum) 10g', 'Certified Cabbage, Capsicum & Pea Seed', 'Suttind Seeds', 'Seeds', 'GM', 10.0,
    600.0, 800.0, 920.0, 630.0, 760.0, 20,
    0, 18.0, 5, 'KE-2026-351', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000352', 'SEED-SUTTIN-1KG-352', '890800000352', 'Suttind(Peas) 1Kg', 'Commercial Cleaned Garden Pea Seed', 'Suttind Seeds', 'Seeds', 'KG', 1.0,
    155.0, 190.0, 218.5, 162.75, 180.5, 10,
    0, 78.0, 5, 'KE-2026-352', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000353', 'SEED-SUTTIN-10GM-353', '890800000353', 'Suttind Red Cabbage 10g', 'Certified Cabbage, Capsicum & Pea Seed', 'Suttind Seeds', 'Seeds', 'GM', 10.0,
    350.0, 400.0, 460.0, 367.5, 380.0, 20,
    0, 8.0, 5, 'KE-2026-353', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000354', 'FUNG-SWISSC-50GM-354', '890800000354', 'SwissChad 50g', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 50.0,
    82.0, 100.0, 115.0, 86.1, 95.0, 20,
    18, 0.0, 5, 'KE-2026-354', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000355', 'FUNG-SYGENT-8GM-355', '890800000355', 'Sygenta Valentina (Capsicum) 8gm', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 8.0,
    350.0, 450.0, 517.5, 367.5, 427.5, 20,
    18, 0.0, 5, 'KE-2026-355', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000356', 'SEED-SYNGEN-10GM-356', '890800000356', 'Syngenta Heemsohna(Tomato) 10g', 'Heemsohna Determinate Hybrid Tomato Seed', 'Syngenta', 'Seeds', 'GM', 10.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    0, 30.0, 5, 'KE-2026-356', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000357', 'BIO -SYNGEN-1LTR-357', '890800000357', 'Syngenta Isabion 1L Organic amino acids Peptides', 'Naturally Derived Amino Acids & Peptides', 'Syngenta', 'Bio Stimulant', 'LTR', 1.0,
    1200.0, 1380.0, 1587.0, 1260.0, 1311.0, 10,
    5, 10.0, 5, 'KE-2026-357', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000358', 'BIO -SYNGEN-500ML-358', '890800000358', 'Syngenta Isabion 500ml', 'Naturally Derived Amino Acids & Peptides', 'Syngenta', 'Bio Stimulant', 'ML', 500.0,
    625.0, 750.0, 862.5, 656.25, 712.5, 20,
    5, 18.0, 5, 'KE-2026-358', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000359', 'FUNG-SYNGEN-1LTR-359', '890800000359', 'Syngenta KavachFlo 1L', 'Chlorothalonil 75% WP / 40% SC', 'Syngenta', 'Fungicide', 'LTR', 1.0,
    1700.0, 1850.0, 2127.5, 1785.0, 1757.5, 10,
    18, 10.0, 5, 'KE-2026-359', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000360', 'FUNG-SYNGEN-400ML-360', '890800000360', 'Syngenta KavachFlo 400ml', 'Chlorothalonil 75% WP / 40% SC', 'Syngenta', 'Fungicide', 'ML', 400.0,
    685.0, 780.0, 897.0, 719.25, 741.0, 20,
    18, 4.0, 5, 'KE-2026-360', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000361', 'SEED-SYNGEN-8GM-361', '890800000361', 'Syngenta Lucky(Cauliflower) 8.6g', 'Certified Agricultural Seed Variety', 'Syngenta', 'Seeds', 'GM', 8.6,
    720.0, 760.0, 874.0, 756.0, 722.0, 20,
    0, 36.0, 5, 'KE-2026-361', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000362', 'BIO -SYNGEN-1LTR-362', '890800000362', 'Syngenta Quantis 1L Amino acids and nutrients 52% Aqua 48%', 'Amino Acids 52% + Aqua 48% (Anti-stress)', 'Syngenta', 'Bio Stimulant', 'LTR', 1.0,
    850.0, 950.0, 1092.5, 892.5, 902.5, 10,
    5, 8.0, 5, 'KE-2026-362', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000363', 'BIO -SYNGEN-400ML-363', '890800000363', 'Syngenta Quantis 400ml Amino acids and nutrients 52% Aqua 48%', 'Amino Acids 52% + Aqua 48% (Anti-stress)', 'Syngenta', 'Bio Stimulant', 'ML', 400.0,
    355.0, 400.0, 460.0, 372.75, 380.0, 20,
    5, 8.0, 5, 'KE-2026-363', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000364', 'FUNG-SYNGEN-100ML-364', '890800000364', 'Syngenta Score 100ml', 'Difenoconazole 25% EC', 'Syngenta', 'Fungicide', 'ML', 100.0,
    380.0, 460.0, 529.0, 399.0, 437.0, 20,
    18, 32.0, 5, 'KE-2026-364', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000365', 'FUNG-SYNGEN-50ML-365', '890800000365', 'Syngenta Score 50ml Difenoconazole 25%', 'Difenoconazole 25% EC', 'Syngenta', 'Fungicide', 'ML', 50.0,
    200.0, 260.0, 299.0, 210.0, 247.0, 20,
    18, 82.0, 5, 'KE-2026-365', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000366', 'FUNG-SYSTHA-100GM-366', '890800000366', 'Systhane (Myclobutanil) 100gm', 'Myclobutanil 10% WP', 'Corteva', 'Fungicide', 'GM', 100.0,
    185.0, 200.0, 230.0, 194.25, 190.0, 20,
    18, 50.0, 5, 'KE-2026-366', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000367', 'INSE-TAGBAN-1KG-367', '890800000367', 'Tagban Gold 10%GR 1Kg Chlorpyriphos 10%GR', 'Chlorpyriphos 20% EC', 'Tropical Agro', 'Insecticide', 'KG', 1.0,
    120.0, 180.0, 207.0, 126.0, 171.0, 10,
    18, 91.0, 5, 'KE-2026-367', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000368', 'BIO -TAGBIO-2KG-368', '890800000368', 'Tagbionik Super GR (Michoriza) 2kg', 'Endo & Ecto Mycorrhiza Bio-fertilizer Granules', 'Tropical Agro', 'Bio Stimulant', 'KG', 2.0,
    190.0, 300.0, 345.0, 199.5, 285.0, 10,
    5, 3.0, 5, 'KE-2026-368', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000369', 'INSE-TAGFLI-100ML-369', '890800000369', 'TagFli 100ml Pyriproxyfen8%+DiafenthiuronInsecticide', 'Pyriproxyfen 8% + Diafenthiuron 30% SC', 'Tropical Agro', 'Insecticide', 'ML', 100.0,
    355.0, 450.0, 517.5, 372.75, 427.5, 20,
    18, 49.0, 5, 'KE-2026-369', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000370', 'FUNG-TAGMIL-250GM-370', '890800000370', 'Tagmil 250 g/ml', 'Plant Protection Formulation', 'General', 'Fungicide', 'GM', 250.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-370', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000371', 'HERB-TAGMIN-1LTR-371', '890800000371', 'Tagmin 1L 2,4-D Amine', '2,4-D Amine Salt 58% SL Selective Herbicide', 'Tropical Agro', 'Herbicide', 'LTR', 1.0,
    259.6, 600.0, 690.0, 272.58, 570.0, 10,
    18, 28.0, 5, 'KE-2026-371', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000372', 'HERB-TAGMIN-400ML-372', '890800000372', 'Tagmin 400ml 2,4-D Amine Salt', '2,4-D Amine Salt 58% SL Selective Herbicide', 'Tropical Agro', 'Herbicide', 'ML', 400.0,
    115.0, 250.0, 287.5, 120.75, 237.5, 20,
    18, 26.0, 5, 'KE-2026-372', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000373', 'FUNG-TAGNAN-1LTR-373', '890800000373', 'Tag NanoCal 1L', 'Plant Protection Formulation', 'General', 'Fungicide', 'LTR', 1.0,
    850.0, 1000.0, 1150.0, 892.5, 950.0, 10,
    18, 8.0, 5, 'KE-2026-373', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000374', 'HERB-TAGPEN-500ML-374', '890800000374', 'Tagpendi 500ml', 'Pendimethalin 30% EC Pre-emergence', 'Tropical Agro', 'Herbicide', 'ML', 500.0,
    215.0, 350.0, 402.5, 225.75, 332.5, 20,
    18, 8.0, 5, 'KE-2026-374', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000375', 'PGR-TAGPON-100ML-375', '890800000375', 'Tagpon 100ml Ethephon 39%', 'Ethephon 39% SL Fruit Coloring Agent', 'Tropical Agro', 'PGR', 'ML', 100.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 0.0, 5, 'KE-2026-375', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000376', 'PGR-TAGPON-250ML-376', '890800000376', 'Tagpon 250ml Ethephon 39%', 'Ethephon 39% SL Fruit Coloring Agent', 'Tropical Agro', 'PGR', 'ML', 250.0,
    160.0, 190.0, 218.5, 168.0, 180.5, 20,
    18, 0.0, 5, 'KE-2026-376', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000377', 'PGR-TAGPON-500ML-377', '890800000377', 'Tagpon 500ml Ethephon 39%', 'Ethephon 39% SL Fruit Coloring Agent', 'Tropical Agro', 'PGR', 'ML', 500.0,
    290.0, 380.0, 437.0, 304.5, 361.0, 20,
    18, 0.0, 5, 'KE-2026-377', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000378', 'HERB-TAGQUI-1LTR-378', '890800000378', 'Tagquit 1L Paraquate Dichloride 24%', 'Paraquat Dichloride 24% SL Contact Herbicide', 'Tropical Agro', 'Herbicide', 'LTR', 1.0,
    250.0, 650.0, 747.5, 262.5, 617.5, 10,
    18, 8.0, 5, 'KE-2026-378', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000379', 'HERB-TAGQUI-500ML-379', '890800000379', 'Tagquit 500ml Paraquate Dichloride 24%', 'Paraquat Dichloride 24% SL Contact Herbicide', 'Tropical Agro', 'Herbicide', 'ML', 500.0,
    115.0, 350.0, 402.5, 120.75, 332.5, 20,
    18, 17.0, 5, 'KE-2026-379', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000380', 'INSE-TAGRID-100ML-380', '890800000380', 'Tagride 100ml', 'Acetamiprid 20% SP', 'Tropical Agro', 'Insecticide', 'ML', 100.0,
    139.4, 170.0, 195.5, 146.37, 161.5, 20,
    18, 0.0, 5, 'KE-2026-380', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000381', 'INSE-TAGRID-100GM-381', '890800000381', 'TAGRIDE 20% SP 100 GM DUPLEX Acetampind 20% SP 50 X 100 G', 'Acetamiprid 20% SP', 'Tropical Agro', 'Insecticide', 'GM', 100.0,
    665.0, 764.75, 879.46, 698.25, 726.51, 20,
    18, 3.0, 5, 'KE-2026-381', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000382', 'INSE-TAGZEN-60ML-382', '890800000382', 'Tagzen 60ml Chlorantaniliprole18.5%SC', 'Chlorantraniliprole 18.5% SC', 'Tropical Agro', 'Insecticide', 'ML', 60.0,
    350.0, 450.0, 517.5, 367.5, 427.5, 20,
    18, 4.0, 5, 'KE-2026-382', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000383', 'PACK-TAPERO-1UNIT-383', '890800000383', 'Tape Roll (Box)', 'BOPP Box Sealing Self-Adhesive Tape', 'General', 'Packaging', 'UNIT', 1.0,
    3280.0, 4000.0, 4600.0, 3444.0, 3800.0, 20,
    18, 0.0, 5, 'KE-2026-383', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000384', 'PACK-TAPERO-1UNIT-384', '890800000384', 'Tape Roll (Single)', 'BOPP Box Sealing Self-Adhesive Tape', 'General', 'Packaging', 'UNIT', 1.0,
    50.0, 60.0, 69.0, 52.5, 57.0, 20,
    18, 0.0, 5, 'KE-2026-384', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000385', 'FERT-TARAGO-1PACK-385', '890800000385', 'Tara Gold (12-61-0)(Ammonium Phosphate) 1KgAmmonium Phosphate', 'Mono Ammonium Phosphate (MAP 12-61-0)', 'General', 'Fertilizer', 'PACK', 1.0,
    175.0, 240.0, 276.0, 183.75, 228.0, 20,
    5, 7.0, 5, 'KE-2026-385', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000386', 'FERT-TARAGO-1KG-386', '890800000386', 'Tara Gold (19-19-19) 1Kg', 'NPK 19-19-19 Water Soluble Fertilizer', 'General', 'Fertilizer', 'KG', 1.0,
    115.0, 200.0, 230.0, 120.75, 190.0, 10,
    5, 98.0, 5, 'KE-2026-386', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000387', 'FERT-TARAGO-250GM-387', '890800000387', 'Tara Gold (Boron 20%) 250gm', 'Disodium Octaborate Tetrahydrate (Boron 20%)', 'General', 'Fertilizer', 'GM', 250.0,
    80.0, 130.0, 149.5, 84.0, 123.5, 20,
    5, 45.0, 5, 'KE-2026-387', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000388', 'FERT-TARAGO-1KG-388', '890800000388', 'Tara Gold (Zinc Sulphate 33%) 1Kg', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'KG', 1.0,
    120.0, 150.0, 172.5, 126.0, 142.5, 10,
    5, 22.0, 5, 'KE-2026-388', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000389', 'FERT-TARAGO-100GM-389', '890800000389', 'Tara Gold Zinta (Zinc) 100gm Zinc', 'Nutrient / Water Soluble Fertilizer', 'General', 'Fertilizer', 'GM', 100.0,
    51.0, 150.0, 172.5, 53.55, 142.5, 20,
    5, 6.0, 5, 'KE-2026-389', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000390', 'PACK-TARY12-1UNIT-390', '890800000390', 'Tary 125 (Single)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    50.84, 62.0, 71.3, 53.38, 58.9, 20,
    12, 0.0, 5, 'KE-2026-390', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000391', 'FUNG-TATABL-500GM-391', '890800000391', 'TATA Blitox 500g Copper Oxychloride 50%', 'Copper Oxychloride 50% WP', 'Tata Rallis', 'Fungicide', 'GM', 500.0,
    368.64, 450.0, 517.5, 387.07, 427.5, 20,
    18, 318.0, 5, 'KE-2026-391', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000392', 'FUNG-TATACO-1LTR-392', '890800000392', 'TATA Contaf Plus 1L Hexaconazole 5%SC', 'Hexaconazole 5% SC', 'Tata Rallis', 'Fungicide', 'LTR', 1.0,
    525.42, 650.0, 747.5, 551.69, 617.5, 10,
    18, 11.0, 5, 'KE-2026-392', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000393', 'FUNG-TATACO-500ML-393', '890800000393', 'TATA Contaf Plus 500ml', 'Hexaconazole 5% SC', 'Tata Rallis', 'Fungicide', 'ML', 500.0,
    271.19, 311.87, 358.65, 284.75, 296.28, 20,
    18, 17.5, 5, 'KE-2026-393', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000394', 'FUNG-TATAER-1LTR-394', '890800000394', 'TATA Ergon 1L Kresoxim-Methyl 44.3% Broad Spectrum Systemic', 'Kresoxim-Methyl 44.3% SC', 'Tata Rallis', 'Fungicide', 'LTR', 1.0,
    3895.0, 4750.0, 5462.5, 4089.75, 4512.5, 10,
    18, 1.0, 5, 'KE-2026-394', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000395', 'FUNG-TATAER-250ML-395', '890800000395', 'TATA Ergon 250ml Kresoxim-Methyl 44.3% Broad Spectrum Systemic', 'Kresoxim-Methyl 44.3% SC', 'Tata Rallis', 'Fungicide', 'ML', 250.0,
    2270.0, 2500.0, 2875.0, 2383.5, 2375.0, 20,
    18, 22.0, 5, 'KE-2026-395', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000396', 'FUNG-TATAER-500ML-396', '890800000396', 'TATA Ergon 500ml Kresoxim-Methyl 44.3% Broad Spectrum Systemic', 'Kresoxim-Methyl 44.3% SC', 'Tata Rallis', 'Fungicide', 'ML', 500.0,
    2009.0, 2450.0, 2817.5, 2109.45, 2327.5, 20,
    18, 3.0, 5, 'KE-2026-396', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000397', 'FUNG-TATASA-1KG-397', '890800000397', 'TATA Sarthak 1Kg Kresoxim-Methyl 15% Chlorothalonil 56%', 'Kresoxim-Methyl 15% + Chlorothalonil 56% WG', 'Tata Rallis', 'Fungicide', 'KG', 1.0,
    2255.0, 2750.0, 3162.5, 2367.75, 2612.5, 10,
    18, 3.0, 5, 'KE-2026-397', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000398', 'FERT-TATASO-250GM-398', '890800000398', 'TATA Solubor(Boron) 250g Boron 20%', 'Disodium Octaborate Tetrahydrate (Boron 20%)', 'Tata Rallis', 'Fertilizer', 'GM', 250.0,
    98.21, 150.0, 172.5, 103.12, 142.5, 20,
    5, 29.0, 5, 'KE-2026-398', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000399', 'INSE-TEGZEN-60ML-399', '890800000399', 'Tegzen 60ml', 'Chlorantraniliprole 18.5% SC', 'Tropical Agro', 'Insecticide', 'ML', 60.0,
    451.0, 550.0, 632.5, 473.55, 522.5, 20,
    18, 0.0, 5, 'KE-2026-399', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000400', 'SEED-TOKAIZ-10GM-400', '890800000400', 'Tokai Zucchini Hybrid Black Beauty 10g', 'Black / Yellow Beauty F1 Zucchini Seed', 'Tokai Seeds', 'Seeds', 'GM', 10.0,
    160.0, 200.0, 230.0, 168.0, 190.0, 20,
    0, 0.0, 5, 'KE-2026-400', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000401', 'SEED-TOKAIZ-10GM-401', '890800000401', 'Tokai Zucchini (Yellow Beauty)(F1 Hyb) 10g', 'Black / Yellow Beauty F1 Zucchini Seed', 'Tokai Seeds', 'Seeds', 'GM', 10.0,
    175.0, 250.0, 287.5, 183.75, 237.5, 20,
    0, 0.0, 5, 'KE-2026-401', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000402', 'SEED-TOMATO-10GM-402', '890800000402', 'Tomato Himsona 10g', 'Heemsohna Determinate Hybrid Tomato Seed', 'Syngenta', 'Seeds', 'GM', 10.0,
    820.0, 850.0, 977.5, 861.0, 807.5, 20,
    0, 0.0, 5, 'KE-2026-402', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000403', 'SEED-TOPGRO-1KG-403', '890800000403', 'TopGrow Deepti (Bean) 1Kg', 'Certified Agricultural Seed Variety', 'General', 'Seeds', 'KG', 1.0,
    470.0, 650.0, 747.5, 493.5, 617.5, 10,
    0, 17.0, 5, 'KE-2026-403', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000404', 'FUNG-TOPGUN-500GM-404', '890800000404', 'TopGun (Blue Copper) 500g', 'Copper Oxychloride 50% WP', 'General', 'Fungicide', 'GM', 500.0,
    348.5, 425.0, 488.75, 365.93, 403.75, 20,
    18, 0.0, 5, 'KE-2026-404', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000405', 'PACK-TRAY10-1UNIT-405', '890800000405', 'Tray 100 (Bundle)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    585.0, 610.0, 701.5, 614.25, 579.5, 20,
    12, 0.0, 5, 'KE-2026-405', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000406', 'PACK-TRAY10-1UNIT-406', '890800000406', 'Tray (100) (Single)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    5.74, 7.0, 8.05, 6.03, 6.65, 20,
    12, 0.0, 5, 'KE-2026-406', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000407', 'PACK-TRAY12-1UNIT-407', '890800000407', 'Tray (125)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    585.0, 610.0, 701.5, 614.25, 579.5, 20,
    12, 0.0, 5, 'KE-2026-407', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000408', 'PACK-TRAY12-1UNIT-408', '890800000408', 'Tray (125) (Single)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    5.74, 7.0, 8.05, 6.03, 6.65, 20,
    12, 0.0, 5, 'KE-2026-408', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000409', 'PACK-TRAY15-1UNIT-409', '890800000409', 'Tray (150)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    585.0, 610.0, 701.5, 614.25, 579.5, 20,
    12, 0.0, 5, 'KE-2026-409', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000410', 'PACK-TRAY15-1UNIT-410', '890800000410', 'Tray (150) (Single)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    6.1, 7.0, 8.05, 6.41, 6.65, 20,
    12, 0.0, 5, 'KE-2026-410', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000411', 'PACK-TRAY17-1UNIT-411', '890800000411', 'Tray (175)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    585.0, 610.0, 701.5, 614.25, 579.5, 20,
    12, 0.0, 5, 'KE-2026-411', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000412', 'PACK-TRAY17-1UNIT-412', '890800000412', 'Tray (175) (Single)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    6.1, 7.0, 8.05, 6.41, 6.65, 20,
    12, 0.0, 5, 'KE-2026-412', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000413', 'PACK-TRAY20-1UNIT-413', '890800000413', 'Tray (200)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    585.0, 610.0, 701.5, 614.25, 579.5, 20,
    12, 0.0, 5, 'KE-2026-413', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000414', 'PACK-TRAY20-1UNIT-414', '890800000414', 'Tray (200) Single', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    5.74, 7.0, 8.05, 6.03, 6.65, 20,
    12, 0.0, 5, 'KE-2026-414', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000415', 'PACK-TRAY20-1UNIT-415', '890800000415', 'Tray (200) (Single)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    6.1, 7.0, 8.05, 6.41, 6.65, 20,
    12, 0.0, 5, 'KE-2026-415', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000416', 'PACK-TRAY20-1UNIT-416', '890800000416', 'Tray 200 (Single)', 'Food Grade Apple Packing Molded Pulp Tray', 'General', 'Packaging', 'UNIT', 1.0,
    6.0, 7.0, 8.05, 6.3, 6.65, 20,
    12, 0.0, 5, 'KE-2026-416', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000417', 'FERT-TRI202-1KG-417', '890800000417', 'Tri 20 (20-20-20) 1Kg', 'NPK 20-20-20 Balanced Foliar Feed', 'General', 'Fertilizer', 'KG', 1.0,
    147.6, 180.0, 207.0, 154.98, 171.0, 10,
    5, 12.0, 5, 'KE-2026-417', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000418', 'FERT-TROPIC-1KG-418', '890800000418', 'Tropical 19-19-19 1Kg', 'NPK 19-19-19 Water Soluble Fertilizer', 'Tropical Agro', 'Fertilizer', 'KG', 1.0,
    170.0, 200.0, 230.0, 178.5, 190.0, 10,
    5, 14.0, 5, 'KE-2026-418', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000419', 'INSE-TROPIC-100GM-419', '890800000419', 'Tropical Action 100g', 'Chlorpyriphos 50% + Cypermethrin 5% EC', 'Tropical Agro', 'Insecticide', 'GM', 100.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 20,
    18, 17.0, 5, 'KE-2026-419', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000420', 'INSE-TROPIC-1LTR-420', '890800000420', 'Tropical Action 1L Chlorpyriphos 50% Cypermethrin 5%', 'Chlorpyriphos 50% + Cypermethrin 5% EC', 'Tropical Agro', 'Insecticide', 'LTR', 1.0,
    710.0, 850.0, 977.5, 745.5, 807.5, 10,
    18, 38.0, 5, 'KE-2026-420', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000421', 'INSE-TROPIC-250ML-421', '890800000421', 'Tropical Action 250ml Chlorpyriphos 50% Cypermethrin 5%', 'Chlorpyriphos 50% + Cypermethrin 5% EC', 'Tropical Agro', 'Insecticide', 'ML', 250.0,
    190.0, 250.0, 287.5, 199.5, 237.5, 20,
    18, 11.0, 5, 'KE-2026-421', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000422', 'INSE-TROPIC-500ML-422', '890800000422', 'Tropical Action 500ml Chlorpyriphos 50% Cypermethrin 5%', 'Chlorpyriphos 50% + Cypermethrin 5% EC', 'Tropical Agro', 'Insecticide', 'ML', 500.0,
    370.0, 450.0, 517.5, 388.5, 427.5, 20,
    18, 0.0, 5, 'KE-2026-422', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000423', 'INSE-TROPIC-100ML-423', '890800000423', 'Tropical Challenger 100ml Cypermethrin 25%', 'Cypermethrin 25% EC', 'Tropical Agro', 'Insecticide', 'ML', 100.0,
    60.0, 100.0, 115.0, 63.0, 95.0, 20,
    18, 1.0, 5, 'KE-2026-423', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000424', 'INSE-TROPIC-1LTR-424', '890800000424', 'Tropical Challenger 1L Cypermethrin 25%', 'Cypermethrin 25% EC', 'Tropical Agro', 'Insecticide', 'LTR', 1.0,
    520.0, 680.0, 782.0, 546.0, 646.0, 10,
    18, 18.0, 5, 'KE-2026-424', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000425', 'INSE-TROPIC-250ML-425', '890800000425', 'Tropical Challenger 250ml Cypermethrin 25%', 'Cypermethrin 25% EC', 'Tropical Agro', 'Insecticide', 'ML', 250.0,
    140.0, 230.0, 264.5, 147.0, 218.5, 20,
    18, 45.0, 5, 'KE-2026-425', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000426', 'INSE-TROPIC-500ML-426', '890800000426', 'Tropical Challenger 500ml', 'Cypermethrin 25% EC', 'Tropical Agro', 'Insecticide', 'ML', 500.0,
    262.55, 400.0, 460.0, 275.68, 380.0, 20,
    18, 51.0, 5, 'KE-2026-426', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000427', 'FUNG-TROPIC-1PACK-427', '890800000427', 'Tropical Helper 250', 'Plant Protection Formulation', 'Tropical Agro', 'Fungicide', 'PACK', 1.0,
    70.0, 100.0, 115.0, 73.5, 95.0, 20,
    18, 0.0, 5, 'KE-2026-427', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000428', 'BIO -TROPIC-1LTR-428', '890800000428', 'Tropical Humacid 1L Humic Acid', 'Humic Acid 12% + Fulvic Acid Liquid', 'Tropical Agro', 'Bio Stimulant', 'LTR', 1.0,
    309.75, 430.0, 494.5, 325.24, 408.5, 10,
    5, 30.0, 5, 'KE-2026-428', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000429', 'INSE-TROPIC-250ML-429', '890800000429', 'Tropical Magik Super 250ml Imidacloprid Systemic and Contact', 'Imidacloprid 17.8% SL', 'Tropical Agro', 'Insecticide', 'ML', 250.0,
    275.0, 350.0, 402.5, 288.75, 332.5, 20,
    18, 4.0, 5, 'KE-2026-429', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000430', 'INSE-TROPIC-100ML-430', '890800000430', 'Tropical Pataka 100ml Profenofos 40% Cypermethrin 4%', 'Profenofos 40% + Cypermethrin 4% EC', 'Tropical Agro', 'Insecticide', 'ML', 100.0,
    98.4, 120.0, 138.0, 103.32, 114.0, 20,
    18, 0.0, 5, 'KE-2026-430', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000431', 'INSE-TROPIC-1LTR-431', '890800000431', 'Tropical Pataka 1L Profenofos 40% Cypermethrin 4%', 'Profenofos 40% + Cypermethrin 4% EC', 'Tropical Agro', 'Insecticide', 'LTR', 1.0,
    602.0, 850.0, 977.5, 632.1, 807.5, 10,
    18, 6.0, 5, 'KE-2026-431', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000432', 'INSE-TROPIC-250ML-432', '890800000432', 'Tropical Pataka 250ml Profenofos 40% Cypermethrin 4%', 'Profenofos 40% + Cypermethrin 4% EC', 'Tropical Agro', 'Insecticide', 'ML', 250.0,
    160.0, 230.0, 264.5, 168.0, 218.5, 20,
    18, 0.0, 5, 'KE-2026-432', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000433', 'INSE-TROPIC-500ML-433', '890800000433', 'Tropical Pataka 500ml', 'Profenofos 40% + Cypermethrin 4% EC', 'Tropical Agro', 'Insecticide', 'ML', 500.0,
    310.0, 450.0, 517.5, 325.5, 427.5, 20,
    18, 0.0, 5, 'KE-2026-433', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000434', 'FUNG-TROPIC-500GM-434', '890800000434', 'Tropical Revive 500g Carbendazim 50% WP', 'Carbendazim 50% WP', 'Tropical Agro', 'Fungicide', 'GM', 500.0,
    255.0, 350.0, 402.5, 267.75, 332.5, 20,
    18, 58.0, 5, 'KE-2026-434', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000435', 'HERB-TROPIC-1LTR-435', '890800000435', 'Tropical Safal 1L Glyphosate 41% For bushes', 'Glyphosate 41% SL Non-selective Herbicide', 'Tropical Agro', 'Herbicide', 'LTR', 1.0,
    320.0, 650.0, 747.5, 336.0, 617.5, 10,
    18, 2.0, 5, 'KE-2026-435', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000436', 'HERB-TROPIC-500ML-436', '890800000436', 'Tropical Safal 500ml Glyphosate 41%', 'Glyphosate 41% SL Non-selective Herbicide', 'Tropical Agro', 'Herbicide', 'ML', 500.0,
    287.0, 350.0, 402.5, 301.35, 332.5, 20,
    18, 0.0, 5, 'KE-2026-436', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000437', 'HERB-TROPIC-100GM-437', '890800000437', 'Tropical Safal (Powder)100gm Powdered Glyphosate', 'Glyphosate 41% SL Non-selective Herbicide', 'Tropical Agro', 'Herbicide', 'GM', 100.0,
    65.0, 100.0, 115.0, 68.25, 95.0, 20,
    18, 91.0, 5, 'KE-2026-437', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000438', 'INSE-TROPIC-1LTR-438', '890800000438', 'Tropical Tagban 1L Chlorpyriphos 20%', 'Chlorpyriphos 20% EC', 'Tropical Agro', 'Insecticide', 'LTR', 1.0,
    280.0, 390.0, 448.5, 294.0, 370.5, 10,
    18, 88.5, 5, 'KE-2026-438', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000439', 'INSE-TROPIC-250ML-439', '890800000439', 'Tropical TagBan 250ml Chlorpyriphos 20%', 'Chlorpyriphos 20% EC', 'Tropical Agro', 'Insecticide', 'ML', 250.0,
    90.0, 150.0, 172.5, 94.5, 142.5, 20,
    18, 23.0, 5, 'KE-2026-439', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000440', 'INSE-TROPIC-500ML-440', '890800000440', 'Tropical TagBan 500ml Light poison', 'Chlorpyriphos 20% EC', 'Tropical Agro', 'Insecticide', 'ML', 500.0,
    150.0, 250.0, 287.5, 157.5, 237.5, 20,
    18, 69.0, 5, 'KE-2026-440', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000441', 'INSE-TROPIC-5LTR-441', '890800000441', 'Tropical Tagban 5L Chlorpyriphos 20%EC', 'Chlorpyriphos 20% EC', 'Tropical Agro', 'Insecticide', 'LTR', 5.0,
    1500.0, 1700.0, 1955.0, 1575.0, 1615.0, 10,
    18, 2.0, 5, 'KE-2026-441', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000442', 'BIO -TROPIC-4KG-442', '890800000442', 'Tropical TagBionik Michoriza 4Kg', 'Endo & Ecto Mycorrhiza Bio-fertilizer Granules', 'Tropical Agro', 'Bio Stimulant', 'KG', 4.0,
    400.0, 500.0, 575.0, 420.0, 475.0, 10,
    5, 26.0, 5, 'KE-2026-442', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000443', 'FERT-TROPIC-4KG-443', '890800000443', 'Tropical Tag Carb-N 4Kh NPK', 'Nutrient / Water Soluble Fertilizer', 'Tropical Agro', 'Fertilizer', 'KG', 4.0,
    310.8, 450.0, 517.5, 326.34, 427.5, 10,
    5, 10.0, 5, 'KE-2026-443', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000444', 'INSE-TROPIC-1LTR-444', '890800000444', 'Tropical Tagor 1L Dimethoate 30%E', 'Dimethoate 30% EC', 'Tropical Agro', 'Insecticide', 'LTR', 1.0,
    531.0, 650.0, 747.5, 557.55, 617.5, 10,
    18, 9.0, 5, 'KE-2026-444', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000445', 'INSE-TROPIC-250ML-445', '890800000445', 'Tropical Tagor 250ml Dimethoate 30%', 'Dimethoate 30% EC', 'Tropical Agro', 'Insecticide', 'ML', 250.0,
    150.0, 200.0, 230.0, 157.5, 190.0, 20,
    18, 35.0, 5, 'KE-2026-445', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000446', 'INSE-TROPIC-500ML-446', '890800000446', 'Tropical Tagor 500ml Dimethoate 30%EC', 'Dimethoate 30% EC', 'Tropical Agro', 'Insecticide', 'ML', 500.0,
    300.0, 360.0, 414.0, 315.0, 342.0, 20,
    18, 38.0, 5, 'KE-2026-446', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000447', 'HERB-TROPIC-1LTR-447', '890800000447', 'Tropical Tagpendi 1L Pendimethalin30%', 'Pendimethalin 30% EC Pre-emergence', 'Tropical Agro', 'Herbicide', 'LTR', 1.0,
    415.0, 650.0, 747.5, 435.75, 617.5, 10,
    18, 19.0, 5, 'KE-2026-447', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000448', 'FUNG-TROPIC-100GM-448', '890800000448', 'Tropical Tagstin 100g', 'Carbendazim 50% WP', 'Tropical Agro', 'Fungicide', 'GM', 100.0,
    70.0, 100.0, 115.0, 73.5, 95.0, 20,
    18, 151.0, 5, 'KE-2026-448', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000449', 'SEED-TYCOON-1KG-449', '890800000449', 'Tycoon(Peas) 1Kg', 'Commercial Cleaned Garden Pea Seed', 'General', 'Seeds', 'KG', 1.0,
    150.0, 170.0, 195.5, 157.5, 161.5, 10,
    0, 46.0, 5, 'KE-2026-449', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000450', 'SEED-VAISHN-1KG-450', '890800000450', 'Vaishnavi (Bean) 1Kg', 'Vaishnavi Stringless French Bean Seed', 'General', 'Seeds', 'KG', 1.0,
    730.0, 800.0, 920.0, 766.5, 760.0, 10,
    0, 0.0, 5, 'KE-2026-450', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000451', 'OILS-VAYTSO-5LTR-451', '890800000451', 'VAY TSO 5L', 'Tree Spray Oil (Dormant San Jose Scale Control)', 'HP / VAYU', 'Oils', 'LTR', 5.0,
    690.0, 750.0, 862.5, 724.5, 712.5, 10,
    18, 0.0, 5, 'KE-2026-451', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000452', 'OILS-VAYUTS-10LTR-452', '890800000452', 'VAYU TSO 10L', 'Tree Spray Oil (Dormant San Jose Scale Control)', 'VAYU', 'Oils', 'LTR', 10.0,
    1200.0, 1350.0, 1552.5, 1260.0, 1282.5, 10,
    18, 2.0, 5, 'KE-2026-452', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000453', 'OILS-VAYUTS-20LTR-453', '890800000453', 'VAYU TSO 20L', 'Tree Spray Oil (Dormant San Jose Scale Control)', 'VAYU', 'Oils', 'LTR', 20.0,
    2400.0, 2550.0, 2932.5, 2520.0, 2422.5, 10,
    18, 0.0, 5, 'KE-2026-453', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000454', 'SEED-VBLPEA-1KG-454', '890800000454', 'VBL (Peas) 1Kg', 'Commercial Cleaned Garden Pea Seed', 'General', 'Seeds', 'KG', 1.0,
    150.0, 160.0, 184.0, 157.5, 152.0, 10,
    0, 0.0, 5, 'KE-2026-454', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000455', 'SEED-VIPROP-1KG-455', '890800000455', 'Vipro (Peas) 1Kg', 'Commercial Cleaned Garden Pea Seed', 'General', 'Seeds', 'KG', 1.0,
    95.0, 130.0, 149.5, 99.75, 123.5, 10,
    0, 0.0, 5, 'KE-2026-455', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000456', 'PGR-VIPUL1-1LTR-456', '890800000456', 'Vipul 1L', 'Triacontanol 0.05% EC Plant Growth Promoter', 'Godrej Agrovet', 'PGR', 'LTR', 1.0,
    250.0, 350.0, 402.5, 262.5, 332.5, 10,
    18, 99.0, 5, 'KE-2026-456', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000457', 'INSE-YAGBAN-1LTR-457', '890800000457', 'YAGBAN 20% EC 1LTR. CHLORPYRIPHOS 20%EC-1LTR', 'Chlorpyriphos 20% EC', 'General', 'Insecticide', 'LTR', 1.0,
    260.0, 299.0, 343.85, 273.0, 284.05, 10,
    18, 20.0, 5, 'KE-2026-457', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000458', 'FUNG-YARAMI-4KG-458', '890800000458', 'Yara Michoriza 4Kg', 'Plant Protection Formulation', 'Yara', 'Fungicide', 'KG', 4.0,
    580.0, 650.0, 747.5, 609.0, 617.5, 10,
    18, 0.0, 5, 'KE-2026-458', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000459', 'FERT-YARAMI-25KG-459', '890800000459', 'Yara Mila Complex 25Kg', 'YaraMila Complex NPK 12-11-18 + Mg + S + Micronutrients Prills', 'Yara', 'Fertilizer', 'KG', 25.0,
    2260.0, 2350.0, 2702.5, 2373.0, 2232.5, 10,
    5, 14.0, 5, 'KE-2026-459', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000460', 'FERT-YARAMI-1PACK-460', '890800000460', 'Yara Mila Nitrabor 25', 'YaraMila Nitrabor Calcium Nitrate + Boron Prills', 'Yara', 'Fertilizer', 'PACK', 1.0,
    1530.0, 1600.0, 1840.0, 1606.5, 1520.0, 20,
    5, 11.0, 5, 'KE-2026-460', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000461', 'FERT-YARATE-1KG-461', '890800000461', 'Yara Tera Deltaspray (18-18-18) 1Kg', 'YaraTera Deltaspray NPK 18-18-18 Foliar', 'Yara', 'Fertilizer', 'KG', 1.0,
    176.19, 200.0, 230.0, 185.0, 190.0, 10,
    5, 38.0, 5, 'KE-2026-461', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000462', 'FERT-YARATE-1KG-462', '890800000462', 'YaraTera Krista Map(12-61-0)(Ammonium Phosphate) 1Kg', 'Mono Ammonium Phosphate (MAP 12-61-0)', 'Yara', 'Fertilizer', 'KG', 1.0,
    205.0, 240.0, 276.0, 215.25, 228.0, 10,
    5, 70.0, 5, 'KE-2026-462', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000463', 'FERT-YARATE-1KG-463', '890800000463', 'YaraTera Krista SOP 1Kg Potassium + Sodium + Sulphur + Chlorides', 'YaraTera Krista SOP (0-0-50 Potassium Sulphate)', 'Yara', 'Fertilizer', 'KG', 1.0,
    205.0, 250.0, 287.5, 215.25, 237.5, 10,
    5, 22.0, 5, 'KE-2026-463', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000464', 'TONI-YARAVI-1LTR-464', '890800000464', 'YaraVita Agripotash 1L Liq. Potash', 'Liquid Potassium Citrate 20%', 'Yara', 'Tonic', 'LTR', 1.0,
    1050.0, 1250.0, 1437.5, 1102.5, 1187.5, 10,
    5, 18.0, 5, 'KE-2026-464', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000465', 'FERT-YARAVI-1LTR-465', '890800000465', 'YaraVita Bortrac 1L Liq. Boron + 3 other micronutrients', 'Disodium Octaborate Tetrahydrate (Boron 20%)', 'Yara', 'Fertilizer', 'LTR', 1.0,
    1180.0, 1300.0, 1495.0, 1239.0, 1235.0, 10,
    5, 37.0, 5, 'KE-2026-465', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000466', 'FUNG-YARAVI-1KG-466', '890800000466', 'YaraVita BudBuilder 1Kg', 'Plant Protection Formulation', 'Yara', 'Fungicide', 'KG', 1.0,
    80.0, 100.0, 115.0, 84.0, 95.0, 10,
    18, 7.0, 5, 'KE-2026-466', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000467', 'TONI-YARAVI-1LTR-467', '890800000467', 'Yara Vita Cabtrac 1L', 'Liquid High-load Calcium (400 g/L Ca)', 'Yara', 'Tonic', 'LTR', 1.0,
    1230.0, 1350.0, 1552.5, 1291.5, 1282.5, 10,
    5, 12.0, 5, 'KE-2026-467', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000468', 'TONI-YARAVI-1LTR-468', '890800000468', 'YaraVita Seniphos 1L Liq. Phosphorus', 'Liquid High Phosphorus (310 g/L P2O5) + Calcium', 'Yara', 'Tonic', 'LTR', 1.0,
    1095.24, 1250.0, 1437.5, 1150.0, 1187.5, 10,
    5, 10.0, 5, 'KE-2026-468', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000469', 'TONI-YARAVI-1LTR-469', '890800000469', 'YaraVita Stopit 1L Liquid Calcium', 'Liquid High-strength Calcium Chloride Apple Spray', 'Yara', 'Tonic', 'LTR', 1.0,
    703.39, 950.0, 1092.5, 738.56, 902.5, 10,
    18, 19.0, 5, 'KE-2026-469', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000470', 'TONI-YARAVI-1LTR-470', '890800000470', 'YaraVita Zintrac 1L Liq.', 'Flowable Zinc Suspension (700 g/L Zn)', 'Yara', 'Tonic', 'LTR', 1.0,
    1450.0, 1600.0, 1840.0, 1522.5, 1520.0, 10,
    5, 8.0, 5, 'KE-2026-470', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000471', 'TONI-YATAZI-500ML-471', '890800000471', 'Yata Zintrac 500ml', 'Flowable Zinc Suspension (700 g/L Zn)', 'YaraVita', 'Tonic', 'ML', 500.0,
    800.0, 850.0, 977.5, 840.0, 807.5, 20,
    5, 8.0, 5, 'KE-2026-471', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000472', 'FUNG-Z78500-200LTR-472', '890800000472', 'Z-78 500g 1 pkt in 200L drum', 'Zineb 75% WP', 'Indofil', 'Fungicide', 'LTR', 200.0,
    340.0, 390.0, 448.5, 357.0, 370.5, 10,
    18, 32.0, 5, 'KE-2026-472', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;
INSERT INTO public.products (
    id, sku, barcode, name, technical_name, brand, category, unit_measure, pack_size,
    wholesale_cost, retail_price, credit_price, min_selling_price, bulk_price, bulk_min_qty,
    gst_rate, current_stock, min_stock_level, batch_no, expiry_date, is_active
) VALUES (
    'f0000000-0000-0000-0000-000000000473', 'FUNG-ZINTHA-1PACK-473', '890800000473', 'Zinthane (Mancozeb 75%WP) 500gmMancozeb 75%WP', 'Mancozeb 75% WP', 'General', 'Fungicide', 'PACK', 1.0,
    185.0, 250.0, 287.5, 194.25, 237.5, 20,
    18, 99.0, 5, 'KE-2026-473', '2027-12-31', true
) ON CONFLICT (id) DO UPDATE SET
    retail_price = EXCLUDED.retail_price,
    wholesale_cost = EXCLUDED.wholesale_cost,
    current_stock = EXCLUDED.current_stock,
    technical_name = EXCLUDED.technical_name;

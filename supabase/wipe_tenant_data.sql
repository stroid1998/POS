-- Wipe existing demo / old data from Kanwar Enterprises tenant ('00000000-0000-0000-0000-000000000001')
-- Keeps tables intact and clean for fresh catalog CSV import

BEGIN;

DELETE FROM public.order_items WHERE order_id IN (
    SELECT id FROM public.orders WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
);

DELETE FROM public.khata_ledger WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

DELETE FROM public.orders WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

DELETE FROM public.customers WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

DELETE FROM public.products WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

COMMIT;

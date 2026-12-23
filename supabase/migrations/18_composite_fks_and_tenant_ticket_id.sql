-- ============================================================================
-- Migration 18: Composite Foreign Keys & Per-Tenant client_ticket_id
-- Prevents cross-customer block references and scopes ticket idempotency per tenant.
-- ============================================================================

BEGIN;

-- 1. Add composite unique key on orchard_blocks (tenant_id, customer_id, id)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'uq_orchard_blocks_tenant_customer_id'
    ) THEN
        ALTER TABLE public.orchard_blocks
            ADD CONSTRAINT uq_orchard_blocks_tenant_customer_id
            UNIQUE (tenant_id, customer_id, id);
    END IF;
END $$;

-- 2. Add composite FKs on child tables so block_id must belong to the same (tenant_id, customer_id)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'fk_orchard_exception_trees_block_tenant_customer'
    ) THEN
        ALTER TABLE public.orchard_exception_trees
            ADD CONSTRAINT fk_orchard_exception_trees_block_tenant_customer
            FOREIGN KEY (tenant_id, customer_id, block_id)
            REFERENCES public.orchard_blocks (tenant_id, customer_id, id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'fk_soil_tests_block_tenant_customer'
    ) THEN
        ALTER TABLE public.soil_tests
            ADD CONSTRAINT fk_soil_tests_block_tenant_customer
            FOREIGN KEY (tenant_id, customer_id, block_id)
            REFERENCES public.orchard_blocks (tenant_id, customer_id, id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'fk_advisory_tickets_block_tenant_customer'
    ) THEN
        ALTER TABLE public.advisory_tickets
            ADD CONSTRAINT fk_advisory_tickets_block_tenant_customer
            FOREIGN KEY (tenant_id, customer_id, block_id)
            REFERENCES public.orchard_blocks (tenant_id, customer_id, id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'fk_harvest_pipeline_block_tenant_customer'
    ) THEN
        ALTER TABLE public.harvest_pipeline
            ADD CONSTRAINT fk_harvest_pipeline_block_tenant_customer
            FOREIGN KEY (tenant_id, customer_id, block_id)
            REFERENCES public.orchard_blocks (tenant_id, customer_id, id);
    END IF;
END $$;

-- 3. Scope advisory_tickets.client_ticket_id uniqueness per tenant
ALTER TABLE public.advisory_tickets
    DROP CONSTRAINT IF EXISTS advisory_tickets_client_ticket_id_key;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'uq_advisory_tickets_tenant_client_ticket_id'
    ) THEN
        ALTER TABLE public.advisory_tickets
            ADD CONSTRAINT uq_advisory_tickets_tenant_client_ticket_id
            UNIQUE (tenant_id, client_ticket_id);
    END IF;
END $$;

COMMIT;

import { getTenantDb } from './db';
import { useCartStore } from '../store/useCartStore';
import type { AdvisoryTicket } from '../types/advisory';

export interface LoadPrescriptionResult {
  added: string[];
  notFound: string[];
  customerSet: boolean;
}

/**
 * Loads recommended_products from an AdvisoryTicket directly into the active POS cart,
 * matching product names against the tenant's local Dexie catalog and selecting the farmer.
 */
export async function loadPrescriptionToCart(
  ticket: AdvisoryTicket,
  tenantId?: string
): Promise<LoadPrescriptionResult> {
  const db = getTenantDb(tenantId);
  const cart = useCartStore.getState();

  let customerSet = false;
  if (ticket.customer_id) {
    const customer = await db.customers.get(ticket.customer_id);
    if (customer) {
      cart.setSelectedCustomer(customer);
      customerSet = true;
    }
  }

  const added: string[] = [];
  const notFound: string[] = [];

  for (const rec of ticket.recommended_products || []) {
    const targetName = rec.product_name?.trim().toLowerCase();
    if (!targetName) continue;

    const match = await db.products
      .filter(
        (p) =>
          p.is_active !== false &&
          (p.name.toLowerCase() === targetName ||
            p.name.toLowerCase().includes(targetName))
      )
      .first();

    if (match) {
      const res = cart.addItem(match, 1);
      if (res.success) {
        added.push(match.name);
      } else {
        notFound.push(rec.product_name);
      }
    } else {
      notFound.push(rec.product_name);
    }
  }

  return { added, notFound, customerSet };
}

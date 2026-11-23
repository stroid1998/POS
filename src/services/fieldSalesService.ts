import { db } from '../lib/db';
import { supabase } from '../lib/supabase';
import { Customer, Product, Order, OrderItem } from '../types/database';

export interface OrchardVisit {
  id: string;
  growerName: string;
  growerPhone: string;
  village: string;
  orchardLocation?: string;
  cropStage: 'DORMANT' | 'PINK_BUD' | 'PETAL_FALL' | 'FRUIT_SET' | 'HARVEST';
  observation: string;
  recommendedSpray?: string;
  visitedAt: string;
  synced: boolean;
}

export const fieldSalesService = {
  /**
   * Book an order in the field (works 100% offline via Dexie)
   */
  async bookFieldOrder(data: {
    customer: Customer;
    items: Array<{ product: Product; quantity: number }>;
    paymentMode: 'CASH' | 'UPI' | 'KHATA';
    notes?: string;
    agentLocation?: string;
  }): Promise<Order> {
    const clientOrderId = `FIELD-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
    const now = new Date().toISOString();

    let subtotal = 0;
    let taxAmount = 0;
    const orderItems: OrderItem[] = [];

    for (const item of data.items) {
      const lineTotal = Math.round(item.product.retail_price * item.quantity * 100) / 100;
      const lineTax =
        item.product.gst_rate > 0
          ? lineTotal - lineTotal / (1 + item.product.gst_rate / 100)
          : 0;

      subtotal += lineTotal;
      taxAmount += Math.round(lineTax * 100) / 100;

      orderItems.push({
        id: crypto.randomUUID(),
        order_id: '',
        product_id: item.product.id,
        batch_no: item.product.batch_no,
        quantity: item.quantity,
        unit_price: item.product.retail_price,
        tax_rate: item.product.gst_rate,
        total_amount: lineTotal,
      });
    }

    const netAmount = Math.round(subtotal);

    const order: Order = {
      id: crypto.randomUUID(),
      client_order_id: clientOrderId,
      customer_id: data.customer.id,
      subtotal,
      discount_amount: 0,
      tax_amount: Math.round(taxAmount * 100) / 100,
      net_amount: netAmount,
      payment_mode: data.paymentMode,
      status: 'COMPLETED',
      notes: `Field-Sales Order | Grower: ${data.customer.name} | Village: ${data.customer.village}${
        data.agentLocation ? ` | GPS: ${data.agentLocation}` : ''
      }${data.notes ? ` | Notes: ${data.notes}` : ''}`,
      items: orderItems,
      created_at: now,
    };

    orderItems.forEach((i) => {
      i.order_id = order.id;
    });

    // Save order locally in Dexie
    await db.orders.put(order);

    // Save to sync_queue if offline or attempt online sync
    if (navigator.onLine) {
      try {
        const { error: ordErr } = await supabase.from('orders').insert([{
          id: order.id,
          client_order_id: order.client_order_id,
          customer_id: order.customer_id,
          subtotal: order.subtotal,
          discount_amount: order.discount_amount,
          tax_amount: order.tax_amount,
          net_amount: order.net_amount,
          payment_mode: order.payment_mode,
          status: order.status,
          notes: order.notes,
          created_at: order.created_at,
        }]);

        if (ordErr) throw ordErr;

        await supabase.from('order_items').insert(orderItems);

        // Update product stock via single batched operation
        try {
          const stockDeductions = data.items.map((it) => ({
            product_id: it.product.id,
            quantity: it.quantity,
          }));
          const { error: stockErr } = await supabase.rpc('batch_decrement_stock', {
            deductions: stockDeductions,
          });
          if (stockErr) throw stockErr;
        } catch (rpcErr) {
          console.warn('batch_decrement_stock RPC not found or failed, falling back to direct updates:', rpcErr);
          for (const item of data.items) {
            await supabase
              .from('products')
              .update({
                current_stock: Math.max(0, item.product.current_stock - item.quantity),
              })
              .eq('id', item.product.id);
          }
        }
      } catch (err) {
        console.warn('Field order direct push failed, queuing in Dexie:', err);
        await db.sync_queue.add({
          client_order_id: clientOrderId,
          endpoint: 'process_offline_order',
          payload: { order, items: orderItems },
          status: 'pending',
          retry_count: 0,
          created_at: now,
        });
      }
    } else {
      // Offline mode
      await db.sync_queue.add({
        client_order_id: clientOrderId,
        endpoint: 'process_offline_order',
        payload: { order, items: orderItems },
        status: 'pending',
        retry_count: 0,
        created_at: now,
      });
    }

    return order;
  },

  /**
   * Log orchard agronomy visit
   */
  getOrchardVisits(): OrchardVisit[] {
    const raw = localStorage.getItem('kanwar_orchard_visits');
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return [];
      }
    }
    return [
      {
        id: 'visit-1',
        growerName: 'Suresh Chauhan',
        growerPhone: '9816012345',
        village: 'Sandhu',
        orchardLocation: 'Upper Sandhu Elevation 7200ft',
        cropStage: 'PINK_BUD',
        observation: 'Early Scab lesions detected on Spur leaves due to recent damp fog.',
        recommendedSpray: 'Dodine 65 WP + Mancozeb tank mix within 36 hours.',
        visitedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        synced: true,
      },
      {
        id: 'visit-2',
        growerName: 'Mohan Lal Verma',
        growerPhone: '9816088888',
        village: 'Matiana',
        orchardLocation: 'Near Primary School Matiana',
        cropStage: 'DORMANT',
        observation: 'Scale infestation on old Royal Delicious bark.',
        recommendedSpray: 'HMO Tree Oil 2% spray before bud burst.',
        visitedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        synced: true,
      },
    ];
  },

  saveOrchardVisit(visit: Omit<OrchardVisit, 'id' | 'visitedAt' | 'synced'>): OrchardVisit {
    const existing = this.getOrchardVisits();
    const created: OrchardVisit = {
      ...visit,
      id: `vst-${Date.now()}`,
      visitedAt: new Date().toISOString(),
      synced: navigator.onLine,
    };
    const updated = [created, ...existing];
    localStorage.setItem('kanwar_orchard_visits', JSON.stringify(updated));
    return created;
  },
};

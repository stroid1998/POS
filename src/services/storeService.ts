import { supabase } from '../lib/supabase';
import { db } from '../lib/db';
import { Product, Order, OrderItem } from '../types/database';

/**
 * Service for the public-facing online store.
 * Reads from the shared product catalog (same `products` table used by POS).
 * Creates orders in the shared `orders` table so they appear in POS, Finance, and Audit.
 */
export const storeService = {
  /**
   * Verify if a 10-digit mobile number belongs to an existing Credit (Khata) customer
   */
  async verifyCustomerTierByPhone(phone: string): Promise<{
    matched: boolean;
    isCreditCustomer: boolean;
    customerName?: string;
    customerId?: string;
  }> {
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (digits.length < 10) {
      return { matched: false, isCreditCustomer: false };
    }

    if (navigator.onLine) {
      try {
        const { data } = await supabase
          .from('customers')
          .select('id, name, credit_limit, is_active')
          .ilike('phone', `%${digits}`)
          .limit(1)
          .maybeSingle();

        if (data && data.is_active !== false) {
          const isCredit = Number(data.credit_limit || 0) > 0;
          return {
            matched: true,
            isCreditCustomer: isCredit,
            customerName: data.name,
            customerId: data.id,
          };
        }
      } catch (err) {
        console.warn('[StoreService] Phone tier lookup failed:', err);
      }
    }

    return { matched: false, isCreditCustomer: false };
  },

  /**
   * Fetch all active, in-stock products for the public catalog
   */
  async getCatalog(): Promise<Product[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .gt('current_stock', 0)
          .order('category', { ascending: true })
          .order('brand', { ascending: true })
          .order('name', { ascending: true });

        if (!error && data) {
          return data as Product[];
        }
      }
      // Offline fallback from Dexie cache
      return await db.products
        .filter((p) => p.is_active && p.current_stock > 0)
        .toArray();
    } catch {
      return await db.products
        .filter((p) => p.is_active && p.current_stock > 0)
        .toArray();
    }
  },

  /**
   * Search catalog by name, brand, technical name, or category
   */
  async searchCatalog(query: string): Promise<Product[]> {
    const q = query.trim().toLowerCase();
    if (!q) return this.getCatalog();

    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .gt('current_stock', 0)
          .or(`name.ilike.%${q}%,brand.ilike.%${q}%,technical_name.ilike.%${q}%,category.ilike.%${q}%`)
          .order('name', { ascending: true })
          .limit(50);

        if (!error && data) return data as Product[];
      }
      return await db.products
        .filter(
          (p) =>
            p.is_active &&
            p.current_stock > 0 &&
            (p.name.toLowerCase().includes(q) ||
              p.brand.toLowerCase().includes(q) ||
              (p.technical_name && p.technical_name.toLowerCase().includes(q)) ||
              p.category.toLowerCase().includes(q))
        )
        .limit(50)
        .toArray();
    } catch {
      return [];
    }
  },

  /**
   * Get unique categories from the active catalog
   */
  async getCategories(): Promise<string[]> {
    try {
      const products = await this.getCatalog();
      const cats = new Set<string>();
      products.forEach((p) => cats.add(p.category));
      return Array.from(cats).sort();
    } catch {
      return [];
    }
  },

  /**
   * Get unique brands from the active catalog
   */
  async getBrands(): Promise<string[]> {
    try {
      const products = await this.getCatalog();
      const brands = new Set<string>();
      products.forEach((p) => brands.add(p.brand));
      return Array.from(brands).sort();
    } catch {
      return [];
    }
  },

  /**
   * Place an online order.
   * Creates an entry in the shared `orders` table (visible in POS reports and audit).
   * Payment gateway is a placeholder — the order is created with status COMPLETED.
   */
  async placeOrder(orderPayload: {
    customerName: string;
    customerPhone: string;
    customerVillage: string;
    deliveryNotes?: string;
    items: Array<{ product: Product; quantity: number }>;
    paymentMode: 'CASH' | 'UPI';
  }): Promise<Order> {
    const clientOrderId = `STORE-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

    // Calculate totals
    let subtotal = 0;
    let taxAmount = 0;
    const orderItems: OrderItem[] = [];

    for (const cartItem of orderPayload.items) {
      const lineTotal = Math.round(cartItem.product.retail_price * cartItem.quantity * 100) / 100;
      const lineTax =
        cartItem.product.gst_rate > 0
          ? lineTotal - lineTotal / (1 + cartItem.product.gst_rate / 100)
          : 0;

      subtotal += lineTotal;
      taxAmount += Math.round(lineTax * 100) / 100;

      orderItems.push({
        id: crypto.randomUUID(),
        order_id: '', // will be set after order creation
        product_id: cartItem.product.id,
        batch_no: cartItem.product.batch_no,
        quantity: cartItem.quantity,
        unit_price: cartItem.product.retail_price,
        tax_rate: cartItem.product.gst_rate,
        total_amount: lineTotal,
      });
    }

    const netAmount = Math.round(subtotal);

    const order: Order = {
      id: crypto.randomUUID(),
      client_order_id: clientOrderId,
      subtotal,
      discount_amount: 0,
      tax_amount: Math.round(taxAmount * 100) / 100,
      net_amount: netAmount,
      payment_mode: orderPayload.paymentMode,
      status: 'COMPLETED',
      notes: `Online Store Order | ${orderPayload.customerName} | ${orderPayload.customerPhone} | ${orderPayload.customerVillage}${orderPayload.deliveryNotes ? ' | ' + orderPayload.deliveryNotes : ''}`,
      items: orderItems,
      created_at: new Date().toISOString(),
    };

    // Set order_id on each item
    orderItems.forEach((item) => {
      item.order_id = order.id;
    });

    if (navigator.onLine) {
      try {
        // Insert order
        const { error: orderError } = await supabase
          .from('orders')
          .insert([{
            id: order.id,
            client_order_id: order.client_order_id,
            subtotal: order.subtotal,
            discount_amount: order.discount_amount,
            tax_amount: order.tax_amount,
            net_amount: order.net_amount,
            payment_mode: order.payment_mode,
            status: order.status,
            notes: order.notes,
            created_at: order.created_at,
          }]);

        if (orderError) throw orderError;

        // Insert order items
        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(orderItems);

        if (itemsError) {
          console.warn('Order items insert error:', itemsError);
        }

        // Decrement stock for each product
        for (const cartItem of orderPayload.items) {
          await supabase
            .from('products')
            .update({
              current_stock: Math.max(0, cartItem.product.current_stock - cartItem.quantity),
            })
            .eq('id', cartItem.product.id);
        }
      } catch (err) {
        console.warn('Online order placement failed, queuing locally:', err);
        // Queue for sync
        await db.sync_queue.add({
          client_order_id: clientOrderId,
          endpoint: 'process_offline_order',
          payload: { order, items: orderItems },
          status: 'pending',
          retry_count: 0,
          created_at: new Date().toISOString(),
        });
      }
    } else {
      // Offline: queue
      await db.sync_queue.add({
        client_order_id: clientOrderId,
        endpoint: 'process_offline_order',
        payload: { order, items: orderItems },
        status: 'pending',
        retry_count: 0,
        created_at: new Date().toISOString(),
      });
    }

    // Save locally
    await db.orders.put(order);

    return order;
  },
};

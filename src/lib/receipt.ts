import { Customer, Order, OrderItem, Product } from '../types/database';
import { formatINR, formatISTDate } from './utils';

export interface CompletedSale {
  order: Order;
  items: (OrderItem & { product: Product })[];
  customer?: Customer | null;
  changeAmount?: number;
  cashTendered?: number;
  khataBalanceBefore?: number;
  khataBalanceAfter?: number;
}

/**
 * Generate unique UUID for offline order idempotency
 */
export function generateClientOrderId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'ord-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
}

/**
 * Generate sequential-like invoice number based on timestamp and daily sequence
 */
export function generateInvoiceNumber(): number {
  const now = new Date();
  const yearSuffix = (now.getFullYear() % 100).toString();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return parseInt(`${yearSuffix}${dayOfYear.toString().padStart(3, '0')}${randomSuffix}`, 10);
}

/**
 * Generate WhatsApp Click-to-Chat deep link with formatted invoice summary
 */
export function generateWhatsAppReceiptUrl(sale: CompletedSale): string {
  const { order, items, customer, khataBalanceAfter } = sale;
  const targetPhone = customer?.phone ? customer.phone.replace(/\D/g, '') : '';

  const cleanPhone = targetPhone.length === 10 ? `91${targetPhone}` : targetPhone;

  let text = `*KANWAR ENTERPRISES*\n`;
  text += `_Shali Bazar, Theog, Shimla (H.P.) • Pin: 171201_\n`;
  text += `_Contact: +91 98160 00000 • Pesticides & Orchard Supplies_\n`;
  text += `-------------------------------------------\n`;
  text += `*INVOICE #${order.invoice_no || order.client_order_id.slice(0, 8)}*\n`;
  text += `Date: ${formatISTDate(order.created_at || new Date())}\n`;

  if (customer) {
    text += `Customer: *${customer.name}* (${customer.village})\n`;
  }
  text += `Payment Mode: *${order.payment_mode}*\n`;
  text += `-------------------------------------------\n`;
  text += `*ITEMS PURCHASED:*\n`;

  items.forEach((item, index) => {
    const p = item.product;
    text += `${index + 1}. *${p.name}*\n`;
    text += `   Qty: ${item.quantity} ${p.unit_measure} @ ${formatINR(item.unit_price)}\n`;
    text += `   Batch: \`${item.batch_no}\` | Exp: \`${p.expiry_date}\`\n`;
    text += `   Amount: ${formatINR(item.total_amount)}\n`;
  });

  text += `-------------------------------------------\n`;
  text += `Subtotal: ${formatINR(order.subtotal)}\n`;
  if (order.discount_amount > 0) {
    text += `Discount: -${formatINR(order.discount_amount)}\n`;
  }
  if (order.additional_charges && order.additional_charges > 0) {
    text += `${order.additional_charges_label || 'Additional Charges'}: +${formatINR(order.additional_charges)}\n`;
  }
  text += `GST Included: ${formatINR(order.tax_amount)}\n`;
  if (order.round_off_amount && Math.abs(order.round_off_amount) > 0.001) {
    text += `Round Off: ${order.round_off_amount > 0 ? `+${formatINR(order.round_off_amount)}` : `-${formatINR(Math.abs(order.round_off_amount))}`}\n`;
  }
  text += `*NET AMOUNT: ${formatINR(order.net_amount)}*\n`;

  if (order.payment_mode === 'KHATA' && khataBalanceAfter !== undefined) {
    text += `-------------------------------------------\n`;
    text += `*KHATA ACCOUNT SUMMARY:*\n`;
    text += `New Outstanding Balance: *${formatINR(khataBalanceAfter)}*\n`;
  }

  text += `-------------------------------------------\n`;
  text += `_Thank you for choosing Kanwar Enterprises!_\n`;
  text += `_Have a prosperous apple harvest season._ 🍎\n`;

  const encodedMessage = encodeURIComponent(text);
  if (cleanPhone) {
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  }
  return `https://wa.me/?text=${encodedMessage}`;
}

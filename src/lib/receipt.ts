import { Customer, Order, OrderItem, Product } from '../types/database';
import { formatINR } from './utils';
import { buildSafeUpiUri, buildSafeWhatsAppUrl, sanitizeIndianPhone } from './safeLinks';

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

import { getStoreSettings, formatInvoiceNumber } from './settings';
import { amountToIndianWords } from './numberToWords';

/**
 * Generate WhatsApp Click-to-Chat deep link with formatted Bill of Supply summary
 */
export function generateWhatsAppReceiptUrl(sale: CompletedSale): string {
  const settings = getStoreSettings();
  const { order, items, customer, khataBalanceAfter } = sale;

  // DD/MM/YYYY date formatting matching the Bill of Supply
  const d = order.created_at ? new Date(order.created_at) : new Date();
  const invoiceDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  const invoiceNoFormatted = formatInvoiceNumber(
    order.invoice_no || order.client_order_id.slice(0, 8),
    settings.invoice_prefix
  );

  const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const isKhata = order.payment_mode === 'KHATA';
  const receivedAmount = isKhata ? 0 : order.net_amount;

  const storeDisplayName = (settings.store_name || 'Retail Store').toUpperCase();
  let text = `🧾 *TAX INVOICE / CASH BILL*\n`;
  text += `*[ ORIGINAL FOR RECIPIENT ]*\n\n`;
  text += `*${storeDisplayName}*\n`;
  if (settings.address) text += `📍 ${settings.address}\n`;
  if (settings.gstin) text += `GSTIN: *${settings.gstin}* `;
  if (settings.phone) text += `| Mob: *${settings.phone}*`;
  text += `\n───────────────────────────\n`;
  text += `*Invoice No:* \`${invoiceNoFormatted}\`\n`;
  text += `*Date:* ${invoiceDate} | *Due Date:* ${invoiceDate}\n`;
  text += `*Bill To:* *${customer?.name || 'Walk-in Cash Customer'}*\n`;
  if (customer?.phone) {
    text += `*Mobile:* ${customer.phone}\n`;
  }
  text += `*Place of Supply:* ${customer?.village ? `${customer.village}, Himachal Pradesh` : settings.state || 'Himachal Pradesh'}\n`;
  text += `───────────────────────────\n`;
  text += `*ITEMS:*\n`;

  items.forEach((item, index) => {
    const p = item.product;
    const defaultHsn =
      p?.hsn_code ||
      (p?.category === 'Pesticides' || p?.category === 'Insecticides'
        ? '3808'
        : p?.category === 'Fertilizers'
        ? '3105'
        : '1905');

    const itemTitle = item.variant_label || p?.name || item.product_name;
    text += `${index + 1}. *${itemTitle}*\n`;
    text += `   HSN: ${defaultHsn} | ${item.quantity} ${p?.unit_measure || 'UNIT'} @ ${formatINR(item.unit_price)}\n`;
    if (item.serial_or_imei) {
      text += `   📱 IMEI/Serial: \`${item.serial_or_imei}\` (12M Warranty)\n`;
    }
    if (item.batch_no && item.batch_no !== 'STD-01') {
      text += `   Batch: \`${item.batch_no}\`${p?.expiry_date ? ` | Exp: \`${p.expiry_date}\`` : ''}\n`;
    }
    text += `   Amount: *${formatINR(item.total_amount)}*\n`;
  });

  text += `───────────────────────────\n`;
  text += `*SUBTOTAL:* Qty: *${totalQuantity}* | Amount: *${formatINR(order.subtotal)}*\n`;
  if (order.discount_amount > 0) {
    text += `Discount: -${formatINR(order.discount_amount)}\n`;
  }
  if (order.additional_charges && order.additional_charges > 0) {
    text += `${order.additional_charges_label || 'Additional Charges'}: +${formatINR(order.additional_charges)}\n`;
  }
  text += `*TOTAL AMOUNT:* *${formatINR(order.net_amount)}*\n`;
  text += `*RECEIVED AMOUNT:* *${formatINR(receivedAmount)}*\n`;

  if (order.payment_mode === 'SPLIT' && order.split_breakdown) {
    text += `💳 *SPLIT PAYMENT BREAKDOWN:*\n`;
    if (order.split_breakdown.cash > 0) text += `   • Cash: ${formatINR(order.split_breakdown.cash)}\n`;
    if (order.split_breakdown.upi > 0) text += `   • UPI: ${formatINR(order.split_breakdown.upi)}\n`;
    if (order.split_breakdown.khata > 0) text += `   • Khata (Credit): ${formatINR(order.split_breakdown.khata)}\n`;
  }

  if (isKhata) {
    text += `*BALANCE DUE (UDHAR):* *${formatINR(order.net_amount)}*\n`;
    if (khataBalanceAfter !== undefined) {
      text += `*New Total Khata Balance:* *${formatINR(khataBalanceAfter)}*\n`;
    }
  } else if (order.split_breakdown && order.split_breakdown.khata > 0) {
    text += `*KHATA ADDITION:* *${formatINR(order.split_breakdown.khata)}*\n`;
    if (khataBalanceAfter !== undefined) {
      text += `*New Total Khata Balance:* *${formatINR(khataBalanceAfter)}*\n`;
    }
  }

  text += `*Total in Words:* _${amountToIndianWords(order.net_amount)}_\n`;
  if (settings.bank_name && settings.bank_account_no) {
    text += `───────────────────────────\n`;
    text += `🏦 *BANK DETAILS:*\n`;
    text += `Bank: *${settings.bank_name}*\n`;
    text += `A/C No: *${settings.bank_account_no}*\n`;
    text += `IFSC: *${settings.bank_ifsc || ''}*\n`;
    if (settings.bank_account_holder) {
      text += `A/C Holder: *${settings.bank_account_holder}*\n`;
    }
    if (settings.upi_vpa) {
      text += `UPI ID: *${settings.upi_vpa}*\n`;
    }
  } else if (settings.upi_vpa) {
    text += `───────────────────────────\n`;
    text += `UPI ID: *${settings.upi_vpa}*\n`;
  }
  text += `───────────────────────────\n`;
  text += `_${settings.terms_and_conditions || 'Thank you for your business!'}_ \n`;

  const safePhone = sanitizeIndianPhone(customer?.phone);
  return buildSafeWhatsAppUrl(safePhone, text);
}

export type ReminderTone = 'GENTLE' | 'STANDARD' | 'URGENT';

/**
 * Generate WhatsApp Reminder deep link for Customer Khata Balance
 */
export function generateWhatsAppKhataReminderUrl(
  customer: Customer,
  storeSettings?: any,
  tone: ReminderTone = 'STANDARD'
): string {
  const settings = storeSettings || getStoreSettings();
  const storeName = settings.store_name || settings.business_name || 'Retail Store';
  const upiId = settings.upi_vpa?.trim() || '';
  const dueAmt = Math.round(customer.current_balance || 0);

  // Generate Hardened NPCI UPI Intent Link with Strict VPA Validation if VPA is configured
  const upiPayLink = upiId ? buildSafeUpiUri({
    vpa: upiId,
    name: storeName,
    amountRupees: dueAmt,
    note: `Khata Payment - ${customer.name}`,
  }) : '';

  let text = '';

  if (tone === 'GENTLE') {
    text = `🙏 *नमस्ते ${customer.name} जी,*\n\n`;
    text += `आशा है आपकी फसल और बागवानी बहुत अच्छी चल रही होगी।\n`;
    text += `*${storeName}* की तरफ से आपके खाते का वर्तमान बैलेंस *${formatINR(dueAmt)}* है।\n\n`;
    if (upiPayLink) {
      text += `सुविधा अनुसार आप नीचे दिए लिंक से सीधे UPI द्वारा भुगतान कर सकते हैं:\n`;
      text += `👉 *1-Click UPI Pay Link:* ${upiPayLink}\n\n`;
      text += `• UPI ID: \`${upiId}\`\n`;
    }
    if (settings.bank_name && settings.bank_account_no) {
      text += `• Bank: *${settings.bank_name}* (A/C: \`${settings.bank_account_no || ''}\` IFSC: \`${settings.bank_ifsc || ''}\`)\n`;
    }
  } else if (tone === 'URGENT') {
    text = `⚠️ *अति आवश्यक भुगतान सूचना (URGENT PAYMENT NOTICE)*\n\n`;
    text += `श्रीमान *${customer.name} जी*,\n`;
    text += `*${storeName}* में आपका बकाया खाता बैलेंस क्रेडिट सीमा पार कर चुका है:\n`;
    text += `💰 *कुल बकाया राशि (Overdue Amount): ${formatINR(dueAmt)}*\n\n`;
    text += `अग्रिम बिलिंग और खाद/दवाई सुविधा जारी रखने हेतु कृपया तुरंत भुगतान करें:\n`;
    text += `👉 *Tap to Pay via UPI Now:* ${upiPayLink}\n\n`;
    text += `• UPI VPA: \`${upiId}\`\n`;
  } else {
    // STANDARD
    text = `🙏 *नमस्ते ${customer.name} जी,*\n\n`;
    text += `यह *${storeName.toUpperCase()}* की तरफ से आपके खाते के बैलेंस का विनम्र स्मरण पत्र है।\n\n`;
    text += `📋 *खाता विवरण:*\n`;
    text += `• ग्राहक: *${customer.name}*\n`;
    if (customer.village) {
      text += `• गांव / क्षेत्र: *${customer.village}*\n`;
    }
    text += `• कुल बकाया राशि (Total Due): *${formatINR(dueAmt)}*\n\n`;
    text += `💳 *1-क्लिक UPI भुगतान लिंक:* \n`;
    text += `👉 ${upiPayLink}\n\n`;
    text += `• UPI ID: \`${upiId}\`\n`;
    if (settings.bank_name) {
      text += `• Bank A/C: \`${settings.bank_account_no || ''}\` (IFSC: \`${settings.bank_ifsc || ''}\`)\n`;
    }
  }

  text += `\nभुगतान करने के बाद कृपया स्क्रीनशॉट साझा करें।\n\n`;
  text += `धन्यवाद,\n`;
  text += `*${storeName}*\n`;
  if (settings.address) text += `📍 ${settings.address}\n`;
  if (settings.phone) text += `📞 संपर्क: ${settings.phone}\n`;

  const safePhone = sanitizeIndianPhone(customer?.phone);
  return buildSafeWhatsAppUrl(safePhone, text);
}


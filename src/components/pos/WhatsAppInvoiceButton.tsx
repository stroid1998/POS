import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { CompletedSale } from '../../lib/receipt';
import { formatINR } from '../../lib/utils';
import { getStoreSettings } from '../../lib/settings';

interface WhatsAppInvoiceButtonProps {
  sale: CompletedSale;
  className?: string;
  variant?: 'primary' | 'secondary' | 'compact';
}

export const WhatsAppInvoiceButton: React.FC<WhatsAppInvoiceButtonProps> = ({
  sale,
  className = '',
  variant = 'primary',
}) => {
  const [copied, setCopied] = useState(false);
  const settings = getStoreSettings();

  const generateWhatsAppMessage = (): string => {
    const storeName = settings.store_name || 'Kanwar Enterprises';
    const storePhone = settings.phone || '';
    const invoiceNo = String(sale.order.invoice_no || '#INV');
    const totalAmount = formatINR(sale.order.net_amount || 0);
    const paymentMode = sale.order.payment_mode;
    const customerName = sale.customer?.name || 'Valued Farmer / Grower';

    const itemsSummary = (sale.items || [])
      .map((item, idx) => `${idx + 1}. *${item.product_name}* (${item.quantity} × ₹${item.unit_price}) = ₹${formatINR(item.total_amount)}`)
      .join('\n');

    let khataNote = '';
    if (sale.khataBalanceAfter !== undefined) {
      khataNote = `\n💳 *Khata Udhar Balance:* ₹${formatINR(sale.khataBalanceAfter)}`;
    }

    return `🧾 *TAX INVOICE - ${storeName.toUpperCase()}*
━━━━━━━━━━━━━━━━━━
👤 *Customer:* ${customerName}
📄 *Invoice No:* ${invoiceNo}
📅 *Date:* ${new Date(sale.order.created_at || Date.now()).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}
━━━━━━━━━━━━━━━━━━
📦 *ITEMS PURCHASED:*
${itemsSummary || 'Agri inputs & pesticides'}

💵 *Net Bill Amount:* ₹${totalAmount}
✅ *Payment Mode:* ${paymentMode}
${khataNote}
━━━━━━━━━━━━━━━━━━
🙏 *Thank you for shopping at ${storeName}!*
📍 Shali Bazar, Theog, Shimla (H.P.)
${storePhone ? `📞 Helpline: ${storePhone}` : ''}`;
  };

  const handleSendWhatsApp = () => {
    const rawPhone = sale.customer?.phone || '';
    // Clean phone number (strip whitespace, +91, 0 prefix)
    let cleaned = rawPhone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      cleaned = '91' + cleaned;
    }

    const message = encodeURIComponent(generateWhatsAppMessage());

    if (cleaned.length >= 10) {
      const waUrl = `https://wa.me/${cleaned}?text=${message}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } else {
      // If customer doesn't have a phone on file, open WhatsApp share chooser
      const shareUrl = `https://wa.me/?text=${message}`;
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleSendWhatsApp}
        className={`px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ${className}`}
        title="Share Bill via WhatsApp"
      >
        <MessageSquare className="w-3.5 h-3.5 fill-current" />
        <span>{copied ? 'Opening WhatsApp...' : 'WhatsApp Bill'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSendWhatsApp}
      className={`px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all cursor-pointer ${className}`}
    >
      <MessageSquare className="w-4 h-4 fill-white" />
      <span>{copied ? 'WhatsApp Shared!' : 'Share Bill on WhatsApp'}</span>
    </button>
  );
};

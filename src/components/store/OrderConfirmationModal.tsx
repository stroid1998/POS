import { CheckCircle2, ArrowRight, MessageSquare, Phone, X, Package } from 'lucide-react';
import type { Order } from '../../types/database';

interface OrderConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
}

export function OrderConfirmationModal({ isOpen, onClose, order }: OrderConfirmationModalProps) {
  if (!isOpen || !order) return null;

  const formattedDate = order.created_at
    ? new Date(order.created_at).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '—';

  const formattedTotal = order.net_amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const truncatedOrderId =
    order.client_order_id.length > 16
      ? `${order.client_order_id.slice(0, 16)}…`
      : order.client_order_id;

  const paymentLabel: Record<string, string> = {
    CASH: 'Cash',
    UPI: 'UPI',
    KHATA: 'Khata (Credit)',
    SPLIT: 'Split Payment',
  };

  const whatsappMessage = encodeURIComponent(
    `✅ Order confirmed at Kanwar Enterprises!\n\nOrder ID: ${order.client_order_id}\nAmount: ₹${formattedTotal}\nPayment: ${paymentLabel[order.payment_mode] ?? order.payment_mode}\n\nThank you for shopping with us! 🌾`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal card */}
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center px-6 pb-6 pt-8">
          {/* Success icon */}
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 animate-[bounceIn_0.5s_ease-out]" />
          </div>

          {/* Title */}
          <h2 className="text-xl font-black text-slate-900">
            Order Placed Successfully!
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Thank you for shopping with Kanwar Enterprises
          </p>

          {/* Order details card */}
          <div className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Package className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Order Details
              </span>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Order ID</span>
                <span
                  className="font-mono text-xs font-medium text-slate-700"
                  title={order.client_order_id}
                >
                  {truncatedOrderId}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Date & Time</span>
                <span className="font-medium text-slate-700">
                  {formattedDate}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Mode</span>
                <span className="font-medium text-slate-700">
                  {paymentLabel[order.payment_mode] ?? order.payment_mode}
                </span>
              </div>

              <div className="border-t border-slate-200 my-1" />

              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">
                  Total Amount
                </span>
                <span className="text-lg font-bold text-emerald-700">
                  ₹{formattedTotal}
                </span>
              </div>
            </div>
          </div>

          {/* Info notice */}
          <p className="mt-4 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
            Your order has been recorded. For Cash on Delivery, our team will
            contact you shortly for delivery coordination.
          </p>

          {/* Contact line */}
          <div className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
            <Phone className="h-3.5 w-3.5" />
            <span>📞 Call Store: +91-XXXXXXXXXX</span>
          </div>

          {/* WhatsApp button */}
          <a
            href={`https://wa.me/?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-green-300 bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 transition-colors hover:bg-green-100"
          >
            <MessageSquare className="h-4 w-4" />
            Share on WhatsApp
          </a>

          {/* Continue Shopping */}
          <button
            onClick={onClose}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 active:bg-emerald-800"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

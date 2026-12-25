import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  User,
  Phone,
  MapPin,
  X,
  Loader2,
  Banknote,
  Smartphone,
} from 'lucide-react';
import { Order } from '../../types/database';
import { useStoreCartStore } from '../../store/useStoreCartStore';
import { storeService } from '../../services/storeService';
import { LegalDisclaimer } from '../ui/LegalDisclaimer';

const VILLAGES = [
  'Theog',
  'Shali Bazar',
  'Sandhu',
  'Narkanda',
  'Kotkhai',
  'Kharapathar',
  'Rohru',
  'Matiana',
  'Fagu',
  'Kumarsain',
];

interface StoreCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced: (order: Order) => void;
}

export const StoreCheckoutModal: React.FC<StoreCheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderPlaced,
}) => {
  const items = useStoreCartStore((s) => s.items);
  const customerName = useStoreCartStore((s) => s.customerName);
  const customerPhone = useStoreCartStore((s) => s.customerPhone);
  const customerVillage = useStoreCartStore((s) => s.customerVillage);
  const deliveryNotes = useStoreCartStore((s) => s.deliveryNotes);
  const setCustomerName = useStoreCartStore((s) => s.setCustomerName);
  const setCustomerPhone = useStoreCartStore((s) => s.setCustomerPhone);
  const setCustomerVillage = useStoreCartStore((s) => s.setCustomerVillage);
  const setDeliveryNotes = useStoreCartStore((s) => s.setDeliveryNotes);
  const getSubtotal = useStoreCartStore((s) => s.getSubtotal);
  const getTaxAmount = useStoreCartStore((s) => s.getTaxAmount);
  const getNetAmount = useStoreCartStore((s) => s.getNetAmount);
  const clearCart = useStoreCartStore((s) => s.clearCart);

  const [paymentMode, setPaymentMode] = useState<'CASH' | 'UPI'>('CASH');
  const [fulfillmentType, setFulfillmentType] = useState<'PICKUP' | 'DELIVERY'>('PICKUP');
  const [landmark, setLandmark] = useState('');
  const [busName, setBusName] = useState('');
  const [busNumber, setBusNumber] = useState('');
  const [busPhone, setBusPhone] = useState('');
  const [busTiming, setBusTiming] = useState('');
  const [busRoute, setBusRoute] = useState('');
  const [upiUtr, setUpiUtr] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'DETAILS' | 'UPI_QR'>('DETAILS');
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const subtotal = getSubtotal();
  const taxAmount = getTaxAmount();
  const netAmount = getNetAmount();

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsPlacing(false);
      setError(null);
      setValidationErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!customerName.trim()) {
      errors.name = 'Name is required';
    }

    const digitsOnly = customerPhone.replace(/\D/g, '');
    if (!digitsOnly || digitsOnly.length < 10) {
      errors.phone = 'Enter a valid 10-digit mobile number';
    }

    if (!customerVillage.trim()) {
      errors.village = 'Full address is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;
    if (items.length === 0) return;

    if (fulfillmentType === 'DELIVERY' && paymentMode === 'CASH') {
      setPaymentNotice('Delivery orders require advance payment via UPI / Online.');
      setPaymentMode('UPI');
      return;
    }

    if (paymentMode === 'UPI' && checkoutStep === 'DETAILS') {
      setCheckoutStep('UPI_QR');
      return;
    }

    setIsPlacing(true);
    setError(null);

    try {
      const busDetails =
        fulfillmentType === 'DELIVERY'
          ? [
              busName.trim() && `Bus: ${busName.trim()}`,
              busNumber.trim() && `No: ${busNumber.trim()}`,
              busPhone.trim() && `Bus Ph: ${busPhone.trim()}`,
              busTiming.trim() && `Time: ${busTiming.trim()}`,
              busRoute.trim() && `Route: ${busRoute.trim()}`,
            ]
              .filter(Boolean)
              .join(' | ')
          : '';
      const combinedNotes = [
        `[${fulfillmentType}]`,
        landmark.trim() ? `Landmark: ${landmark.trim()}` : '',
        busDetails,
        paymentMode === 'UPI' && upiUtr.trim() ? `UPI UTR: ${upiUtr.trim()}` : '',
        deliveryNotes.trim(),
      ]
        .filter(Boolean)
        .join(' • ');

      const order = await storeService.placeOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerVillage: customerVillage.trim(),
        deliveryNotes: combinedNotes,
        items: items.map((i) => ({ product: i.product, quantity: i.quantity })),
        paymentMode,
      });

      clearCart();
      onOrderPlaced(order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to place order. Please try again.'
      );
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isPlacing) onClose();
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="bg-emerald-700 text-white px-5 py-4 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5" />
            <h2 className="text-lg font-bold">Complete Your Order</h2>
          </div>
          <button
            onClick={onClose}
            disabled={isPlacing}
            className="p-1.5 rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {checkoutStep === 'UPI_QR' ? (
            <div className="space-y-4 text-center py-2">
              <div className="text-sm font-black text-slate-900">
                Scan &amp; Pay ₹{getNetAmount().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="mx-auto w-52 h-52 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 flex flex-col items-center justify-center p-4">
                <Smartphone className="w-10 h-10 text-emerald-700 mb-2" />
                <span className="text-xs font-bold text-emerald-900">Shop UPI QR Code</span>
                <span className="text-[11px] text-emerald-700 mt-1">
                  Scan with GPay / PhonePe / Paytm
                </span>
              </div>
              <div className="text-left space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  12-Digit UTR / Transaction ID (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Enter UTR / Ref No."
                  value={upiUtr}
                  onChange={(e) => setUpiUtr(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCheckoutStep('DETAILS')}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isPlacing}
                  className="flex-[2] py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs disabled:opacity-50"
                >
                  {isPlacing ? 'Confirming...' : 'I Have Paid — Confirm Order'}
                </button>
              </div>
            </div>
          ) : (
            <>
          {/* Error banner */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium">
              {error}
            </div>
          )}

          {/* Customer Info */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
              Customer Details
            </h3>

            {/* Name */}
            <div>
              <div
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors ${
                  validationErrors.name
                    ? 'border-red-300 bg-red-50/50'
                    : 'border-slate-200 bg-slate-50 focus-within:border-emerald-400 focus-within:bg-white'
                }`}
              >
                <User className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (validationErrors.name)
                      setValidationErrors((v) => ({ ...v, name: '' }));
                  }}
                  className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none"
                />
              </div>
              {validationErrors.name && (
                <p className="text-xs text-red-500 mt-1 ml-1">
                  {validationErrors.name}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <div
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors ${
                  validationErrors.phone
                    ? 'border-red-300 bg-red-50/50'
                    : 'border-slate-200 bg-slate-50 focus-within:border-emerald-400 focus-within:bg-white'
                }`}
              >
                <Phone className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <input
                  type="tel"
                  placeholder="Mobile Number *"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (validationErrors.phone)
                      setValidationErrors((v) => ({ ...v, phone: '' }));
                  }}
                  className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none"
                />
              </div>
              {validationErrors.phone && (
                <p className="text-xs text-red-500 mt-1 ml-1">
                  {validationErrors.phone}
                </p>
              )}
            </div>

            {/* Village / Location */}
            <div>
              <div
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors ${
                  validationErrors.village
                    ? 'border-red-300 bg-red-50/50'
                    : 'border-slate-200 bg-slate-50 focus-within:border-emerald-400 focus-within:bg-white'
                }`}
              >
                <MapPin className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Full Address (Village, Post Office, Tehsil) *"
                  list="store-villages"
                  value={customerVillage}
                  onChange={(e) => {
                    setCustomerVillage(e.target.value);
                    if (validationErrors.village)
                      setValidationErrors((v) => ({ ...v, village: '' }));
                  }}
                  className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none"
                />
                <datalist id="store-villages">
                  {VILLAGES.map((v) => (
                    <option key={v} value={v} />
                  ))}
                </datalist>
              </div>
              {validationErrors.village && (
                <p className="text-xs text-red-500 mt-1 ml-1">
                  {validationErrors.village}
                </p>
              )}
            </div>

            {/* Delivery Notes */}
            <div className="space-y-1">
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 focus-within:border-emerald-400 focus-within:bg-white transition-colors">
                <MapPin className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
                <textarea
                  placeholder="Delivery notes / landmarks (optional)"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none resize-none"
                />
              </div>
              <p className="text-[10px] text-slate-400 ml-1">
                E.g. Near Apple Yard, Dhalli bypass road, or orchard drop point
              </p>
            </div>
          </div>

          {/* Fulfillment Method (Pickup vs Delivery) */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
              Order Fulfillment
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setFulfillmentType('PICKUP');
                  setPaymentNotice(null);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 py-2.5 px-3 text-sm font-semibold transition-all ${
                  fulfillmentType === 'PICKUP'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <span>Store Pickup</span>
                <span className="text-[10px] font-normal opacity-80">Reserve at counter</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFulfillmentType('DELIVERY');
                  if (paymentMode === 'CASH') {
                    setPaymentMode('UPI');
                    setPaymentNotice('Delivery orders require advance payment via UPI / Online.');
                  }
                }}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 py-2.5 px-3 text-sm font-semibold transition-all ${
                  fulfillmentType === 'DELIVERY'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <span>Delivery</span>
                <span className="text-[10px] font-normal opacity-80">Deliver to address</span>
              </button>
            </div>
          </div>

            {/* Landmark */}
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 focus-within:border-emerald-400 focus-within:bg-white transition-colors">
              <input
                type="text"
                placeholder="Landmark / Near (Optional)"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 outline-none"
              />
            </div>

            {/* Bus Dispatch Details (shown only for Delivery) */}
            {fulfillmentType === 'DELIVERY' && (
              <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2.5">
                <div className="text-xs font-bold text-purple-800 uppercase tracking-wide">
                  Bus Dispatch Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Bus Name (e.g. HRTC / Private)"
                    value={busName}
                    onChange={(e) => setBusName(e.target.value)}
                    className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-purple-400"
                  />
                  <input
                    type="text"
                    placeholder="Bus Number (e.g. HP-63-1234)"
                    value={busNumber}
                    onChange={(e) => setBusNumber(e.target.value)}
                    className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-purple-400"
                  />
                  <input
                    type="tel"
                    placeholder="Bus / Conductor Phone"
                    value={busPhone}
                    onChange={(e) => setBusPhone(e.target.value)}
                    className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-purple-400"
                  />
                  <input
                    type="text"
                    placeholder="Bus Timing (e.g. 2:30 PM)"
                    value={busTiming}
                    onChange={(e) => setBusTiming(e.target.value)}
                    className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-purple-400"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Bus Route (e.g. Theog → Chopal)"
                  value={busRoute}
                  onChange={(e) => setBusRoute(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-purple-400"
                />
              </div>
            )}

            {/* Payment Method */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
              Payment Method
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  if (fulfillmentType === 'DELIVERY') {
                    setPaymentNotice('Delivery orders require advance payment via UPI / Online. Cash is only available for Store Pickup.');
                    return;
                  }
                  setPaymentNotice(null);
                  setPaymentMode('CASH');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 px-4 text-sm font-semibold transition-all ${
                  fulfillmentType === 'DELIVERY'
                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                    : paymentMode === 'CASH'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <Banknote className="w-4.5 h-4.5" />
                Cash
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaymentNotice(null);
                  setPaymentMode('UPI');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 px-4 text-sm font-semibold transition-all ${
                  paymentMode === 'UPI'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <Smartphone className="w-4.5 h-4.5" />
                UPI / Online
              </button>
            </div>

            {paymentNotice && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
                {paymentNotice}
              </div>
            )}

            {paymentMode === 'UPI' && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                <p className="text-[11px] font-semibold text-emerald-800">
                  Pay via GPay / PhonePe / Paytm and enter your 12-digit UTR / Ref No. (optional)
                </p>
                <input
                  type="text"
                  placeholder="UPI Transaction ID / UTR (Optional)"
                  value={upiUtr}
                  onChange={(e) => setUpiUtr(e.target.value)}
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
              Order Summary
            </h3>
            <div className="bg-slate-50 rounded-xl border border-slate-200 divide-y divide-slate-100">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between px-4 py-2.5 text-sm"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 font-medium truncate">
                      {item.product.name}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {item.quantity} × ₹{item.product.retail_price.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span className="text-slate-700 font-semibold ml-3 shrink-0">
                    ₹{item.lineTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-1.5 px-1">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              {taxAmount > 0 && (
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Tax (incl. GST)</span>
                  <span>₹{taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-slate-800 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span className="text-emerald-700">
                  ₹{netAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPlacing}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPlacing || items.length === 0}
              className="flex-[2] py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
            >
              {isPlacing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Placing Order…
                </>
              ) : (
                <>Place Order (₹{netAmount.toLocaleString('en-IN')})</>
              )}
            </button>
          </div>

          <LegalDisclaimer variant="light" className="pt-2" />
            </>
          )}
        </form>
      </div>
    </div>
  );
};

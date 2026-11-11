import React, { useState } from 'react';
import { Customer, Product } from '../../types/database';
import { X, ShoppingBag, Plus, Minus, Trash2, Check, AlertCircle, Navigation } from 'lucide-react';

interface FieldOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  products: Product[];
  onConfirm: (data: {
    customer: Customer;
    items: Array<{ product: Product; quantity: number }>;
    paymentMode: 'CASH' | 'UPI' | 'KHATA';
    notes?: string;
    agentLocation?: string;
  }) => Promise<void>;
}

export const FieldOrderModal: React.FC<FieldOrderModalProps> = ({
  isOpen,
  onClose,
  customers,
  products,
  onConfirm,
}) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [cartItems, setCartItems] = useState<Array<{ product: Product; quantity: number }>>([]);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'UPI' | 'KHATA'>('KHATA');
  const [notes, setNotes] = useState('');
  const [locationTag, setLocationTag] = useState('');
  const [isGettingGps, setIsGettingGps] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  const handleAddProduct = () => {
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;

    const existing = cartItems.find((i) => i.product.id === prod.id);
    if (existing) {
      setCartItems(
        cartItems.map((i) =>
          i.product.id === prod.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      setCartItems([...cartItems, { product: prod, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCartItems(cartItems.filter((i) => i.product.id !== productId));
    } else {
      setCartItems(
        cartItems.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i))
      );
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationTag('Theog Orchard Area (GPS unsupported)');
      return;
    }
    setIsGettingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationTag(`${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E`);
        setIsGettingGps(false);
      },
      () => {
        setLocationTag('Theog Mountain Sector (GPS timeout)');
        setIsGettingGps(false);
      },
      { timeout: 5000 }
    );
  };

  const orderTotal = cartItems.reduce(
    (sum, i) => sum + i.product.retail_price * i.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) {
      setError('Please select a grower.');
      return;
    }
    if (cartItems.length === 0) {
      setError('Please add at least one product to the field order.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onConfirm({
        customer: selectedCustomer,
        items: cartItems,
        paymentMode,
        notes: notes.trim() || undefined,
        agentLocation: locationTag.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to book field order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-emerald-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-900 text-emerald-200">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Book Field Order (Orchard)</h3>
              <p className="text-xs text-emerald-100">Offline-capable mobile order capture</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Select Grower */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Apple Grower <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-emerald-500"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — 📍 {c.village} (📞 {c.phone})
                </option>
              ))}
            </select>
            {selectedCustomer && (
              <p className="text-[11px] text-slate-500 mt-1">
                Current Khata Balance: <span className="font-bold text-slate-900">₹{selectedCustomer.current_balance?.toLocaleString('en-IN')}</span> | Limit: ₹{selectedCustomer.credit_limit?.toLocaleString('en-IN')}
              </p>
            )}
          </div>

          {/* Add Product Line */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="block text-xs font-bold text-slate-700">Add Item to Cart</label>
            <div className="flex gap-2">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="flex-1 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg focus:border-emerald-500"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ₹{p.retail_price} ({p.brand})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddProduct}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Order</span>
              </button>
            </div>
          </div>

          {/* Cart Items List */}
          {cartItems.length > 0 && (
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs">
              {cartItems.map((item) => (
                <div key={item.product.id} className="p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900 truncate">{item.product.name}</p>
                    <p className="text-[11px] text-slate-500">₹{item.product.retail_price} each</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="p-1 rounded bg-slate-100 text-slate-700"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center font-black text-slate-900">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="p-1 rounded bg-slate-100 text-slate-700"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, 0)}
                      className="p-1 text-slate-400 hover:text-rose-600 ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="p-3 bg-slate-50 flex items-center justify-between font-black text-slate-900 text-sm">
                <span>Order Total:</span>
                <span className="text-base text-emerald-700">
                  ₹{orderTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          )}

          {/* Payment Preference */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMode('KHATA')}
                className={`py-2 px-1 text-center rounded-lg border text-xs font-bold transition-colors ${
                  paymentMode === 'KHATA'
                    ? 'border-purple-600 bg-purple-50 text-purple-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Khata (Udhar)
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('CASH')}
                className={`py-2 px-1 text-center rounded-lg border text-xs font-bold transition-colors ${
                  paymentMode === 'CASH'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Cash on Del.
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('UPI')}
                className={`py-2 px-1 text-center rounded-lg border text-xs font-bold transition-colors ${
                  paymentMode === 'UPI'
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                UPI on Del.
              </button>
            </div>
          </div>

          {/* GPS Location Tag */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">GPS / Orchard Tag</label>
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={isGettingGps}
                className="text-[11px] font-bold text-emerald-700 hover:underline flex items-center gap-1"
              >
                <Navigation className="w-3 h-3" />
                <span>{isGettingGps ? 'Locating...' : 'Get GPS Tag'}</span>
              </button>
            </div>
            <input
              type="text"
              placeholder="e.g. 31.1894°N, 77.3512°E (Kotkhai Road Orchard)"
              value={locationTag}
              onChange={(e) => setLocationTag(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:border-emerald-500 font-mono"
            />
          </div>

          {/* Delivery Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Orchard Delivery Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Drop at village road junction near Mohan's packing shed"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 text-xs rounded-lg border border-slate-200 focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || cartItems.length === 0}
              className="w-full sm:w-auto px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Booking...' : `Confirm Order (₹${orderTotal.toLocaleString('en-IN')})`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

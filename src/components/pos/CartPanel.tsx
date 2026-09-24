import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Trash2,
  User,
  AlertTriangle,
  ArrowRight,
  Search,
  X,
  Banknote,
  BookOpen,
  UserPlus,
  Truck,
  Plus,
} from 'lucide-react';
import { useCartStore, CartItem } from '../../store/useCartStore';
import { CartItemRow } from './CartItemRow';
import { OwnerPinModal } from '../checkout/OwnerPinModal';
import { QuickCustomerModal } from './QuickCustomerModal';
import { formatINR } from '../../lib/utils';
import { searchLocalCustomers } from '../../lib/db';
import { Customer } from '../../types/database';

interface CartPanelProps {
  onCheckout?: () => void;
}

export const CartPanel: React.FC<CartPanelProps> = ({ onCheckout }) => {
  const items = useCartStore((state) => state.items);
  const selectedCustomer = useCartStore((state) => state.selectedCustomer);
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);
  const pricingTier = useCartStore((state) => state.pricingTier);
  const setPricingTier = useCartStore((state) => state.setPricingTier);
  const setItemCustomPrice = useCartStore((state) => state.setItemCustomPrice);
  const discountType = useCartStore((state) => state.discountType);
  const discountValue = useCartStore((state) => state.discountValue);
  const setDiscount = useCartStore((state) => state.setDiscount);
  const additionalCharges = useCartStore((state) => state.additionalCharges);
  const additionalChargesLabel = useCartStore((state) => state.additionalChargesLabel);
  const setAdditionalCharges = useCartStore((state) => state.setAdditionalCharges);
  const isRoundOff = useCartStore((state) => state.isRoundOff);
  const toggleRoundOff = useCartStore((state) => state.toggleRoundOff);
  const clearCart = useCartStore((state) => state.clearCart);
  const errorMessage = useCartStore((state) => state.errorMessage);
  const clearError = useCartStore((state) => state.clearError);

  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const getDiscountAmount = useCartStore((state) => state.getDiscountAmount);
  const getTaxAmount = useCartStore((state) => state.getTaxAmount);
  const getRoundOffAmount = useCartStore((state) => state.getRoundOffAmount);
  const getNetAmount = useCartStore((state) => state.getNetAmount);
  const getItemCount = useCartStore((state) => state.getItemCount);

  // Customer search & quick add state
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerResults, setCustomerResults] = useState<Customer[]>([]);
  const [isQuickCustomerOpen, setIsQuickCustomerOpen] = useState(false);

  // Owner PIN Override state for Floor Price (MSP)
  const [pinModalState, setPinModalState] = useState<{
    isOpen: boolean;
    item: CartItem | null;
    intendedPrice: number;
  }>({
    isOpen: false,
    item: null,
    intendedPrice: 0,
  });

  useEffect(() => {
    if (customerModalOpen) {
      searchLocalCustomers(customerSearch).then(setCustomerResults);
    }
  }, [customerSearch, customerModalOpen]);

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const taxAmount = getTaxAmount();
  const netAmount = getNetAmount();
  const itemCount = getItemCount();

  const handleRequestOwnerPin = (item: CartItem, intendedPrice: number) => {
    setPinModalState({
      isOpen: true,
      item,
      intendedPrice,
    });
  };

  const handleAuthorizePriceOverride = () => {
    if (pinModalState.item && pinModalState.intendedPrice > 0) {
      setItemCustomPrice(pinModalState.item.product.id, pinModalState.intendedPrice);
    }
    setPinModalState({ isOpen: false, item: null, intendedPrice: 0 });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-emerald-700" />
          <h2 className="font-extrabold text-sm text-slate-900">Current Sale</h2>
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full font-mono">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Pricing Tier Selector (Cash Rate vs Seasonal Khata Udhar Rate) */}
      <div className="px-3 py-2 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between text-xs">
        <span className="text-slate-600 font-semibold text-[11px] uppercase tracking-wider">
          Rate Mode:
        </span>
        <div className="flex bg-white rounded-xl border border-slate-300 p-0.5 shadow-xs font-bold">
          <button
            type="button"
            onClick={() => setPricingTier('CASH')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1 transition-all ${
              pricingTier === 'CASH'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Banknote className="w-3 h-3" />
            <span>Cash Rate</span>
          </button>
          <button
            type="button"
            onClick={() => setPricingTier('CREDIT')}
            className={`px-3 py-1 rounded-lg flex items-center gap-1 transition-all ${
              pricingTier === 'CREDIT'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            <span>Khata Rate</span>
          </button>
        </div>
      </div>

      {/* Orchardist Customer Link Widget */}
      <div className="p-3 border-b border-slate-100 bg-white">
        {selectedCustomer ? (
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs">
            <div>
              <div className="flex items-center gap-1.5 font-bold text-slate-900">
                <User className="w-3.5 h-3.5 text-emerald-700" />
                <span>{selectedCustomer.name}</span>
                <span className="text-[10px] text-slate-500 font-normal">({selectedCustomer.village})</span>
              </div>
              <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                Khata Balance: <strong className="text-amber-700">{formatINR(selectedCustomer.current_balance)}</strong> • Limit: {formatINR(selectedCustomer.credit_limit)}
              </div>
            </div>
            <button
              onClick={() => setSelectedCustomer(null)}
              className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-white"
              title="Remove customer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setCustomerModalOpen(true)}
              className="flex-1 py-2 px-2.5 rounded-xl border border-dashed border-slate-300 hover:border-emerald-500 text-slate-600 hover:text-emerald-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all bg-slate-50/50 hover:bg-emerald-50/30 truncate"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Select Orchardist</span>
            </button>
            <button
              type="button"
              onClick={() => setIsQuickCustomerOpen(true)}
              className="px-2.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200/80 text-[#0e525b] text-xs font-bold flex items-center gap-1 shrink-0 transition-colors"
              title="Add new customer inline"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ New</span>
            </button>
          </div>
        )}
      </div>

      {/* Stock or Cart Error Alert */}
      {errorMessage && (
        <div className="p-2.5 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={clearError} className="p-0.5 text-rose-500 hover:text-rose-800">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {items.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <ShoppingCart className="w-10 h-10 text-slate-200 mx-auto stroke-1" />
            <p className="text-xs text-slate-400 font-medium">No products added yet</p>
            <p className="text-[11px] text-slate-400">
              Scan barcode, speak into mic, or click items to build a bill
            </p>
          </div>
        ) : (
          items.map((item) => (
            <CartItemRow
              key={item.product.id}
              item={item}
              onRequestOwnerPin={handleRequestOwnerPin}
            />
          ))
        )}
      </div>

      {/* Financial Summary & Actions */}
      {items.length > 0 && (
        <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-slate-50 space-y-2.5">
          {/* Bill-level Discount */}
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="text-slate-600 font-medium">Bill Discount:</span>
            <div className="flex items-center gap-1">
              <div className="flex bg-white rounded-lg border border-slate-200 p-0.5 shadow-xs text-xs">
                <button
                  type="button"
                  onClick={() => setDiscount('flat', discountValue)}
                  className={`px-2 py-0.5 rounded font-bold transition-colors ${
                    discountType === 'flat' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                  }`}
                >
                  ₹
                </button>
                <button
                  type="button"
                  onClick={() => setDiscount('percentage', discountValue)}
                  className={`px-2 py-0.5 rounded font-bold transition-colors ${
                    discountType === 'percentage' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                  }`}
                >
                  %
                </button>
              </div>
              <input
                type="number"
                min="0"
                value={discountValue === 0 ? '' : discountValue}
                onChange={(e) => setDiscount(discountType, parseFloat(e.target.value) || 0)}
                placeholder="0"
                className="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-right focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Additional Charges (Freight / Delivery / Labor) */}
          <div className="flex items-center justify-between text-xs gap-2">
            <div className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={additionalChargesLabel}
                onChange={(e) => setAdditionalCharges(additionalCharges, e.target.value)}
                className="text-slate-600 font-medium bg-transparent border-b border-dashed border-slate-300 w-28 text-xs focus:outline-none focus:border-emerald-500"
                placeholder="Charges label"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-xs">₹</span>
              <input
                type="number"
                min="0"
                value={additionalCharges === 0 ? '' : additionalCharges}
                onChange={(e) => setAdditionalCharges(parseFloat(e.target.value) || 0, additionalChargesLabel)}
                placeholder="0"
                className="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-right focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Round-off Toggle */}
          <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/80">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isRoundOff}
                onChange={toggleRoundOff}
                className="w-3.5 h-3.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
              />
              <span className="text-slate-600 text-[11px] font-medium">Round off to nearest ₹1</span>
            </label>
            {isRoundOff && getRoundOffAmount() !== 0 && (
              <span className="font-mono text-[11px] text-slate-500">
                {getRoundOffAmount() > 0
                  ? `+₹${getRoundOffAmount().toFixed(2)}`
                  : `-₹${Math.abs(getRoundOffAmount()).toFixed(2)}`}
              </span>
            )}
          </div>

          {/* Subtotal, Discount, Charges, Tax & Net Payable breakdown */}
          <div className="space-y-1 pt-1.5 border-t border-slate-200 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Items Subtotal ({pricingTier === 'CREDIT' ? 'Khata Rate' : 'Cash Rate'})</span>
              <span className="font-mono">{formatINR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount ({discountType === 'percentage' ? `${discountValue}%` : 'Flat ₹'})</span>
                <span className="font-mono">- {formatINR(discountAmount)}</span>
              </div>
            )}
            {additionalCharges > 0 && (
              <div className="flex justify-between text-slate-700 font-medium">
                <span>{additionalChargesLabel || 'Additional Charges'}</span>
                <span className="font-mono">+ {formatINR(additionalCharges)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500 text-[11px]">
              <span>Estimated GST</span>
              <span className="font-mono">{formatINR(taxAmount)}</span>
            </div>
            {isRoundOff && getRoundOffAmount() !== 0 && (
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>Round Off</span>
                <span className="font-mono">
                  {getRoundOffAmount() > 0
                    ? `+${formatINR(getRoundOffAmount())}`
                    : `-${formatINR(Math.abs(getRoundOffAmount()))}`}
                </span>
              </div>
            )}

            <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 text-slate-900">
              <span className="text-sm font-black tracking-tight">Net Payable</span>
              <span className="text-xl font-black text-emerald-700 font-mono">
                {formatINR(netAmount)}
              </span>
            </div>
          </div>

          {/* Checkout Action Button */}
          <button
            type="button"
            onClick={onCheckout}
            className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all"
          >
            <span>Proceed to Payment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Customer Selection Modal */}
      {customerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-sm text-slate-900">Select Orchardist Account</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsQuickCustomerOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 text-[#0e525b] text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Customer</span>
                </button>
                <button
                  onClick={() => setCustomerModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-3 border-b border-slate-200">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search by Name, Phone, Village..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  autoFocus
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
              {customerResults.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <p className="text-xs text-slate-400">No orchardists found</p>
                  <button
                    type="button"
                    onClick={() => setIsQuickCustomerOpen(true)}
                    className="px-3 py-1.5 bg-[#0e525b] text-white rounded-xl text-xs font-bold"
                  >
                    + Register "{customerSearch}" as New Customer
                  </button>
                </div>
              ) : (
                customerResults.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCustomer(c);
                      setCustomerModalOpen(false);
                    }}
                    className="p-3 rounded-xl hover:bg-emerald-50/80 cursor-pointer flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{c.name}</p>
                      <p className="text-slate-500 text-[11px]">
                        {c.village} • Phone: {c.phone}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-amber-700 font-mono font-bold">{formatINR(c.current_balance)}</p>
                      <p className="text-[10px] text-slate-400">Limit: {formatINR(c.credit_limit)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Owner PIN Modal for Floor Price (MSP) Override */}
      {pinModalState.item && (
        <OwnerPinModal
          isOpen={pinModalState.isOpen}
          onClose={() => setPinModalState({ isOpen: false, item: null, intendedPrice: 0 })}
          onAuthorized={handleAuthorizePriceOverride}
          title="Floor Price (MSP) Override"
          productName={pinModalState.item.product.name}
          minPrice={pinModalState.item.product.min_selling_price || pinModalState.item.product.retail_price * 0.9}
          intendedPrice={pinModalState.intendedPrice}
        />
      )}

      {/* Inline Quick Customer Modal */}
      <QuickCustomerModal
        isOpen={isQuickCustomerOpen}
        onClose={() => setIsQuickCustomerOpen(false)}
        onCustomerCreated={(c) => {
          setSelectedCustomer(c);
          setCustomerModalOpen(false);
        }}
      />
    </div>
  );
};

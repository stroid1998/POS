import React, { useState } from 'react';
import {
  ShoppingCart,
  Trash2,
  User,
  AlertTriangle,
  ArrowRight,
  X,
  Banknote,
  BookOpen,
  UserPlus,
  Truck,
  FileText,
  Search,
} from 'lucide-react';
import { useCartStore, CartItem } from '../../store/useCartStore';
import { CartItemRow } from './CartItemRow';
import { OwnerPinModal } from '../checkout/OwnerPinModal';
import { CustomerSelectModal } from './CustomerSelectModal';
import { QuickCustomerModal } from './QuickCustomerModal';
import { EstimateModal } from './EstimateModal';
import { saveLocalEstimate } from '../../lib/db';
import { Estimate } from '../../types/database';
import { formatINR } from '../../lib/utils';
import { useTenant } from '../../context/TenantContext';


interface CartPanelProps {
  onCheckout?: () => void;
}

export const CartPanel: React.FC<CartPanelProps> = ({ onCheckout }) => {
  const { tenant } = useTenant();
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
  const getRoundOffAmount = useCartStore((state) => state.getRoundOffAmount);
  const getNetAmount = useCartStore((state) => state.getNetAmount);
  const getItemCount = useCartStore((state) => state.getItemCount);

  // Customer selection modal state
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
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

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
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

  const [createdEstimate, setCreatedEstimate] = useState<Estimate | null>(null);
  const [isEstimateModalOpen, setIsEstimateModalOpen] = useState(false);

  const handleSaveEstimate = async () => {
    if (items.length === 0) return;

    const estNo = `EST-${new Date().getFullYear().toString().slice(-2)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const newEst = await saveLocalEstimate({
      estimate_no: estNo,
      customer_id: selectedCustomer?.id || null,
      customer_name: selectedCustomer?.name || `Walk-in ${tenant.labels.customer}`,
      customer_phone: selectedCustomer?.phone || null,
      customer_village: selectedCustomer?.village || null,
      subtotal,
      discount_amount: discountAmount,
      tax_amount: 0,
      net_amount: netAmount,
      items: items.map((i) => ({
        product_id: i.product.id,
        product_name: i.product.name,
        brand: i.product.brand,
        batch_no: i.product.batch_no,
        quantity: i.quantity,
        unit_price: i.unit_price,
        tax_rate: i.tax_rate,
        total_amount: i.total_amount,
        unit_measure: i.selected_unit || i.product.unit_measure,
      })),
      notes: 'Generated from POS active cart',
    });

    setCreatedEstimate(newEst);
    setIsEstimateModalOpen(true);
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

      {/* Customer Link Widget */}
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
              <span className="truncate">Select Customer</span>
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
          <div className="py-12 px-3 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
              <ShoppingCart className="w-6 h-6 stroke-[1.8]" />
            </div>
            <div>
              <p className="text-sm text-slate-800 font-bold">Cart is empty</p>
              <p className="text-xs text-slate-500 mt-1 max-w-[220px] mx-auto leading-relaxed">
                Scan a barcode, speak into mic, or click an item from catalog to build bill.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const searchEl = document.querySelector('input[type="search"], input[placeholder*="Search"]') as HTMLInputElement | null;
                if (searchEl) searchEl.focus();
                else window.dispatchEvent(new CustomEvent('pos_open_search'));
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Browse Catalog (F1)</span>
            </button>
          </div>
        ) : (
          items.map((item, idx) => (
            <CartItemRow
              key={`${item.product.id}-${item.variant_id || 'base'}-${item.serial_or_imei || idx}`}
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

          {/* Action Buttons: Estimate (Kaccha Bill) + Checkout */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveEstimate}
              className="px-3 h-11 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] shrink-0"
              title="Save & Print Non-tax Estimate (Kaccha Bill)"
            >
              <FileText className="w-4 h-4 text-amber-700" />
              <span>Kaccha Bill</span>
            </button>

            <button
              type="button"
              onClick={onCheckout}
              className="flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all"
            >
              <span>Proceed to Payment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Customer Selection Modal (Portaled at z-[70]) */}
      <CustomerSelectModal
        isOpen={customerModalOpen}
        onClose={() => setCustomerModalOpen(false)}
        onSelectCustomer={(c) => {
          setSelectedCustomer(c);
          setCustomerModalOpen(false);
        }}
      />

      {/* Quick Customer Registration Modal (Portaled at z-[90]) */}
      <QuickCustomerModal
        isOpen={isQuickCustomerOpen}
        onClose={() => setIsQuickCustomerOpen(false)}
        onCustomerCreated={(c) => {
          setSelectedCustomer(c);
          setIsQuickCustomerOpen(false);
        }}
      />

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

      {/* Estimate Modal */}
      {createdEstimate && (
        <EstimateModal
          estimate={createdEstimate}
          isOpen={isEstimateModalOpen}
          onClose={() => setIsEstimateModalOpen(false)}
          onNewSale={() => {
            clearCart();
            setIsEstimateModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  ChevronDown,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Package,
  User,
  UserPlus,
  Truck,
} from 'lucide-react';
import { useCartStore, CartItem } from '../../store/useCartStore';
import { formatINR } from '../../lib/utils';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { CustomerSelectModal } from './CustomerSelectModal';
import { QuickCustomerModal } from './QuickCustomerModal';
import { PriceNegotiatorPill } from './PriceNegotiatorPill';
import { OwnerPinModal } from '../checkout/OwnerPinModal';

interface MobileCartSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: () => void;
}

export const MobileCartSheet: React.FC<MobileCartSheetProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
}) => {
  const items = useCartStore((state) => state.items);
  const selectedCustomer = useCartStore((state) => state.selectedCustomer);
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);
  const setItemCustomPrice = useCartStore((state) => state.setItemCustomPrice);
  const discountType = useCartStore((state) => state.discountType);
  const discountValue = useCartStore((state) => state.discountValue);
  const setDiscount = useCartStore((state) => state.setDiscount);
  const additionalCharges = useCartStore((state) => state.additionalCharges);
  const additionalChargesLabel = useCartStore((state) => state.additionalChargesLabel);
  const setAdditionalCharges = useCartStore((state) => state.setAdditionalCharges);
  const isRoundOff = useCartStore((state) => state.isRoundOff);
  const toggleRoundOff = useCartStore((state) => state.toggleRoundOff);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const getDiscountAmount = useCartStore((state) => state.getDiscountAmount);
  const getRoundOffAmount = useCartStore((state) => state.getRoundOffAmount);
  const getNetAmount = useCartStore((state) => state.getNetAmount);
  const getItemCount = useCartStore((state) => state.getItemCount);

  // Modals state
  const [showCustomerPicker, setShowCustomerPicker] = useState(false);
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
      setPinModalState({ isOpen: false, item: null, intendedPrice: 0 });
    }
  };

  // Accordion for discount & extra charges
  const [showExtras, setShowExtras] = useState(false);

  if (!isOpen) return null;

  const itemCount = getItemCount();
  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const roundOffAmount = getRoundOffAmount();
  const netAmount = getNetAmount();

  const handleClearAll = () => {
    if (confirm('Clear all items from active cart?')) {
      clearCart();
      playBeep(1200, 100);
      onClose();
    }
  };

  const handleProceed = () => {
    onClose();
    onProceedToCheckout();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Sheet Content matching Screen 2 */}
      <div className="relative w-full bg-white rounded-t-3xl shadow-2xl p-5 z-10 max-h-[90vh] flex flex-col justify-between animate-in slide-in-from-bottom duration-300 border-t border-slate-100">
        {/* Drag handle */}
        <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto -mt-2 mb-3" />

        {/* Top Header: Items Count & Clear Items */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 text-slate-900 font-extrabold text-sm"
          >
            <ChevronDown className="w-4 h-4 text-slate-500" />
            <span>{itemCount} Items in Cart</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 active:scale-95 transition-all"
          >
            Clear Items
          </button>
        </div>

        {/* Customer Link Banner */}
        <div className="py-2 border-b border-slate-100">
          {selectedCustomer ? (
            <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                  {selectedCustomer.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">{selectedCustomer.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {selectedCustomer.village} • Bal: {formatINR(selectedCustomer.current_balance)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="text-[11px] font-bold text-rose-600 px-2 py-0.5 rounded hover:bg-rose-50"
              >
                Change
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowCustomerPicker(true)}
                className="flex-1 py-1.5 px-3 rounded-xl border border-dashed border-slate-300 text-slate-600 text-xs font-semibold flex items-center justify-center gap-1.5 bg-slate-50/50"
              >
                <User className="w-3.5 h-3.5" />
                <span>Link Customer</span>
              </button>
              <button
                type="button"
                onClick={() => setIsQuickCustomerOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-[#0e525b] text-xs font-bold flex items-center gap-1 shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ New</span>
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Item Rows */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 my-2 pr-1 space-y-1">
          {items.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-xs">Your cart is currently empty</p>
            </div>
          ) : (
            items.map((cartItem) => {
              const { product, quantity, unit_price } = cartItem;
              const lineTotal = unit_price * quantity;

              return (
                <div
                  key={product.id}
                  className="py-2.5 px-3 mb-2 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2"
                >
                  {/* Top row: Thumbnail, Name, Pack info & Delete */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200/80 flex items-center justify-center font-bold text-xs text-[#0e525b] shrink-0">
                        {product.category.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-xs text-slate-900 truncate">
                          {product.name}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {product.pack_size} {product.unit_measure} • Batch: {product.batch_no || 'N/A'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(product.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Middle row: Interactive Rate Editor (PriceNegotiatorPill) */}
                  <div className="flex items-center justify-between py-1 px-2 rounded-xl bg-white border border-slate-200/60 text-xs">
                    <span className="text-[11px] font-bold text-slate-500">Rate:</span>
                    <PriceNegotiatorPill item={cartItem} onRequestOwnerPin={handleRequestOwnerPin} />
                  </div>

                  {/* Bottom row: Quantity Stepper & Line Total */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/40">
                    <div className="flex items-center bg-white rounded-xl border border-slate-200 px-1 py-0.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => {
                          if (quantity > 1) {
                            updateQuantity(product.id, quantity - 1);
                            triggerHaptic(30);
                          } else {
                            removeItem(product.id);
                          }
                        }}
                        className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 active:scale-90"
                      >
                        <Minus className="w-3 h-3" />
                      </button>

                      {/* Direct Editable Quantity Input */}
                      <input
                        type="number"
                        min="1"
                        step="any"
                        max={product.current_stock}
                        value={quantity}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val >= 0) {
                            updateQuantity(product.id, val);
                          }
                        }}
                        className="w-10 text-center font-black font-mono text-xs text-slate-900 bg-transparent focus:outline-none rounded px-0.5"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          if (quantity < product.current_stock) {
                            updateQuantity(product.id, quantity + 1);
                            triggerHaptic(30);
                          }
                        }}
                        disabled={quantity >= product.current_stock}
                        className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 disabled:opacity-40 active:scale-90"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="font-black font-mono text-xs text-slate-900">
                        {formatINR(lineTotal)}
                      </span>
                      <span className="text-[9px] text-slate-400 block font-mono">
                        {product.gst_rate}% GST incl.
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}

        </div>

        {/* Bill Adjustments: Discount, Charges, Round Off */}
        {items.length > 0 && (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <button
              type="button"
              onClick={() => setShowExtras(!showExtras)}
              className="text-xs font-bold text-[#0e525b] flex items-center justify-between w-full py-1"
            >
              <span>{showExtras ? '▼ Hide Discounts & Extra Charges' : '▶ Add Discount, Freight or Round-off'}</span>
              {(discountValue > 0 || additionalCharges > 0) && (
                <span className="text-[10px] px-2 py-0.5 bg-teal-100 text-teal-800 rounded-full font-bold">
                  Active
                </span>
              )}
            </button>

            {showExtras && (
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5 animate-in fade-in text-xs">
                {/* Discount */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-medium">Discount:</span>
                  <div className="flex items-center gap-1">
                    <div className="flex bg-white rounded-lg border border-slate-200 p-0.5">
                      <button
                        type="button"
                        onClick={() => setDiscount('flat', discountValue)}
                        className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                          discountType === 'flat' ? 'bg-[#0e525b] text-white' : 'text-slate-600'
                        }`}
                      >
                        ₹
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscount('percentage', discountValue)}
                        className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                          discountType === 'percentage' ? 'bg-[#0e525b] text-white' : 'text-slate-600'
                        }`}
                      >
                        %
                      </button>
                    </div>
                    <input
                      type="number"
                      value={discountValue === 0 ? '' : discountValue}
                      onChange={(e) => setDiscount(discountType, parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      className="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-right"
                    />
                  </div>
                </div>

                {/* Additional Charges */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={additionalChargesLabel}
                      onChange={(e) => setAdditionalCharges(additionalCharges, e.target.value)}
                      className="text-slate-600 font-medium bg-transparent border-b border-dashed border-slate-300 w-24 text-xs"
                      placeholder="Freight / Labor"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400 text-xs">₹</span>
                    <input
                      type="number"
                      value={additionalCharges === 0 ? '' : additionalCharges}
                      onChange={(e) => setAdditionalCharges(parseFloat(e.target.value) || 0, additionalChargesLabel)}
                      placeholder="0"
                      className="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-right"
                    />
                  </div>
                </div>

                {/* Round Off */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isRoundOff}
                      onChange={toggleRoundOff}
                      className="w-3.5 h-3.5 rounded text-teal-600 border-slate-300"
                    />
                    <span className="text-[11px] font-medium text-slate-600">Round off to nearest ₹1</span>
                  </label>
                  {isRoundOff && roundOffAmount !== 0 && (
                    <span className="font-mono text-[11px] text-slate-500">
                      {roundOffAmount > 0 ? `+₹${roundOffAmount.toFixed(2)}` : `-₹${Math.abs(roundOffAmount).toFixed(2)}`}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom Subtotal & Action Button */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-500 font-medium">Net Payable:</span>
              {(discountAmount > 0 || additionalCharges > 0) && (
                <p className="text-[10px] text-slate-400 font-mono">
                  Sub: {formatINR(subtotal)} {discountAmount > 0 && `- Disc: ${formatINR(discountAmount)}`} {additionalCharges > 0 && `+ Chg: ${formatINR(additionalCharges)}`}
                </p>
              )}
            </div>
            <span className="font-black text-[#0e525b] font-mono text-lg">
              {formatINR(netAmount)}
            </span>
          </div>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleProceed}
            className="w-full py-3.5 rounded-2xl bg-[#0e525b] hover:bg-[#093c43] disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-xs shadow-lg shadow-[#0e525b]/20 flex items-center justify-center gap-2 active:scale-98 transition-all"
          >
            <span>Continue to Payment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Customer Selection Modal */}
      <CustomerSelectModal
        isOpen={showCustomerPicker}
        onClose={() => setShowCustomerPicker(false)}
        onSelectCustomer={(c) => {
          setSelectedCustomer(c);
          setShowCustomerPicker(false);
        }}
      />

      {/* Quick Customer Modal */}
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
    </div>
  );
};



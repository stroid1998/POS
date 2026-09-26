import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  Banknote,
  QrCode,
  BookOpen,
  X,
  CheckCircle2,
  AlertTriangle,
  User,
  ShieldCheck,
  ArrowLeft,
  Search,
  UserPlus,
  Truck,
  Percent,
  ShoppingBag,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useAuth } from '../../context/AuthContext';
import { db, enqueueOfflineOrder, searchLocalCustomers } from '../../lib/db';
import { syncEngine } from '../../services/syncEngine';
import { formatINR } from '../../lib/utils';
import { generateClientOrderId, generateInvoiceNumber, CompletedSale } from '../../lib/receipt';
import { PaymentMode, Order, Customer } from '../../types/database';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { OwnerPinModal } from './OwnerPinModal';
import { QuickCustomerModal } from '../pos/QuickCustomerModal';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaleCompleted: (sale: CompletedSale) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onSaleCompleted,
}) => {
  const { user, profile } = useAuth();
  const items = useCartStore((state) => state.items);
  const selectedCustomer = useCartStore((state) => state.selectedCustomer);
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);
  const discountType = useCartStore((state) => state.discountType);
  const discountValue = useCartStore((state) => state.discountValue);
  const setDiscount = useCartStore((state) => state.setDiscount);
  const additionalCharges = useCartStore((state) => state.additionalCharges);
  const additionalChargesLabel = useCartStore((state) => state.additionalChargesLabel);
  const setAdditionalCharges = useCartStore((state) => state.setAdditionalCharges);
  const isRoundOff = useCartStore((state) => state.isRoundOff);
  const toggleRoundOff = useCartStore((state) => state.toggleRoundOff);
  const getRoundOffAmount = useCartStore((state) => state.getRoundOffAmount);
  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const getDiscountAmount = useCartStore((state) => state.getDiscountAmount);
  const getTaxAmount = useCartStore((state) => state.getTaxAmount);
  const getNetAmount = useCartStore((state) => state.getNetAmount);
  const clearCart = useCartStore((state) => state.clearCart);

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const taxAmount = getTaxAmount();
  const roundOffAmount = getRoundOffAmount();
  const netAmount = getNetAmount();

  const [previewInvoiceNo] = useState(() => generateInvoiceNumber());
  const todayDateStr = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).replace(/\//g, '-');

  // Payment Mode: strictly CASH | UPI | KHATA (No Split)
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('CASH');
  const [cashTendered, setCashTendered] = useState<string>(Math.ceil(netAmount).toString());
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>('');
  const [showUpiQr, setShowUpiQr] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isOwnerPinModalOpen, setIsOwnerPinModalOpen] = useState<boolean>(false);
  const [isOwnerOverrideApproved, setIsOwnerOverrideApproved] = useState<boolean>(false);
  const [isQuickCustomerOpen, setIsQuickCustomerOpen] = useState<boolean>(false);

  // Independent switchable states for Discounts & Additional Charges
  const [isDiscountOpen, setIsDiscountOpen] = useState<boolean>(discountValue > 0);
  const [isChargesOpen, setIsChargesOpen] = useState<boolean>(additionalCharges > 0);

  interface ExpenseLine {
    id: string;
    label: string;
    amount: number;
  }

  const [expenseList, setExpenseList] = useState<ExpenseLine[]>(() => {
    if (additionalCharges > 0) {
      return [{ id: '1', label: additionalChargesLabel || 'Labour', amount: additionalCharges }];
    }
    return [{ id: '1', label: 'Labour', amount: 0 }];
  });

  const updateExpenseItem = (id: string, field: 'label' | 'amount', val: any) => {
    setExpenseList((prev) => {
      const updated = prev.map((e) => (e.id === id ? { ...e, [field]: val } : e));
      const total = updated.reduce((sum, e) => sum + (parseFloat(e.amount as any) || 0), 0);
      const labels = updated
        .filter((e) => (parseFloat(e.amount as any) || 0) > 0)
        .map((e) => e.label || 'Expense')
        .join(', ');
      setAdditionalCharges(total, labels || 'Additional Charges');
      return updated;
    });
  };

  const addExpenseItem = (presetLabel = 'Freight') => {
    setExpenseList((prev) => {
      const newId = String(Date.now() + Math.random());
      return [...prev, { id: newId, label: presetLabel, amount: 0 }];
    });
  };

  const removeExpenseItem = (id: string) => {
    setExpenseList((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      const effective = updated.length > 0 ? updated : [{ id: String(Date.now()), label: 'Labour', amount: 0 }];
      const total = effective.reduce((sum, e) => sum + (parseFloat(e.amount as any) || 0), 0);
      const labels = effective
        .filter((e) => (parseFloat(e.amount as any) || 0) > 0)
        .map((e) => e.label || 'Expense')
        .join(', ');
      setAdditionalCharges(total, labels || 'Additional Charges');
      return effective;
    });
  };

  const handleToggleDiscount = (nextState: boolean) => {
    setIsDiscountOpen(nextState);
    if (!nextState) {
      setDiscount('flat', 0);
    }
  };

  const handleToggleCharges = (nextState: boolean) => {
    setIsChargesOpen(nextState);
    if (!nextState) {
      setAdditionalCharges(0, 'Labour / Freight');
      setExpenseList([{ id: '1', label: 'Labour', amount: 0 }]);
    }
  };

  // Customer search picker modal state
  const [showCustomerPicker, setShowCustomerPicker] = useState<boolean>(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState<string>('');
  const [customerSearchResults, setCustomerSearchResults] = useState<Customer[]>([]);

  const merchantVpa = 'kanwar.enterprises@upi';

  // Customer search for customer picker
  useEffect(() => {
    if (showCustomerPicker) {
      searchLocalCustomers(customerSearchQuery).then((results) => {
        setCustomerSearchResults(results);
      });
    }
  }, [showCustomerPicker, customerSearchQuery]);

  // Keep cash tendered in sync when netAmount changes if it matched previous ceil
  useEffect(() => {
    setCashTendered(Math.ceil(netAmount).toString());
  }, [netAmount]);

  // Generate dynamic UPI QR Code
  useEffect(() => {
    if (paymentMode === 'UPI') {
      const upiUrl = `upi://pay?pa=${merchantVpa}&pn=Kanwar%20Enterprises&am=${netAmount.toFixed(
        2
      )}&cu=INR&tn=Invoice%20${Math.floor(1000 + Math.random() * 9000)}`;

      QRCode.toDataURL(upiUrl, { width: 220, margin: 1 })
        .then((url) => setUpiQrDataUrl(url))
        .catch((err) => console.error('Error generating UPI QR code:', err));
    }
  }, [paymentMode, netAmount]);

  if (!isOpen) return null;

  const tenderedNum = parseFloat(cashTendered) || 0;
  const changeAmount = Math.max(0, tenderedNum - netAmount);

  // Khata calculations
  const khataBalanceBefore = selectedCustomer?.current_balance || 0;
  const khataLimit = selectedCustomer?.credit_limit || 0;
  const khataAmountForThisSale = netAmount;
  const khataBalanceAfter = khataBalanceBefore + khataAmountForThisSale;
  const isKhataOverLimit = selectedCustomer && khataBalanceAfter > khataLimit;

  const handleQuickCash = (amt: number) => {
    setCashTendered(amt.toString());
  };

  const executeCommit = async () => {
    setIsProcessing(true);
    try {
      const clientOrderId = generateClientOrderId();
      const invoiceNo = previewInvoiceNo;
      const cashierId = user?.id || profile?.id || null;
      const customerId = selectedCustomer?.id || null;

      const orderRecord: Order = {
        id: clientOrderId,
        client_order_id: clientOrderId,
        invoice_no: invoiceNo,
        cashier_id: cashierId,
        customer_id: customerId,
        subtotal,
        discount_amount: discountAmount,
        tax_amount: taxAmount,
        net_amount: netAmount,
        payment_mode: paymentMode,
        additional_charges: additionalCharges,
        additional_charges_label: additionalChargesLabel,
        round_off_amount: roundOffAmount,
        status: 'COMPLETED',
        notes: isOwnerOverrideApproved ? 'Owner Credit Override Authorized' : null,
        items: items.map((i) => ({
          id: 'item-' + Math.random(),
          order_id: clientOrderId,
          product_id: i.product.id,
          product_name: i.product.name,
          batch_no: i.product.batch_no,
          quantity: i.quantity,
          unit_price: i.unit_price,
          tax_rate: i.tax_rate,
          total_amount: i.total_amount,
        })),
        created_at: new Date().toISOString(),
      };

      // 1. Optimistically decrement local stock in Dexie
      for (const item of items) {
        const localProduct = await db.products.get(item.product.id);
        if (localProduct) {
          const updatedStock = Math.max(0, localProduct.current_stock - item.quantity);
          await db.products.update(item.product.id, {
            current_stock: updatedStock,
            updated_at: new Date().toISOString(),
          });
        }
      }

      // 2. If Khata payment, update customer's balance in Dexie
      if (paymentMode === 'KHATA' && selectedCustomer) {
        await db.customers.update(selectedCustomer.id, {
          current_balance: khataBalanceAfter,
          updated_at: new Date().toISOString(),
        });
      }

      // 3. Save order record to local Dexie orders table for instant reprint & shift reconciliation
      await db.orders.put(orderRecord);

      // 4. Prepare full payload for Supabase process_offline_order RPC
      const payload = {
        client_order_id: clientOrderId,
        cashier_id: cashierId,
        customer_id: customerId,
        subtotal,
        discount_amount: discountAmount,
        tax_amount: taxAmount,
        net_amount: netAmount,
        payment_mode: paymentMode,
        additional_charges: additionalCharges,
        additional_charges_label: additionalChargesLabel,
        round_off_amount: roundOffAmount,
        notes: orderRecord.notes,
        created_at: orderRecord.created_at,
        items: items.map((i) => ({
          product_id: i.product.id,
          batch_no: i.product.batch_no,
          quantity: i.quantity,
          unit_price: i.unit_price,
          tax_rate: i.tax_rate,
          total_amount: i.total_amount,
        })),
      };

      // 5. Enqueue into Dexie sync_queue
      await enqueueOfflineOrder(clientOrderId, payload);

      // 6. Trigger background synchronization optimistically
      syncEngine.replayQueue().catch((err) => console.warn('Background sync deferred:', err));

      // 7. Sound & Haptic confirmation
      playBeep(2000, 150);
      triggerHaptic(100);

      // 8. Clear cart & emit completed sale object
      const completedSale: CompletedSale = {
        order: orderRecord,
        items: items.map((i) => ({
          id: 'item-' + Math.random(),
          order_id: clientOrderId,
          product_id: i.product.id,
          batch_no: i.product.batch_no,
          quantity: i.quantity,
          unit_price: i.unit_price,
          tax_rate: i.tax_rate,
          total_amount: i.total_amount,
          product: i.product,
        })),
        customer: selectedCustomer,
        cashTendered: paymentMode === 'CASH' ? tenderedNum : undefined,
        changeAmount: paymentMode === 'CASH' ? changeAmount : undefined,
        khataBalanceBefore: paymentMode === 'KHATA' ? khataBalanceBefore : undefined,
        khataBalanceAfter: paymentMode === 'KHATA' ? khataBalanceAfter : undefined,
      };

      clearCart();
      onSaleCompleted(completedSale);
      onClose();
    } catch (err) {
      console.error('Failed to commit transaction:', err);
      alert('Error saving transaction to local database. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmPayment = () => {
    // Check if Khata requires owner approval
    if (paymentMode === 'KHATA' && isKhataOverLimit && !isOwnerOverrideApproved) {
      setIsOwnerPinModalOpen(true);
      return;
    }

    executeCommit();
  };

  // Helper presets for Additional Charges
  const chargePresets = ['Labour', 'Freight', 'Loading', 'Delivery'];

  return (
    <>
      {/* ============================================================ */}
      {/* MOBILE CHECKOUT SCREEN                                       */}
      {/* Order: 1. Customer -> 2. Products -> 3. Total Amount         */}
      {/*        -> 4. Switchable Extras -> 5. Payment Options         */}
      {/* ============================================================ */}
      <div className="fixed inset-0 z-50 bg-[#f0f5f7] md:hidden flex flex-col overflow-hidden animate-in fade-in">
        {/* Top App Bar */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-4 py-3 border-b border-[#e2edf0] flex items-center justify-between shadow-2xs shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 text-slate-800 font-extrabold text-sm hover:text-teal-900 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 active:scale-95">
              <ArrowLeft className="w-4 h-4" />
            </div>
            <span>Checkout</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {previewInvoiceNo}
            </span>
            <span className="text-xs font-bold px-2 py-0.5 bg-teal-50 text-[#0e525b] rounded-full border border-teal-200">
              {items.length} {items.length === 1 ? 'Item' : 'Items'}
            </span>
          </div>
        </div>

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-24">

          {/* ------------------------------------------------------------ */}
          {/* STEP 1: CUSTOMER DETAILS                                     */}
          {/* ------------------------------------------------------------ */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                  1
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Customer Details
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowCustomerPicker(true)}
                  className="px-2.5 py-1 rounded-lg border border-teal-600/30 text-[#0e525b] font-bold text-[11px] bg-teal-50 hover:bg-teal-100 active:scale-95 transition-all"
                >
                  {selectedCustomer ? 'Change' : 'Select'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsQuickCustomerOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold text-[11px] flex items-center gap-1 active:scale-95 transition-all"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>+ New</span>
                </button>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#0e525b]/10 border border-[#0e525b]/20 text-[#0e525b] flex items-center justify-center font-bold text-xs shrink-0">
                  {selectedCustomer ? (
                    selectedCustomer.name.charAt(0).toUpperCase()
                  ) : (
                    <User className="w-4 h-4 text-[#0e525b]" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {selectedCustomer ? selectedCustomer.name : 'Walk-in Customer'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {selectedCustomer
                      ? `${selectedCustomer.phone} • ${selectedCustomer.village || 'Theog'}`
                      : 'Standard Cash Sale (No Khata)'}
                  </p>
                  {selectedCustomer && (
                    <p className="text-[10px] text-teal-800 font-mono font-bold mt-0.5">
                      Khata: {formatINR(selectedCustomer.current_balance)} • Limit: {formatINR(selectedCustomer.credit_limit)}
                    </p>
                  )}
                </div>
              </div>
              {selectedCustomer && (
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className="text-[10px] font-bold text-slate-400 hover:text-rose-600 px-1 py-0.5 rounded"
                  title="Switch to Walk-in customer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* ------------------------------------------------------------ */}
          {/* STEP 2: PRODUCTS LIST                                        */}
          {/* ------------------------------------------------------------ */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                  2
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Purchased Products ({items.length})
                </span>
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                GST-Inclusive
              </span>
            </div>

            <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 pr-0.5 space-y-1">
              {items.map((cartItem) => {
                const { product, quantity, unit_price, total_amount } = cartItem;
                return (
                  <div key={product.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold text-slate-800 truncate">{product.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {quantity} {product.unit_measure} × {formatINR(unit_price)}
                      </p>
                    </div>
                    <div className="font-mono font-black text-slate-900 shrink-0 text-right">
                      {formatINR(total_amount)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ------------------------------------------------------------ */}
          {/* STEP 3: TOTAL PAYABLE AMOUNT (Directly after products!)      */}
          {/* ------------------------------------------------------------ */}
          <div className="bg-white rounded-2xl p-4 border border-[#e2edf0] shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                  3
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Total Payable Amount
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-400">
                {items.length} items
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-mono font-bold text-slate-800">{formatINR(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Discount</span>
                  <span className="font-mono">-{formatINR(discountAmount)}</span>
                </div>
              )}

              {additionalCharges > 0 && (
                <div className="flex justify-between text-slate-700 font-bold">
                  <span>{additionalChargesLabel || 'Additional Charges'}</span>
                  <span className="font-mono">+{formatINR(additionalCharges)}</span>
                </div>
              )}

              {isRoundOff && roundOffAmount !== 0 && (
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>Round Off</span>
                  <span className="font-mono">
                    {roundOffAmount > 0 ? `+${formatINR(roundOffAmount)}` : `-${formatINR(Math.abs(roundOffAmount))}`}
                  </span>
                </div>
              )}
            </div>

            {/* Prominent Grand Total Banner */}
            <div className="p-3.5 rounded-xl bg-teal-900 text-white flex items-center justify-between shadow-sm">
              <div>
                <span className="text-[10px] font-bold text-teal-200 uppercase tracking-wider block">
                  Grand Net Amount
                </span>
                <span className="text-xs text-teal-100 font-medium">All Taxes Included</span>
              </div>
              <span className="text-2xl font-black font-mono tracking-tight text-white">
                {formatINR(netAmount)}
              </span>
            </div>
          </div>

          {/* ------------------------------------------------------------ */}
          {/* STEP 4: DISCOUNTS & ADDITIONAL CHARGES (SEPARATE TOGGLES)    */}
          {/* ------------------------------------------------------------ */}

          {/* 4A: BILL DISCOUNT TOGGLE */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                  4A
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-teal-700" />
                  <span>Bill Discount</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {discountAmount > 0 && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    -{formatINR(discountAmount)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleDiscount(!isDiscountOpen)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isDiscountOpen ? 'bg-[#0e525b]' : 'bg-slate-300'
                  }`}
                  role="switch"
                  aria-checked={isDiscountOpen}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      isDiscountOpen ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {!isDiscountOpen ? (
              <p className="text-[11px] text-slate-400">
                Switch ON to apply ₹ flat or % concession to this bill.
              </p>
            ) : (
              <div className="space-y-2.5 pt-1.5 border-t border-slate-100 animate-in fade-in duration-150">
                <div className="flex items-center gap-2">
                  <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDiscount('flat', discountValue)}
                      className={`px-2.5 py-1 rounded text-xs font-extrabold transition-colors ${
                        discountType === 'flat' ? 'bg-[#0e525b] text-white' : 'text-slate-600'
                      }`}
                    >
                      ₹ Flat
                    </button>
                    <button
                      type="button"
                      onClick={() => setDiscount('percentage', discountValue)}
                      className={`px-2.5 py-1 rounded text-xs font-extrabold transition-colors ${
                        discountType === 'percentage' ? 'bg-[#0e525b] text-white' : 'text-slate-600'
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
                    className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-mono font-bold text-right text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0e525b]"
                  />
                </div>

                <div className="flex gap-1.5">
                  {[0, 2, 5, 10].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDiscount('percentage', pct)}
                      className={`flex-1 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        discountType === 'percentage' && discountValue === pct
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {pct === 0 ? 'Clear' : `${pct}%`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4B: ADDITIONAL CHARGES & EXPENSES TOGGLE */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                  4B
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-teal-700" />
                  <span>Additional Charges & Expenses</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {additionalCharges > 0 && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                    +{formatINR(additionalCharges)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleCharges(!isChargesOpen)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isChargesOpen ? 'bg-[#0e525b]' : 'bg-slate-300'
                  }`}
                  role="switch"
                  aria-checked={isChargesOpen}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      isChargesOpen ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {!isChargesOpen ? (
              <p className="text-[11px] text-slate-400">
                Switch ON to add expenses like Labour, Freight, Loading or Delivery.
              </p>
            ) : (
              <div className="space-y-3 pt-1.5 border-t border-slate-100 animate-in fade-in duration-150">
                {/* List of Expense Lines */}
                <div className="space-y-2">
                  {expenseList.map((exp, idx) => (
                    <div key={exp.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-600">Expense #{idx + 1}</span>
                        {expenseList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeExpenseItem(exp.id)}
                            className="text-slate-400 hover:text-rose-600 p-0.5 rounded transition-colors"
                            title="Remove this expense"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Quick Presets for this line */}
                      <div className="flex gap-1 overflow-x-auto pb-0.5">
                        {chargePresets.map((lbl) => (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => updateExpenseItem(exp.id, 'label', lbl)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors whitespace-nowrap ${
                              exp.label.toLowerCase() === lbl.toLowerCase()
                                ? 'bg-[#0e525b] text-white border-[#0e525b]'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>

                      {/* Inputs */}
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={exp.label}
                          onChange={(e) => updateExpenseItem(exp.id, 'label', e.target.value)}
                          placeholder="Expense label (e.g. Labour)"
                          className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0e525b]"
                        />
                        <div className="relative w-28">
                          <span className="absolute left-2.5 top-1 text-xs font-bold text-slate-400">₹</span>
                          <input
                            type="number"
                            min="0"
                            value={exp.amount === 0 ? '' : exp.amount}
                            onChange={(e) => updateExpenseItem(exp.id, 'amount', parseFloat(e.target.value) || 0)}
                            placeholder="0"
                            className="w-full pl-6 pr-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold text-right text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0e525b]"
                          />
                        </div>
                      </div>

                      {/* Quick Amount Chips */}
                      <div className="flex gap-1">
                        {[0, 50, 100, 200, 500].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => updateExpenseItem(exp.id, 'amount', amt)}
                            className={`flex-1 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                              exp.amount === amt
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {amt === 0 ? '₹0' : `+₹${amt}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* + Add Expense Button */}
                <button
                  type="button"
                  onClick={() => addExpenseItem('Freight')}
                  className="w-full py-2 px-3 rounded-xl border border-dashed border-[#0e525b]/40 text-[#0e525b] hover:bg-teal-50 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Another Expense (Freight, Labour, etc.)</span>
                </button>
              </div>
            )}
          </div>

          {/* 4C: ROUND OFF TOGGLE */}
          <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-[#e2edf0] shadow-2xs flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isRoundOff}
                onChange={toggleRoundOff}
                className="w-3.5 h-3.5 rounded text-teal-600 border-slate-300 focus:ring-teal-500"
              />
              <span className="text-[11px] font-semibold text-slate-700">Round off total to nearest ₹1</span>
            </label>
            {isRoundOff && roundOffAmount !== 0 && (
              <span className="font-mono text-[11px] text-slate-500 font-bold">
                {roundOffAmount > 0 ? `+${formatINR(roundOffAmount)}` : `-${formatINR(Math.abs(roundOffAmount))}`}
              </span>
            )}
          </div>

          {/* ------------------------------------------------------------ */}
          {/* STEP 5: PAYMENT OPTIONS                                      */}
          {/* ------------------------------------------------------------ */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                5
              </span>
              <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                Select Payment Mode
              </span>
            </div>

            {/* Strictly 3 Payment Modes: Cash, UPI, Khata (NO Split) */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMode('CASH')}
                className={`py-2.5 px-1 rounded-xl text-xs font-extrabold flex flex-col items-center gap-1 border transition-all ${
                  paymentMode === 'CASH'
                    ? 'bg-[#0e525b] text-white border-[#0e525b] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-[#e2edf0] hover:bg-slate-100'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span>Cash</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode('UPI')}
                className={`py-2.5 px-1 rounded-xl text-xs font-extrabold flex flex-col items-center gap-1 border transition-all ${
                  paymentMode === 'UPI'
                    ? 'bg-[#0e525b] text-white border-[#0e525b] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-[#e2edf0] hover:bg-slate-100'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>UPI QR</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode('KHATA')}
                className={`py-2.5 px-1 rounded-xl text-xs font-extrabold flex flex-col items-center gap-1 border transition-all ${
                  paymentMode === 'KHATA'
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-[#e2edf0] hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Khata (Udhar)</span>
              </button>
            </div>

            {/* CASH MODE CONTROLS */}
            {paymentMode === 'CASH' && (
              <div className="space-y-2.5 pt-1">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    Cash Tendered by Customer
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-sm">₹</span>
                    <input
                      type="number"
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-7 pr-3 py-2 font-bold font-mono text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
                    />
                  </div>
                </div>

                <div className="flex gap-1.5 flex-wrap">
                  {[
                    Math.ceil(netAmount),
                    Math.ceil(netAmount / 100) * 100,
                    Math.ceil(netAmount / 500) * 500,
                    2000,
                  ]
                    .filter((amt, idx, arr) => arr.indexOf(amt) === idx && amt >= netAmount)
                    .map((amt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuickCash(amt)}
                        className="px-2.5 py-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg active:scale-95"
                      >
                        ₹{amt}
                      </button>
                    ))}
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800">Change Due:</span>
                  <span className="text-base font-black text-emerald-700 font-mono">
                    {formatINR(changeAmount)}
                  </span>
                </div>
              </div>
            )}

            {/* UPI MODE CONTROLS */}
            {paymentMode === 'UPI' && (
              <div className="space-y-2.5 pt-1">
                <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold text-xs text-sky-950">Instant UPI Payment Selected</p>
                    <p className="text-[10px] text-sky-700">Tendered via PhonePe, GPay, Paytm or Soundbox</p>
                  </div>
                </div>

                <div className="text-center pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowUpiQr(!showUpiQr)}
                    className="text-xs font-bold text-[#0e525b] hover:underline"
                  >
                    {showUpiQr ? '▲ Hide Screen QR Code' : '▼ Display QR Code for Customer'}
                  </button>
                </div>

                {showUpiQr && (
                  <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-slate-200 text-center animate-in fade-in space-y-1">
                    {upiQrDataUrl ? (
                      <img src={upiQrDataUrl} alt="UPI QR Code" className="w-36 h-36 rounded-lg shadow-sm" />
                    ) : (
                      <div className="w-36 h-36 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                        Loading QR...
                      </div>
                    )}
                    <p className="text-[10px] text-slate-500 font-mono">VPA: {merchantVpa}</p>
                  </div>
                )}
              </div>
            )}

            {/* KHATA MODE CONTROLS */}
            {paymentMode === 'KHATA' && (
              <div className="space-y-2.5 pt-1">
                {!selectedCustomer ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-bold flex items-center justify-between">
                    <span>Please link a Customer first</span>
                    <button
                      type="button"
                      onClick={() => setShowCustomerPicker(true)}
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs"
                    >
                      Select
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Current Khata Balance:</span>
                      <span className="font-mono font-bold">{formatINR(khataBalanceBefore)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Credit Sanctioned:</span>
                      <span className="font-mono font-bold">{formatINR(khataLimit)}</span>
                    </div>
                    <div className="flex justify-between text-teal-800 font-bold border-t border-slate-200 pt-1.5 text-sm">
                      <span>Projected Balance:</span>
                      <span className="font-mono text-amber-700">{formatINR(khataBalanceAfter)}</span>
                    </div>
                    {isKhataOverLimit && (
                      <div className="p-2.5 bg-amber-100 text-amber-950 font-bold rounded-lg text-[11px] mt-2 flex items-start gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <span>
                          Exceeds credit limit by {formatINR(khataBalanceAfter - khataLimit)}. Owner PIN required.
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md p-3.5 border-t border-[#e2edf0] flex items-center gap-3 shrink-0 shadow-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 active:scale-95 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isProcessing || (paymentMode === 'KHATA' && !selectedCustomer)}
            onClick={handleConfirmPayment}
            className="flex-1 py-3 px-4 rounded-xl bg-[#0e525b] hover:bg-[#093c43] disabled:opacity-50 text-white font-extrabold text-sm shadow-md shadow-teal-950/20 flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            {isProcessing ? (
              <span>Saving Order...</span>
            ) : (
              <>
                <span>Complete Sale</span>
                <span>• {formatINR(netAmount)}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* DESKTOP CHECKOUT MODAL                                       */}
      {/* Order: 1. Customer -> 2. Products -> 3. Total Amount         */}
      {/*        -> 4. Switchable Extras -> 5. Payment Options         */}
      {/* ============================================================ */}
      <div className="fixed inset-0 z-50 hidden md:flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#0e525b] text-white flex items-center justify-center font-bold">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Checkout & Bill Payment</h3>
                <p className="text-xs text-slate-500 font-mono">
                  Invoice <strong className="text-slate-800">{previewInvoiceNo}</strong> • Date: {todayDateStr}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Desktop Body Following Requested Flow */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">

            {/* STEP 1: CUSTOMER DETAILS */}
            <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                    1
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    Customer Details
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomerPicker(true)}
                    className="px-3 py-1 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
                  >
                    {selectedCustomer ? 'Change Customer' : 'Select Customer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsQuickCustomerOpen(true)}
                    className="px-3 py-1 rounded-xl bg-[#0e525b] hover:bg-[#093c43] text-white text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>+ New Customer</span>
                  </button>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0e525b]/10 text-[#0e525b] flex items-center justify-center font-bold text-sm">
                    {selectedCustomer ? selectedCustomer.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900">
                      {selectedCustomer ? selectedCustomer.name : 'Walk-in Customer (Cash Sale)'}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono">
                      {selectedCustomer
                        ? `${selectedCustomer.phone} • Village: ${selectedCustomer.village || 'Theog'}`
                        : 'Standard counter customer'}
                    </p>
                  </div>
                </div>

                {selectedCustomer && (
                  <div className="text-right">
                    <p className="text-xs font-mono text-slate-600">
                      Khata Bal: <strong className="text-amber-700">{formatINR(selectedCustomer.current_balance)}</strong>
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">
                      Limit: {formatINR(selectedCustomer.credit_limit)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* STEP 2: PRODUCTS LIST */}
            <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                    2
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    Purchased Products ({items.length})
                  </span>
                </div>
                <span className="text-xs text-slate-500 font-medium">All MRPs GST-inclusive</span>
              </div>

              <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 bg-white rounded-xl border border-slate-200 p-2 space-y-1">
                {items.map((cartItem) => {
                  const { product, quantity, unit_price, total_amount } = cartItem;
                  return (
                    <div key={product.id} className="py-2 px-1 flex items-center justify-between text-xs">
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-slate-900">{product.name}</span>
                        <span className="text-slate-500 font-mono ml-2">
                          ({quantity} {product.unit_measure} × {formatINR(unit_price)})
                        </span>
                      </div>
                      <span className="font-mono font-black text-slate-900">{formatINR(total_amount)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* STEP 3: TOTAL PAYABLE AMOUNT (Comes BEFORE Expense/Discount) */}
            <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-200 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                  3
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Total Payable Amount
                </span>
              </div>

              <div className="space-y-1 text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200">
                <div className="flex justify-between">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="font-mono font-bold text-slate-900">{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Discount</span>
                    <span className="font-mono">-{formatINR(discountAmount)}</span>
                  </div>
                )}
                {additionalCharges > 0 && (
                  <div className="flex justify-between text-slate-700 font-bold">
                    <span>{additionalChargesLabel || 'Additional Charges'}</span>
                    <span className="font-mono">+{formatINR(additionalCharges)}</span>
                  </div>
                )}
                {isRoundOff && roundOffAmount !== 0 && (
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>Round Off</span>
                    <span className="font-mono">
                      {roundOffAmount > 0 ? `+${formatINR(roundOffAmount)}` : `-${formatINR(Math.abs(roundOffAmount))}`}
                    </span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline">
                  <span className="text-sm font-extrabold text-slate-900">Grand Total Payable</span>
                  <span className="text-2xl font-black text-[#0e525b] font-mono">{formatINR(netAmount)}</span>
                </div>
              </div>
            </div>

            {/* STEP 4: DISCOUNTS & ADDITIONAL CHARGES (SEPARATE TOGGLES) */}
            <div className="grid grid-cols-2 gap-3">
              {/* 4A: BILL DISCOUNT */}
              <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                      4A
                    </span>
                    <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-teal-700" />
                      <span>Bill Discount</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {discountAmount > 0 && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        -{formatINR(discountAmount)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleDiscount(!isDiscountOpen)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isDiscountOpen ? 'bg-[#0e525b]' : 'bg-slate-300'
                      }`}
                      role="switch"
                      aria-checked={isDiscountOpen}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          isDiscountOpen ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {!isDiscountOpen ? (
                  <p className="text-xs text-slate-400">
                    Switch ON to apply ₹ flat or % concession to this bill.
                  </p>
                ) : (
                  <div className="space-y-2.5 pt-2 border-t border-slate-200 animate-in fade-in duration-150">
                    <div className="flex items-center gap-2">
                      <div className="flex bg-white rounded-lg p-0.5 border border-slate-200 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDiscount('flat', discountValue)}
                          className={`px-2.5 py-1 rounded text-xs font-bold ${
                            discountType === 'flat' ? 'bg-[#0e525b] text-white' : 'text-slate-600'
                          }`}
                        >
                          ₹ Flat
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiscount('percentage', discountValue)}
                          className={`px-2.5 py-1 rounded text-xs font-bold ${
                            discountType === 'percentage' ? 'bg-[#0e525b] text-white' : 'text-slate-600'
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
                        className="flex-1 px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-mono font-bold text-right"
                      />
                    </div>

                    <div className="flex gap-1.5">
                      {[0, 2, 5, 10].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setDiscount('percentage', pct)}
                          className={`flex-1 py-1 rounded text-[11px] font-bold border transition-colors ${
                            discountType === 'percentage' && discountValue === pct
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {pct === 0 ? 'Clear' : `${pct}%`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 4B: ADDITIONAL CHARGES & EXPENSES */}
              <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                      4B
                    </span>
                    <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-teal-700" />
                      <span>Additional Charges & Expenses</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {additionalCharges > 0 && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                        +{formatINR(additionalCharges)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleCharges(!isChargesOpen)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isChargesOpen ? 'bg-[#0e525b]' : 'bg-slate-300'
                      }`}
                      role="switch"
                      aria-checked={isChargesOpen}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          isChargesOpen ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {!isChargesOpen ? (
                  <p className="text-xs text-slate-400">
                    Switch ON to add expenses like Labour, Freight, Loading, or Delivery.
                  </p>
                ) : (
                  <div className="space-y-2.5 pt-2 border-t border-slate-200 animate-in fade-in duration-150">
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-0.5">
                      {expenseList.map((exp, idx) => (
                        <div key={exp.id} className="p-2 bg-white rounded-xl border border-slate-200 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                            <span>Expense #{idx + 1}</span>
                            {expenseList.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeExpenseItem(exp.id)}
                                className="text-slate-400 hover:text-rose-600 p-0.5"
                                title="Remove"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="flex gap-1 overflow-x-auto pb-0.5">
                            {chargePresets.map((lbl) => (
                              <button
                                key={lbl}
                                type="button"
                                onClick={() => updateExpenseItem(exp.id, 'label', lbl)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors whitespace-nowrap ${
                                  exp.label.toLowerCase() === lbl.toLowerCase()
                                    ? 'bg-[#0e525b] text-white border-[#0e525b]'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {lbl}
                              </button>
                            ))}
                          </div>

                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={exp.label}
                              onChange={(e) => updateExpenseItem(exp.id, 'label', e.target.value)}
                              placeholder="Label (Labour / Freight)"
                              className="flex-1 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium"
                            />
                            <div className="relative w-24">
                              <span className="absolute left-2 top-1 text-xs text-slate-400">₹</span>
                              <input
                                type="number"
                                min="0"
                                value={exp.amount === 0 ? '' : exp.amount}
                                onChange={(e) => updateExpenseItem(exp.id, 'amount', parseFloat(e.target.value) || 0)}
                                placeholder="0"
                                className="w-full pl-5 pr-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-right"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addExpenseItem('Freight')}
                      className="w-full py-1.5 px-3 rounded-xl border border-dashed border-[#0e525b]/40 text-[#0e525b] hover:bg-teal-50 font-bold text-xs flex items-center justify-center gap-1 active:scale-98 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Add Another Expense</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* STEP 5: PAYMENT MODE SELECTOR (Cash, UPI, Khata) */}
            <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#0e525b] text-white text-[11px] font-black flex items-center justify-center">
                  5
                </span>
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Select Payment Mode
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode('CASH')}
                  className={`p-3 rounded-xl font-extrabold text-xs flex flex-col items-center gap-1.5 transition-all ${
                    paymentMode === 'CASH'
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-700/30'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Cash Payment</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('UPI')}
                  className={`p-3 rounded-xl font-extrabold text-xs flex flex-col items-center gap-1.5 transition-all ${
                    paymentMode === 'UPI'
                      ? 'bg-sky-600 text-white shadow-sm shadow-sky-700/30'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>UPI Dynamic QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('KHATA')}
                  className={`p-3 rounded-xl font-extrabold text-xs flex flex-col items-center gap-1.5 transition-all ${
                    paymentMode === 'KHATA'
                      ? 'bg-amber-600 text-white shadow-sm shadow-amber-700/30'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Khata Ledger (Credit)</span>
                </button>
              </div>

              {/* Desktop Cash Mode */}
              {paymentMode === 'CASH' && (
                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Cash Tendered (₹)
                      </label>
                      <input
                        type="number"
                        value={cashTendered}
                        onChange={(e) => setCashTendered(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-base font-mono font-black"
                      />
                    </div>
                    <div className="flex-1 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                      <p className="text-xs text-emerald-800 font-semibold">Change to Return:</p>
                      <p className="text-xl font-black font-mono text-emerald-700">{formatINR(changeAmount)}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {[
                      Math.ceil(netAmount),
                      500,
                      1000,
                      2000,
                      Math.ceil(netAmount / 500) * 500,
                    ]
                      .filter((amt, idx, arr) => arr.indexOf(amt) === idx && amt >= netAmount)
                      .map((amt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleQuickCash(amt)}
                          className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700"
                        >
                          ₹{amt}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Desktop UPI Mode */}
              {paymentMode === 'UPI' && (
                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-sky-950">Dynamic UPI QR Ready</h4>
                      <p className="text-xs text-sky-800">Scan using PhonePe, GPay, Paytm, BHIM</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowUpiQr(!showUpiQr)}
                      className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 font-bold text-xs"
                    >
                      {showUpiQr ? 'Hide QR' : 'Show QR on Screen'}
                    </button>
                  </div>

                  {showUpiQr && (
                    <div className="text-center p-3 border border-slate-200 rounded-xl bg-slate-50">
                      {upiQrDataUrl ? (
                        <img src={upiQrDataUrl} alt="UPI QR" className="w-40 h-40 mx-auto rounded-lg shadow-sm" />
                      ) : (
                        <div className="w-40 h-40 mx-auto flex items-center justify-center text-xs text-slate-400">Loading QR...</div>
                      )}
                      <p className="text-xs font-mono text-slate-500 mt-1">VPA: {merchantVpa}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Desktop Khata Mode */}
              {paymentMode === 'KHATA' && (
                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                  {!selectedCustomer ? (
                    <div className="text-center py-4 space-y-2">
                      <User className="w-8 h-8 text-amber-600 mx-auto" />
                      <p className="text-xs font-bold text-amber-900">Please select a customer to book Khata debt.</p>
                      <button
                        type="button"
                        onClick={() => setShowCustomerPicker(true)}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold"
                      >
                        Select Customer
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Current Khata Balance:</span>
                        <span className="font-mono font-bold">{formatINR(khataBalanceBefore)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Sanctioned Credit Limit:</span>
                        <span className="font-mono font-bold">{formatINR(khataLimit)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-sm pt-1 border-t border-slate-100 text-slate-900">
                        <span>Projected Balance After Bill:</span>
                        <span className="font-mono text-amber-700">{formatINR(khataBalanceAfter)}</span>
                      </div>
                      {isKhataOverLimit && (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            Purchase exceeds limit by {formatINR(khataBalanceAfter - khataLimit)}. Owner PIN will be required.
                          </span>
                        </div>
                      )}
                      {isOwnerOverrideApproved && (
                        <div className="p-2 bg-emerald-50 text-emerald-800 font-bold rounded-lg text-xs flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          <span>Owner PIN Override Authorized</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200 font-bold text-xs transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={isProcessing || (paymentMode === 'KHATA' && !selectedCustomer)}
              onClick={handleConfirmPayment}
              className="px-6 py-2.5 rounded-xl bg-[#0e525b] hover:bg-[#093c43] disabled:opacity-50 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-teal-950/20 flex items-center gap-2 transition-all"
            >
              {isProcessing ? (
                <span>Saving Order...</span>
              ) : (
                <>
                  <span>Complete Sale ({formatINR(netAmount)})</span>
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* CUSTOMER PICKER MODAL (SHARED MOBILE / DESKTOP)              */}
      {/* ============================================================ */}
      {showCustomerPicker && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex flex-col justify-end md:justify-center md:items-center p-0 md:p-4 animate-in fade-in">
          <div className="bg-white rounded-t-3xl md:rounded-2xl w-full md:max-w-md max-h-[85vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom md:zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm">Select Customer</h4>
                <p className="text-xs text-slate-500">Pick customer for invoice & Khata ledger</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomerPicker(false)}
                className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 flex items-center justify-center text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={customerSearchQuery}
                  onChange={(e) => setCustomerSearchQuery(e.target.value)}
                  placeholder="Search by name, phone or village..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setShowCustomerPicker(false);
                  setIsQuickCustomerOpen(true);
                }}
                className="w-full text-left p-3 rounded-xl border border-teal-200 bg-teal-50/80 hover:bg-teal-100 flex items-center justify-between text-[#0e525b] font-bold text-xs"
              >
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#0e525b]" />
                  <span>+ Add New Customer</span>
                </div>
                <span className="text-[10px] bg-white px-2 py-0.5 rounded border border-teal-200 font-bold">New</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCustomer(null);
                  setShowCustomerPicker(false);
                }}
                className="w-full text-left p-3 rounded-xl border border-dashed border-slate-300 hover:bg-slate-50 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold text-xs text-slate-800">Walk-in / Cash Customer</p>
                  <p className="text-[11px] text-slate-500">Standard counter customer without Khata ledger</p>
                </div>
                {!selectedCustomer && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              </button>

              {customerSearchResults.map((c) => {
                const isSelected = selectedCustomer?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(c);
                      setShowCustomerPicker(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-[#0e525b] bg-teal-50/50'
                        : 'border-slate-200 hover:border-teal-200 bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 truncate">{c.name}</span>
                        {c.village && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                            {c.village}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 font-mono">{c.phone}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-mono font-bold text-slate-800">Bal: {formatINR(c.current_balance)}</p>
                      <p className="text-[10px] text-slate-400 font-mono">Limit: {formatINR(c.credit_limit)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Owner PIN Override Modal */}
      {selectedCustomer && (
        <OwnerPinModal
          isOpen={isOwnerPinModalOpen}
          onClose={() => setIsOwnerPinModalOpen(false)}
          onAuthorized={() => {
            setIsOwnerOverrideApproved(true);
            setIsOwnerPinModalOpen(false);
            executeCommit();
          }}
          customer={selectedCustomer}
          billAmount={khataAmountForThisSale}
        />
      )}

      {/* Inline Quick Customer Modal */}
      <QuickCustomerModal
        isOpen={isQuickCustomerOpen}
        onClose={() => setIsQuickCustomerOpen(false)}
        onCustomerCreated={(c) => {
          setSelectedCustomer(c);
          setShowCustomerPicker(false);
        }}
      />
    </>
  );
};

import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  Banknote,
  QrCode,
  BookOpen,
  Split,
  X,
  CheckCircle2,
  AlertTriangle,
  User,
  ShieldCheck,
  ArrowLeft,
  Calendar,
  Plus,
  Search,
  UserPlus,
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
  const isRoundOff = useCartStore((state) => state.isRoundOff);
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

  const [paymentMode, setPaymentMode] = useState<PaymentMode>('CASH');
  const [cashTendered, setCashTendered] = useState<string>(Math.ceil(netAmount).toString());
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>('');
  const [showUpiQr, setShowUpiQr] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isOwnerPinModalOpen, setIsOwnerPinModalOpen] = useState<boolean>(false);
  const [isOwnerOverrideApproved, setIsOwnerOverrideApproved] = useState<boolean>(false);
  const [isQuickCustomerOpen, setIsQuickCustomerOpen] = useState<boolean>(false);

  // Mobile customer picker & discount sheet state
  const [showCustomerPicker, setShowCustomerPicker] = useState<boolean>(false);
  const [customerSearchQuery, setCustomerSearchQuery] = useState<string>('');
  const [customerSearchResults, setCustomerSearchResults] = useState<Customer[]>([]);
  const [showDiscountSheet, setShowDiscountSheet] = useState<boolean>(false);
  const [tempDiscountVal, setTempDiscountVal] = useState<string>(discountValue.toString());
  const [tempDiscountType, setTempDiscountType] = useState<'percentage' | 'flat'>(discountType);

  // Split mode state
  const [splitCashAmount, setSplitCashAmount] = useState<string>('0');
  const [splitSecondaryMode, setSplitSecondaryMode] = useState<'UPI' | 'KHATA'>('UPI');

  const merchantVpa = 'kanwar.enterprises@upi';

  // Customer search for mobile customer picker
  useEffect(() => {
    if (showCustomerPicker) {
      searchLocalCustomers(customerSearchQuery).then((results) => {
        setCustomerSearchResults(results);
      });
    }
  }, [showCustomerPicker, customerSearchQuery]);

  // Generate dynamic UPI QR Code
  useEffect(() => {
    if (paymentMode === 'UPI' || (paymentMode === 'SPLIT' && splitSecondaryMode === 'UPI')) {
      const upiAmount =
        paymentMode === 'SPLIT'
          ? Math.max(0, netAmount - (parseFloat(splitCashAmount) || 0))
          : netAmount;

      const upiUrl = `upi://pay?pa=${merchantVpa}&pn=Kanwar%20Enterprises&am=${upiAmount.toFixed(
        2
      )}&cu=INR&tn=Invoice%20${Math.floor(1000 + Math.random() * 9000)}`;

      QRCode.toDataURL(upiUrl, { width: 220, margin: 1 })
        .then((url) => setUpiQrDataUrl(url))
        .catch((err) => console.error('Error generating UPI QR code:', err));
    }
  }, [paymentMode, splitSecondaryMode, splitCashAmount, netAmount]);

  if (!isOpen) return null;

  const tenderedNum = parseFloat(cashTendered) || 0;
  const changeAmount = Math.max(0, tenderedNum - netAmount);

  // Khata over-limit calculations
  const khataBalanceBefore = selectedCustomer?.current_balance || 0;
  const khataLimit = selectedCustomer?.credit_limit || 0;
  const khataAmountForThisSale =
    paymentMode === 'SPLIT' && splitSecondaryMode === 'KHATA'
      ? Math.max(0, netAmount - (parseFloat(splitCashAmount) || 0))
      : netAmount;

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
      if ((paymentMode === 'KHATA' || (paymentMode === 'SPLIT' && splitSecondaryMode === 'KHATA')) && selectedCustomer) {
        await db.customers.update(selectedCustomer.id, {
          current_balance: khataBalanceAfter,
          updated_at: new Date().toISOString(),
        });
      }

      // 3. Save order record to local Dexie orders table for instant reprint & shift reconciliation
      await db.orders.put(orderRecord);

      // 3. Prepare full payload for Supabase process_offline_order RPC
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

      // 4. Enqueue into Dexie sync_queue
      await enqueueOfflineOrder(clientOrderId, payload);

      // 5. Trigger background synchronization optimistically
      syncEngine.replayQueue().catch((err) => console.warn('Background sync deferred:', err));

      // 6. Sound & Haptic confirmation
      playBeep(2000, 150);
      triggerHaptic(100);

      // 7. Clear cart & emit completed sale object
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
    if (
      (paymentMode === 'KHATA' || (paymentMode === 'SPLIT' && splitSecondaryMode === 'KHATA')) &&
      isKhataOverLimit &&
      !isOwnerOverrideApproved
    ) {
      setIsOwnerPinModalOpen(true);
      return;
    }

    executeCommit();
  };

  return (
    <>
      {/* ============================================================ */}
      {/* MOBILE CONFIRM SALE SCREEN (Screen 3 - md:hidden)             */}
      {/* ============================================================ */}
      <div className="fixed inset-0 z-50 bg-[#f0f5f7] md:hidden flex flex-col overflow-hidden animate-in fade-in">
        {/* Top App Bar */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-4 py-3.5 border-b border-[#e2edf0] flex items-center justify-between shadow-xs">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2.5 text-slate-800 font-bold text-base hover:text-teal-900 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
              <ArrowLeft className="w-4 h-4" />
            </div>
            <span>Confirm Sale</span>
          </button>
          <span className="text-xs font-semibold px-2.5 py-1 bg-teal-50 text-teal-800 rounded-full border border-teal-200/60">
            {items.length} {items.length === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 pb-24">
          {/* Invoice No & Date row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-sm">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Invoice No</p>
              <p className="text-sm font-extrabold text-[#0e525b] mt-0.5 font-mono">{previewInvoiceNo}</p>
            </div>
            <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Invoice Date</p>
                <p className="text-sm font-extrabold text-slate-800 mt-0.5">{todayDateStr}</p>
              </div>
              <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Customer Card */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#0e525b]/10 border border-[#0e525b]/20 text-[#0e525b] flex items-center justify-center font-bold text-sm shrink-0">
                {selectedCustomer ? (
                  selectedCustomer.name.charAt(0).toUpperCase()
                ) : (
                  <User className="w-5 h-5 text-[#0e525b]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Customer</p>
                <p className="text-sm font-bold text-slate-900 truncate">
                  {selectedCustomer ? selectedCustomer.name : 'Walk-in Orchardist'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {selectedCustomer
                    ? `${selectedCustomer.phone} • ${selectedCustomer.village || 'Theog'}`
                    : 'Standard Cash Sale'}
                </p>
                {selectedCustomer && (
                  <p className="text-[10px] text-teal-700 font-semibold mt-0.5">
                    Khata Bal: {formatINR(selectedCustomer.current_balance)} / Limit: {formatINR(selectedCustomer.credit_limit)}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCustomerPicker(true)}
              className="px-3 py-1.5 rounded-xl border border-teal-600/30 text-[#0e525b] font-bold text-xs bg-teal-50 hover:bg-teal-100 transition-colors shrink-0"
            >
              Change
            </button>
          </div>

          {/* Action Chips: + Add Discount, Taxes */}
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setTempDiscountVal(discountValue.toString());
                setTempDiscountType(discountType);
                setShowDiscountSheet(true);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all shrink-0 ${
                discountValue > 0
                  ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                  : 'bg-white text-slate-700 border-[#e2edf0] hover:border-teal-300'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {discountValue > 0
                  ? `Discount: ${discountType === 'percentage' ? `${discountValue}%` : formatINR(discountValue)}`
                  : 'Add Discount'}
              </span>
            </button>

            <div className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-slate-700 border border-[#e2edf0] flex items-center gap-1.5 shrink-0 shadow-xs">
              <span className="text-slate-500 font-normal">GST Included:</span>
              <span className="font-bold text-slate-800">{formatINR(taxAmount)}</span>
            </div>
          </div>

          {/* Payment Mode Selector */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-sm space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Payment Mode</p>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMode('CASH')}
                className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 border transition-all ${
                  paymentMode === 'CASH'
                    ? 'bg-[#0e525b] text-white border-[#0e525b] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-[#e2edf0]'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span>Cash</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode('UPI')}
                className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 border transition-all ${
                  paymentMode === 'UPI'
                    ? 'bg-[#0e525b] text-white border-[#0e525b] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-[#e2edf0]'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>UPI</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode('KHATA')}
                className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 border transition-all ${
                  paymentMode === 'KHATA'
                    ? 'bg-[#0e525b] text-white border-[#0e525b] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-[#e2edf0]'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Khata</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode('SPLIT')}
                className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center gap-1 border transition-all ${
                  paymentMode === 'SPLIT'
                    ? 'bg-[#0e525b] text-white border-[#0e525b] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-[#e2edf0]'
                }`}
              >
                <Split className="w-4 h-4" />
                <span>Split</span>
              </button>
            </div>

            {paymentMode === 'CASH' && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Cash Tendered</label>
                  <input
                    type="number"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 font-bold font-mono text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
                  />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {[Math.ceil(netAmount), Math.ceil(netAmount / 100) * 100, Math.ceil(netAmount / 500) * 500].map((amt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleQuickCash(amt)}
                      className="px-2.5 py-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200/80 rounded-xl flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800">Change Due:</span>
                  <span className="text-sm font-black text-emerald-700">{formatINR(changeAmount)}</span>
                </div>
              </div>
            )}

            {paymentMode === 'UPI' && (
              <div className="pt-2 space-y-2">
                <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold text-xs text-sky-950">Instant UPI Payment Selected</p>
                    <p className="text-[10px] text-sky-700">Tendered via PhonePe, GPay, Paytm or Soundbox</p>
                  </div>
                </div>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowUpiQr(!showUpiQr)}
                    className="text-[11px] font-bold text-[#0e525b] hover:underline"
                  >
                    {showUpiQr ? '▲ Hide Screen QR Code' : '▼ Display QR Code for Customer'}
                  </button>
                </div>

                {showUpiQr && (
                  <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-slate-200 text-center animate-in fade-in space-y-1">
                    {upiQrDataUrl ? (
                      <img src={upiQrDataUrl} alt="UPI QR Code" className="w-36 h-36 rounded-lg shadow-sm" />
                    ) : (
                      <div className="w-36 h-36 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">Loading QR...</div>
                    )}
                    <p className="text-[10px] text-slate-500 font-mono">VPA: {merchantVpa}</p>
                  </div>
                )}
              </div>
            )}

            {paymentMode === 'KHATA' && (
              <div className="space-y-2 pt-2">
                {!selectedCustomer ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-bold flex items-center justify-between">
                    <span>Please select an Orchardist first</span>
                    <button
                      type="button"
                      onClick={() => setShowCustomerPicker(true)}
                      className="px-2.5 py-1 bg-amber-600 text-white rounded-lg text-xs"
                    >
                      Select
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Current Khata Balance:</span>
                      <span className="font-bold">{formatINR(khataBalanceBefore)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Credit Sanctioned:</span>
                      <span className="font-bold">{formatINR(khataLimit)}</span>
                    </div>
                    <div className="flex justify-between text-teal-800 font-bold border-t border-slate-200 pt-1.5">
                      <span>Projected Balance:</span>
                      <span>{formatINR(khataBalanceAfter)}</span>
                    </div>
                    {isKhataOverLimit && (
                      <div className="p-2 bg-amber-100 text-amber-900 font-bold rounded-lg text-[11px] mt-2">
                        Exceeds credit limit by {formatINR(khataBalanceAfter - khataLimit)}. Owner PIN required.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {paymentMode === 'SPLIT' && (
              <div className="space-y-3 pt-2 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cash Tendered</label>
                  <input
                    type="number"
                    value={splitCashAmount}
                    onChange={(e) => setSplitCashAmount(e.target.value)}
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Balance Mode</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSplitSecondaryMode('UPI')}
                      className={`flex-1 py-2 rounded-xl font-bold border transition-colors ${
                        splitSecondaryMode === 'UPI'
                          ? 'bg-[#0e525b] text-white border-[#0e525b]'
                          : 'bg-white border-slate-300 text-slate-700'
                      }`}
                    >
                      UPI ({formatINR(Math.max(0, netAmount - (parseFloat(splitCashAmount) || 0)))})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSplitSecondaryMode('KHATA')}
                      className={`flex-1 py-2 rounded-xl font-bold border transition-colors ${
                        splitSecondaryMode === 'KHATA'
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white border-slate-300 text-slate-700'
                      }`}
                    >
                      Khata ({formatINR(Math.max(0, netAmount - (parseFloat(splitCashAmount) || 0)))})
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bill Summary */}
          <div className="bg-white rounded-2xl p-4 border border-[#e2edf0] shadow-sm space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal ({items.length} {items.length === 1 ? 'item' : 'items'})</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Discount</span>
                <span>-{formatINR(discountAmount)}</span>
              </div>
            )}
            {additionalCharges > 0 && (
              <div className="flex justify-between text-slate-600 font-medium">
                <span>{additionalChargesLabel || 'Additional Charges'}</span>
                <span className="font-semibold">+{formatINR(additionalCharges)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Tax (GST)</span>
              <span className="font-semibold">{formatINR(taxAmount)}</span>
            </div>
            {isRoundOff && roundOffAmount !== 0 && (
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>Round Off</span>
                <span className="font-mono">
                  {roundOffAmount > 0 ? `+${formatINR(roundOffAmount)}` : `-${formatINR(Math.abs(roundOffAmount))}`}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-800">Total Payable</span>
              <span className="text-xl font-black text-[#0e525b] font-mono">{formatINR(netAmount)}</span>
            </div>
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md p-3.5 border-t border-[#e2edf0] flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 active:scale-95 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isProcessing || (paymentMode === 'KHATA' && !selectedCustomer)}
            onClick={handleConfirmPayment}
            className="flex-1 py-3 px-4 rounded-xl bg-[#0e525b] hover:bg-[#093c43] disabled:opacity-50 text-white font-bold text-sm shadow-md shadow-teal-950/20 flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            {isProcessing ? (
              <span>Saving Order...</span>
            ) : (
              <>
                <span>Complete Sale</span>
                <span>({formatINR(netAmount)})</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile Customer Picker Sheet */}
        {showCustomerPicker && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex flex-col justify-end animate-in fade-in">
            <div className="bg-white rounded-t-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Select Orchardist</h4>
                  <p className="text-xs text-slate-500">Pick customer for invoice & khata balance</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCustomerPicker(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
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
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                <button
                  type="button"
                  onClick={() => setIsQuickCustomerOpen(true)}
                  className="w-full text-left p-3 rounded-xl border border-teal-200 bg-teal-50/80 hover:bg-teal-100 flex items-center justify-between text-[#0e525b] font-bold text-xs"
                >
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-[#0e525b]" />
                    <span>+ Add New Customer / Orchardist</span>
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
                    <p className="font-bold text-xs text-slate-800">Walk-in / Cash Orchardist</p>
                    <p className="text-[11px] text-slate-500">Standard counter customer without Khata ledger</p>
                  </div>
                  {!selectedCustomer && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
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
                        <p className="text-[11px] text-slate-500 mt-0.5">{c.phone}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-slate-800">Bal: {formatINR(c.current_balance)}</p>
                        <p className="text-[10px] text-slate-400">Limit: {formatINR(c.credit_limit)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Discount Sheet */}
        {showDiscountSheet && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex flex-col justify-end animate-in fade-in">
            <div className="bg-white rounded-t-3xl p-5 space-y-4 animate-in slide-in-from-bottom duration-200">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-bold text-slate-900 text-sm">Add Bill Discount</h4>
                <button
                  type="button"
                  onClick={() => setShowDiscountSheet(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTempDiscountType('percentage')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    tempDiscountType === 'percentage'
                      ? 'bg-[#0e525b] text-white border-[#0e525b]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Percentage (%)
                </button>
                <button
                  type="button"
                  onClick={() => setTempDiscountType('flat')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    tempDiscountType === 'flat'
                      ? 'bg-[#0e525b] text-white border-[#0e525b]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Flat Amount (₹)
                </button>
              </div>

              <div>
                <input
                  type="number"
                  value={tempDiscountVal}
                  onChange={(e) => setTempDiscountVal(e.target.value)}
                  placeholder="0"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 font-bold font-mono text-base focus:outline-none focus:ring-2 focus:ring-[#0e525b]"
                />
              </div>

              <div className="flex gap-2">
                {[0, 2, 5, 10].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setTempDiscountType('percentage');
                      setTempDiscountVal(pct.toString());
                    }}
                    className="flex-1 py-1.5 text-xs font-semibold bg-slate-100 rounded-lg hover:bg-slate-200"
                  >
                    {pct}%
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const val = parseFloat(tempDiscountVal) || 0;
                  setDiscount(tempDiscountType, val);
                  setShowDiscountSheet(false);
                }}
                className="w-full py-3 bg-[#0e525b] text-white rounded-xl font-bold text-xs"
              >
                Apply Discount
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* DESKTOP CHECKOUT MODAL (Preserved for md: and larger)         */}
      {/* ============================================================ */}
      <div className="fixed inset-0 z-50 hidden md:flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
        <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-extrabold text-base text-slate-900">Checkout & Payment</h3>
            <p className="text-xs text-slate-500 font-mono">
              Net Payable: <strong className="text-emerald-700 text-sm">{formatINR(netAmount)}</strong>
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Payment Mode Selector Tabs */}
        <div className="p-3 border-b border-slate-200 grid grid-cols-4 gap-2 bg-slate-100/70">
          <button
            type="button"
            onClick={() => setPaymentMode('CASH')}
            className={`p-2.5 rounded-xl font-bold text-xs flex flex-col items-center gap-1 transition-all ${
              paymentMode === 'CASH'
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-700/30'
                : 'bg-white text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            <Banknote className="w-4 h-4" />
            <span>Cash</span>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMode('UPI')}
            className={`p-2.5 rounded-xl font-bold text-xs flex flex-col items-center gap-1 transition-all ${
              paymentMode === 'UPI'
                ? 'bg-sky-600 text-white shadow-sm shadow-sky-700/30'
                : 'bg-white text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>UPI QR</span>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMode('KHATA')}
            className={`p-2.5 rounded-xl font-bold text-xs flex flex-col items-center gap-1 transition-all ${
              paymentMode === 'KHATA'
                ? 'bg-amber-600 text-white shadow-sm shadow-amber-700/30'
                : 'bg-white text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Khata (Udhar)</span>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMode('SPLIT')}
            className={`p-2.5 rounded-xl font-bold text-xs flex flex-col items-center gap-1 transition-all ${
              paymentMode === 'SPLIT'
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-700/30'
                : 'bg-white text-slate-700 hover:bg-slate-200/80'
            }`}
          >
            <Split className="w-4 h-4" />
            <span>Split Pay</span>
          </button>
        </div>

        {/* Payment Mode Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* 1. CASH MODE */}
          {paymentMode === 'CASH' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Cash Tendered by Customer
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-base">₹</span>
                  <input
                    type="number"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    autoFocus
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-4 py-2.5 text-lg font-mono font-black text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Quick Cash Suggestions */}
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickCash(Math.ceil(netAmount))}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700"
                >
                  Exact ({formatINR(Math.ceil(netAmount), false)})
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickCash(500)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700"
                >
                  ₹500
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickCash(1000)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700"
                >
                  ₹1,000
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickCash(2000)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700"
                >
                  ₹2,000
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickCash(Math.ceil(netAmount / 500) * 500)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700"
                >
                  Round 500 ({formatINR(Math.ceil(netAmount / 500) * 500, false)})
                </button>
              </div>

              {/* Change calculation */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-medium">Change to Return:</p>
                  <p className="text-2xl font-black font-mono text-emerald-700">
                    {formatINR(changeAmount)}
                  </p>
                </div>
                {tenderedNum < netAmount && (
                  <span className="text-xs text-rose-600 font-bold bg-rose-50 px-2 py-1 rounded">
                    Underpaid by {formatINR(netAmount - tenderedNum)}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* 2. UPI MODE */}
          {paymentMode === 'UPI' && (
            <div className="space-y-4 py-2">
              <div className="p-4 bg-sky-50 border border-sky-200 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs shrink-0">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-sky-950">Instant UPI Payment Selected</h4>
                    <p className="text-xs text-sky-800">
                      Customer can pay via GPay, PhonePe, Paytm, BHIM, or Counter Soundbox.
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono text-base font-black text-sky-900">{formatINR(netAmount)}</span>
                </div>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setShowUpiQr(!showUpiQr)}
                  className="text-xs font-bold text-teal-800 hover:text-teal-950 underline"
                >
                  {showUpiQr ? '▲ Hide On-Screen Dynamic QR' : '▼ Display On-Screen QR Code for Customer'}
                </button>
              </div>

              {showUpiQr && (
                <div className="flex flex-col items-center justify-center p-4 bg-white border border-slate-200 rounded-2xl shadow-sm text-center animate-in fade-in space-y-2">
                  {upiQrDataUrl ? (
                    <img src={upiQrDataUrl} alt="UPI QR Code" className="w-44 h-44 mx-auto rounded-lg shadow-xs" />
                  ) : (
                    <div className="w-44 h-44 flex items-center justify-center text-slate-400 text-xs">Loading QR...</div>
                  )}
                  <p className="text-xs font-mono text-slate-500">VPA: {merchantVpa}</p>
                </div>
              )}
            </div>
          )}

          {/* 3. KHATA MODE */}
          {paymentMode === 'KHATA' && (
            <div className="space-y-4">
              {!selectedCustomer ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-center space-y-2">
                  <User className="w-8 h-8 text-amber-600 mx-auto" />
                  <p className="text-xs font-bold text-amber-900">Customer Required for Khata Sale</p>
                  <p className="text-xs text-amber-800">
                    Please select or register an orchardist account to record this debt transaction.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="flex justify-between font-bold text-slate-900 text-sm">
                      <span>{selectedCustomer.name}</span>
                      <span className="text-emerald-700">{selectedCustomer.village}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Current Udhar:</span>
                      <span className="font-mono">{formatINR(khataBalanceBefore)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>This Bill:</span>
                      <span className="font-mono font-bold text-slate-900">+{formatINR(netAmount)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900 pt-1.5 border-t border-slate-200 text-sm">
                      <span>New Balance After Bill:</span>
                      <span className="font-mono text-amber-700">{formatINR(khataBalanceAfter)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                      <span>Credit Limit:</span>
                      <span className="font-mono">{formatINR(khataLimit)}</span>
                    </div>
                  </div>

                  {isKhataOverLimit && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Credit Limit Breached</p>
                        <p className="text-[11px] text-amber-800">
                          This purchase exceeds sanctioned limit by {formatINR(khataBalanceAfter - khataLimit)}.
                          Owner PIN authorization will be required upon submission.
                        </p>
                      </div>
                    </div>
                  )}

                  {isOwnerOverrideApproved && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800 font-bold">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Owner PIN Override Authorized</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. SPLIT MODE */}
          {paymentMode === 'SPLIT' && (
            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Part 1: Cash Tendered</label>
                <input
                  type="number"
                  value={splitCashAmount}
                  onChange={(e) => setSplitCashAmount(e.target.value)}
                  placeholder="Cash amount..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Part 2: Balance Payment Mode</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSplitSecondaryMode('UPI')}
                    className={`flex-1 py-2 rounded-xl font-bold border transition-colors ${
                      splitSecondaryMode === 'UPI'
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    UPI QR ({formatINR(Math.max(0, netAmount - (parseFloat(splitCashAmount) || 0)))})
                  </button>

                  <button
                    type="button"
                    onClick={() => setSplitSecondaryMode('KHATA')}
                    className={`flex-1 py-2 rounded-xl font-bold border transition-colors ${
                      splitSecondaryMode === 'KHATA'
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    Khata Udhar ({formatINR(Math.max(0, netAmount - (parseFloat(splitCashAmount) || 0)))})
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200 font-semibold text-xs transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isProcessing || (paymentMode === 'KHATA' && !selectedCustomer)}
            onClick={handleConfirmPayment}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 active:scale-95 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center gap-2 transition-all"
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


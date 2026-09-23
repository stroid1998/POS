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
} from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useAuth } from '../../context/AuthContext';
import { db, enqueueOfflineOrder } from '../../lib/db';
import { syncEngine } from '../../services/syncEngine';
import { formatINR } from '../../lib/utils';
import { generateClientOrderId, generateInvoiceNumber, CompletedSale } from '../../lib/receipt';
import { PaymentMode, Order } from '../../types/database';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { OwnerPinModal } from './OwnerPinModal';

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
  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const getDiscountAmount = useCartStore((state) => state.getDiscountAmount);
  const getTaxAmount = useCartStore((state) => state.getTaxAmount);
  const getNetAmount = useCartStore((state) => state.getNetAmount);
  const clearCart = useCartStore((state) => state.clearCart);

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const taxAmount = getTaxAmount();
  const netAmount = getNetAmount();

  const [paymentMode, setPaymentMode] = useState<PaymentMode>('CASH');
  const [cashTendered, setCashTendered] = useState<string>(Math.ceil(netAmount).toString());
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isOwnerPinModalOpen, setIsOwnerPinModalOpen] = useState<boolean>(false);
  const [isOwnerOverrideApproved, setIsOwnerOverrideApproved] = useState<boolean>(false);

  // Split mode state
  const [splitCashAmount, setSplitCashAmount] = useState<string>('0');
  const [splitSecondaryMode, setSplitSecondaryMode] = useState<'UPI' | 'KHATA'>('UPI');

  const merchantVpa = 'kanwar.enterprises@upi';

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
      const invoiceNo = generateInvoiceNumber();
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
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
            <div className="flex flex-col items-center text-center space-y-3 py-2">
              <div className="p-3 bg-white border-2 border-slate-200 rounded-2xl shadow-sm">
                {upiQrDataUrl ? (
                  <img src={upiQrDataUrl} alt="UPI QR Code" className="w-48 h-48 mx-auto" />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-slate-400">
                    Generating UPI QR...
                  </div>
                )}
              </div>

              <div className="space-y-0.5">
                <p className="font-extrabold text-sm text-slate-900">
                  Scan & Pay {formatINR(netAmount)}
                </p>
                <p className="text-xs text-slate-500 font-mono">{merchantVpa}</p>
                <p className="text-[11px] text-emerald-700 font-semibold">
                  Google Pay • PhonePe • Paytm • BHIM
                </p>
              </div>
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
    </div>
  );
};

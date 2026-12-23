import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  History,
  Search,
  Printer,
  Share2,
  Trash2,
  AlertTriangle,
  Clock,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Edit3,
} from 'lucide-react';
import { Order, Customer } from '../../types/database';
import { getTodayOrders, voidLocalOrder, db } from '../../lib/db';
import { formatINR, formatISTDate } from '../../lib/utils';
import { CompletedSale, generateWhatsAppReceiptUrl } from '../../lib/receipt';
import { formatInvoiceNumber } from '../../lib/settings';
import { verifyOwnerMasterPin } from '../../services/ownerPinService';
import { useAuth } from '../../context/AuthContext';
import { useCartStore } from '../../store/useCartStore';
import { playBeep, triggerHaptic } from '../../lib/sound';

interface RecentSalesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onReprintOrder: (order: Order) => void;
}

export const RecentSalesDrawer: React.FC<RecentSalesDrawerProps> = ({
  isOpen,
  onClose,
  onReprintOrder,
}) => {
  const navigate = useNavigate();
  const { profile, role } = useAuth();
  const clearCart = useCartStore((state) => state.clearCart);
  const addItem = useCartStore((state) => state.addItem);
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);
  const setDiscount = useCartStore((state) => state.setDiscount);
  const setAdditionalCharges = useCartStore((state) => state.setAdditionalCharges);

  const [orders, setOrders] = useState<Order[]>([]);
  const [customersMap, setCustomersMap] = useState<Record<string, Customer>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'COMPLETED' | 'VOIDED'>('ALL');
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Void confirmation modal state
  const [selectedOrderForVoid, setSelectedOrderForVoid] = useState<Order | null>(null);
  const [voidReason, setVoidReason] = useState('Wrong item / quantity billed by cashier');
  const [ownerPin, setOwnerPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [isVoiding, setIsVoiding] = useState(false);

  // 24-Hour Edit Authorization modal state
  const [selectedOrderForEdit, setSelectedOrderForEdit] = useState<Order | null>(null);
  const [editOwnerPin, setEditOwnerPin] = useState('');
  const [editPinError, setEditPinError] = useState(false);


  const loadData = async () => {
    setLoading(true);
    try {
      const todaySales = await getTodayOrders();
      setOrders(todaySales);

      const allCust = await db.customers.toArray();
      const map: Record<string, Customer> = {};
      allCust.forEach((c) => {
        map[c.id] = c;
      });
      setCustomersMap(map);
    } catch (err) {
      console.error('Failed to load today orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredOrders = orders.filter((order) => {
    const cust = order.customer_id ? customersMap[order.customer_id] : null;
    const custName = cust?.name || '';
    const matchQuery =
      String(order.invoice_no || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      custName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(order.payment_mode || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchQuery) return false;

    if (filterMode === 'COMPLETED') return order.status !== 'VOIDED';
    if (filterMode === 'VOIDED') return order.status === 'VOIDED';
    return true;
  });

  const handleShareWhatsApp = (order: Order) => {
    const cust = order.customer_id ? customersMap[order.customer_id] : null;
    const saleData: CompletedSale = {
      order,
      items: (order.items || []).map((it) => ({
        ...it,
        product: {
          id: it.product_id,
          sku: 'SKU-' + it.product_id,
          name: it.product_name || 'Agro Product',
          category: 'Pesticides',
          brand: 'Agro Chem',
          pack_size: 1,
          unit_measure: 'UNIT',
          wholesale_cost: 0,
          retail_price: it.unit_price,
          gst_rate: it.tax_rate || 18,
          current_stock: 0,
          min_stock_level: 0,
          batch_no: it.batch_no || '',
          expiry_date: '',
          is_active: true,
        },
      })),
      customer: cust,
    };
    const url = generateWhatsAppReceiptUrl(saleData);
    window.open(url, '_blank');
  };

  const handleExecuteVoid = async () => {
    if (!selectedOrderForVoid) return;

    // If staff/cashier, require verified Owner Master PIN
    if (role === 'staff' && !verifyOwnerMasterPin(ownerPin, true)) {
      setPinError(true);
      return;
    }

    setIsVoiding(true);
    try {
      const cashierName = profile?.full_name || 'Cashier';
      const result = await voidLocalOrder(selectedOrderForVoid.id, voidReason, cashierName);

      if (result.success) {
        playBeep(800, 200);
        triggerHaptic(100);
        setSelectedOrderForVoid(null);
        setOwnerPin('');
        setPinError(false);
        await loadData();
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error('Error voiding order:', err);
      alert('Failed to void order');
    } finally {
      setIsVoiding(false);
    }
  };

  const handleEditOrder = async (order: Order) => {
    // Check 24-hour limit for cashier/staff
    const orderTime = new Date(order.created_at || Date.now()).getTime();
    const diffHours = (Date.now() - orderTime) / (1000 * 60 * 60);

    if (role === 'staff' && diffHours > 24) {
      // Bill is older than 24 hours -> Cashier requires Manager or Owner PIN
      setSelectedOrderForEdit(order);
      setEditOwnerPin('');
      setEditPinError(false);
      return;
    }

    await executeEditOrder(order);
  };

  const handleAuthorizeEditWithPin = async () => {
    if (!verifyOwnerMasterPin(editOwnerPin, true)) {
      setEditPinError(true);
      return;
    }
    if (selectedOrderForEdit) {
      const order = selectedOrderForEdit;
      setSelectedOrderForEdit(null);
      setEditOwnerPin('');
      setEditPinError(false);
      await executeEditOrder(order);
    }
  };

  const executeEditOrder = async (order: Order) => {
    const isConfirmed = window.confirm(
      `Load Invoice #${order.invoice_no} into POS Cart for editing?\n\nThis will load all products and details into your active cart so you can add, remove, or modify items.\n\nNote: The existing invoice will be marked void/corrected to prevent double-billing.`
    );
    if (!isConfirmed) return;

    try {
      // 1. Clear cart
      clearCart();

      // 2. Set customer
      if (order.customer_id) {
        const cust = customersMap[order.customer_id] || (await db.customers.get(order.customer_id));
        if (cust) {
          setSelectedCustomer(cust);
        }
      } else {
        setSelectedCustomer(null);
      }

      // 3. Load items
      if (order.items && order.items.length > 0) {
        for (const item of order.items) {
          let product = (item as any).product;
          if (!product) {
            product = await db.products.get(item.product_id);
          }
          if (product) {
            addItem(product, item.quantity);
          }
        }
      }

      // 4. Set discount and charges
      if (order.discount_amount && order.discount_amount > 0) {
        setDiscount('flat', order.discount_amount);
      }
      if (order.additional_charges && order.additional_charges > 0) {
        setAdditionalCharges(order.additional_charges, order.additional_charges_label || 'Labour / Freight');
      }

      // 5. Void the mistaken invoice if not already voided
      if (order.status !== 'VOIDED') {
        const cashierName = profile?.full_name || 'Cashier';
        await voidLocalOrder(
          order.id,
          `Correction: Re-opened in POS for cashier bill edit (Inv #${order.invoice_no})`,
          cashierName
        );
      }

      playBeep(1800, 150);
      triggerHaptic(80);
      onClose();
      navigate('/pos');
    } catch (err) {
      console.error('Failed to load bill for editing:', err);
      alert('Error loading bill into cart. Please try again.');
    }
  };


  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-600/30 text-emerald-400 rounded-xl border border-emerald-500/30">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Today's Bills & Corrections</h3>
              <p className="text-xs text-slate-400 font-mono">
                {orders.length} transactions recorded today
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-3 border-b border-slate-200 bg-slate-50 flex flex-col gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Invoice No, Customer Name, Payment Mode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="flex gap-1.5 text-xs">
            {(['ALL', 'COMPLETED', 'VOIDED'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`flex-1 py-1 rounded-lg font-bold transition-colors ${
                  filterMode === mode
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {mode === 'ALL' ? 'All Bills' : mode === 'COMPLETED' ? 'Valid Bills' : 'Voided (Cancelled)'}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {loading ? (
            <div className="py-16 text-center text-xs text-slate-400 space-y-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent mx-auto" />
              <p>Loading today's transactions...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400 space-y-1">
              <History className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-600">No bills match your criteria</p>
              <p className="text-[11px]">New counter sales will appear here automatically.</p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const cust = order.customer_id ? customersMap[order.customer_id] : null;
              const isVoided = order.status === 'VOIDED';
              const isExpanded = expandedOrderId === order.id;

              return (
                <div
                  key={order.id}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isVoided
                      ? 'bg-rose-50/60 border-rose-200 opacity-90'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="p-3.5 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-slate-900">
                          {formatInvoiceNumber(order.invoice_no)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                            isVoided
                              ? 'bg-rose-600 text-white'
                              : order.payment_mode === 'CASH'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.payment_mode === 'UPI'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isVoided ? 'VOIDED' : order.payment_mode}
                        </span>
                      </div>

                      <div className="text-xs text-slate-600">
                        {cust ? (
                          <span className="font-bold text-slate-800">
                            {cust.name} <span className="font-normal text-slate-500">({cust.village})</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 font-medium">Counter Walk-In Customer</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{formatISTDate(order.created_at || new Date().toISOString())}</span>
                      </div>

                      {isVoided && order.void_reason && (
                        <div className="mt-1.5 p-2 bg-rose-100/70 rounded-lg text-[11px] text-rose-900 flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                          <div>
                            <strong>Void Reason:</strong> {order.void_reason}
                            {order.voided_by && <span className="block text-[10px] text-rose-700">By: {order.voided_by}</span>}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="text-right space-y-1.5 shrink-0">
                      <div
                        className={`text-lg font-black font-mono ${
                          isVoided ? 'line-through text-rose-500' : 'text-slate-900'
                        }`}
                      >
                        {formatINR(order.net_amount)}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          type="button"
                          onClick={() => handleEditOrder(order)}
                          title="Edit / Correct Bill (Load into POS)"
                          className="p-1.5 rounded-lg border border-teal-200 hover:bg-teal-50 text-[#0e525b] transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onReprintOrder(order)}
                          title="Reprint Bill (58mm / 80mm)"
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShareWhatsApp(order)}
                          title="Resend on WhatsApp"
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-emerald-50 text-emerald-700 transition-colors"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>

                        {!isVoided && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrderForVoid(order);
                              setVoidReason('Wrong item / quantity billed by cashier');
                              setOwnerPin('');
                              setPinError(false);
                            }}
                            title="Void Bill (Cashier Mistake Correction)"
                            className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Toggle items accordion */}
                      {order.items && order.items.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                          className="text-[10px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-0.5 justify-end"
                        >
                          <span>{order.items.length} items</span>
                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Items Preview */}
                  {isExpanded && order.items && order.items.length > 0 && (
                    <div className="px-3.5 pb-3 pt-1 border-t border-slate-100 bg-slate-50/70 text-xs">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                            <th className="py-1">Product</th>
                            <th className="py-1 text-center">Batch</th>
                            <th className="py-1 text-center">Qty</th>
                            <th className="py-1 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/50">
                          {order.items.map((it, idx) => (
                            <tr key={idx} className="text-slate-700">
                              <td className="py-1 font-semibold">{it.product_name || `Product #${it.product_id.slice(-4)}`}</td>
                              <td className="py-1 text-center font-mono text-[10px] text-slate-500">{it.batch_no}</td>
                              <td className="py-1 text-center font-mono font-bold">{it.quantity}</td>
                              <td className="py-1 text-right font-mono font-bold">{formatINR(it.total_amount)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 flex justify-between items-center">
          <span>Shortcuts: Press <kbd className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-300">Ctrl + H</kbd> to toggle</span>
          <span className="font-mono text-emerald-700 font-semibold">Immediate Local Restock on Void</span>
        </div>
      </div>

      {/* Void Confirmation Modal */}
      {selectedOrderForVoid && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-rose-50 border-b border-rose-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-sm text-rose-950">Void / Cancel Bill #{selectedOrderForVoid.invoice_no}</h3>
              </div>
              <button
                onClick={() => setSelectedOrderForVoid(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>Bill Net Amount:</span>
                  <span className="font-mono text-base text-rose-600">{formatINR(selectedOrderForVoid.net_amount)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Payment Mode:</span>
                  <span className="font-semibold">{selectedOrderForVoid.payment_mode}</span>
                </div>
                <p className="text-[11px] text-emerald-800 font-semibold pt-1 border-t border-slate-200">
                  ✓ Automatically restores all product stock quantities into inventory.
                  {selectedOrderForVoid.payment_mode === 'KHATA' && ' Reverses customer ledger debt balance.'}
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Reason for Cancellation / Mistake *</label>
                <select
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-600"
                >
                  <option value="Wrong item / quantity billed by cashier">Wrong item / quantity billed by cashier</option>
                  <option value="Customer changed mind / payment mode">Customer changed mind / payment mode</option>
                  <option value="Duplicate bill generated by accident">Duplicate bill generated by accident</option>
                  <option value="Incorrect customer account selected for Khata">Incorrect customer account selected for Khata</option>
                  <option value="Other billing error">Other billing error</option>
                </select>
              </div>

              {/* Owner PIN authorization for staff */}
              {role === 'staff' && (
                <div className="space-y-1 pt-1">
                  <label className="font-bold text-slate-700 uppercase flex items-center justify-between">
                    <span>Owner PIN Authorization</span>
                    {pinError && <span className="text-rose-600 font-normal">Incorrect PIN</span>}
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    placeholder="Enter Owner PIN..."
                    value={ownerPin}
                    onChange={(e) => {
                      setOwnerPin(e.target.value);
                      setPinError(false);
                    }}
                    autoFocus
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-center text-lg font-mono font-black tracking-widest focus:outline-none focus:border-rose-600"
                  />
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrderForVoid(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isVoiding}
                  onClick={handleExecuteVoid}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-md shadow-rose-700/20 flex items-center justify-center gap-1.5 transition-all"
                >
                  {isVoiding ? (
                    <span>Voiding...</span>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Confirm & Restock</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 24-Hour Bill Edit Authorization Modal for Cashiers */}
      {selectedOrderForEdit && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4 animate-in zoom-in-95 border border-slate-100">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900">Manager Authorization</h4>
                  <p className="text-[10px] text-slate-500">Invoice older than 24 hours</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderForEdit(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-slate-600 leading-relaxed">
                Invoice <strong>#{selectedOrderForEdit.invoice_no}</strong> was created over 24 hours ago. Cashiers cannot edit aged invoices without Manager or Owner authorization.
              </p>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>Bill Amount:</span>
                  <span className="font-mono">{formatINR(selectedOrderForEdit.net_amount)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-amber-800">
                  <span>Date:</span>
                  <span>{formatISTDate(selectedOrderForEdit.created_at || new Date().toISOString())}</span>
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <label className="font-bold text-slate-700 uppercase flex items-center justify-between text-[10px]">
                  <span>Enter Manager / Owner PIN</span>
                  {editPinError && <span className="text-rose-600 font-bold">Incorrect PIN</span>}
                </label>
                <input
                  type="password"
                  maxLength={6}
                  placeholder="PIN..."
                  value={editOwnerPin}
                  onChange={(e) => {
                    setEditOwnerPin(e.target.value);
                    setEditPinError(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAuthorizeEditWithPin();
                  }}
                  autoFocus
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-center text-lg font-mono font-black tracking-widest focus:outline-none focus:border-amber-600 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedOrderForEdit(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAuthorizeEditWithPin}
                className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-600/20 active:scale-95 transition-all"
              >
                Authorize & Edit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


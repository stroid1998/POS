import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Banknote,
  QrCode,
  BookOpen,
  Receipt,
  ArrowRight,
  Package,
  Printer,
  FileText,
  Building2,
  Sparkles,
  Clock,
  Edit3,
  ShieldAlert,
  X,
} from 'lucide-react';
import { getTodayOrders, voidLocalOrder, db } from '../lib/db';
import { Order, Customer } from '../types/database';
import { formatINR, formatISTDate } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../store/useCartStore';
import { playBeep, triggerHaptic } from '../lib/sound';
import { ShiftCloseModal } from '../components/pos/ShiftCloseModal';
import { ReceiptModal } from '../components/checkout/ReceiptModal';
import { CompletedSale } from '../lib/receipt';
import { formatInvoiceNumber } from '../lib/settings';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, role } = useAuth();
  const clearCart = useCartStore((state) => state.clearCart);
  const addItem = useCartStore((state) => state.addItem);
  const setSelectedCustomer = useCartStore((state) => state.setSelectedCustomer);
  const setDiscount = useCartStore((state) => state.setDiscount);
  const setAdditionalCharges = useCartStore((state) => state.setAdditionalCharges);

  const [todayOrders, setTodayOrders] = useState<Order[]>([]);
  const [customersMap, setCustomersMap] = useState<Record<string, Customer>>({});
  const [loading, setLoading] = useState(true);
  const [isShiftCloseOpen, setIsShiftCloseOpen] = useState(false);
  const [reprintSale, setReprintSale] = useState<CompletedSale | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  // 24-Hour Edit Authorization modal state
  const [selectedOrderForEdit, setSelectedOrderForEdit] = useState<Order | null>(null);
  const [editOwnerPin, setEditOwnerPin] = useState('');
  const [editPinError, setEditPinError] = useState(false);


  // Live IST Clock
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const orders = await getTodayOrders();
      setTodayOrders(orders);

      const allCustomers = await db.customers.toArray();
      const map: Record<string, Customer> = {};
      allCustomers.forEach((c) => {
        map[c.id] = c;
      });
      setCustomersMap(map);
    } catch (err) {
      console.error('Error loading home data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute daily totals
  const completedOrders = todayOrders.filter((o) => o.status !== 'VOIDED');
  const todayGrossSales = completedOrders.reduce((sum, o) => sum + (o.net_amount || 0), 0);

  const todayCashSales = completedOrders
    .filter((o) => o.payment_mode === 'CASH')
    .reduce((sum, o) => sum + (o.net_amount || 0), 0);

  const todayUpiSales = completedOrders
    .filter((o) => o.payment_mode === 'UPI')
    .reduce((sum, o) => sum + (o.net_amount || 0), 0);

  const todayKhataSales = completedOrders
    .filter((o) => o.payment_mode === 'KHATA')
    .reduce((sum, o) => sum + (o.net_amount || 0), 0);

  const handleReprint = (order: Order) => {
    const cust = order.customer_id ? customersMap[order.customer_id] : undefined;
    const saleObj: CompletedSale = {
      order,
      items: (order.items || []).map((it) => ({
        id: it.id,
        order_id: it.order_id,
        product_id: it.product_id,
        batch_no: it.batch_no,
        quantity: it.quantity,
        unit_price: it.unit_price,
        tax_rate: it.tax_rate,
        total_amount: it.total_amount,
        product: {
          id: it.product_id,
          name: it.product_name || 'Agri Product',
          sku: 'SKU',
          barcode: '00000000',
          category: 'Fungicide',
          brand: 'Brand',
          pack_size: 1,
          unit_measure: 'LTR',
          purchase_price: it.unit_price * 0.8,
          retail_price: it.unit_price,
          gst_rate: it.tax_rate,
          current_stock: 10,
          min_stock_level: 2,
          batch_no: it.batch_no,
          expiry_date: '2026-12-31',
          is_active: true,
        },
      })),
      customer: cust,
    };
    setReprintSale(saleObj);
    setIsReceiptModalOpen(true);
  };

  const handleEditOrder = async (order: Order) => {
    // Check 24-hour edit limit for cashier
    const orderTime = new Date(order.created_at || Date.now()).getTime();
    const diffHours = (Date.now() - orderTime) / (1000 * 60 * 60);

    if (role === 'staff' && diffHours > 24) {
      // Older than 24 hours -> Cashier requires Manager or Owner PIN
      setSelectedOrderForEdit(order);
      setEditOwnerPin('');
      setEditPinError(false);
      return;
    }

    await executeEditOrder(order);
  };

  const handleAuthorizeEditWithPin = async () => {
    if (editOwnerPin !== '1968') {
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
      clearCart();

      if (order.customer_id) {
        const cust = customersMap[order.customer_id] || (await db.customers.get(order.customer_id));
        if (cust) {
          setSelectedCustomer(cust);
        }
      } else {
        setSelectedCustomer(null);
      }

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

      if (order.discount_amount && order.discount_amount > 0) {
        setDiscount('flat', order.discount_amount);
      }
      if (order.additional_charges && order.additional_charges > 0) {
        setAdditionalCharges(order.additional_charges, order.additional_charges_label || 'Labour / Freight');
      }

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
      navigate('/pos');
    } catch (err) {
      console.error('Failed to load bill for editing:', err);
      alert('Error loading bill into cart. Please try again.');
    }
  };

  return (

    <div className="space-y-5 pb-6 animate-in fade-in duration-200">
      {/* Cashier Welcome & Shift Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#0e525b]/10 text-[#0e525b] flex items-center justify-center font-black text-base shrink-0 border border-[#0e525b]/20">
            {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : 'C'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {profile?.full_name || 'Counter Cashier'}
              </h2>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {role === 'owner' ? 'Store Owner' : role === 'manager' ? 'Store Manager' : 'Cashier'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Theog Orchard Hub, H.P. • Terminal Ready
            </p>
          </div>
        </div>

        {/* Live IST Clock */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-mono text-xs">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold">{currentTime} (IST)</span>
          </div>
        </div>
      </div>

      {/* HERO CALL TO ACTION: Open POS System */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0e525b] via-[#0b434a] to-[#06262a] text-white p-6 sm:p-8 shadow-2xl border border-teal-800/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-300 text-xs font-bold border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>Dedicated Billing Terminal</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
              Open POS Billing Terminal
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Launch the immersive, distraction-free retail register. Features high-speed barcode scanning, direct quantity typing, inline customer creation, apple spray bundles, and instant UPI checkout.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/pos')}
            className="self-start md:self-center px-6 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm sm:text-base shadow-xl shadow-emerald-500/30 flex items-center gap-3 transition-all active:scale-95 group shrink-0"
          >
            <span>Start Billing (Fullscreen)</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Subtle decorative background circle */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
      </div>

      {/* Cashier Basic Analytics Cards */}
      <div>
        <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-3">
          Today's Counter Analytics ({new Date().toLocaleDateString('en-GB')})
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {/* 1. Today's Gross Sales */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Today's Sales</span>
              <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-black font-mono text-slate-900">{formatINR(todayGrossSales)}</p>
            <p className="text-[10px] text-slate-500 font-medium">
              {completedOrders.length} {completedOrders.length === 1 ? 'sale completed' : 'sales completed'}
            </p>
          </div>

          {/* 2. Cash Collected */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Drawer Cash</span>
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                <Banknote className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-black font-mono text-emerald-700">{formatINR(todayCashSales)}</p>
            <p className="text-[10px] text-slate-500 font-medium">Physical cash in till</p>
          </div>

          {/* 3. UPI Settlements */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">UPI / Soundbox</span>
              <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-800 flex items-center justify-center">
                <QrCode className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-black font-mono text-sky-700">{formatINR(todayUpiSales)}</p>
            <p className="text-[10px] text-slate-500 font-medium">Direct bank settlement</p>
          </div>

          {/* 4. Khata Udhar Issued */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Khata Credit</span>
              <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-black font-mono text-amber-700">{formatINR(todayKhataSales)}</p>
            <p className="text-[10px] text-slate-500 font-medium">Seasonal grower credit</p>
          </div>

          {/* 5. Invoices / Bills */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs space-y-1 col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total Bills</span>
              <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-800 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl font-black font-mono text-purple-800">{todayOrders.length}</p>
            <p className="text-[10px] text-slate-500 font-medium">
              {todayOrders.filter((o) => o.status === 'VOIDED').length} voided
            </p>
          </div>
        </div>
      </div>

      {/* Quick Access Function Hub */}
      <div>
        <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-3">
          App Operations & Sub-systems
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => navigate('/ledger')}
            className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center mb-2">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-xs text-slate-900 group-hover:text-amber-700">Khata Ledger</p>
              <p className="text-[10px] text-slate-500">Customer accounts & balances</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/products')}
            className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-2">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-xs text-slate-900 group-hover:text-emerald-700">Products & Stock</p>
              <p className="text-[10px] text-slate-500">Inventory batches & pricing</p>
            </div>
          </button>

          {/* Inward Purchases & Suppliers (Managers & Owners only) */}
          {role !== 'staff' && (
            <>
              <button
                type="button"
                onClick={() => navigate('/purchases')}
                className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center mb-2">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-extrabold text-xs text-slate-900 group-hover:text-blue-700">Inward Purchases</p>
                  <p className="text-[10px] text-slate-500">Distributor bills & AI OCR</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/suppliers')}
                className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
              >
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-800 flex items-center justify-center mb-2">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-extrabold text-xs text-slate-900 group-hover:text-rose-700">Suppliers & Depots</p>
                  <p className="text-[10px] text-slate-500">Bayer, Syngenta payables</p>
                </div>
              </button>
            </>
          )}
        </div>
      </div>


      {/* Recent Transactions Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#0e525b]" />
            <h3 className="font-extrabold text-xs text-slate-900 uppercase tracking-wider">
              Today's Receipts & Bills ({todayOrders.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="text-xs text-teal-800 hover:text-teal-950 font-bold"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading today's receipts...</div>
        ) : todayOrders.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Receipt className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-700">No bills generated today yet</p>
            <p className="text-[11px] text-slate-400">Launch the POS billing terminal to create your first bill</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 overflow-x-auto">
            {todayOrders.slice(0, 10).map((order) => {
              const cust = order.customer_id ? customersMap[order.customer_id] : null;
              const isVoided = order.status === 'VOIDED';

              return (
                <div
                  key={order.id}
                  className="p-3.5 sm:px-5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`px-2 py-1 rounded-xl flex items-center justify-center font-mono font-bold text-[11px] shrink-0 ${
                        isVoided
                          ? 'bg-rose-100 text-rose-800 line-through'
                          : 'bg-[#f0f5f7] text-[#0e525b]'
                      }`}
                    >
                      {formatInvoiceNumber(order.invoice_no || order.client_order_id.slice(0, 4))}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-xs text-slate-900 truncate">
                          {cust ? cust.name : 'Walk-in Customer'}
                        </p>
                        {cust?.village && (
                          <span className="text-[10px] text-slate-500 font-normal">
                            ({cust.village})
                          </span>
                        )}
                        {isVoided && (
                          <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 font-bold text-[9px]">
                            VOIDED
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {formatISTDate(order.created_at || new Date().toISOString())} • Mode:{' '}
                        <span className="font-semibold text-slate-600">{order.payment_mode}</span>
                        {order.items && ` • ${order.items.length} items`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <p
                      className={`text-sm font-black font-mono text-right ${
                        isVoided ? 'text-rose-600 line-through' : 'text-slate-900'
                      }`}
                    >
                      {formatINR(order.net_amount)}
                    </p>

                    <div className="flex items-center gap-1.5">
                      {!isVoided && (
                        <button
                          type="button"
                          onClick={() => handleEditOrder(order)}
                          className="p-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#0e525b] border border-teal-200/80 transition-colors"
                          title="Edit / Correct this bill in POS"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleReprint(order)}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                        title="Reprint receipt"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Drawer Snapshot Modal */}
      <ShiftCloseModal
        isOpen={isShiftCloseOpen}
        onClose={() => setIsShiftCloseOpen(false)}
      />

      {/* Thermal Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        sale={reprintSale}
        onClose={() => {
          setIsReceiptModalOpen(false);
          setReprintSale(null);
        }}
        onNewSale={() => {
          setIsReceiptModalOpen(false);
          setReprintSale(null);
          navigate('/pos');
        }}
      />

      {/* 24-Hour Invoice Edit Authorization Modal for Cashiers */}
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
                Invoice <strong>#{formatInvoiceNumber(selectedOrderForEdit.invoice_no)}</strong> was created over 24 hours ago. Cashiers cannot edit aged invoices without Manager or Owner authorization.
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
                  <span>Enter Manager / Owner PIN (Default: 1968)</span>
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


import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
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
  Users,
  Sparkles,
  ShoppingCart,
  Edit3,
  ShieldAlert,
  X,
  RotateCcw,
  FileSpreadsheet,
  Warehouse as WarehouseIcon,
  ClipboardList,
  Smartphone,
  Truck,
  BarChart3,
  LifeBuoy,
} from 'lucide-react';
import { getTodayOrders, voidLocalOrder, db } from '../lib/db';
import { Order, Customer } from '../types/database';
import { formatINR, formatISTDate } from '../lib/utils';
import { verifyOwnerMasterPin } from '../services/ownerPinService';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../store/useCartStore';
import { playBeep, triggerHaptic } from '../lib/sound';
import { ShiftCloseModal } from '../components/pos/ShiftCloseModal';
import { ReceiptModal } from '../components/checkout/ReceiptModal';
import { InPosReturnModal } from '../components/pos/InPosReturnModal';
import { ExpenseModal } from '../components/pos/ExpenseModal';
import { GstReportModal } from '../components/reports/GstReportModal';
import { BatchExpiryWarningModal } from '../components/pos/BatchExpiryWarningModal';
import { CropCompendiumModal } from '../components/calendar/CropCompendiumModal';
import { CompletedSale } from '../lib/receipt';
import { formatInvoiceNumber } from '../lib/settings';
import { SettlementModal } from '../components/ledger/SettlementModal';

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
  const [selectedCustomerForPayment, setSelectedCustomerForPayment] = useState<Customer | null>(null);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isGstModalOpen, setIsGstModalOpen] = useState(false);
  const [isExpiryWatchOpen, setIsExpiryWatchOpen] = useState(false);
  const [isCompendiumOpen, setIsCompendiumOpen] = useState(false);

  // 24-Hour Edit Authorization modal state
  const [selectedOrderForEdit, setSelectedOrderForEdit] = useState<Order | null>(null);
  const [editOwnerPin, setEditOwnerPin] = useState('');
  const [editPinError, setEditPinError] = useState(false);


  // Live IST Clock
  const [_currentTime, set_currentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      set_currentTime(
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
    if (!verifyOwnerMasterPin(editOwnerPin, role === 'owner')) {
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
    } catch (err: any) {
      console.error('Failed to load bill for editing:', err);
      alert(err?.message ? `Failed to load bill into cart: ${err.message}` : 'Unable to restore this transaction to the active cart. Please verify the bill items in the POS ledger.');
    }
  };

  return (

    <div className="space-y-5 pb-6 animate-in fade-in duration-200">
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

      {/* ROLE-ADAPTIVE ACTION COCKPIT */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
            {role === 'staff'
              ? 'Cashier Quick Desk'
              : role === 'field'
              ? 'Field Agent Operations Hub'
              : role === 'manager'
              ? 'Manager Operational Control'
              : 'Owner Executive Cockpit'}
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 uppercase">
            {role?.toUpperCase()} MODE
          </span>
        </div>

        {/* CASHIER COCKPIT (Staff) */}
        {role === 'staff' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => navigate('/pos')}
              className="p-4 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-2 shadow-xs">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-sm text-emerald-950">Fast POS Billing</p>
                <p className="text-[10px] text-emerald-700">Barcode scanner & quick sale</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/ledger')}
              className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center mb-2">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-amber-700">Customer Khata</p>
                <p className="text-[10px] text-slate-500">Collect payment & check udhar</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsReturnModalOpen(true)}
              className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center mb-2">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-amber-700">Sale Return</p>
                <p className="text-[10px] text-slate-500">Restock bottle & issue refund</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsCompendiumOpen(true)}
              className="p-4 bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center mb-2 shadow-xs">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-emerald-950">Crop Encyclopedia</p>
                <p className="text-[10px] text-emerald-700">Fruits, vegetables & cures</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/products')}
              className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-800 flex items-center justify-center mb-2">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-sky-700">Catalog & Stock Check</p>
                <p className="text-[10px] text-slate-500">Search chemical prices & batches</p>
              </div>
            </button>
          </div>
        )}

        {/* FIELD AGENT COCKPIT (Field) */}
        {role === 'field' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => navigate('/field-sales')}
              className="p-4 bg-emerald-600 text-white rounded-2xl text-left shadow-md shadow-emerald-950/20 transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-2">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-extrabold text-sm text-white">Book Orchard Order</p>
                <p className="text-[10px] text-emerald-100">Offline farm visit booking</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/help-desk')}
              className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-800 flex items-center justify-center mb-2">
                <LifeBuoy className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-rose-700">Scab Advisory & Tickets</p>
                <p className="text-[10px] text-slate-500">Record leaf spot & infestation</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/delivery')}
              className="p-4 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-800 flex items-center justify-center mb-2">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-indigo-700">Delivery Dispatches</p>
                <p className="text-[10px] text-slate-500">Kotkhai, Rohru & Narkanda routes</p>
              </div>
            </button>
          </div>
        )}

        {/* MANAGER & OWNER FULL OPERATIONS HUB */}
        {(role === 'manager' || role === 'owner') && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <button
              type="button"
              onClick={() => navigate('/purchases')}
              className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center mb-2">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-blue-700">Inward Bills</p>
                <p className="text-[10px] text-slate-500">AI OCR Invoice Inward</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/suppliers')}
              className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-800 flex items-center justify-center mb-2">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-rose-700">Suppliers</p>
                <p className="text-[10px] text-slate-500">Bayer & Syngenta Payables</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/purchase-planning')}
              className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center mb-2">
                <ClipboardList className="w-4 h-4" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-amber-700">Auto Reorder</p>
                <p className="text-[10px] text-slate-500">Supplier Indents & PO</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/warehouse')}
              className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-800 flex items-center justify-center mb-2">
                <WarehouseIcon className="w-4 h-4" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-sky-700">Godowns</p>
                <p className="text-[10px] text-slate-500">Multi-Depot Transfers</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/bi-analytics')}
              className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
            >
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-800 flex items-center justify-center mb-2">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900 group-hover:text-purple-700">BI Analytics</p>
                <p className="text-[10px] text-slate-500">Seasonal Curves & Peaks</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsCompendiumOpen(true)}
              className="p-3.5 bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-300/80 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center mb-2 shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="font-extrabold text-xs text-emerald-950">Crop Compendium</p>
                <p className="text-[10px] text-emerald-700">Botanicals, pests & cures</p>
              </div>
            </button>

            {role === 'owner' ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/audit')}
                  className="p-3.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-300 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center mb-2 shadow-xs">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-extrabold text-xs text-amber-950">Owner Audit</p>
                    <p className="text-[10px] text-amber-800">Net Margins & Landed Cost</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/settings')}
                  className="p-3.5 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-300 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center mb-2 shadow-xs">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-extrabold text-xs text-emerald-950">Manage Staff</p>
                    <p className="text-[10px] text-emerald-800">Roles, Access & Passwords</p>
                  </div>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsGstModalOpen(true)}
                className="p-3.5 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-2xl text-left shadow-xs transition-all active:scale-98 group flex flex-col justify-between"
              >
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center mb-2">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-extrabold text-xs text-slate-900 group-hover:text-teal-700">GST / CA Export</p>
                  <p className="text-[10px] text-slate-500">GSTR-1 Tax Reports</p>
                </div>
              </button>
            )}
          </div>
        )}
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
                  className="bg-white p-4 border border-slate-200 rounded-xl mb-3 shadow-xs space-y-3 m-3"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900 text-sm">{cust ? cust.name : 'Walk-in Customer'}</p>
                        {isVoided && (
                          <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 font-bold text-[9px]">VOIDED</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        {order.payment_mode === 'KHATA' ? 'Sales Invoice' : 'Received Payment'} #{formatInvoiceNumber(order.invoice_no || (order.client_order_id ? order.client_order_id.substring(0, 4) : '0000'))}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {new Date(order.created_at || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        {order.payment_mode === 'KHATA' && <span className="text-rose-500 ml-1 font-semibold">• Unpaid</span>}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className={`font-bold text-sm ${isVoided ? 'text-rose-600 line-through' : 'text-slate-900'}`}>{formatINR(order.net_amount)}</p>
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${order.payment_mode === 'KHATA' ? 'bg-rose-400 text-white' : 'text-slate-500 bg-slate-100'}`}>
                        {order.payment_mode === 'KHATA' ? 'Unpaid' : order.payment_mode}
                      </span>
                    </div>
                  </div>
                  
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-indigo-700">
                    {order.payment_mode === 'KHATA' && !isVoided ? (
                      <>
                        <div className="flex items-center gap-4">
                          <button type="button" onClick={() => setSelectedCustomerForPayment(customersMap[order.customer_id!] || null)} className="flex items-center gap-1 hover:text-indigo-900">
                            <span className="font-sans text-sm">₹</span> Record Manually
                          </button>
                          <button type="button" onClick={() => handleEditOrder(order)} className="flex items-center gap-1 text-slate-500 hover:text-slate-900">
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                        </div>
                        <button type="button" onClick={() => handleReprint(order)} className="flex items-center gap-1 text-teal-700 hover:text-teal-900">
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                          Share / Send
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-4">
                          {!isVoided && (
                            <button type="button" onClick={() => handleEditOrder(order)} className="flex items-center gap-1 text-slate-500 hover:text-slate-900">
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                          )}
                        </div>
                        <button type="button" onClick={() => handleReprint(order)} className="flex items-center gap-1 hover:text-indigo-900">
                          <Printer className="w-3.5 h-3.5" /> Print Receipt
                        </button>
                      </>
                    )}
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

      {/* Payment Settlement Modal */}
      <SettlementModal
        isOpen={Boolean(selectedCustomerForPayment)}
        customer={selectedCustomerForPayment}
        onClose={() => setSelectedCustomerForPayment(null)}
        onSettlementLogged={() => {
          setSelectedCustomerForPayment(null);
          loadData(); // refresh dashboard stats and list
        }}
      />

      {/* Sale Return Modal */}
      <InPosReturnModal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        onReturnCompleted={() => {
          loadData();
        }}
      />

      {/* Petty Cash Expense Modal */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onExpenseLogged={() => {
          loadData();
        }}
      />

      {/* GST Report Modal */}
      <GstReportModal
        isOpen={isGstModalOpen}
        onClose={() => setIsGstModalOpen(false)}
      />

      {/* Batch Expiry Warning Modal */}
      <BatchExpiryWarningModal
        isOpen={isExpiryWatchOpen}
        onClose={() => setIsExpiryWatchOpen(false)}
      />

      {/* Horticultural Botanical Crop Compendium Modal */}
      <CropCompendiumModal
        isOpen={isCompendiumOpen}
        onClose={() => setIsCompendiumOpen(false)}
      />
    </div>
  );
};


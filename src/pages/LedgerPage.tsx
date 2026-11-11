import React, { useEffect, useState, useMemo } from 'react';
import {
  BookOpen,
  UserPlus,
  Phone,
  MapPin,
  Search,
  Database,
  AlertTriangle,
  Receipt,
  Wallet,
  X,
  CheckCircle2,
  Building2,
  Calendar,
  Printer,
  Share2,
  PieChart,
  BarChart3,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useSync } from '../hooks/useSync';
import { searchLocalCustomers, db } from '../lib/db';
import { Customer, Order } from '../types/database';
import { formatINR, cn } from '../lib/utils';
import { CustomerStatementModal } from '../components/ledger/CustomerStatementModal';
import { SettlementModal } from '../components/ledger/SettlementModal';
import { MandiArhtiyaReportModal } from '../components/ledger/MandiArhtiyaReportModal';
import { ReceiptModal } from '../components/checkout/ReceiptModal';
import { SendReminderModal } from '../components/ledger/SendReminderModal';
import { EmptyState } from '../components/ui/EmptyState';
import { useTenant } from '../context/TenantContext';
import { CompletedSale } from '../lib/receipt';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const CREDIT_HEALTH_CONFIG = [
  { id: 'SETTLED', label: 'Zero Debt (Settled)', stroke: '#10b981', badge: 'bg-emerald-100 text-emerald-800' },
  { id: 'SAFE', label: 'Safe Debt (<50%)', stroke: '#0ea5e9', badge: 'bg-sky-100 text-sky-800' },
  { id: 'MODERATE', label: 'Moderate (50-80%)', stroke: '#f59e0b', badge: 'bg-amber-100 text-amber-800' },
  { id: 'CRITICAL', label: 'Critical / Over Limit', stroke: '#f43f5e', badge: 'bg-rose-100 text-rose-800' },
];

// Responsive SVG Customer Credit Risk Donut Chart
const CustomerCreditHealthDonut: React.FC<{
  stats: { settled: number; safe: number; moderate: number; critical: number };
  total: number;
}> = ({ stats, total }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (total === 0) return null;

  const size = 150;
  const thickness = 20;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const counts = [stats.settled, stats.safe, stats.moderate, stats.critical];
  let accumulatedLength = 0;

  const activeItem = hoveredIdx !== null ? CREDIT_HEALTH_CONFIG[hoveredIdx] : null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
          <circle cx={center} cy={center} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={thickness} />
          {CREDIT_HEALTH_CONFIG.map((item, i) => {
            const count = counts[i];
            const sliceLength = (count / total) * circumference;
            const strokeDasharray = `${sliceLength} ${circumference - sliceLength}`;
            const strokeDashoffset = -accumulatedLength;
            accumulatedLength += sliceLength;
            const isHovered = hoveredIdx === i;

            return (
              <circle
                key={item.id}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={item.stroke}
                strokeWidth={isHovered ? thickness + 4 : thickness}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="butt"
                className="transition-all duration-200 cursor-pointer"
                style={{
                  filter: isHovered ? `drop-shadow(0 0 6px ${item.stroke})` : 'none',
                  opacity: hoveredIdx !== null && !isHovered ? 0.45 : 1,
                }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
          {activeItem ? (
            <div className="animate-in fade-in zoom-in-95 duration-150">
              <span className="text-[10px] font-bold uppercase tracking-wider block text-slate-500 truncate max-w-[90px]">
                {activeItem.label.split(' ')[0]}
              </span>
              <span className="text-base font-black font-mono text-slate-900 block leading-tight">
                {counts[hoveredIdx!]}
              </span>
              <span className="text-[10px] font-bold font-mono text-emerald-600">
                {Math.round((counts[hoveredIdx!] / total) * 100)}%
              </span>
            </div>
          ) : (
            <div>
              <span className="text-lg font-black font-mono text-slate-900 block leading-tight">
                {total}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mt-0.5">
                Accounts
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 w-full text-xs">
        {CREDIT_HEALTH_CONFIG.map((item, i) => {
          const count = counts[i];
          const pct = Math.round((count / total) * 100);
          const isHovered = hoveredIdx === i;

          return (
            <div
              key={item.id}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={cn(
                'p-1.5 rounded-lg border flex items-center justify-between transition-colors cursor-pointer',
                isHovered ? 'bg-slate-100 border-slate-300' : 'bg-slate-50 border-slate-200'
              )}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.stroke }} />
                <span className="text-[11px] font-semibold text-slate-700 truncate">{item.label}</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500 ml-1">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Responsive SVG Customer Top Debts Bar Graph
const CustomerTopDebtBarGraph: React.FC<{
  topDebtors: Customer[];
}> = ({ topDebtors }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (topDebtors.length === 0) {
    return (
      <div className="h-32 flex items-center justify-center text-xs text-slate-400 border border-dashed rounded-xl">
        No active customer debts outstanding.
      </div>
    );
  }

  const maxVal = Math.max(...topDebtors.map((c) => c.current_balance || 0), 1000);
  const chartHeight = 100;
  const chartWidth = 440;
  const spacing = (chartWidth - 40) / topDebtors.length;
  const barWidth = 26;

  return (
    <div className="space-y-1.5 w-full">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${chartWidth} 150`} className="w-full h-32 select-none overflow-visible">
          {[0.33, 0.66, 1].map((ratio) => {
            const y = 115 - ratio * chartHeight;
            return (
              <line
                key={ratio}
                x1="25"
                y1={y}
                x2={chartWidth - 10}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            );
          })}

          {topDebtors.map((c, i) => {
            const val = c.current_balance || 0;
            const h = (val / maxVal) * chartHeight;
            const x = 30 + i * spacing;
            const y = 115 - h;
            const isHovered = hoveredIdx === i;

            return (
              <g
                key={c.id}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {isHovered && (
                  <rect
                    x={x - 4}
                    y={10}
                    width={barWidth + 8}
                    height={110}
                    rx="6"
                    fill="rgba(245, 158, 11, 0.1)"
                  />
                )}

                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(h, 4)}
                  rx="4"
                  fill={isHovered ? '#d97706' : '#f59e0b'}
                  style={{
                    filter: isHovered ? 'drop-shadow(0 2px 6px rgba(245, 158, 11, 0.4))' : 'none',
                  }}
                />

                <text
                  x={x + barWidth / 2}
                  y={Math.max(y - 4, 12)}
                  textAnchor="middle"
                  fontSize="7.5"
                  fontWeight="bold"
                  fill="#b45309"
                  fontFamily="monospace"
                >
                  ₹{Math.round(val / 1000)}k
                </text>

                <text
                  x={x + barWidth / 2}
                  y="132"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight={isHovered ? 'bold' : 'normal'}
                  fill={isHovered ? '#0f172a' : '#64748b'}
                  className="truncate"
                >
                  {c.name.split(' ')[0].slice(0, 7)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
        <span>* Top customer balances in ₹ Thousands</span>
        <span className="font-mono text-amber-700 font-bold">Top {topDebtors.length} Debts</span>
      </div>
    </div>
  );
};

export const LedgerPage: React.FC = () => {
  const { isSyncing } = useSync();
  const { tenant } = useTenant();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedCustomerForStatement, setSelectedCustomerForStatement] = useState<Customer | null>(null);
  const [selectedCustomerForSettlement, setSelectedCustomerForSettlement] = useState<Customer | null>(null);
  const [selectedCustomerForReminder, setSelectedCustomerForReminder] = useState<Customer | null>(null);
  const [selectedSaleForReceipt, setSelectedSaleForReceipt] = useState<CompletedSale | null>(null);
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);
  const [isMandiReportOpen, setIsMandiReportOpen] = useState(false);

  // New Customer Form State
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newVillage, setNewVillage] = useState('Theog');
  const [newOrchardName, setNewOrchardName] = useState('');
  const [newCreditLimit, setNewCreditLimit] = useState('50000');
  const [newCreditMarkupPercent, setNewCreditMarkupPercent] = useState('15');
  const [newMandiName, setNewMandiName] = useState('Parala Mandi');
  const [newArhtiyaName, setNewArhtiyaName] = useState('');
  const [isSubmittingCustomer, setIsSubmittingCustomer] = useState(false);

  // Mobile Transactions & Order states
  const [orders, setOrders] = useState<Order[]>([]);
  const [mobileTab, setMobileTab] = useState<'transactions' | 'khata'>('transactions');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY'>('ALL');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [selectedOrderForView, setSelectedOrderForView] = useState<Order | null>(null);
  const [showCreditCharts, setShowCreditCharts] = useState(false);

  // Customer Credit Health & Top Debts analytics
  const customerHealthStats = useMemo(() => {
    let settled = 0;
    let safe = 0;
    let moderate = 0;
    let critical = 0;

    customers.forEach((c) => {
      const bal = c.current_balance || 0;
      const limit = c.credit_limit || 50000;
      const ratio = limit > 0 ? bal / limit : 0;

      if (bal <= 0) {
        settled++;
      } else if (ratio <= 0.5) {
        safe++;
      } else if (ratio <= 0.8) {
        moderate++;
      } else {
        critical++;
      }
    });

    return { settled, safe, moderate, critical };
  }, [customers]);

  const topDebtors = useMemo(() => {
    return [...customers]
      .filter((c) => (c.current_balance || 0) > 0)
      .sort((a, b) => (b.current_balance || 0) - (a.current_balance || 0))
      .slice(0, 5);
  }, [customers]);

  const loadCustomers = async () => {
    try {
      const results = await searchLocalCustomers(searchQuery);
      setCustomers(results);
    } catch (err) {
      console.error('Error loading customers from Dexie:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const allOrders = await db.orders.toArray();
      setOrders(allOrders.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')));
    } catch (err) {
      console.warn('Error loading orders from Dexie:', err);
    }
  };

  const handleOpenReceiptModal = (order: Order) => {
    const cust = customers.find((c) => c.id === order.customer_id);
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
          category: 'General',
          brand: 'General',
          pack_size: 1,
          unit_measure: 'UNIT',
          retail_price: it.unit_price,
          gst_rate: it.tax_rate,
          current_stock: 10,
          batch_no: it.batch_no,
          expiry_date: '2027-12-31',
          is_active: true,
        },
      })),
      customer: cust,
    };
    setSelectedSaleForReceipt(saleObj);
  };

  useEffect(() => {
    loadCustomers();
    loadOrders();
  }, [searchQuery, isSyncing]);

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;

    setIsSubmittingCustomer(true);
    try {
      const newCustomer: Customer = {
        id: crypto.randomUUID ? crypto.randomUUID() : 'c-' + Date.now(),
        name: newName.trim(),
        phone: newPhone.trim(),
        village: newVillage.trim(),
        orchard_name: newOrchardName.trim() || null,
        credit_limit: parseFloat(newCreditLimit) || 50000,
        credit_markup_percent: parseFloat(newCreditMarkupPercent) || 15,
        current_balance: 0,
        mandi_name: newMandiName.trim() || null,
        arhtiya_name: newArhtiyaName.trim() || null,
        is_active: true,
        created_at: new Date().toISOString(),
      };

      // 1. Add to Dexie
      await db.customers.put(newCustomer);

      // 2. Add to Supabase if online
      if (isSupabaseConfigured && navigator.onLine) {
        await supabase.from('customers').insert([newCustomer]);
      }

      await loadCustomers();
      setIsNewCustomerModalOpen(false);
      setNewName('');
      setNewPhone('');
      setNewOrchardName('');
      setNewCreditLimit('50000');
      setNewCreditMarkupPercent('15');
      setNewArhtiyaName('');
    } catch (err: any) {
      console.error('Failed to create customer:', err);
      alert(err?.message ? `Failed to create customer account: ${err.message}` : 'Failed to create customer account. Please ensure the phone number is valid and unique.');
    } finally {
      setIsSubmittingCustomer(false);
    }
  };

  // Compute aggregate numbers
  const totalOutstandingCredit = customers.reduce((sum, c) => sum + (c.current_balance || 0), 0);
  const totalCreditLimit = customers.reduce((sum, c) => sum + (c.credit_limit || 0), 0);

  const filteredOrders = orders.filter((o) => {
    const cust = o.customer_id ? customers.find((c) => c.id === o.customer_id) : null;
    const custName = cust?.name || 'Walk-in Customer';
    const matchesSearch =
      !orderSearchQuery ||
      custName.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      (o.invoice_no && String(o.invoice_no).toLowerCase().includes(orderSearchQuery.toLowerCase())) ||
      (o.payment_mode && o.payment_mode.toLowerCase().includes(orderSearchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (dateFilter === 'TODAY') {
      const todayStr = new Date().toISOString().split('T')[0];
      return o.created_at?.startsWith(todayStr);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* MOBILE TRANSACTIONS VIEW (Screen 4 - md:hidden)               */}
      {/* ============================================================ */}
      <div className="md:hidden space-y-3.5 pb-28">
        {/* Top Header & Tab Switcher */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Transactions</h1>
            <p className="text-xs text-slate-500">Sales ledger & customer records</p>
          </div>
          <div className="flex bg-[#e2edf0] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setMobileTab('transactions')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                mobileTab === 'transactions'
                  ? 'bg-white text-[#0e525b] shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('khata')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                mobileTab === 'khata'
                  ? 'bg-white text-[#0e525b] shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Khata
            </button>
          </div>
        </div>

        {/* 1. ORDERS / TRANSACTIONS TAB */}
        {mobileTab === 'transactions' && (
          <div className="space-y-3">
            {/* Pill Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search transaction..."
                value={orderSearchQuery}
                onChange={(e) => setOrderSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#e2edf0] rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0e525b] shadow-xs"
              />
            </div>

            {/* Filter Pill Row (Screen 4: "All Time" with "Change" button) */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Filter:</span>
                <button
                  type="button"
                  onClick={() => setDateFilter(dateFilter === 'ALL' ? 'TODAY' : 'ALL')}
                  className="px-3 py-1 bg-white border border-[#e2edf0] rounded-full text-xs font-bold text-slate-700 flex items-center gap-1.5 shadow-xs"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#0e525b]" />
                  <span>{dateFilter === 'ALL' ? 'All Time' : 'Today Only'}</span>
                  <span className="text-[10px] text-[#0e525b] font-extrabold underline ml-1">Change</span>
                </button>
              </div>
              <span className="text-xs font-semibold text-slate-400">{filteredOrders.length} entries</span>
            </div>

            {/* List of Transaction Cards (Screen 4) */}
            <div className="space-y-2.5">
              {filteredOrders.length === 0 ? (
                <EmptyState
                  icon={Receipt}
                  title="No Transactions Found"
                  description={
                    searchQuery
                      ? 'No transactions match your current search criteria. Try a different keyword.'
                      : 'Complete sales in the POS Billing Terminal to automatically record ledger entries.'
                  }
                  actionLabel={searchQuery ? 'Clear Search' : 'Open POS Terminal'}
                  onAction={() => {
                    if (searchQuery) {
                      setSearchQuery('');
                    } else {
                      window.location.href = '/pos';
                    }
                  }}
                />
              ) : (
                filteredOrders.map((order) => {
                  const cust = order.customer_id ? customers.find((c) => c.id === order.customer_id) : null;
                  const custName = cust?.name || 'Walk-in Customer';
                  const formattedDate = order.created_at
                    ? new Date(order.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })
                    : 'Today';

                  const isKhata = order.payment_mode === 'KHATA';
                  const isPaid = order.payment_mode === 'CASH' || order.payment_mode === 'UPI';

                  return (
                    <div
                      key={order.id}
                      onClick={() => setSelectedOrderForView(order)}
                      className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs active:scale-[0.99] transition-transform cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{custName}</p>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                            <span className="font-mono text-slate-400">{order.invoice_no || '#INV'}</span>
                            <span>•</span>
                            <span>{formattedDate}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-sm font-extrabold text-slate-900 font-mono">
                            {formatINR(order.net_amount)}
                          </p>
                          <span
                            className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-full mt-1 ${
                              isPaid
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : isKhata
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-teal-50 text-teal-800 border border-teal-200'
                            }`}
                          >
                            {isPaid ? 'Paid' : isKhata ? 'Khata' : order.payment_mode}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* 2. CUSTOMERS / KHATA TAB */}
        {mobileTab === 'khata' && (
          <div className="space-y-3">
            {/* Search and Add button */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#e2edf0] rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0e525b] shadow-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => setIsMandiReportOpen(true)}
                className="p-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-2xl shadow-xs shrink-0"
                title="Mandi Arhtiya Settlement Report"
              >
                <Building2 className="w-4 h-4 text-amber-700" />
              </button>
              <button
                type="button"
                onClick={() => setIsNewCustomerModalOpen(true)}
                className="p-2.5 bg-[#0e525b] text-white rounded-2xl shadow-xs shrink-0"
                title="New Customer Account"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            </div>

            {/* Exposure KPI Banner */}
            <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Total Udhar Exposure</p>
                <p className="text-base font-black text-amber-700 font-mono">{formatINR(totalOutstandingCredit)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-slate-400">Registered</p>
                <p className="text-base font-black text-slate-800 font-mono">{customers.length} Accounts</p>
              </div>
            </div>

            {/* Mobile Visual Charts Toggle Button */}
            {customers.length > 0 && (
              <button
                type="button"
                onClick={() => setShowCreditCharts(!showCreditCharts)}
                className="w-full py-2 px-3 bg-white hover:bg-slate-50 border border-[#e2edf0] rounded-xl text-xs font-bold text-slate-700 flex items-center justify-between shadow-2xs transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <PieChart className="w-3.5 h-3.5 text-purple-600" />
                  <span>Customer Credit Risk & Top Debts Charts</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-slate-400 font-semibold">
                  <span>{showCreditCharts ? 'Hide' : 'Show'}</span>
                  {showCreditCharts ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </div>
              </button>
            )}

            {/* Mobile Collapsible Charts Container */}
            {showCreditCharts && customers.length > 0 && (
              <div className="p-3.5 bg-white border border-[#e2edf0] rounded-2xl shadow-xs space-y-4 animate-in fade-in duration-200">
                <div className="space-y-2">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <PieChart className="w-3.5 h-3.5 text-purple-600" />
                    Customer Credit Health Donut
                  </h4>
                  <CustomerCreditHealthDonut stats={customerHealthStats} total={customers.length} />
                </div>
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-amber-600" />
                    Top Customer Debtors
                  </h4>
                  <CustomerTopDebtBarGraph topDebtors={topDebtors} />
                </div>
              </div>
            )}

            {/* Customer Cards List */}
            <div className="space-y-2.5">
              {customers.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No Customers Found"
                  description={
                    searchQuery
                      ? 'No customer records match your search filter. Clear the search or create a new account.'
                      : 'No customer accounts registered yet in this store ledger.'
                  }
                  actionLabel={searchQuery ? 'Clear Search' : 'Add New Customer'}
                  onAction={() => {
                    if (searchQuery) {
                      setSearchQuery('');
                    } else {
                      setIsNewCustomerModalOpen(true);
                    }
                  }}
                />
              ) : (
                customers.map((c) => {
                  return (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm text-slate-900">{c.name}</span>
                            {c.village && (
                              <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                                {c.village}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{c.phone}</span>
                            {c.orchard_name && <span>• {c.orchard_name}</span>}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-amber-700 font-mono">
                            {formatINR(c.current_balance)}
                          </p>
                          <p className="text-[10px] text-slate-400">Limit: {formatINR(c.credit_limit)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomerForStatement(c)}
                          className="flex-1 py-1.5 text-xs font-bold border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-700 transition-colors"
                        >
                          Statement
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedCustomerForSettlement(c)}
                          className="flex-1 py-1.5 text-xs font-bold bg-teal-50 border border-teal-200 text-[#0e525b] hover:bg-teal-100 rounded-xl transition-colors"
                        >
                          Settle Udhar
                        </button>
                        {c.current_balance > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedCustomerForReminder(c)}
                            className="p-1.5 text-xs font-bold bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl transition-colors shrink-0 shadow-xs flex items-center justify-center cursor-pointer"
                            title="Send WhatsApp Payment Reminder with 1-Click UPI"
                          >
                            <Share2 className="w-4 h-4 fill-white" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* DESKTOP VIEW (hidden md:block - Preserved 100%)               */}
      {/* ============================================================ */}
      <div className="hidden md:block space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-6 h-6 text-emerald-700" />
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Customer Khata Ledger
              </h1>
              <Badge variant="success" className="gap-1 font-mono text-[10px]">
                <Database className="w-3 h-3" />
                <span>Dexie Mirrored</span>
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Seasonal spray credit, orchard limits & Arhtiya post-harvest settlement accounts.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsMandiReportOpen(true)}
              className="gap-2 border-slate-300 hover:bg-slate-100 text-slate-800"
            >
              <Building2 className="w-4 h-4 text-amber-600" />
              <span>Mandi Arhtiya Report</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsNewCustomerModalOpen(true)}
              className="gap-2 shadow-emerald-700/20"
            >
              <UserPlus className="w-4 h-4" />
              <span>New Customer Account</span>
            </Button>
          </div>
        </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Credit Exposure</span>
          <div className="flex items-center gap-1 text-xl font-black text-amber-600 font-mono">
            {formatINR(totalOutstandingCredit)}
          </div>
          <p className="text-[11px] text-slate-400">Total Udhar across registered customers</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Registered Customers</span>
          <div className="text-xl font-black text-slate-900 font-mono">
            {customers.length} Accounts
          </div>
          <p className="text-[11px] text-slate-400">Theog, Fagu, Sandhu, Narkanda, Matiana</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 font-medium">Total Extended Credit Limit</span>
          <div className="flex items-center gap-1 text-xl font-black text-slate-800 font-mono">
            {formatINR(totalCreditLimit)}
          </div>
          <p className="text-[11px] text-slate-400">Maximum seasonal borrowing cap</p>
        </div>
      </div>

      {/* Section Header with Toggle for Credit Risk Analytics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
            Customer Khata Accounts
          </h2>
          <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {customers.length} Accounts
          </span>
        </div>

        {customers.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCreditCharts(!showCreditCharts)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-2xs self-start sm:self-auto",
              showCreditCharts
                ? "bg-purple-50 text-purple-700 border-purple-200"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            )}
          >
            <PieChart className="w-3.5 h-3.5 text-purple-600" />
            <span>{showCreditCharts ? 'Hide Credit Risk Analytics' : 'View Credit Risk & Debt Charts'}</span>
            {showCreditCharts ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Expandable Customer Users Credit Risk & Debt Analytics (Donut & Bar Graph) */}
      {showCreditCharts && customers.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 animate-in fade-in duration-200">
          {/* Credit Health Donut Chart (5 Cols) */}
          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Customer Credit Health Donut
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-400">
                {customers.length} Accounts
              </span>
            </div>
            <CustomerCreditHealthDonut stats={customerHealthStats} total={customers.length} />
          </div>

          {/* Top Customer Debts Bar Graph (7 Cols) */}
          <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Top Customer Udhar Exposure (Bar Graph)
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                {formatINR(totalOutstandingCredit)} Total Exposure
              </span>
            </div>
            <CustomerTopDebtBarGraph topDebtors={topDebtors} />
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <Input
          type="text"
          placeholder="Search customer by Name, Phone Number, Village (Sandhu, Fagu...), or Orchard Name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search className="w-4 h-4 text-slate-400" />}
        />
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Village / Orchard</th>
                <th className="py-3 px-4">Mandi & Arhtiya</th>
                <th className="py-3 px-4 text-right">Credit Limit</th>
                <th className="py-3 px-4 text-right">Current Udhar</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading local Khata ledger...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-4 text-center">
                    <EmptyState
                      icon={BookOpen}
                      title="No Customers Found in Ledger"
                      description={
                        searchQuery
                          ? 'No customer accounts matched your search keyword. Clear the search to view all accounts.'
                          : 'You have not added any customer accounts to the ledger yet.'
                      }
                      actionLabel={searchQuery ? 'Clear Search' : 'Add New Customer'}
                      onAction={() => {
                        if (searchQuery) {
                          setSearchQuery('');
                        } else {
                          setIsNewCustomerModalOpen(true);
                        }
                      }}
                    />
                  </td>
                </tr>
              ) : (
                customers.map((c) => {
                  const isHighExposure = c.current_balance >= c.credit_limit * 0.8;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                        {c.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{c.phone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-slate-900 font-medium">
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          <span>{c.village}</span>
                        </div>
                        {c.orchard_name && (
                          <div className="text-[10px] text-slate-400">{c.orchard_name}</div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-800 font-medium">{c.mandi_name || '—'}</div>
                        {c.arhtiya_name && (
                          <div className="text-[10px] text-slate-500">{c.arhtiya_name}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-medium text-slate-600">
                        <div>{formatINR(c.credit_limit)}</div>
                        <div className="text-[10px] text-emerald-700 font-bold font-sans">
                          Tier: {c.credit_markup_percent ?? 15}%
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-sm">
                        <span className={c.current_balance > 0 ? 'text-amber-700 font-black' : 'text-slate-900'}>
                          {formatINR(c.current_balance)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isHighExposure ? (
                          <Badge variant="warning" className="gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Near Limit</span>
                          </Badge>
                        ) : (
                          <Badge variant="success">Active</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomerForStatement(c)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                        >
                          <Receipt className="w-3 h-3 text-slate-500" />
                          <span>Statement</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedCustomerForSettlement(c)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] inline-flex items-center gap-1 transition-colors shadow-xs"
                        >
                          <Wallet className="w-3 h-3 text-emerald-200" />
                          <span>Settle</span>
                        </button>

                        {c.current_balance > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedCustomerForReminder(c)}
                            className="px-2.5 py-1 rounded-lg bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-[11px] inline-flex items-center gap-1 transition-colors shadow-xs cursor-pointer"
                            title="Send WhatsApp Payment Reminder with 1-Click UPI"
                          >
                            <Share2 className="w-3 h-3 fill-white" />
                            <span>WhatsApp</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="py-2.5 px-4 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between items-center">
          <span>Showing {customers.length} customer accounts in IndexedDB</span>
          <span className="font-mono text-emerald-700 font-semibold">Zero Latency Khata Search</span>
        </div>
      </div>
      </div>

      {/* Mobile Transaction Detail Modal */}
      {selectedOrderForView && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">
                  {selectedOrderForView.invoice_no || 'Receipt'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {selectedOrderForView.created_at
                    ? new Date(selectedOrderForView.created_at).toLocaleString('en-IN')
                    : 'Recent Sale'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderForView(null)}
                className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3 text-xs">
              <div className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl">
                <span className="text-slate-500 font-medium">Payment Mode</span>
                <span className="font-bold text-slate-800">{selectedOrderForView.payment_mode}</span>
              </div>

              {selectedOrderForView.items && selectedOrderForView.items.length > 0 && (
                <div>
                  <p className="font-bold text-slate-700 uppercase text-[10px] tracking-wider mb-1.5">
                    Items Billed ({selectedOrderForView.items.length})
                  </p>
                  <div className="space-y-1.5 divide-y divide-slate-100">
                    {selectedOrderForView.items.map((it, idx) => (
                      <div key={idx} className="pt-1.5 flex justify-between">
                        <div>
                          <p className="font-bold text-slate-800">{it.product_name}</p>
                          <p className="text-[10px] text-slate-400">
                            {it.quantity} x {formatINR(it.unit_price)}
                          </p>
                        </div>
                        <span className="font-bold text-slate-900 font-mono">
                          {formatINR(it.total_amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 space-y-1 text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatINR(selectedOrderForView.subtotal)}</span>
                </div>
                {selectedOrderForView.discount_amount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount</span>
                    <span>-{formatINR(selectedOrderForView.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax (GST)</span>
                  <span>{formatINR(selectedOrderForView.tax_amount)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-[#0e525b] pt-1 border-t border-slate-100">
                  <span>Total Net Paid</span>
                  <span>{formatINR(selectedOrderForView.net_amount)}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const ord = selectedOrderForView;
                  setSelectedOrderForView(null);
                  handleOpenReceiptModal(ord);
                }}
                className="flex-1 py-2.5 bg-[#0e525b] hover:bg-[#093c43] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Bill of Supply & WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Statement Modal */}
      <CustomerStatementModal
        customer={selectedCustomerForStatement}
        isOpen={Boolean(selectedCustomerForStatement)}
        onClose={() => setSelectedCustomerForStatement(null)}
        onLogPayment={() => {
          setSelectedCustomerForSettlement(selectedCustomerForStatement);
          setSelectedCustomerForStatement(null);
        }}
      />

      {/* Settlement Modal */}
      <SettlementModal
        customer={selectedCustomerForSettlement}
        isOpen={Boolean(selectedCustomerForSettlement)}
        onClose={() => setSelectedCustomerForSettlement(null)}
        onSettlementLogged={() => {
          loadCustomers();
        }}
      />

      {/* Mandi Arhtiya Harvest Report Modal */}
      <MandiArhtiyaReportModal
        isOpen={isMandiReportOpen}
        onClose={() => setIsMandiReportOpen(false)}
        customers={customers}
      />

      {/* New Customer Account Modal */}
      {isNewCustomerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Add New Customer Account</h3>
              <button
                onClick={() => setIsNewCustomerModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="p-5 space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Verma"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Mobile Phone Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="e.g. 9816012345"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Village *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sandhu, Fagu, Theog"
                    value={newVillage}
                    onChange={(e) => setNewVillage(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Credit Cap (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="5000"
                    value={newCreditLimit}
                    onChange={(e) => setNewCreditLimit(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600"
                  />
                  <p className="text-[10px] text-slate-400">Maximum Khata balance allowed before counter lockout</p>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">
                  Seasonal Credit Markup Tier
                </label>
                <select
                  value={newCreditMarkupPercent}
                  onChange={(e) => setNewCreditMarkupPercent(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-emerald-600"
                >
                  <option value="10">10% — Prompt Harvest Payer (Early Clearance)</option>
                  <option value="15">15% — Standard Seasonal Credit (6-8 Months)</option>
                  <option value="20">20% — Extended / Post-Diwali Settlement</option>
                  <option value="22">22% — Long-term / High Risk Extended Credit</option>
                </select>
                <p className="text-[10px] text-slate-500">
                  Auto-applied to products at checkout when this customer is selected.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 uppercase">Orchard Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Verma Royal Apple Estate"
                  value={newOrchardName}
                  onChange={(e) => setNewOrchardName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Terminal Mandi</label>
                  <select
                    value={newMandiName}
                    onChange={(e) => setNewMandiName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                  >
                    <option value="Parala Mandi">Parala Mandi (Theog)</option>
                    <option value="Dhalli Mandi">Dhalli Mandi (Shimla)</option>
                    <option value="Solan Mandi">Solan Mandi</option>
                    <option value="Kullu Mandi">Kullu Mandi</option>
                    <option value="Azadpur Mandi">Azadpur Mandi (Delhi)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 uppercase">Arhtiya / Shop #</label>
                  <input
                    type="text"
                    placeholder="e.g. Shop #14, Hatu Fruit"
                    value={newArhtiyaName}
                    onChange={(e) => setNewArhtiyaName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingCustomer}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Create Account & Enable Khata</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Modal for Authentic Bill of Supply & WhatsApp */}
      <ReceiptModal
        sale={selectedSaleForReceipt}
        isOpen={Boolean(selectedSaleForReceipt)}
        onClose={() => setSelectedSaleForReceipt(null)}
        onNewSale={() => setSelectedSaleForReceipt(null)}
      />

      {/* WhatsApp Khata Reminder with 1-Click UPI Payment Modal */}
      <SendReminderModal
        customer={selectedCustomerForReminder}
        storeSettings={{
          store_name: tenant.business_name,
          address: tenant.store_settings.address,
          phone: tenant.store_settings.phone,
          upi_vpa: tenant.store_settings.upi_vpa,
          bank_name: tenant.store_settings.bank_name,
          bank_account_no: tenant.store_settings.bank_account_no,
          bank_ifsc: tenant.store_settings.bank_ifsc,
        }}
        isOpen={Boolean(selectedCustomerForReminder)}
        onClose={() => setSelectedCustomerForReminder(null)}
      />
    </div>
  );
};

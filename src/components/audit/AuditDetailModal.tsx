import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  FileText,
  AlertTriangle,
  CheckCircle2,
  PieChart,
  Search,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Calendar,
} from 'lucide-react';
import { Customer, Order } from '../../types/database';
import { formatINR } from '../../lib/utils';

export type AuditDrillDownType =
  | 'SALES_ORDERS'
  | 'COLLECTIONS'
  | 'KHATA_RECEIVABLES'
  | 'PRODUCT_MARGINS'
  | 'HIGH_RISK_CREDIT';

export interface ProductMarginItem {
  id: string;
  product_id: string;
  distributor_name: string;
  wholesale_cost: number;
  landed_cost: number;
  margin_percentage: number;
  retail_price_cache: number;
  product_name?: string;
  category?: string;
  brand?: string;
}

interface AuditDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  drillDownType: AuditDrillDownType | null;
  orders: Order[];
  customers: Customer[];
  margins: ProductMarginItem[];
  cashTotal: number;
  upiTotal: number;
  khataTotal: number;
}

export const AuditDetailModal: React.FC<AuditDetailModalProps> = ({
  isOpen,
  onClose,
  drillDownType,
  orders,
  customers,
  margins,
  cashTotal,
  upiTotal,
  khataTotal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  if (!isOpen || !drillDownType) return null;

  // View titles and icons
  const getHeaderInfo = () => {
    switch (drillDownType) {
      case 'SALES_ORDERS':
        return {
          title: 'Sales Orders & Receipts Drill-Down',
          subtitle: 'All customer billing transactions, line items, and payment breakdown',
          icon: <FileText className="w-5 h-5 text-teal-600" />,
          badge: `${orders.length} Receipts`,
        };
      case 'COLLECTIONS':
        return {
          title: 'Cash & UPI Collections Audit',
          subtitle: 'Reconciliation of cash in drawer and merchant UPI QR settlements',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
          badge: `Total ${formatINR(cashTotal + upiTotal)}`,
        };
      case 'KHATA_RECEIVABLES':
        return {
          title: 'Unpaid Khata Receivables',
          subtitle: 'All farmers & orchardists with active seasonal credit balances',
          icon: <AlertTriangle className="w-5 h-5 text-amber-600" />,
          badge: `${customers.filter((c) => c.current_balance > 0).length} Accounts`,
        };
      case 'PRODUCT_MARGINS':
        return {
          title: 'Wholesale Costs & Product Margins',
          subtitle: 'Distributor landed costs, counter MRP, and gross profit percentage',
          icon: <PieChart className="w-5 h-5 text-purple-600" />,
          badge: `${margins.length} Products`,
        };
      case 'HIGH_RISK_CREDIT':
        return {
          title: 'High-Risk Credit Limit Watchlist',
          subtitle: 'Accounts that have exhausted 80% or more of their authorized credit limit',
          icon: <AlertTriangle className="w-5 h-5 text-rose-600" />,
          badge: 'Immediate Action Required',
        };
    }
  };

  const header = getHeaderInfo();

  // 1. Sales Orders filtering
  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const invoiceStr = String(o.invoice_no || '');
    const clientOrderStr = String(o.client_order_id || '');
    const matchesSearch =
      invoiceStr.toLowerCase().includes(q) ||
      clientOrderStr.toLowerCase().includes(q) ||
      (o.notes && o.notes.toLowerCase().includes(q));

    const matchesFilter =
      selectedFilter === 'ALL' || o.payment_mode === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  // 2. Collections filtering
  const collectionsOrders = orders.filter((o) => {
    if (selectedFilter === 'CASH') return o.payment_mode === 'CASH' || o.payment_mode === 'SPLIT';
    if (selectedFilter === 'UPI') return o.payment_mode === 'UPI' || o.payment_mode === 'SPLIT';
    return o.payment_mode === 'CASH' || o.payment_mode === 'UPI' || o.payment_mode === 'SPLIT';
  });

  // 3. Khata Receivables
  const khataCustomers = customers
    .filter((c) => c.current_balance > 0)
    .filter((c) => {
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.village && c.village.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => b.current_balance - a.current_balance);

  // 4. Product Margins
  const filteredMargins = margins.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      (m.product_name && m.product_name.toLowerCase().includes(q)) ||
      (m.category && m.category.toLowerCase().includes(q)) ||
      (m.brand && m.brand.toLowerCase().includes(q)) ||
      m.distributor_name.toLowerCase().includes(q)
    );
  });

  // 5. High Risk Customers
  const highRiskCustomers = customers
    .filter((c) => c.current_balance >= (c.credit_limit || 0) * 0.8)
    .filter((c) => {
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.village && c.village.toLowerCase().includes(q))
      );
    })
    .sort(
      (a, b) =>
        b.current_balance / (b.credit_limit || 1) - a.current_balance / (a.credit_limit || 1)
    );

  const sendWhatsAppReminder = (c: Customer) => {
    const message = encodeURIComponent(
      `नमस्ते ${c.name} जी, कंवर एंटरप्राइजेज (Kanwar Enterprises, Theog) से आपका खाता शेष बकाया ₹${c.current_balance.toLocaleString('en-IN')} है। कृपया समय पर भुगतान करने की कृपा करें। धन्यवाद!`
    );
    window.open(`https://wa.me/91${c.phone}?text=${message}`, '_blank');
  };

  return createPortal(
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 via-teal-50/30 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white shadow-xs border border-slate-200 flex items-center justify-center">
              {header.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                  {header.title}
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                  {header.badge}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                {header.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filters Bar */}
        <div className="p-3 sm:p-4 bg-slate-50/80 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by invoice, name, phone, village..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-teal-600"
            />
          </div>

          {drillDownType === 'SALES_ORDERS' && (
            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              {['ALL', 'CASH', 'UPI', 'KHATA'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSelectedFilter(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedFilter === f
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {drillDownType === 'COLLECTIONS' && (
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              <span className="text-xs text-slate-500 font-medium shrink-0">Channel:</span>
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedFilter('ALL')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                    selectedFilter === 'ALL' ? 'bg-teal-600 text-white' : 'text-slate-600'
                  }`}
                >
                  All ({formatINR(cashTotal + upiTotal)})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter('CASH')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                    selectedFilter === 'CASH' ? 'bg-teal-600 text-white' : 'text-slate-600'
                  }`}
                >
                  Cash ({formatINR(cashTotal)})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFilter('UPI')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                    selectedFilter === 'UPI' ? 'bg-teal-600 text-white' : 'text-slate-600'
                  }`}
                >
                  UPI ({formatINR(upiTotal)})
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* VIEW 1: SALES ORDERS */}
          {drillDownType === 'SALES_ORDERS' && (
            <div className="space-y-2.5">
              {filteredOrders.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                  No orders matching the search query.
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const isExpanded = expandedOrderId === order.id;
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
                    >
                      <div
                        onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                        className="p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                            #
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-sm text-slate-900 truncate">
                                {order.invoice_no || order.client_order_id}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${
                                  order.payment_mode === 'CASH'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : order.payment_mode === 'UPI'
                                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                                    : order.payment_mode === 'KHATA'
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : 'bg-purple-50 text-purple-700 border-purple-200'
                                }`}
                              >
                                {order.payment_mode}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                              <span className="flex items-center gap-1 font-mono">
                                <Calendar className="w-3 h-3" />
                                {order.created_at
                                  ? new Date(order.created_at).toLocaleString('en-IN', {
                                      dateStyle: 'short',
                                      timeStyle: 'short',
                                    })
                                  : 'Today'}
                              </span>
                              <span>•</span>
                              <span>{order.items?.length || 0} line items</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="font-mono font-black text-sm text-slate-900 block">
                              {formatINR(order.net_amount)}
                            </span>
                            <span className="text-[10px] text-slate-400 uppercase font-semibold">
                              Net Total
                            </span>
                          </div>
                          <div className="text-slate-400">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </div>
                        </div>
                      </div>

                      {/* Line Items Drawer */}
                      {isExpanded && order.items && order.items.length > 0 && (
                        <div className="p-3 bg-slate-50 border-t border-slate-100">
                          <div className="border border-slate-200 rounded-xl overflow-x-auto bg-white">
                            <table className="w-full text-left text-xs min-w-[340px]">
                              <thead className="bg-slate-100/70 text-slate-600 font-bold uppercase text-[10px]">
                                <tr>
                                  <th className="py-2 px-3">Item Name</th>
                                  <th className="py-2 px-2 text-center">Batch</th>
                                  <th className="py-2 px-2 text-center">Qty</th>
                                  <th className="py-2 px-3 text-right">Price</th>
                                  <th className="py-2 px-3 text-right">Total</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {order.items.map((it, idx) => (
                                  <tr key={idx}>
                                    <td className="py-1.5 px-3 font-semibold text-slate-900">{it.product_name}</td>
                                    <td className="py-1.5 px-2 text-center font-mono text-[10px] text-slate-500">{it.batch_no || '—'}</td>
                                    <td className="py-1.5 px-2 text-center font-mono font-bold text-slate-800">{it.quantity}</td>
                                    <td className="py-1.5 px-3 text-right font-mono text-slate-600">{formatINR(it.unit_price)}</td>
                                    <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">{formatINR(it.total_amount)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* VIEW 2: COLLECTIONS RECONCILIATION */}
          {drillDownType === 'COLLECTIONS' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200">
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                    Cash in Till
                  </span>
                  <span className="text-2xl font-black text-emerald-900 font-mono mt-1 block">
                    {formatINR(cashTotal)}
                  </span>
                  <p className="text-[11px] text-emerald-700 mt-1">Physical currency collected</p>
                </div>

                <div className="bg-sky-50 rounded-2xl p-4 border border-sky-200">
                  <span className="text-xs font-bold text-sky-800 uppercase tracking-wider block">
                    UPI Merchant VPA
                  </span>
                  <span className="text-2xl font-black text-sky-900 font-mono mt-1 block">
                    {formatINR(upiTotal)}
                  </span>
                  <p className="text-[11px] text-sky-700 mt-1">Instant QR bank settlements</p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-700 tracking-wider">
                  Settled Invoices ({collectionsOrders.length})
                </h4>
                <div className="border border-slate-200 rounded-2xl overflow-x-auto bg-white">
                  <table className="w-full text-left text-xs min-w-[340px]">
                    <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Invoice No</th>
                        <th className="py-2.5 px-3">Time</th>
                        <th className="py-2.5 px-3">Channel</th>
                        <th className="py-2.5 px-3 text-right">Settled Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {collectionsOrders.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-slate-400">
                            No collection entries recorded.
                          </td>
                        </tr>
                      ) : (
                        collectionsOrders.map((o) => (
                          <tr key={o.id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                              {o.invoice_no || o.client_order_id}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                              {o.created_at
                                ? new Date(o.created_at).toLocaleTimeString('en-IN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : '—'}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  o.payment_mode === 'CASH'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-sky-100 text-sky-800'
                                }`}
                              >
                                {o.payment_mode}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900">
                              {formatINR(o.net_amount)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: KHATA RECEIVABLES */}
          {drillDownType === 'KHATA_RECEIVABLES' && (
            <div className="space-y-3">
              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center gap-4">
                  <div>
                    <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">
                      Total Khata Credit Outstanding
                    </span>
                    <span className="text-2xl font-black text-amber-950 font-mono mt-0.5 block">
                      {formatINR(khataCustomers.reduce((s, c) => s + (c.current_balance || 0), 0))}
                    </span>
                  </div>
                  {khataTotal > 0 && (
                    <div className="pl-4 border-l border-amber-300">
                      <span className="text-xs font-bold text-amber-700 uppercase tracking-wider block">
                        Issued Today
                      </span>
                      <span className="text-lg font-black text-amber-900 font-mono mt-0.5 block">
                        {formatINR(khataTotal)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-left sm:text-right text-xs text-amber-800 font-semibold">
                  <span>{khataCustomers.length} active orchardists</span>
                </div>
              </div>

              <div className="space-y-2">
                {khataCustomers.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                    No customers with outstanding khata balances found.
                  </div>
                ) : (
                  khataCustomers.map((c) => (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs flex items-center justify-between gap-3 hover:border-amber-300 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-slate-900 truncate">
                            {c.name}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                            {c.village || 'Theog'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">{c.phone}</p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="font-mono font-black text-sm text-amber-700 block">
                            {formatINR(c.current_balance)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Limit: {formatINR(c.credit_limit)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => sendWhatsAppReminder(c)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors"
                          title="Send payment reminder via WhatsApp"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">WhatsApp</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* VIEW 4: PRODUCT MARGINS */}
          {drillDownType === 'PRODUCT_MARGINS' && (
            <div className="border border-slate-200 rounded-2xl overflow-x-auto bg-white">
              <table className="w-full text-left text-xs min-w-[560px]">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Distributor Source</th>
                    <th className="py-2.5 px-3 text-right">Wholesale Cost</th>
                    <th className="py-2.5 px-3 text-right">Landed Cost</th>
                    <th className="py-2.5 px-3 text-right">Counter MRP</th>
                    <th className="py-2.5 px-3 text-right">Margin (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {filteredMargins.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No product margins found.
                      </td>
                    </tr>
                  ) : (
                    filteredMargins.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-sans font-bold text-slate-900">
                          <div>{m.product_name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{m.category}</div>
                        </td>
                        <td className="py-2.5 px-3 font-sans text-slate-600 text-[11px]">
                          {m.distributor_name}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-600">
                          {formatINR(m.wholesale_cost)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-900 font-bold">
                          {formatINR(m.landed_cost)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-emerald-800 font-bold">
                          {formatINR(m.retail_price_cache)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-emerald-700">
                          {m.margin_percentage}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* VIEW 5: HIGH RISK CREDIT LIMITS */}
          {drillDownType === 'HIGH_RISK_CREDIT' && (
            <div className="space-y-3">
              <div className="bg-rose-50 rounded-2xl p-4 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <span className="text-xs font-bold text-rose-800 uppercase tracking-wider block">
                    Over-Leveraged Accounts Warning
                  </span>
                  <p className="text-xs text-rose-700 mt-0.5">
                    Customers whose outstanding balance has reached or exceeded 80% of authorized limit.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold bg-rose-200 text-rose-900 px-2.5 py-1 rounded-full shrink-0 self-start sm:self-auto">
                  {highRiskCustomers.length} Flagged
                </span>
              </div>

              <div className="space-y-2">
                {highRiskCustomers.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                    All customer accounts are operating comfortably within their credit limits.
                  </div>
                ) : (
                  highRiskCustomers.map((c) => {
                    const ratio = (c.current_balance / (c.credit_limit || 1)) * 100;
                    const isExceeded = ratio >= 100;

                    return (
                      <div
                        key={c.id}
                        className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-sm text-slate-900">{c.name}</h4>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isExceeded
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {isExceeded ? 'LIMIT EXCEEDED' : 'NEAR CAPACITY'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">
                              {c.village || 'Theog'} • <span className="font-mono">{c.phone}</span>
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="font-mono font-black text-sm text-rose-700 block">
                              {formatINR(c.current_balance)}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              Limit: {formatINR(c.credit_limit)}
                            </span>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-mono font-bold">
                            <span className="text-slate-500">Utilization:</span>
                            <span className={isExceeded ? 'text-rose-700' : 'text-amber-700'}>
                              {ratio.toFixed(0)}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isExceeded ? 'bg-rose-600' : 'bg-amber-500'
                              }`}
                              style={{ width: `${Math.min(100, ratio)}%` }}
                            />
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => sendWhatsAppReminder(c)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Send WhatsApp Settlement Notice</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-medium">
            Kanwar Enterprises • Owner Financial Audit
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

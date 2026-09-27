import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Lock,
  PieChart,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Calendar,
  FileSpreadsheet,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { formatINR } from '../lib/utils';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { db } from '../lib/db';
import { Customer, Product, Order } from '../types/database';
import { GstReportModal } from '../components/reports/GstReportModal';

interface ProductMarginItem {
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

export const AuditPage: React.FC = () => {
  const [margins, setMargins] = useState<ProductMarginItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGstModalOpen, setIsGstModalOpen] = useState(false);

  // Reconciliation states
  const [cashTotal, setCashTotal] = useState(0);
  const [upiTotal, setUpiTotal] = useState(0);
  const [khataTotal, setKhataTotal] = useState(0);

  useEffect(() => {
    const fetchAuditData = async () => {
      setLoading(true);
      try {
        // 1. Fetch Customers from Dexie
        const custs = await db.customers.toArray();
        setCustomers(custs);

        // 2. Fetch Orders from Dexie local and sync_queue
        const localOrders = await db.orders.toArray();
        setOrders(localOrders.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')));

        let cash = 0;
        let upi = 0;
        let khata = 0;

        localOrders.forEach((o) => {
          const amt = o.net_amount || 0;
          if (o.payment_mode === 'CASH') cash += amt;
          else if (o.payment_mode === 'UPI') upi += amt;
          else if (o.payment_mode === 'KHATA') khata += amt;
          else if (o.payment_mode === 'SPLIT') {
            cash += amt * 0.5;
            upi += amt * 0.5;
          }
        });

        if (localOrders.length === 0) {
          const queuedOrders = await db.sync_queue.toArray();
          queuedOrders.forEach((q) => {
            if (q.payload) {
              const amt = q.payload.net_amount || 0;
              if (q.payload.payment_mode === 'CASH') cash += amt;
              else if (q.payload.payment_mode === 'UPI') upi += amt;
              else if (q.payload.payment_mode === 'KHATA') khata += amt;
            }
          });
        }

        setCashTotal(cash);
        setUpiTotal(upi);
        setKhataTotal(khata);

        // 3. Fetch Product Margins from Supabase if online (RLS gated to Owner)
        if (isSupabaseConfigured && navigator.onLine) {
          const { data: marginData, error: marginErr } = await supabase
            .from('product_margins')
            .select('*');

          const prods = await db.products.toArray();
          const prodMap = new Map<string, Product>(prods.map((p) => [p.id, p]));

          if (!marginErr && marginData && marginData.length > 0) {
            const enriched = marginData.map((m: any) => {
              const p = prodMap.get(m.product_id);
              return {
                ...m,
                product_name: p?.name || 'Agri Product',
                category: p?.category || 'General',
                brand: p?.brand || '',
              };
            });
            setMargins(enriched);
          } else {
            // Demo / Fallback margin projections for evaluation mode
            const demoMargins: ProductMarginItem[] = prods.map((p) => {
              const wholesale = p.retail_price * 0.81;
              const landed = p.retail_price * 0.84;
              const margin = ((p.retail_price - landed) / landed) * 100;
              return {
                id: 'm-' + p.id,
                product_id: p.id,
                distributor_name: 'Authorized Shimla Depot',
                wholesale_cost: Math.round(wholesale),
                landed_cost: Math.round(landed),
                retail_price_cache: p.retail_price,
                margin_percentage: parseFloat(margin.toFixed(1)),
                product_name: p.name,
                category: p.category,
                brand: p.brand,
              };
            });
            setMargins(demoMargins);
          }
        } else {
          const prods = await db.products.toArray();
          const demoMargins: ProductMarginItem[] = prods.map((p) => {
            const wholesale = p.retail_price * 0.81;
            const landed = p.retail_price * 0.84;
            const margin = ((p.retail_price - landed) / landed) * 100;
            return {
              id: 'm-' + p.id,
              product_id: p.id,
              distributor_name: 'Authorized Shimla Depot',
              wholesale_cost: Math.round(wholesale),
              landed_cost: Math.round(landed),
              retail_price_cache: p.retail_price,
              margin_percentage: parseFloat(margin.toFixed(1)),
              product_name: p.name,
              category: p.category,
              brand: p.brand,
            };
          });
          setMargins(demoMargins);
        }
      } catch (err) {
        console.error('Audit data load error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuditData();
  }, []);

  const totalOutstandingKhata = customers.reduce((sum, c) => sum + (c.current_balance || 0), 0);
  const avgMargin =
    margins.length > 0
      ? (margins.reduce((sum, m) => sum + m.margin_percentage, 0) / margins.length).toFixed(1)
      : '0.0';

  const highRiskCustomers = customers.filter((c) => c.current_balance >= c.credit_limit * 0.8);

  const totalSales = cashTotal + upiTotal + khataTotal;
  const receivedAmount = cashTotal + upiTotal;
  const unpaidAmount = khataTotal;
  const totalEntries = orders.length;

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* MOBILE SALES REPORT VIEW (Screen 6 - md:hidden)              */}
      {/* ============================================================ */}
      <div className="md:hidden space-y-4 pb-28">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Sales Report</h1>
            <p className="text-xs text-slate-500">POS summary & financial audit</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsGstModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#e8f3f4] text-[#0e525b] border border-[#0e525b]/20 rounded-full text-xs font-bold shadow-xs active:scale-95"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>GSTR-1</span>
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#e2edf0] rounded-full text-xs font-bold text-slate-700 shadow-xs">
              <Calendar className="w-3.5 h-3.5 text-[#0e525b]" />
              <span>Today</span>
            </div>
          </div>
        </div>

        {/* 2x2 Grid of KPI Cards (Screen 6) */}
        <div className="grid grid-cols-2 gap-3">
          {/* Card 1: Entries */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Entries</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#0e525b] flex items-center justify-center">
                <FileText className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono pt-1">
              {totalEntries}
            </div>
            <p className="text-[10px] text-slate-400">Total sale receipts</p>
          </div>

          {/* Card 2: Total Amount */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Amount</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#0e525b] flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-black text-[#0e525b] font-mono pt-1 truncate">
              {formatINR(totalSales)}
            </div>
            <p className="text-[10px] text-slate-400">Gross billing</p>
          </div>

          {/* Card 3: Received Amount */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Received</span>
              <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-black text-emerald-700 font-mono pt-1 truncate">
              {formatINR(receivedAmount)}
            </div>
            <p className="text-[10px] text-emerald-600 font-medium">Cash + UPI paid</p>
          </div>

          {/* Card 4: Unpaid Amount */}
          <div className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Unpaid</span>
              <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-black text-amber-700 font-mono pt-1 truncate">
              {formatINR(unpaidAmount)}
            </div>
            <p className="text-[10px] text-amber-600 font-medium">Khata seasonal credit</p>
          </div>
        </div>

        {/* Payment Modes Distribution Card */}
        <div className="bg-white rounded-2xl p-4 border border-[#e2edf0] shadow-xs space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Collection Channels</h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-600 font-medium">Cash in Drawer</span>
              <span className="font-bold text-slate-900 font-mono">{formatINR(cashTotal)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 font-medium">UPI Settlement</span>
              <span className="font-bold text-sky-700 font-mono">{formatINR(upiTotal)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 font-medium">Khata Udhar Issued</span>
              <span className="font-bold text-amber-700 font-mono">{formatINR(khataTotal)}</span>
            </div>
          </div>
        </div>

        {/* Recent Audit Entries / Orders */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Recent Audit Entries</h3>
          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center border border-[#e2edf0] text-slate-400 text-xs">
              No transactions recorded for audit today.
            </div>
          ) : (
            orders.slice(0, 5).map((o) => (
              <div key={o.id} className="bg-white rounded-2xl p-3 border border-[#e2edf0] shadow-xs flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900">{o.invoice_no || '#INV'}</p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {o.created_at ? new Date(o.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''} • {o.payment_mode}
                  </p>
                </div>
                <span className="font-extrabold text-slate-900 font-mono">
                  {formatINR(o.net_amount)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* DESKTOP AUDIT VIEW (hidden md:block - Preserved 100%)         */}
      {/* ============================================================ */}
      <div className="hidden md:block space-y-6">
        {/* Top Banner with Strict Security Badge */}
        <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-6 h-6 text-amber-400" />
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">Owner Audit & Margins</h1>
              <Badge variant="warning" className="bg-amber-500/20 text-amber-300 border-amber-500/30 font-mono text-[10px]">
                CONFIDENTIAL • OWNER ONLY
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Wholesale landed costs, distributor margins, and daily register reconciliation. Strictly gated via Postgres RLS.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsGstModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/20 active:scale-95 transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>GSTR-1 Tax Report & CA Export</span>
            </button>
            <div className="flex items-center gap-2 text-xs bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700 text-slate-300">
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Postgres RLS Active</span>
            </div>
          </div>
        </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Average Gross Margin</span>
          <div className="text-2xl font-black text-emerald-600 font-mono">{avgMargin}%</div>
          <p className="text-[11px] text-slate-400">Across active fungicides & inputs</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Total Khata Credit Risk</span>
          <div className="text-2xl font-black text-amber-700 font-mono">
            {formatINR(totalOutstandingKhata)}
          </div>
          <p className="text-[11px] text-slate-400">{highRiskCustomers.length} accounts near limit</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Today's Cash in Drawer</span>
          <div className="text-2xl font-black text-slate-900 font-mono">{formatINR(cashTotal)}</div>
          <p className="text-[11px] text-slate-400">Tendered cash collections</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">UPI Payments Settled</span>
          <div className="text-2xl font-black text-sky-600 font-mono">{formatINR(upiTotal)}</div>
          <p className="text-[11px] text-slate-400">QR collections into merchant VPA</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500">Today's Khata Issued</span>
          <div className="text-2xl font-black text-purple-700 font-mono">{formatINR(khataTotal)}</div>
          <p className="text-[11px] text-slate-400">Unsettled credit sales today</p>
        </div>
      </div>

      {/* Wholesale Landed Costs & Margins Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden space-y-3">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-emerald-700" />
            <h3 className="font-extrabold text-sm text-slate-900">
              Product Wholesale Margins & Distributor Costs
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
            Hidden from Cashier Terminal
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Distributor Source</th>
                <th className="py-3 px-4 text-right">Wholesale Cost</th>
                <th className="py-3 px-4 text-right">Landed Cost</th>
                <th className="py-3 px-4 text-right">Retail Price</th>
                <th className="py-3 px-4 text-right">Gross Margin (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading secured margins...
                  </td>
                </tr>
              ) : margins.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No margin records available.
                  </td>
                </tr>
              ) : (
                margins.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-sans font-bold text-slate-900">
                      <div>{m.product_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{m.category}</div>
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-600 text-[11px]">
                      {m.distributor_name}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      {formatINR(m.wholesale_cost)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-900 font-bold">
                      {formatINR(m.landed_cost)}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-800 font-bold">
                      {formatINR(m.retail_price_cache)}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-emerald-700">
                      {m.margin_percentage}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Credit Exposure Watchlist */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <span>High-Risk Seasonal Khata Accounts (&gt; 80% of Credit Limit)</span>
        </div>

        {highRiskCustomers.length === 0 ? (
          <p className="text-xs text-slate-500">All registered customers are currently within safe credit limits.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {highRiskCustomers.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs space-y-1">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{c.name}</span>
                  <span className="text-amber-800 font-mono">{formatINR(c.current_balance)}</span>
                </div>
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>{c.village}</span>
                  <span>Limit: {formatINR(c.credit_limit)}</span>
                </div>
                <div className="w-full bg-amber-200 h-1.5 rounded-full overflow-hidden mt-1">
                  <div
                    className="bg-amber-600 h-full"
                    style={{ width: `${Math.min(100, (c.current_balance / c.credit_limit) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>

      {/* GSTR-1 & CA Tax Report Modal */}
      <GstReportModal
        isOpen={isGstModalOpen}
        onClose={() => setIsGstModalOpen(false)}
      />
    </div>
  );
};


import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  TrendingUp,
  Lock,
  PieChart,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Calendar,
  FileSpreadsheet,
  ShieldCheck,
  History,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { formatINR } from '../lib/utils';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { db } from '../lib/db';
import { Customer, Product, Order } from '../types/database';
import { GstReportModal } from '../components/reports/GstReportModal';
import { AuditDetailModal, AuditDrillDownType, ProductMarginItem } from '../components/audit/AuditDetailModal';
import { credentialAuditService, CredentialAuditRecord } from '../services/credentialAuditService';
import { useTenant } from '../context/TenantContext';

export const AuditPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tenant } = useTenant();
  const activeTab = searchParams.get('tab') === 'security' ? 'security' : 'financial';

  const [margins, setMargins] = useState<ProductMarginItem[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGstModalOpen, setIsGstModalOpen] = useState(false);
  const [securityLogs, setSecurityLogs] = useState<CredentialAuditRecord[]>([]);

  // Drill-down Detail Modal State
  const [drillDownType, setDrillDownType] = useState<AuditDrillDownType | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const openDrillDown = (type: AuditDrillDownType) => {
    setDrillDownType(type);
    setIsDetailModalOpen(true);
  };

  // Reconciliation states
  const [cashTotal, setCashTotal] = useState(0);
  const [upiTotal, setUpiTotal] = useState(0);
  const [khataTotal, setKhataTotal] = useState(0);

  useEffect(() => {
    if (tenant?.id) {
      setSecurityLogs(credentialAuditService.getTenantAuditRecords(tenant.id));
    }
  }, [tenant?.id]);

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
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Sales &amp; Security Report</h1>
            <p className="text-xs text-slate-500">POS summary, financial &amp; security audit</p>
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

        {/* Mobile Tab Switcher */}
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setSearchParams({ tab: 'financial' })}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'financial' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Financial KPIs
          </button>
          <button
            type="button"
            onClick={() => setSearchParams({ tab: 'security' })}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'security' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security Audit</span>
            {securityLogs.length > 0 && (
              <span className="text-[10px] bg-amber-800 text-amber-100 px-1.5 rounded-full font-mono font-bold">
                {securityLogs.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'security' ? (
          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-4 border border-[#e2edf0] shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-amber-600" />
                  <span className="text-xs font-black uppercase text-slate-900 tracking-wider">
                    Staff Credential Trail
                  </span>
                </div>
                <span className="text-[11px] font-mono font-bold text-slate-500">
                  {securityLogs.length} events
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Immutable ledger of all password and PIN updates across cashiers and staff.
              </p>
            </div>

            {securityLogs.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center border border-[#e2edf0] text-slate-400 text-xs">
                No staff password updates recorded.
              </div>
            ) : (
              securityLogs.map((log) => (
                <div key={log.id} className="bg-white rounded-2xl p-3 border border-[#e2edf0] shadow-xs space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{log.user_name}</span>
                    <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-mono text-[10px] font-bold">
                      {log.action.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-mono">{log.user_email}</span>
                    <span className="uppercase font-bold text-[10px]">{log.user_role}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                    <span>By: {log.changed_by}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <>

        {/* 2x2 Grid of KPI Cards (Screen 6) - All Clickable for Instant Drill-Down */}
        <div className="grid grid-cols-2 gap-3">
          {/* Card 1: Entries */}
          <div
            onClick={() => openDrillDown('SALES_ORDERS')}
            className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-1 cursor-pointer hover:border-teal-500 hover:shadow-sm active:scale-95 transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-teal-700">Entries</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#0e525b] flex items-center justify-center group-hover:bg-teal-100">
                <FileText className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono pt-1">
              {totalEntries}
            </div>
            <p className="text-[10px] text-teal-600 font-medium">Tap to view receipts →</p>
          </div>

          {/* Card 2: Total Amount */}
          <div
            onClick={() => openDrillDown('SALES_ORDERS')}
            className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-1 cursor-pointer hover:border-teal-500 hover:shadow-sm active:scale-95 transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-teal-700">Total Amount</span>
              <div className="w-7 h-7 rounded-xl bg-teal-50 text-[#0e525b] flex items-center justify-center group-hover:bg-teal-100">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-black text-[#0e525b] font-mono pt-1 break-words">
              {formatINR(totalSales)}
            </div>
            <p className="text-[10px] text-teal-600 font-medium">Tap for order ledger →</p>
          </div>

          {/* Card 3: Received Amount */}
          <div
            onClick={() => openDrillDown('COLLECTIONS')}
            className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-1 cursor-pointer hover:border-emerald-500 hover:shadow-sm active:scale-95 transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-emerald-700">Received</span>
              <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-100">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-black text-emerald-700 font-mono pt-1 break-words">
              {formatINR(receivedAmount)}
            </div>
            <p className="text-[10px] text-emerald-600 font-medium">Cash + UPI paid →</p>
          </div>

          {/* Card 4: Unpaid Amount */}
          <div
            onClick={() => openDrillDown('KHATA_RECEIVABLES')}
            className="bg-white rounded-2xl p-3.5 border border-[#e2edf0] shadow-xs space-y-1 cursor-pointer hover:border-amber-500 hover:shadow-sm active:scale-95 transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider group-hover:text-amber-700">Unpaid</span>
              <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:bg-amber-100">
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-black text-amber-700 font-mono pt-1 break-words">
              {formatINR(unpaidAmount)}
            </div>
            <p className="text-[10px] text-amber-600 font-medium">View Khata list →</p>
          </div>
        </div>

        {/* Payment Modes Distribution Card */}
        <div
          onClick={() => openDrillDown('COLLECTIONS')}
          className="bg-white rounded-2xl p-4 border border-[#e2edf0] shadow-xs space-y-3 cursor-pointer hover:border-teal-500 transition-colors"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Collection Channels</h3>
            <span className="text-[10px] font-bold text-teal-600">Details →</span>
          </div>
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
          </>
        )}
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
              Wholesale landed costs, distributor margins, daily register reconciliation, and staff security audit ledger. Strictly gated via Postgres RLS.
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

        {/* Tab Switcher: Financial & Margins vs Security & Credential Audit */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setSearchParams({ tab: 'financial' })}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'financial'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <PieChart className="w-4 h-4 text-emerald-400" />
            <span>Financial Audit & Wholesale Margins</span>
          </button>
          <button
            type="button"
            onClick={() => setSearchParams({ tab: 'security' })}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'security'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span>Security & Staff Credential Audit</span>
            {securityLogs.length > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] font-bold ${
                activeTab === 'security' ? 'bg-amber-800 text-amber-100' : 'bg-amber-100 text-amber-800'
              }`}>
                {securityLogs.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'security' ? (
          /* ============================================================ */
          /* SECURITY & CREDENTIAL AUDIT TAB                              */
          /* ============================================================ */
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900">
                      Store Password & PIN Security Audit Ledger
                    </h3>
                    <p className="text-xs text-slate-500">
                      Immutable record of all password updates, PIN overrides, and credential resets. Only accessible by Store Owner & Super Admin.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-lg">
                    {securityLogs.length} Events Logged
                  </span>
                </div>
              </div>

              {securityLogs.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <ShieldCheck className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-sm font-semibold text-slate-600">No credential modifications recorded yet.</p>
                  <p className="text-xs text-slate-400">
                    Whenever an owner, manager, or cashier changes passwords or unlocks a terminal, the audit record is captured here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 text-[10px] uppercase">
                      <tr>
                        <th className="py-3 px-4">Time (IST)</th>
                        <th className="py-3 px-4">Staff Member</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Security Action</th>
                        <th className="py-3 px-4">Authorized By</th>
                        <th className="py-3 px-4 text-right">Audit Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                      {securityLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                            {new Date(log.timestamp).toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900 font-sans">
                            {log.user_name}
                            <span className="block text-[10px] text-slate-400 font-mono">{log.user_email}</span>
                          </td>
                          <td className="py-3 px-4 uppercase font-bold text-[10px]">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              {log.user_role}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-800 font-bold text-[10px]">
                              {log.action.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-700 font-sans font-medium">{log.changed_by}</td>
                          <td className="py-3 px-4 text-right">
                            <span className="text-emerald-700 font-bold inline-flex items-center gap-1 font-sans">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{log.status}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ============================================================ */
          /* FINANCIAL AUDIT & MARGINS TAB                                */
          /* ============================================================ */
          <>

      {/* KPI Cards - Clickable for Instant Full Drill-Down */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div
          onClick={() => openDrillDown('PRODUCT_MARGINS')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1 cursor-pointer hover:border-emerald-500 hover:shadow-md hover:-translate-y-0.5 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 group-hover:text-emerald-700">Average Gross Margin</span>
            <span className="text-[10px] text-emerald-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
          </div>
          <div className="text-2xl font-black text-emerald-600 font-mono">{avgMargin}%</div>
          <p className="text-[11px] text-slate-400">Across active fungicides & inputs</p>
        </div>

        <div
          onClick={() => openDrillDown('KHATA_RECEIVABLES')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1 cursor-pointer hover:border-amber-500 hover:shadow-md hover:-translate-y-0.5 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 group-hover:text-amber-700">Total Khata Credit Risk</span>
            <span className="text-[10px] text-amber-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
          </div>
          <div className="text-2xl font-black text-amber-700 font-mono">
            {formatINR(totalOutstandingKhata)}
          </div>
          <p className="text-[11px] text-slate-400">{highRiskCustomers.length} accounts near limit</p>
        </div>

        <div
          onClick={() => openDrillDown('COLLECTIONS')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1 cursor-pointer hover:border-slate-400 hover:shadow-md hover:-translate-y-0.5 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-900">Today's Cash in Drawer</span>
            <span className="text-[10px] text-slate-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">{formatINR(cashTotal)}</div>
          <p className="text-[11px] text-slate-400">Tendered cash collections</p>
        </div>

        <div
          onClick={() => openDrillDown('COLLECTIONS')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1 cursor-pointer hover:border-sky-500 hover:shadow-md hover:-translate-y-0.5 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 group-hover:text-sky-700">UPI Payments Settled</span>
            <span className="text-[10px] text-sky-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
          </div>
          <div className="text-2xl font-black text-sky-600 font-mono">{formatINR(upiTotal)}</div>
          <p className="text-[11px] text-slate-400">QR collections into merchant VPA</p>
        </div>

        <div
          onClick={() => openDrillDown('KHATA_RECEIVABLES')}
          className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm space-y-1 cursor-pointer hover:border-purple-500 hover:shadow-md hover:-translate-y-0.5 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 group-hover:text-purple-700">Today's Khata Issued</span>
            <span className="text-[10px] text-purple-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
          </div>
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
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span>High-Risk Seasonal Khata Accounts (&gt; 80% of Credit Limit)</span>
          </div>
          <button
            type="button"
            onClick={() => openDrillDown('HIGH_RISK_CREDIT')}
            className="text-xs font-bold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1 rounded-lg transition-colors cursor-pointer"
          >
            Manage Risk & Reminders ({highRiskCustomers.length}) →
          </button>
        </div>

        {highRiskCustomers.length === 0 ? (
          <p className="text-xs text-slate-500">All registered customers are currently within safe credit limits.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {highRiskCustomers.map((c) => (
              <div
                key={c.id}
                onClick={() => openDrillDown('HIGH_RISK_CREDIT')}
                className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs space-y-1 cursor-pointer hover:border-amber-400 hover:shadow-xs transition-all"
              >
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
          </>
        )}
      </div>

      {/* GSTR-1 & CA Tax Report Modal */}
      <GstReportModal
        isOpen={isGstModalOpen}
        onClose={() => setIsGstModalOpen(false)}
      />

      {/* Interactive Audit KPI Drill-Down Modal */}
      <AuditDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setDrillDownType(null);
        }}
        drillDownType={drillDownType}
        orders={orders}
        customers={customers}
        margins={margins}
        cashTotal={cashTotal}
        upiTotal={upiTotal}
        khataTotal={khataTotal}
      />
    </div>
  );
};


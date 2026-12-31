import React, { useEffect, useState, useMemo } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import { AccountType, Customer, Order, Product } from '../types/database';
import { AccountModal } from '../components/finance/AccountModal';
import { JournalEntryModal } from '../components/finance/JournalEntryModal';
import { useTenant } from '../context/TenantContext';
import { db } from '../lib/db';
import {
  generateTallySalesXml,
  generateGstr1Csv,
  downloadFile,
  ExportVoucher,
} from '../services/tallyExportService';
import {
  Landmark,
  BookOpen,
  FileSpreadsheet,
  Plus,
  Search,
  RefreshCw,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Layers,
  ShieldCheck,
  Building2,
  Users,
  CheckCircle2,
  FileCode,
} from 'lucide-react';

const TYPE_CONFIG: Record<AccountType, { label: string; badge: string }> = {
  ASSET: { label: 'Asset', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  LIABILITY: { label: 'Liability', badge: 'bg-rose-50 text-rose-800 border-rose-200' },
  EQUITY: { label: 'Equity', badge: 'bg-purple-50 text-purple-800 border-purple-200' },
  REVENUE: { label: 'Revenue', badge: 'bg-blue-50 text-blue-800 border-blue-200' },
  EXPENSE: { label: 'Expense', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
};

export const FinancePage: React.FC = () => {
  const {
    accounts,
    journalEntries,
    arapSummary,
    gstSummary,
    activeTab,
    selectedAccountType,
    searchQuery,
    isLoading,
    setActiveTab,
    setSelectedAccountType,
    setSearchQuery,
    fetchAccounts,
    createAccount,
    fetchJournalEntries,
    postJournalVoucher,
    fetchArApSummary,
    fetchGstSummary,
    resetOpeningBalances,
  } = useFinanceStore();

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const { tenant } = useTenant();

  // Build live ExportVouchers from Dexie POS orders
  const buildLiveExportVouchers = async (): Promise<ExportVoucher[]> => {
    const [orders, customers, products] = await Promise.all([
      db.orders.toArray(),
      db.customers.toArray(),
      db.products.toArray(),
    ]);

    if (orders.length === 0) return [];

    const customerMap = new Map<string, Customer>(customers.map((c: Customer) => [c.id, c]));
    const productMap = new Map<string, Product>(products.map((p: Product) => [p.id, p]));

    return orders.map((o: Order) => {
      const cust = o.customer_id ? customerMap.get(o.customer_id) : undefined;
      const orderItems: any[] = (o as any).items || [];
      const taxAmt = o.tax_amount || 0;
      const halfTax = Number((taxAmt / 2).toFixed(2));
      const subtotal = o.subtotal || Math.max(0, (o.net_amount || 0) - taxAmt);

      return {
        id: o.id,
        invoice_no: String(o.invoice_no || `${tenant.store_settings.invoice_prefix || 'INV'}/${o.id.slice(0, 8)}`),
        date: (o.created_at || new Date().toISOString()).slice(0, 10),
        customer_name: cust?.name || 'Walk-in Grower',
        customer_gstin: (cust as any)?.gstin || undefined,
        customer_phone: cust?.phone || undefined,
        subtotal,
        tax_amount: taxAmt,
        cgst: halfTax,
        sgst: halfTax,
        igst: 0,
        net_amount: o.net_amount || 0,
        payment_mode: (o.payment_mode as ExportVoucher['payment_mode']) || 'CASH',
        items:
          orderItems.length > 0
            ? orderItems.map((it: any) => {
                const prod = productMap.get(it.product_id);
                return {
                  name: prod?.name || it.name || 'Agri Product',
                  hsn_code: prod?.hsn_code || '3808',
                  quantity: it.quantity || 1,
                  unit: (prod as any)?.unit || 'UNIT',
                  rate: it.unit_price || it.rate || 0,
                  tax_rate: it.gst_rate || 18,
                  amount: it.total_price || it.amount || 0,
                };
              })
            : [
                {
                  name: 'Agri-Retail POS Sale',
                  hsn_code: '3808',
                  quantity: 1,
                  unit: 'UNIT',
                  rate: subtotal,
                  tax_rate: subtotal > 0 ? Math.round((taxAmt / subtotal) * 100) : 18,
                  amount: subtotal,
                },
              ],
      };
    });
  };

  // Export handlers for Accountants and CAs
  const handleExportTallyXml = async () => {
    const vouchers = await buildLiveExportVouchers();
    if (vouchers.length === 0) {
      window.alert('No POS orders found in local storage to export.');
      return;
    }
    const xml = generateTallySalesXml(vouchers, tenant.business_name);
    downloadFile(xml, `Tally_Sales_${tenant.slug}_${new Date().toISOString().slice(0, 10)}.xml`, 'application/xml');
  };

  const handleExportGstr1 = async () => {
    const vouchers = await buildLiveExportVouchers();
    if (vouchers.length === 0) {
      window.alert('No POS orders found in local storage to export.');
      return;
    }
    const csv = generateGstr1Csv(vouchers);
    downloadFile(csv, `GSTR1_Offline_${tenant.slug}_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
  };

  useEffect(() => {
    fetchAccounts();
    fetchJournalEntries();
    fetchArApSummary();
    fetchGstSummary();
  }, [fetchAccounts, fetchJournalEntries, fetchArApSummary, fetchGstSummary]);

  // Filtered Accounts
  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      const matchesSearch =
        acc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        acc.code.includes(searchQuery);
      const matchesType = selectedAccountType === 'ALL' || acc.type === selectedAccountType;
      return matchesSearch && matchesType;
    });
  }, [accounts, searchQuery, selectedAccountType]);

  // Financial KPI calculations
  const stats = useMemo(() => {
    const totalAssets = accounts
      .filter((a) => a.type === 'ASSET')
      .reduce((sum, a) => sum + (a.balance || 0), 0);
    const totalLiabilities = accounts
      .filter((a) => a.type === 'LIABILITY')
      .reduce((sum, a) => sum + (a.balance || 0), 0);
    const totalReceivables = arapSummary?.totalReceivables ?? 480000;
    const totalPayables = arapSummary?.totalPayables ?? 340000;

    return { totalAssets, totalLiabilities, totalReceivables, totalPayables };
  }, [accounts, arapSummary]);

  return (
    <div className="space-y-5 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <Landmark className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Finance & General Ledger
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Double-entry bookkeeping, Chart of Accounts, grower receivables, supplier payables, and GST compliance.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsAccountModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <Plus className="w-4 h-4 text-slate-500" />
            <span>Add Account</span>
          </button>

          <button
            onClick={() => setIsVoucherModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <BookOpen className="w-4 h-4" />
            <span>Post Journal Voucher</span>
          </button>

          {/* CA & Accountant Export Options */}
          <button
            onClick={handleExportTallyXml}
            className="px-3.5 py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
            title="Download TallyPrime / Tally.ERP 9 XML Voucher Data"
          >
            <FileCode className="w-4 h-4 text-sky-600" />
            <span>Export Tally (XML)</span>
          </button>

          <button
            onClick={handleExportGstr1}
            className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
            title="Download GSTR-1 Offline Utility CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
            <span>GSTR-1 (CSV)</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              if (window.confirm('Reset all Chart of Accounts balances to ₹0 to start with your real FY opening balances?')) {
                await resetOpeningBalances();
              }
            }}
            className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            title="Reset demo balances to ₹0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Balances (₹0)</span>
          </button>

          <button
            onClick={() => {
              fetchAccounts();
              fetchJournalEntries();
              fetchArApSummary();
              fetchGstSummary();
            }}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
            title="Refresh Ledger"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Assets</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              ₹{stats.totalAssets.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Liabilities</span>
            <ArrowDownLeft className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              ₹{stats.totalLiabilities.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Accounts Receivable (Khata)</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              ₹{stats.totalReceivables.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Accounts Payable (Depots)</span>
            <Building2 className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              ₹{stats.totalPayables.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'accounts' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-600" />
            <span>Chart of Accounts ({accounts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('journal')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'journal' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            <span>General Journal ({journalEntries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('arap')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'arap' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
            <span>Receivables & Payables (AR/AP)</span>
          </button>

          <button
            onClick={() => setActiveTab('gst')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'gst' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-purple-600" />
            <span>GST Tax Engine</span>
          </button>
        </div>

        {/* Filter & Search */}
        {activeTab === 'accounts' && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedAccountType}
              onChange={(e) => setSelectedAccountType(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white"
            >
              <option value="ALL">All Types</option>
              <option value="ASSET">Assets</option>
              <option value="LIABILITY">Liabilities</option>
              <option value="EQUITY">Equity</option>
              <option value="REVENUE">Revenue</option>
              <option value="EXPENSE">Expenses</option>
            </select>

            <div className="relative w-48 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search account code or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium"
              />
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: CHART OF ACCOUNTS (COA) */}
      {activeTab === 'accounts' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[11px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Account Code</th>
                  <th className="py-3 px-4">Account Name</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4 text-right">Current Balance (₹)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAccounts.map((acc) => {
                  const typeInfo = TYPE_CONFIG[acc.type] || TYPE_CONFIG.ASSET;
                  return (
                    <tr key={acc.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 text-xs sm:text-sm">
                        {acc.code}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">{acc.name}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${typeInfo.badge}`}
                        >
                          {typeInfo.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-black text-slate-900 text-xs sm:text-sm">
                        ₹{(acc.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Active</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: GENERAL JOURNAL */}
      {activeTab === 'journal' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">Double-Entry Journal Entries</h3>
              <p className="text-xs text-slate-500 mt-0.5">Chronological record of debits and credits</p>
            </div>
            <button
              onClick={() => setIsVoucherModalOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Voucher</span>
            </button>
          </div>

          {journalEntries.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-bold text-slate-900">No Journal Entries Recorded</p>
              <p className="text-xs text-slate-500 mt-1">Post your first double-entry voucher to record transactions.</p>
              <button
                onClick={() => setIsVoucherModalOpen(true)}
                className="mt-3 text-xs font-bold text-emerald-600 hover:underline"
              >
                + Post Journal Voucher
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Voucher No.</th>
                    <th className="py-3 px-4">Account</th>
                    <th className="py-3 px-4 text-right">Debit (₹)</th>
                    <th className="py-3 px-4 text-right">Credit (₹)</th>
                    <th className="py-3 px-4">Narration / Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {journalEntries.map((j) => {
                    const acc = accounts.find((a) => a.id === j.account_id);
                    return (
                      <tr key={j.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 text-slate-600 font-medium">
                          {new Date(j.date).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{j.entry_no}</td>
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {acc ? `[${acc.code}] ${acc.name}` : 'Ledger Account'}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-emerald-700">
                          {j.debit > 0 ? `₹${j.debit.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-rose-700">
                          {j.credit > 0 ? `₹${j.credit.toLocaleString('en-IN')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-slate-600 italic">{j.description || '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: RECEIVABLES (AR) & PAYABLES (AP) */}
      {activeTab === 'arap' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Accounts Receivable (Grower Khata) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">Top Grower Receivables (Khata)</h3>
                    <p className="text-[11px] text-slate-500">Apple orchard credit outstanding</p>
                  </div>
                </div>
                <span className="text-sm font-black text-blue-700">
                  ₹{(arapSummary?.totalReceivables || 0).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="space-y-2">
                {(arapSummary?.topDebtors || []).map((d, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{d.name}</p>
                      <p className="text-[11px] text-slate-500">
                        📞 +91 {d.phone} • 📍 {d.village}
                      </p>
                    </div>
                    <span className="font-black text-rose-700 text-xs sm:text-sm">
                      ₹{d.balance.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Accounts Payable (Suppliers / Depots) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">Distributor Payables (Depots)</h3>
                    <p className="text-[11px] text-slate-500">Bayer, Syngenta, Rallis depot bills</p>
                  </div>
                </div>
                <span className="text-sm font-black text-amber-700">
                  ₹{(arapSummary?.totalPayables || 0).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="space-y-2">
                {(arapSummary?.topCreditors || []).map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{c.name}</p>
                      <p className="text-[11px] text-slate-500">GSTIN: {c.gstin}</p>
                    </div>
                    <span className="font-black text-slate-900 text-xs sm:text-sm">
                      ₹{c.balance.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GST TAX COMPLIANCE ENGINE */}
      {activeTab === 'gst' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>GST Compliance Summary ({gstSummary?.period || 'Current Quarter'})</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Calculated from POS invoices and inward distributor purchase bills
                </p>
              </div>

              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                GSTIN Verified
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  Output GST (Sales)
                </span>
                <p className="text-xl sm:text-2xl font-black text-emerald-950 mt-1">
                  ₹{(gstSummary?.outputGst || 0).toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-emerald-700 mt-0.5">Collected from retail invoices</p>
              </div>

              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl">
                <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                  Input Tax Credit (ITC)
                </span>
                <p className="text-xl sm:text-2xl font-black text-blue-950 mt-1">
                  ₹{(gstSummary?.inputTaxCredit || 0).toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-blue-700 mt-0.5">Eligible purchase credit</p>
              </div>

              <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl">
                <span className="text-xs font-bold text-purple-800 uppercase tracking-wider">
                  Net Tax Payable
                </span>
                <p className="text-xl sm:text-2xl font-black text-purple-950 mt-1">
                  ₹{(gstSummary?.netGstPayable || 0).toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-purple-700 mt-0.5">Output GST minus Input Tax Credit</p>
              </div>
            </div>

            {/* Turnover Table */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <h4 className="font-bold text-slate-900">Period Turnover Breakdown</h4>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-600">Total Taxable Retail Sales:</span>
                <span className="font-bold text-slate-900">
                  ₹{(gstSummary?.totalTaxableSales || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-600">Total Inward Wholesale Purchases:</span>
                <span className="font-bold text-slate-900">
                  ₹{(gstSummary?.totalTaxablePurchases || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between py-1 font-bold text-slate-900">
                <span>Net Trade Margin (Pre-tax):</span>
                <span className="text-emerald-700">
                  ₹{((gstSummary?.totalTaxableSales || 0) - (gstSummary?.totalTaxablePurchases || 0)).toLocaleString(
                    'en-IN'
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onSave={async (data) => {
          await createAccount(data);
        }}
      />

      <JournalEntryModal
        isOpen={isVoucherModalOpen}
        onClose={() => setIsVoucherModalOpen(false)}
        accounts={accounts}
        onSave={async (data) => {
          await postJournalVoucher(data);
        }}
      />
    </div>
  );
};

import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useSync } from '../hooks/useSync';
import { searchLocalCustomers, db } from '../lib/db';
import { Customer, Order } from '../types/database';
import { formatINR } from '../lib/utils';
import { CustomerStatementModal } from '../components/ledger/CustomerStatementModal';
import { SettlementModal } from '../components/ledger/SettlementModal';
import { MandiArhtiyaReportModal } from '../components/ledger/MandiArhtiyaReportModal';
import { ReceiptModal } from '../components/checkout/ReceiptModal';
import { CompletedSale, generateWhatsAppKhataReminderUrl } from '../lib/receipt';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export const LedgerPage: React.FC = () => {
  const { isSyncing } = useSync();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedCustomerForStatement, setSelectedCustomerForStatement] = useState<Customer | null>(null);
  const [selectedCustomerForSettlement, setSelectedCustomerForSettlement] = useState<Customer | null>(null);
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
    } catch (err) {
      console.error('Failed to create customer:', err);
      alert('Error creating customer');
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
                <div className="p-8 text-center bg-white rounded-2xl border border-[#e2edf0] space-y-2">
                  <Receipt className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">No transactions found</p>
                  <p className="text-xs text-slate-400">Complete sales in POS to record transaction entries</p>
                </div>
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

            {/* Customer Cards List */}
            <div className="space-y-2.5">
              {customers.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-2xl border border-[#e2edf0] space-y-2">
                  <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">No customers found</p>
                </div>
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
                            onClick={() => {
                              const url = generateWhatsAppKhataReminderUrl(c);
                              window.open(url, '_blank');
                            }}
                            className="p-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-colors shrink-0 shadow-xs flex items-center justify-center"
                            title="Send WhatsApp Payment Reminder"
                          >
                            <Share2 className="w-4 h-4" />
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
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No matching customer accounts found.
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
                            onClick={() => {
                              const url = generateWhatsAppKhataReminderUrl(c);
                              window.open(url, '_blank');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-green-600 hover:bg-green-500 text-white font-semibold text-[11px] inline-flex items-center gap-1 transition-colors shadow-xs"
                            title="Send WhatsApp Payment Reminder"
                          >
                            <Share2 className="w-3 h-3 text-white" />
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
    </div>
  );
};

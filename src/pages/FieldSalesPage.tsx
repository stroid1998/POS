import React, { useEffect, useState, useMemo } from 'react';
import { useFieldSalesStore } from '../store/useFieldSalesStore';
import { FieldOrderModal } from '../components/field/FieldOrderModal';
import { OrchardVisitModal } from '../components/field/OrchardVisitModal';
import {
  Smartphone,
  Wifi,
  WifiOff,
  ShoppingBag,
  Sprout,
  Plus,
  Search,
  RefreshCw,
  Phone,
  CheckCircle2,
  FileText,
  User,
  IndianRupee,
  Navigation,
} from 'lucide-react';

const CROP_STAGE_LABELS: Record<string, string> = {
  DORMANT: 'Dormant Stage',
  PINK_BUD: 'Pink Bud',
  PETAL_FALL: 'Petal Fall',
  FRUIT_SET: 'Fruit Set & Growth',
  HARVEST: 'Pre-Harvest',
};

export const FieldSalesPage: React.FC = () => {
  const {
    customers,
    products,
    visits,
    fieldOrders,
    activeTab,
    selectedVillage,
    searchQuery,
    isOnline,
    isLoading,
    setActiveTab,
    setSelectedVillage,
    setSearchQuery,
    setIsOnline,
    initData,
    bookFieldOrder,
    logVisit,
  } = useFieldSalesStore();

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);

  useEffect(() => {
    initData();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [initData, setIsOnline]);

  // Unique villages from customers
  const villages = useMemo(() => {
    const vSet = new Set<string>();
    customers.forEach((c) => {
      if (c.village) vSet.add(c.village);
    });
    return Array.from(vSet).sort();
  }, [customers]);

  // Filtered Customers
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery);
      const matchesVillage = selectedVillage === 'ALL' || c.village === selectedVillage;
      return matchesSearch && matchesVillage;
    });
  }, [customers, searchQuery, selectedVillage]);

  // KPIs
  const stats = useMemo(() => {
    const ordersCount = fieldOrders.length;
    const totalOrderVal = fieldOrders.reduce((sum, o) => sum + (o.net_amount || 0), 0);
    const visitsCount = visits.length;
    return { ordersCount, totalOrderVal, visitsCount };
  }, [fieldOrders, visits]);

  return (
    <div className="space-y-5 pb-16">
      {/* Top Mobile-First Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <Smartphone className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Mobile Field-Sales & Orchard Orders
            </h1>
            <div
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                isOnline
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800 animate-pulse'
              }`}
            >
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span>{isOnline ? 'Online (Shimla 5G)' : 'Offline (Dexie Queued)'}</span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Capture grower orders on-site, record crop scouting symptoms, and queue offline billing in apple valleys.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsVisitModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <Sprout className="w-4 h-4 text-emerald-600" />
            <span>Log Scouting Visit</span>
          </button>

          <button
            onClick={() => setIsOrderModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>+ Book Orchard Order</span>
          </button>

          <button
            onClick={initData}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
            title="Refresh Field Cache"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Today's Field Orders</span>
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.ordersCount}</span>
            <span className="text-xs text-slate-400 font-medium">Booked</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Field Booking Value</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              ₹{stats.totalOrderVal.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Orchard Scouts</span>
            <Sprout className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.visitsCount}</span>
            <span className="text-xs text-purple-600 font-medium">Advisories</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>GPS Route Status</span>
            <Navigation className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-sm font-black text-emerald-700">Active</span>
            <span className="text-xs text-slate-400 font-medium">Shimla East</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('book')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'book'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5 text-emerald-600" />
            <span>Grower Route & Booking ({filteredCustomers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('visits')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'visits'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sprout className="w-3.5 h-3.5 text-purple-600" />
            <span>Scouting Logs ({visits.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'history'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>Field Orders ({fieldOrders.length})</span>
          </button>
        </div>

        {/* Filter & Search */}
        {activeTab === 'book' && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white"
            >
              <option value="ALL">All Villages</option>
              {villages.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <div className="relative w-48 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search grower..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium"
              />
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: GROWER ROUTE & BOOKING */}
      {activeTab === 'book' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredCustomers.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col justify-between gap-3 hover:border-emerald-300 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-slate-900 text-sm sm:text-base">{c.name}</h3>
                  <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    📍 {c.village}
                  </span>
                </div>

                <p className="text-xs text-slate-600 flex items-center gap-1 font-medium">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>+91 {c.phone}</span>
                </p>

                <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-100">
                  <span className="text-slate-500">Khata Balance:</span>
                  <span className="font-extrabold text-slate-900">
                    ₹{(c.current_balance || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    const msg = `Namaste ${c.name} ji, Kanwar Enterprises field agent is visiting ${c.village} today. Let us know if you need any apple spray bundles delivered.`;
                    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold"
                >
                  WhatsApp
                </button>

                <button
                  onClick={() => setIsOrderModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Book Order</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: ORCHARD SCOUTING LOGS */}
      {activeTab === 'visits' && (
        <div className="space-y-3">
          {visits.map((v) => (
            <div
              key={v.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                    <Sprout className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{v.growerName}</h3>
                    <p className="text-[11px] text-slate-500">
                      📍 {v.village} {v.orchardLocation ? `• ${v.orchardLocation}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-purple-50 text-purple-800 border border-purple-200">
                    {CROP_STAGE_LABELS[v.cropStage] || v.cropStage}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(v.visitedAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <p className="text-slate-800 font-medium">
                  <span className="font-bold text-slate-900">Observation: </span>
                  {v.observation}
                </p>
                {v.recommendedSpray && (
                  <p className="text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-100 font-semibold">
                    🌿 Advisory: {v.recommendedSpray}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: FIELD ORDERS HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          {fieldOrders.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-bold text-slate-900">No Field Orders Booked Yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Orders booked in the orchards will appear here with offline sync indicators.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Order Ref</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Orchard / Notes</th>
                    <th className="py-3 px-4 text-right">Net Amount</th>
                    <th className="py-3 px-4 text-center">Sync Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {fieldOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {o.client_order_id}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {new Date(o.created_at || '').toLocaleDateString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-bold text-purple-700">{o.payment_mode}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-[240px] truncate">
                        {o.notes}
                      </td>
                      <td className="py-3 px-4 text-right font-black text-slate-900 text-sm">
                        ₹{(o.net_amount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Synced</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <FieldOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        customers={customers}
        products={products}
        onConfirm={async (data) => {
          await bookFieldOrder(data);
          setActiveTab('history');
        }}
      />

      <OrchardVisitModal
        isOpen={isVisitModalOpen}
        onClose={() => setIsVisitModalOpen(false)}
        onSave={(data) => {
          logVisit(data);
          setActiveTab('visits');
        }}
      />
    </div>
  );
};

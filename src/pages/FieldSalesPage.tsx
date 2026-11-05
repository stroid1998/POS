import React, { useEffect, useState, useMemo } from 'react';
import { useFieldSalesStore } from '../store/useFieldSalesStore';
import {
  Smartphone,
  Sprout,
  ShoppingBag,
  Navigation,
  RefreshCw,
  Filter,
  ExternalLink,
} from 'lucide-react';

export const FieldSalesPage: React.FC = () => {
  const {
    customers,
    visits,
    fieldOrders,
    selectedVillage,
    isLoading,
    setSelectedVillage,
    initData,
  } = useFieldSalesStore();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'ORDERS' | 'VISITS'>('OVERVIEW');

  useEffect(() => {
    initData();
  }, [initData]);

  // Create lookup for customer details
  const customerMap = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; village: string }>();
    customers.forEach((c) => {
      map.set(c.id, { name: c.name, phone: c.phone, village: c.village });
    });
    return map;
  }, [customers]);

  // Unique villages
  const villages = useMemo(() => {
    const vSet = new Set<string>();
    customers.forEach((c) => {
      if (c.village) vSet.add(c.village);
    });
    return Array.from(vSet).sort();
  }, [customers]);

  // Aggregate metrics
  const totalOrdersValue = fieldOrders.reduce((sum, o) => sum + (o.net_amount || 0), 0);
  const totalVisitsCount = visits.length;
  const uniqueGrowersVisited = new Set(visits.map((v) => v.growerName)).size;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-900 font-sans">
      {/* 1. Header with Management Overview & Agent App Link */}
      <div className="rounded-3xl p-6 border border-slate-200/90 bg-white shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border bg-emerald-100 text-emerald-800 border-emerald-200">
              FIELD OPERATIONS HQ
            </span>
            <span className="text-xs font-mono text-slate-500">
              Manager & Owner Live Territory Oversight
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-2xs">
              <Navigation className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                Field Sales & Agronomy Operations Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Track mobile agent visits, verify orchard diagnostic prescriptions, and monitor remote dispatch orders.
              </p>
            </div>
          </div>
        </div>

        {/* Action: Open Mobile App for Testing */}
        <div className="flex items-center gap-3">
          <a
            href="/field-app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
          >
            <Smartphone className="w-4 h-4" />
            <span>Open Field Agent Mobile Terminal</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </div>

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Field Order Bookings
            </span>
            <span className="text-2xl font-black font-mono text-slate-900 mt-1 block">
              {fieldOrders.length}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium">Remote dispatch</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Total Order Value
            </span>
            <span className="text-2xl font-black font-mono text-emerald-700 mt-1 block">
              ₹{totalOrdersValue.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">Pending fulfillment</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <span className="font-bold text-xl">₹</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Orchard Visits Logged
            </span>
            <span className="text-2xl font-black font-mono text-purple-700 mt-1 block">
              {totalVisitsCount}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">{uniqueGrowersVisited} growers scouted</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center">
            <Sprout className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Active Villages
            </span>
            <span className="text-2xl font-black font-mono text-amber-600 mt-1 block">
              {villages.length}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">Theog Valley Cluster</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <Navigation className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. Filter & Controls Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Village Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-600">Filter Village:</span>
          <select
            value={selectedVillage}
            onChange={(e) => setSelectedVillage(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
          >
            <option value="ALL">All Villages ({villages.length})</option>
            {villages.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Tab switch */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'OVERVIEW' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Live Activity Overview
          </button>
          <button
            onClick={() => setActiveTab('ORDERS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'ORDERS' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Remote Orders ({fieldOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('VISITS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === 'VISITS' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Scouting Logs ({visits.length})
          </button>
        </div>

        {/* Refresh */}
        <button
          onClick={() => initData()}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Sync Data</span>
        </button>
      </div>

      {/* 4. Tab Views */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-blue-600" />
                <span>Recent Field Bookings (Mobile Orders)</span>
              </h3>
              <span className="text-xs text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                Live Feed
              </span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[350px] overflow-y-auto">
              {fieldOrders.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No remote field orders captured yet today.
                </div>
              ) : (
                fieldOrders.slice(0, 5).map((o) => {
                  const cust = o.customer_id ? customerMap.get(o.customer_id) : undefined;
                  return (
                    <div key={o.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <h4 className="font-bold text-slate-900">{cust?.name || 'Customer'}</h4>
                        <p className="text-[11px] text-slate-500">{cust?.village || 'Theog Zone'} • {o.items?.length || 0} items</p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-black text-emerald-700">
                          ₹{(o.net_amount || 0).toLocaleString('en-IN')}
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {o.created_at ? new Date(o.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Today'}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent Agronomy Scouts */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Sprout className="w-4 h-4 text-purple-600" />
                <span>Recent Orchard Visits & Prescriptions</span>
              </h3>
              <span className="text-xs text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                Pest Outbreaks
              </span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[350px] overflow-y-auto">
              {visits.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No scouting logs entered yet today.
                </div>
              ) : (
                visits.slice(0, 5).map((v) => (
                  <div key={v.id} className="py-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900">{v.growerName} ({v.village})</h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {v.visitedAt ? new Date(v.visitedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Today'}
                      </span>
                    </div>
                    <p className="text-[11px] text-purple-800 font-medium">Stage: {v.cropStage || 'Not set'}</p>
                    <p className="text-[11px] text-slate-500 leading-tight">Observation: {v.observation || 'Routine check'}</p>
                    {v.recommendedSpray && (
                      <p className="text-[10px] font-mono text-emerald-700 pt-0.5">
                        Rx: {v.recommendedSpray}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Orders Tab */}
      {activeTab === 'ORDERS' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-xs text-slate-700">
            All Field Bookings ({fieldOrders.length})
          </div>
          <div className="divide-y divide-slate-100">
            {fieldOrders.map((ord) => {
              const cust = ord.customer_id ? customerMap.get(ord.customer_id) : undefined;
              return (
                <div key={ord.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{cust?.name || 'Customer'}</h4>
                    <p className="text-slate-500 text-[11px]">
                      Village: {cust?.village || 'Local'} • Contact: {cust?.phone || 'N/A'}
                    </p>
                    <p className="text-slate-400 text-[10px] mt-0.5">
                      Order Ref: {ord.client_order_id || ord.id.slice(0, 8)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-mono font-black text-emerald-700">
                      ₹{(ord.net_amount || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="block text-[10px] uppercase font-bold text-slate-500 mt-0.5">
                      Status: {ord.status || 'COMPLETED'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Visits Tab */}
      {activeTab === 'VISITS' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 font-bold text-xs text-slate-700">
            All Orchard Scouting Logs ({visits.length})
          </div>
          <div className="divide-y divide-slate-100">
            {visits.map((vis) => (
              <div key={vis.id} className="p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-sm">{vis.growerName} ({vis.village})</h4>
                  <span className="text-[11px] font-mono text-slate-400">
                    {vis.visitedAt ? new Date(vis.visitedAt).toLocaleString('en-IN') : 'Recent'}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-slate-700">
                  <p className="font-bold text-purple-700">Phenological Stage: {vis.cropStage || 'N/A'}</p>
                  <p className="text-slate-600">Scouted Symptoms: {vis.observation || 'None recorded'}</p>
                  {vis.recommendedSpray && (
                    <p className="font-mono text-emerald-800 text-[11px] font-bold">
                      Prescribed Formulations: {vis.recommendedSpray}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

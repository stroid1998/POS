import React, { useEffect, useState, useMemo } from 'react';
import { useWarehouseStore } from '../store/useWarehouseStore';
import { WarehouseModal } from '../components/warehouse/WarehouseModal';
import { StockTransferModal } from '../components/warehouse/StockTransferModal';
import {
  Warehouse as WarehouseIcon,
  Building2,
  Truck,
  Plus,
  Search,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Check,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

const STATUS_CONFIG: Record<string, { label: string; badge: string; icon: any }> = {
  PENDING: { label: 'Pending', badge: 'bg-amber-50 text-amber-800 border-amber-200', icon: Clock },
  IN_TRANSIT: { label: 'In Transit', badge: 'bg-blue-50 text-blue-800 border-blue-200', icon: Truck },
  RECEIVED: { label: 'Received', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: CheckCircle2 },
  CANCELLED: { label: 'Cancelled', badge: 'bg-slate-100 text-slate-600 border-slate-200', icon: XCircle },
};

export const WarehousePage: React.FC = () => {
  const {
    warehouses,
    movements,
    products,
    activeTab,
    searchQuery,
    isLoading,
    setActiveTab,
    setSearchQuery,
    fetchWarehouses,
    createWarehouse,
    fetchMovements,
    createStockTransfer,
    updateMovementStatus,
    fetchProducts,
  } = useWarehouseStore();

  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  useEffect(() => {
    fetchWarehouses();
    fetchMovements();
    fetchProducts();
  }, [fetchWarehouses, fetchMovements, fetchProducts]);

  // Filtered Warehouses
  const filteredWarehouses = useMemo(() => {
    if (!searchQuery.trim()) return warehouses;
    const q = searchQuery.toLowerCase();
    return warehouses.filter(
      (w) => w.name.toLowerCase().includes(q) || w.code.toLowerCase().includes(q)
    );
  }, [warehouses, searchQuery]);

  // Filtered Movements
  const filteredMovements = useMemo(() => {
    if (!searchQuery.trim()) return movements;
    const q = searchQuery.toLowerCase();
    return movements.filter(
      (m) =>
        m.movement_no.toLowerCase().includes(q) ||
        (m.notes && m.notes.toLowerCase().includes(q)) ||
        (m.batch_no && m.batch_no.toLowerCase().includes(q))
    );
  }, [movements, searchQuery]);

  // KPIs
  const stats = useMemo(() => {
    const totalDepots = warehouses.length;
    const inTransit = movements.filter((m) => m.status === 'IN_TRANSIT').length;
    const completed = movements.filter((m) => m.status === 'RECEIVED').length;
    const totalStock = products.reduce((sum, p) => sum + (p.current_stock || 0), 0);
    return { totalDepots, inTransit, completed, totalStock };
  }, [warehouses, movements, products]);

  return (
    <div className="space-y-5 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <WarehouseIcon className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Multi-Depot Warehouses & Stock Transfers
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Godown locations, vehicle transit dispatches, inter-branch logistics, and destination receipt confirmation.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsWarehouseModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <Plus className="w-4 h-4 text-slate-500" />
            <span>Add Depot / Godown</span>
          </button>

          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Truck className="w-4 h-4" />
            <span>Initiate Stock Transfer</span>
          </button>

          <button
            onClick={() => {
              fetchWarehouses();
              fetchMovements();
              fetchProducts();
            }}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Depots & Godowns</span>
            <Building2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.totalDepots}</span>
            <span className="text-xs text-slate-400 font-medium">Facilities</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>In Transit</span>
            <Truck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-blue-700">{stats.inTransit}</span>
            <span className="text-xs text-blue-600 font-semibold">Dispatches</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Completed Transfers</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.completed}</span>
            <span className="text-xs text-emerald-600 font-medium">Received</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Stock Units</span>
            <Layers className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              {stats.totalStock.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-purple-600 font-medium">Units</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'overview' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Godowns & Depots ({warehouses.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('transfers')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'transfers' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-blue-600" />
            <span>Stock Transfer Ledger ({movements.length})</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder={activeTab === 'overview' ? 'Search godowns...' : 'Search transfer # or batch...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium"
          />
        </div>
      </div>

      {/* TAB 1: GODOWNS & DEPOTS OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWarehouses.map((wh) => (
            <div
              key={wh.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-xs px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700">
                    {wh.code}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>Operational</span>
                  </span>
                </div>

                <h3 className="font-black text-slate-900 text-base">{wh.name}</h3>

                <div className="flex items-start gap-1.5 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{wh.location || 'Theog, Himachal Pradesh'}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  onClick={() => setIsTransferModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Truck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Dispatch Stock From Here</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: STOCK TRANSFER LEDGER */}
      {activeTab === 'transfers' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          {filteredMovements.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <Truck className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-bold text-slate-900">No Stock Transfers Recorded</p>
              <p className="text-xs text-slate-500 mt-1">Initiate a transfer to dispatch stock between godowns.</p>
              <button
                onClick={() => setIsTransferModalOpen(true)}
                className="mt-3 text-xs font-bold text-emerald-600 hover:underline"
              >
                + Initiate Stock Transfer
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Transfer #</th>
                    <th className="py-3 px-4">Source Depot</th>
                    <th className="py-3 px-4">Destination</th>
                    <th className="py-3 px-4">Product & Batch</th>
                    <th className="py-3 px-4 text-right">Quantity</th>
                    <th className="py-3 px-4">Vehicle / Notes</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredMovements.map((m) => {
                    const src = warehouses.find((w) => w.id === m.source_warehouse_id);
                    const dest = warehouses.find((w) => w.id === m.dest_warehouse_id);
                    const prod = products.find((p) => p.id === m.product_id);
                    const statusInfo = STATUS_CONFIG[m.status] || STATUS_CONFIG.PENDING;

                    return (
                      <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          {m.movement_no}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-700">
                          {src?.name || 'Central Godown'}
                        </td>
                        <td className="py-3 px-4 font-semibold text-emerald-700 flex items-center gap-1">
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                          <span>{dest?.name || 'Sub-Depot'}</span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{prod?.name || 'Agri Product'}</p>
                          <p className="text-[10px] font-mono text-slate-500">Batch: {m.batch_no || 'N/A'}</p>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-900 text-sm">
                          {m.quantity} {prod?.unit_measure || 'Units'}
                        </td>
                        <td className="py-3 px-4 text-slate-600 max-w-[200px] truncate">
                          {m.notes || 'Routine stock rebalance'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border inline-flex items-center gap-1 ${statusInfo.badge}`}
                          >
                            <statusInfo.icon className="w-3 h-3" />
                            <span>{statusInfo.label}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {m.status === 'IN_TRANSIT' ? (
                            <button
                              onClick={() =>
                                updateMovementStatus(m.id, 'RECEIVED', m.product_id, m.quantity)
                              }
                              className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors shadow-2xs inline-flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              <span>Confirm Receipt</span>
                            </button>
                          ) : (
                            <span className="text-slate-400 text-[11px] font-medium">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODALS */}
      <WarehouseModal
        isOpen={isWarehouseModalOpen}
        onClose={() => setIsWarehouseModalOpen(false)}
        onSave={async (data) => {
          await createWarehouse(data);
        }}
      />

      <StockTransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        warehouses={warehouses}
        products={products}
        onSave={async (data) => {
          await createStockTransfer(data);
        }}
      />
    </div>
  );
};

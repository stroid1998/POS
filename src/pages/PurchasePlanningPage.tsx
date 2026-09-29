import React, { useEffect, useState, useMemo } from 'react';
import { usePurchasePlanningStore } from '../store/usePurchasePlanningStore';
import { ReorderItem, PurchaseIndent } from '../services/purchasePlanningService';
import { PurchaseIndentModal } from '../components/purchase/PurchaseIndentModal';
import {
  ClipboardList,
  AlertTriangle,
  PackageX,
  FileCheck2,
  RefreshCw,
  Search,
  Building2,
  Truck,
  Send,
  CheckCircle2,
  IndianRupee,
} from 'lucide-react';

const STATUS_BADGES: Record<PurchaseIndent['status'], { label: string; badge: string }> = {
  DRAFT: { label: 'Draft', badge: 'bg-slate-100 text-slate-700 border-slate-200' },
  SENT_TO_SUPPLIER: { label: 'Issued to Depot', badge: 'bg-blue-50 text-blue-800 border-blue-200' },
  CONFIRMED: { label: 'Confirmed by Depot', badge: 'bg-purple-50 text-purple-800 border-purple-200' },
  IN_TRANSIT: { label: 'Dispatched / In Transit', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  RECEIVED: { label: 'Received in Godown', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
};

export const PurchasePlanningPage: React.FC = () => {
  const {
    reorderItems,
    indents,
    activeTab,
    urgencyFilter,
    searchQuery,
    selectedSupplier,
    isLoading,
    setActiveTab,
    setUrgencyFilter,
    setSearchQuery,
    setSelectedSupplier,
    fetchSuggestions,
    fetchIndents,
    createIndent,
    updateIndentStatus,
  } = usePurchasePlanningStore();

  const [selectedItems, setSelectedItems] = useState<ReorderItem[]>([]);
  const [isIndentModalOpen, setIsIndentModalOpen] = useState(false);

  useEffect(() => {
    fetchSuggestions();
    fetchIndents();
  }, [fetchSuggestions, fetchIndents]);

  // Unique suppliers from suggestions
  const suppliers = useMemo(() => {
    const set = new Set<string>();
    reorderItems.forEach((item) => set.add(item.preferredSupplier));
    return Array.from(set);
  }, [reorderItems]);

  // Filtered Suggestions
  const filteredSuggestions = useMemo(() => {
    return reorderItems.filter((item) => {
      const matchesSearch =
        item.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.product.brand.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesUrgency = urgencyFilter === 'ALL' || item.urgency === urgencyFilter;
      const matchesSupplier =
        selectedSupplier === 'ALL' || item.preferredSupplier === selectedSupplier;
      return matchesSearch && matchesUrgency && matchesSupplier;
    });
  }, [reorderItems, searchQuery, urgencyFilter, selectedSupplier]);

  // KPIs
  const stats = useMemo(() => {
    const totalDeficitItems = reorderItems.length;
    const criticalStockouts = reorderItems.filter((i) => i.urgency === 'CRITICAL').length;
    const totalReorderVal = reorderItems.reduce((sum, i) => sum + i.estimatedCost, 0);
    const activeIndentsCount = indents.filter((i) => i.status !== 'RECEIVED').length;
    return { totalDeficitItems, criticalStockouts, totalReorderVal, activeIndentsCount };
  }, [reorderItems, indents]);

  // Toggle selection for batch indent
  const toggleItemSelection = (item: ReorderItem) => {
    if (selectedItems.some((i) => i.product.id === item.product.id)) {
      setSelectedItems(selectedItems.filter((i) => i.product.id !== item.product.id));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const selectAll = () => {
    if (selectedItems.length === filteredSuggestions.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems([...filteredSuggestions]);
    }
  };

  return (
    <div className="space-y-5 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <ClipboardList className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Purchase Planning & Auto-Reorder Portal
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Run-rate stock forecasting, supplier purchase indents, and distributor self-service portal.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {selectedItems.length > 0 && activeTab === 'suggestions' && (
            <button
              onClick={() => setIsIndentModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Issue Indent ({selectedItems.length} Items)</span>
            </button>
          )}

          <button
            onClick={() => {
              fetchSuggestions();
              fetchIndents();
            }}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
            title="Recalculate Run-Rate"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Reorder Deficit</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">{stats.totalDeficitItems}</span>
            <span className="text-xs text-amber-600 font-semibold">SKUs</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Critical Stock-Outs</span>
            <PackageX className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-rose-700">{stats.criticalStockouts}</span>
            <span className="text-xs text-rose-600 font-semibold">Immediate</span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Suggested Order Value</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              ₹{stats.totalReorderVal.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Active Supplier POs</span>
            <Truck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-blue-700">{stats.activeIndentsCount}</span>
            <span className="text-xs text-blue-600 font-medium">Pending Delivery</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('suggestions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'suggestions'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            <span>Reorder Suggestions ({reorderItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('indents')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'indents'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Issued Purchase Indents ({indents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('portal')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeTab === 'portal'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Distributor Portal View</span>
          </button>
        </div>

        {/* Filters */}
        {activeTab === 'suggestions' && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white"
            >
              <option value="ALL">All Urgency</option>
              <option value="CRITICAL">Critical Only</option>
              <option value="LOW_STOCK">Low Stock</option>
            </select>

            <select
              value={selectedSupplier}
              onChange={(e) => setSelectedSupplier(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium bg-white"
            >
              <option value="ALL">All Depots</option>
              {suppliers.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <div className="relative w-44 sm:w-48">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:border-emerald-500 font-medium"
              />
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: REORDER SUGGESTIONS */}
      {activeTab === 'suggestions' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          {filteredSuggestions.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-900">Inventory Levels Healthy</p>
              <p className="text-xs text-slate-500 mt-1">
                All apple orchard pesticides and fertilizers are above minimum threshold levels.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4 w-10">
                      <input
                        type="checkbox"
                        checked={
                          selectedItems.length > 0 &&
                          selectedItems.length === filteredSuggestions.length
                        }
                        onChange={selectAll}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                    </th>
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Manufacturer / Depot</th>
                    <th className="py-3 px-4 text-center">Stock vs Min</th>
                    <th className="py-3 px-4 text-right">Suggested Qty</th>
                    <th className="py-3 px-4 text-right">Est. Wholesale Cost</th>
                    <th className="py-3 px-4 text-center">Urgency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredSuggestions.map((item) => {
                    const isSelected = selectedItems.some((i) => i.product.id === item.product.id);
                    return (
                      <tr
                        key={item.product.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isSelected ? 'bg-emerald-50/40' : ''
                        }`}
                      >
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleItemSelection(item)}
                            className="rounded text-emerald-600 focus:ring-emerald-500"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{item.product.name}</p>
                          <p className="text-[11px] text-slate-500">{item.product.category}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-700">{item.preferredSupplier}</p>
                          <p className="text-[10px] text-slate-400 font-mono">Brand: {item.product.brand}</p>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="font-mono font-bold text-slate-900">
                            <span className={item.currentStock === 0 ? 'text-rose-600' : 'text-amber-600'}>
                              {item.currentStock}
                            </span>
                            <span className="text-slate-400"> / {item.minStockLevel}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-900 text-sm">
                          {item.suggestedReorderQty} {item.product.unit_measure}
                        </td>
                        <td className="py-3 px-4 text-right font-black text-emerald-700 text-sm">
                          ₹{item.estimatedCost.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                              item.urgency === 'CRITICAL'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {item.urgency === 'CRITICAL' ? 'Critical' : 'Low Stock'}
                          </span>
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

      {/* TAB 2: ISSUED PURCHASE INDENTS */}
      {activeTab === 'indents' && (
        <div className="space-y-3">
          {indents.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 shadow-2xs">
              <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-900">No Purchase Indents Generated</p>
              <p className="text-xs text-slate-500 mt-1">
                Select items from the Reorder Suggestions tab to issue a new distributor PO.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {indents.map((indent) => {
                const statusMeta = STATUS_BADGES[indent.status] || STATUS_BADGES.DRAFT;
                return (
                  <div
                    key={indent.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-xs px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-800">
                          {indent.indentNo}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${statusMeta.badge}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <h3 className="font-black text-slate-900 text-base">{indent.supplierName}</h3>
                        <span className="text-base font-black text-emerald-700">
                          ₹{indent.totalAmount.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500">
                        Date: {new Date(indent.createdAt).toLocaleDateString('en-IN')} • Items:{' '}
                        {indent.items.length} SKUs
                      </p>

                      {indent.notes && (
                        <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                          {indent.notes}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <select
                        value={indent.status}
                        onChange={(e) => updateIndentStatus(indent.id, e.target.value as any)}
                        className="px-2 py-1 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                      >
                        <option value="DRAFT">Draft</option>
                        <option value="SENT_TO_SUPPLIER">Issued to Depot</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="IN_TRANSIT">In Transit</option>
                        <option value="RECEIVED">Received</option>
                      </select>

                      <button
                        onClick={() => {
                          const msg = `*Purchase Order - Kanwar Enterprises Theog*\nPO: ${
                            indent.indentNo
                          }\nSupplier: ${indent.supplierName}\nTotal Items: ${
                            indent.items.length
                          }\nTotal Value: ₹${indent.totalAmount.toLocaleString(
                            'en-IN'
                          )}\nPlease confirm dispatch date.`;
                          window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors shadow-2xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send WhatsApp</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DISTRIBUTOR PORTAL SIMULATION */}
      {activeTab === 'portal' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                <span>Distributor & Depot Self-Service Extranet</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulated secure portal view for regional pesticide distributors (Bayer, Syngenta, Rallis)
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
              Distributor Extranet
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              Regional depot sales managers can log in using their registered GSTIN to view pending purchase orders
              issued by Kanwar Enterprises, upload digital delivery chalans / e-way bills, and confirm delivery
              ETA to Shali Bazar Godown.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-white rounded-xl border border-slate-200 text-center">
                <span className="text-xs text-slate-500 font-bold uppercase">Pending POs</span>
                <p className="text-xl font-black text-slate-900 mt-1">{indents.length}</p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200 text-center">
                <span className="text-xs text-slate-500 font-bold uppercase">Total Order Value</span>
                <p className="text-xl font-black text-emerald-700 mt-1">
                  ₹{indents.reduce((sum, i) => sum + i.totalAmount, 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200 text-center">
                <span className="text-xs text-slate-500 font-bold uppercase">Average Dispatch Turnaround</span>
                <p className="text-xl font-black text-blue-700 mt-1">48 Hours</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Indent Modal */}
      <PurchaseIndentModal
        isOpen={isIndentModalOpen}
        onClose={() => {
          setIsIndentModalOpen(false);
          setSelectedItems([]);
        }}
        selectedItems={selectedItems}
        supplierName={selectedItems[0]?.preferredSupplier || 'Bayer CropScience Depot'}
        onConfirm={(data) => {
          createIndent(data);
          setActiveTab('indents');
        }}
      />
    </div>
  );
};

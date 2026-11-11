import React, { useEffect, useState } from 'react';
import {
  Truck,
  Plus,
  Printer,
  MapPin,
  Clock,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  Banknote,
  Search,
  Check,
  ChevronRight,
} from 'lucide-react';
import { useDeliveryStore } from '../store/useDeliveryStore';
import { formatINR, formatISTDate } from '../lib/utils';
import { CreateRunModal } from '../components/delivery/CreateRunModal';
import { ProofOfDeliveryModal } from '../components/delivery/ProofOfDeliveryModal';
import { EmptyState } from '../components/ui/EmptyState';
import { DeliveryStatus } from '../types/delivery';

export const DeliveryPage: React.FC = () => {
  const {
    runs,
    vehicles,
    selectedRunId,
    filterStatus,
    loadData,
    selectRun,
    setFilterStatus,
    openCreateRun,
    openPODModal,
    updateRunStatus,
    updateStopStatus,
  } = useDeliveryStore();

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedRun = runs.find((r) => r.id === selectedRunId) || runs[0];

  // Metrics
  const activeRuns = runs.filter(
    (r) => r.status === 'OUT_FOR_DELIVERY' || r.status === 'DISPATCHED'
  );
  const allStops = runs.flatMap((r) => r.stops);
  const pendingStops = allStops.filter((s) => s.status === 'PENDING').length;
  const deliveredStops = allStops.filter((s) => s.status === 'DELIVERED').length;
  const totalCodInTransit = runs.reduce((acc, r) => acc + (r.totalCashToCollect || 0), 0);
  const totalCashCollected = runs.reduce((acc, r) => acc + (r.cashCollected || 0), 0);

  // Filtered runs
  const filteredRuns = runs.filter((r) => {
    if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchRoute = r.routeTitle.toLowerCase().includes(q);
      const matchDriver = r.driverName.toLowerCase().includes(q);
      const matchVehicle = r.vehicleReg.toLowerCase().includes(q);
      const matchNumber = r.runNumber.toLowerCase().includes(q);
      return matchRoute || matchDriver || matchVehicle || matchNumber;
    }
    return true;
  });

  const handlePrintManifest = () => {
    window.print();
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
              Mountain Logistics
            </span>
            <span className="text-xs text-slate-500 font-medium">Theog Headquarter • Fleet: {vehicles.length} Vehicles</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <Truck className="w-6 h-6 text-emerald-600" /> Delivery & Route Management
          </h1>
          <p className="text-xs text-slate-500">
            Dispatch mountain runs, track apple-belt delivery stops, and reconcile Cash on Delivery.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrintManifest}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition active:scale-98"
          >
            <Printer className="w-3.5 h-3.5" /> Print Manifest
          </button>
          <button
            type="button"
            onClick={openCreateRun}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition active:scale-98"
          >
            <Plus className="w-4 h-4" /> Dispatch Run
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Runs</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono">{activeRuns.length}</p>
          <p className="text-[10px] text-slate-500">Vehicles on mountain roads</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pending Stops</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-700 font-mono">{pendingStops}</p>
          <p className="text-[10px] text-slate-500">Awaiting orchard delivery</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Delivered Today</span>
            <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-sky-700 font-mono">{deliveredStops}</p>
          <p className="text-[10px] text-slate-500">Proof of delivery verified</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Cash in Transit</span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
              <Banknote className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-purple-700 font-mono">{formatINR(totalCashCollected)}</p>
          <p className="text-[10px] text-slate-500">Of {formatINR(totalCodInTransit)} COD target</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Delivery Runs List (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Search & Filter Bar */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search run #, route, driver..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[11px] font-bold">
              {(['ALL', 'OUT_FOR_DELIVERY', 'SCHEDULED', 'COMPLETED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                    filterStatus === st
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st === 'ALL'
                    ? 'All Runs'
                    : st === 'OUT_FOR_DELIVERY'
                    ? 'On Road'
                    : st === 'SCHEDULED'
                    ? 'Scheduled'
                    : 'Completed'}
                </button>
              ))}
            </div>
          </div>

          {/* Runs List */}
          <div className="space-y-3">
            {filteredRuns.length === 0 ? (
              <EmptyState
                icon={Truck}
                title="No Delivery Runs Found"
                description={
                  searchQuery || filterStatus !== 'ALL'
                    ? 'No delivery dispatches match your search or filter. Reset filters to see all runs.'
                    : 'No orchard delivery runs scheduled for today. Dispatch a new route to get started.'
                }
                actionLabel={
                  searchQuery || filterStatus !== 'ALL' ? 'Reset Filters' : 'Dispatch New Run'
                }
                onAction={() => {
                  if (searchQuery || filterStatus !== 'ALL') {
                    setSearchQuery('');
                    setFilterStatus('ALL');
                  } else {
                    openCreateRun();
                  }
                }}
              />
            ) : (
              filteredRuns.map((run) => {
                const isSelected = run.id === selectedRun?.id;
                const completedCount = run.stops.filter((s) => s.status === 'DELIVERED').length;
                const progressPct =
                  run.stops.length > 0 ? Math.round((completedCount / run.stops.length) * 100) : 0;

                return (
                  <div
                    key={run.id}
                    onClick={() => selectRun(run.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition text-left space-y-2.5 ${
                      isSelected
                        ? 'bg-emerald-50/50 border-emerald-500 shadow-sm'
                        : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-slate-900">{run.runNumber}</span>
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            run.status === 'OUT_FOR_DELIVERY'
                              ? 'bg-amber-100 text-amber-800'
                              : run.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {run.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">{run.date}</span>
                    </div>

                    <p className="text-xs font-black text-slate-800 leading-snug line-clamp-1">
                      {run.routeTitle}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 font-medium">
                        <User className="w-3 h-3 text-slate-400" />
                        {run.driverName}
                      </span>
                      <span className="font-mono font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                        {run.vehicleReg}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-slate-500">
                          {completedCount} of {run.stops.length} stops delivered
                        </span>
                        <span className="text-emerald-700 font-mono">{progressPct}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-600 h-1.5 rounded-full transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Selected Run Detail (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {selectedRun ? (
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
              {/* Run Detail Header */}
              <div className="bg-slate-900 text-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 bg-white/20 rounded-md">
                        {selectedRun.runNumber}
                      </span>
                      <span className="text-xs text-slate-300 font-medium">
                        Date: {formatISTDate(selectedRun.createdAt)}
                      </span>
                    </div>
                    <h2 className="text-base font-black tracking-tight">{selectedRun.routeTitle}</h2>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={selectedRun.status}
                    onChange={(e) => updateRunStatus(selectedRun.id, e.target.value as DeliveryStatus)}
                    className="bg-slate-800 text-white text-xs font-bold border border-slate-700 rounded-xl px-3 py-1.5 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="DISPATCHED">DISPATCHED</option>
                    <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>

                {/* Driver & Vehicle Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Vehicle</span>
                    <span className="font-bold">{selectedRun.vehicleReg}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Driver</span>
                    <span className="font-bold flex items-center gap-1">
                      {selectedRun.driverName}
                      <a
                        href={`tel:${selectedRun.driverPhone}`}
                        className="text-emerald-400 hover:text-emerald-300"
                        title="Call Driver"
                      >
                        <Phone className="w-3 h-3" />
                      </a>
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Timing</span>
                    <span className="font-bold">
                      {selectedRun.departureTime} – {selectedRun.estimatedReturn}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">COD Total</span>
                    <span className="font-bold font-mono text-emerald-400">
                      {formatINR(selectedRun.totalCashToCollect)}
                    </span>
                  </div>
                </div>

                {selectedRun.notes && (
                  <div className="p-2.5 bg-slate-800/80 rounded-xl text-xs text-slate-300 flex items-start gap-2">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{selectedRun.notes}</span>
                  </div>
                )}
              </div>

              {/* Stop Timeline */}
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" /> Mountain Stops Sequence (
                    {selectedRun.stops.length})
                  </h3>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Cash Collected: {formatINR(selectedRun.cashCollected)}
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedRun.stops.map((stop, idx) => {
                    const isDelivered = stop.status === 'DELIVERED';
                    const isPending = stop.status === 'PENDING';

                    return (
                      <div
                        key={stop.id}
                        className={`p-4 rounded-2xl border transition ${
                          isDelivered
                            ? 'bg-emerald-50/30 border-emerald-200'
                            : 'bg-white border-slate-200 shadow-xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                                isDelivered
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-900 text-white'
                              }`}
                            >
                              {isDelivered ? <Check className="w-4 h-4" /> : idx + 1}
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-900">{stop.customerName}</span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                  {stop.village}
                                </span>
                                {stop.altitudeMeters && (
                                  <span className="text-[10px] font-mono text-slate-400">
                                    {stop.altitudeMeters}m alt
                                  </span>
                                )}
                              </div>

                              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                {stop.deliveryAddress || 'Village Orchard Gate'}
                              </p>

                              <p className="text-xs text-slate-700 font-medium pt-1">
                                <span className="font-bold">Items:</span> {stop.itemsSummary || 'Agri inputs'}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0 space-y-1">
                            <p className="text-xs font-black font-mono text-slate-900">
                              {formatINR(stop.totalAmount)}
                            </p>
                            <span
                              className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                stop.paymentMode === 'CASH'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {stop.paymentMode === 'CASH' ? 'COD Due' : stop.paymentMode}
                            </span>
                          </div>
                        </div>

                        {/* Stop Status and POD Actions */}
                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                          <div className="text-[11px]">
                            {isDelivered ? (
                              <span className="text-emerald-700 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Received by: {stop.recipientName || 'Verified'}
                              </span>
                            ) : (
                              <span className="text-amber-700 font-medium flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> Pending Delivery
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => updateStopStatus(selectedRun.id, stop.id, 'FAILED')}
                                  className="px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                >
                                  Failed / Return
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openPODModal(selectedRun.id, stop)}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold rounded-lg shadow-xs transition active:scale-98 flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" /> Record POD
                                </button>
                              </>
                            )}

                            {isDelivered && (
                              <span className="text-[10px] font-mono text-slate-400">
                                {stop.deliveredAt ? formatISTDate(stop.deliveredAt) : 'Done'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Run Footer Cash Reconciliation */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-700">Cash Reconciliation for this Run:</span>
                    <p className="text-[11px] text-slate-500">
                      Total COD Target: {formatINR(selectedRun.totalCashToCollect)} • Driver Collected:{' '}
                      <span className="font-bold text-emerald-700">
                        {formatINR(selectedRun.cashCollected)}
                      </span>
                    </p>
                  </div>

                  {selectedRun.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={() => updateRunStatus(selectedRun.id, 'COMPLETED')}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 self-start sm:self-auto"
                    >
                      Close & Complete Run <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
              <Truck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">Select a Delivery Run</p>
              <p className="text-xs text-slate-400">View stop details, manifests and proof of delivery.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateRunModal />
      <ProofOfDeliveryModal />
    </div>
  );
};

export default DeliveryPage;

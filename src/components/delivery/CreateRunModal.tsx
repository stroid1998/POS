import React, { useState } from 'react';
import { X, Truck, User, MapPin, Plus, Trash2, Calendar, Clock, AlertCircle } from 'lucide-react';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import { DeliveryStop, Vehicle } from '../../types/delivery';

const VILLAGES = [
  'Theog',
  'Shali Bazar',
  'Matiana',
  'Sandhu',
  'Narkanda',
  'Thanedhar',
  'Kotkhai',
  'Kharapathar',
  'Rohru',
  'Kumarsain',
  'Kiari',
  'Chhaila',
  'Jubbal',
  'Fagu',
];

const SUGGESTED_ROUTES = [
  'Theog - Matiana - Narkanda High-Ridge Route',
  'Theog - Sandhu - Kotkhai Valley Route',
  'Theog - Chhaila - Kharapathar - Jubbal Route',
  'Theog - Kumarsain - Kingal Belt Route',
  'Theog - Fagu - Kufri Upper Ridge Route',
];

interface TempStop {
  id: string;
  customerName: string;
  customerPhone: string;
  village: string;
  deliveryAddress: string;
  itemsSummary: string;
  itemCount: number;
  totalAmount: number;
  paymentMode: 'CASH' | 'UPI' | 'KHATA';
}

export const CreateRunModal: React.FC = () => {
  const { isCreateRunOpen, closeCreateRun, vehicles, createRun } = useDeliveryStore();

  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id || '');
  const [routeTitle, setRouteTitle] = useState<string>(SUGGESTED_ROUTES[0]);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [departureTime, setDepartureTime] = useState<string>('09:00 AM');
  const [estimatedReturn, setEstimatedReturn] = useState<string>('04:00 PM');
  const [notes, setNotes] = useState<string>('');

  // Stops state
  const [stops, setStops] = useState<TempStop[]>([
    {
      id: 'tmp-1',
      customerName: '',
      customerPhone: '',
      village: 'Theog',
      deliveryAddress: '',
      itemsSummary: '',
      itemCount: 1,
      totalAmount: 0,
      paymentMode: 'CASH',
    },
  ]);

  if (!isCreateRunOpen) return null;

  const selectedVehicle: Vehicle | undefined = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];

  const handleAddStop = () => {
    setStops([
      ...stops,
      {
        id: `tmp-${Date.now()}`,
        customerName: '',
        customerPhone: '',
        village: 'Theog',
        deliveryAddress: '',
        itemsSummary: '',
        itemCount: 1,
        totalAmount: 0,
        paymentMode: 'CASH',
      },
    ]);
  };

  const handleRemoveStop = (index: number) => {
    if (stops.length <= 1) return;
    setStops(stops.filter((_, i) => i !== index));
  };

  const handleStopChange = (index: number, field: keyof TempStop, value: unknown) => {
    const updated = [...stops];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (updated[index] as any)[field] = value;
    setStops(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedVehicle) return;

    // Filter valid stops
    const validStops = stops.filter((s) => s.customerName.trim().length > 0);
    if (validStops.length === 0) {
      alert('Please add at least one stop with a customer name.');
      return;
    }

    const runNumber = `RUN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const deliveryStops: DeliveryStop[] = validStops.map((s, idx) => ({
      id: `stop-${Date.now()}-${idx}`,
      runId: '',
      sequence: idx + 1,
      customerName: s.customerName,
      customerPhone: s.customerPhone,
      village: s.village,
      deliveryAddress: s.deliveryAddress,
      itemCount: s.itemCount,
      itemsSummary: s.itemsSummary,
      totalAmount: s.totalAmount,
      paymentMode: s.paymentMode,
      paymentStatus: s.paymentMode === 'CASH' ? 'COD_PENDING' : 'PAID',
      status: 'PENDING',
    }));

    const totalCash = deliveryStops
      .filter((s) => s.paymentMode === 'CASH')
      .reduce((sum, s) => sum + s.totalAmount, 0);

    createRun({
      runNumber,
      date,
      vehicleId: selectedVehicle.id,
      vehicleReg: selectedVehicle.registrationNumber,
      vehicleModel: selectedVehicle.name,
      driverName: selectedVehicle.driverName,
      driverPhone: selectedVehicle.driverPhone,
      routeTitle,
      departureTime,
      estimatedReturn,
      status: 'SCHEDULED',
      stops: deliveryStops,
      totalCashToCollect: totalCash,
      notes,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Dispatch Mountain Delivery Run</h2>
              <p className="text-xs text-slate-400">Assign vehicle, driver, route stops & COD collections</p>
            </div>
          </div>
          <button
            onClick={closeCreateRun}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Vehicle & Driver Selection */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-slate-500" /> Vehicle & Driver Assignment
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Mountain Vehicle</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.registrationNumber}) — {v.capacityKg} kg cap
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Driver Details</label>
                <div className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {selectedVehicle?.driverName || 'Assign Driver'}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">{selectedVehicle?.driverPhone}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Dispatch Date</label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Departure Time</label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    placeholder="e.g. 09:00 AM"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Est. Return</label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={estimatedReturn}
                    onChange={(e) => setEstimatedReturn(e.target.value)}
                    placeholder="e.g. 04:30 PM"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Route Title / Description</label>
              <input
                type="text"
                list="route-suggestions"
                value={routeTitle}
                onChange={(e) => setRouteTitle(e.target.value)}
                placeholder="e.g. Theog - Sandhu - Kotkhai Valley Route"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
              <datalist id="route-suggestions">
                {SUGGESTED_ROUTES.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Section 2: Route Stops */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-500" /> Delivery Stops ({stops.length})
              </h3>
              <button
                type="button"
                onClick={handleAddStop}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Stop
              </button>
            </div>

            <div className="space-y-3">
              {stops.map((stop, idx) => (
                <div
                  key={stop.id}
                  className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 relative group"
                >
                  <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                    <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      Stop #{idx + 1}
                    </span>

                    {stops.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveStop(idx)}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Customer / Grower</label>
                      <input
                        type="text"
                        value={stop.customerName}
                        onChange={(e) => handleStopChange(idx, 'customerName', e.target.value)}
                        placeholder="e.g. Rajinder Singha"
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={stop.customerPhone}
                        onChange={(e) => handleStopChange(idx, 'customerPhone', e.target.value)}
                        placeholder="+91-98160..."
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Village / Destination</label>
                      <select
                        value={stop.village}
                        onChange={(e) => handleStopChange(idx, 'village', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                      >
                        {VILLAGES.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Items Summary / Fertilizer Bags
                      </label>
                      <input
                        type="text"
                        value={stop.itemsSummary}
                        onChange={(e) => handleStopChange(idx, 'itemsSummary', e.target.value)}
                        placeholder="e.g. 5x YaraLiva CALCINIT 25kg, 2x Mancozeb"
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Mode</label>
                      <select
                        value={stop.paymentMode}
                        onChange={(e) => handleStopChange(idx, 'paymentMode', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                      >
                        <option value="CASH">Cash on Delivery (COD)</option>
                        <option value="UPI">UPI Prepaid</option>
                        <option value="KHATA">Khata Seasonal Credit</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Address / Landmark</label>
                      <input
                        type="text"
                        value={stop.deliveryAddress}
                        onChange={(e) => handleStopChange(idx, 'deliveryAddress', e.target.value)}
                        placeholder="e.g. Near Shiv Mandir, Upper Orchard lane"
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Stop Value / COD Due (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={stop.totalAmount || ''}
                        onChange={(e) => handleStopChange(idx, 'totalAmount', parseFloat(e.target.value) || 0)}
                        placeholder="₹ Amount"
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Driver Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Special Mountain Route Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Road near Fagu has landslide diversion. Call farmer 30 mins before arrival."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <div className="flex items-center text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
              <AlertCircle className="w-3.5 h-3.5 mr-1.5 shrink-0" />
              Manifest will be automatically queued for driver pickup.
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={closeCreateRun}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition active:scale-98"
              >
                Create Delivery Run
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

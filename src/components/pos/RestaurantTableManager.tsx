import React, { useState } from 'react';
import { UtensilsCrossed, Users, Check, Printer, Clock } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';

interface DiningTable {
  id: string;
  name: string;
  capacity: number;
  status: 'vacant' | 'occupied' | 'billed';
  orderCount?: number;
  currentTotal?: number;
  seatedAt?: string;
}

const INITIAL_TABLES: DiningTable[] = [
  { id: 'T1', name: 'Table 1', capacity: 2, status: 'vacant' },
  { id: 'T2', name: 'Table 2', capacity: 4, status: 'occupied', orderCount: 3, currentTotal: 640, seatedAt: '12:45 PM' },
  { id: 'T3', name: 'Table 3', capacity: 4, status: 'vacant' },
  { id: 'T4', name: 'Table 4', capacity: 6, status: 'occupied', orderCount: 5, currentTotal: 1280, seatedAt: '01:10 PM' },
  { id: 'T5', name: 'Table 5 (Terrace)', capacity: 4, status: 'vacant' },
  { id: 'T6', name: 'Table 6 (Window)', capacity: 2, status: 'vacant' },
  { id: 'TA1', name: 'Takeaway Tab A', capacity: 0, status: 'vacant' },
  { id: 'TA2', name: 'Zomato/Swiggy Express', capacity: 0, status: 'occupied', orderCount: 2, currentTotal: 490, seatedAt: '01:25 PM' },
];

export const RestaurantTableManager: React.FC = () => {
  const [tables, setTables] = useState<DiningTable[]>(INITIAL_TABLES);
  const [activeTableId, setActiveTableId] = useState<string>('T1');
  const [kotFeedback, setKotFeedback] = useState<string | null>(null);
  const cartItemCount = useCartStore((state) => state.getItemCount());
  const cartNetAmount = useCartStore((state) => state.getNetAmount());

  const activeTable = tables.find((t) => t.id === activeTableId) || tables[0];

  const handleSelectTable = (tbl: DiningTable) => {
    setActiveTableId(tbl.id);
  };

  const handleSendToKOT = () => {
    if (cartItemCount === 0) {
      setKotFeedback('Add items to order before sending to kitchen KOT!');
      setTimeout(() => setKotFeedback(null), 3000);
      return;
    }

    setTables((prev) =>
      prev.map((t) =>
        t.id === activeTableId
          ? {
              ...t,
              status: 'occupied',
              orderCount: (t.orderCount || 0) + cartItemCount,
              currentTotal: (t.currentTotal || 0) + cartNetAmount,
              seatedAt: t.seatedAt || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            }
          : t
      )
    );

    setKotFeedback(`KOT Ticket sent to Kitchen for ${activeTable.name}!`);
    setTimeout(() => setKotFeedback(null), 3500);
  };

  const handleClearTable = (tblId: string) => {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tblId
          ? { ...t, status: 'vacant', orderCount: 0, currentTotal: 0, seatedAt: undefined }
          : t
      )
    );
  };

  return (
    <div className="bg-rose-950/40 border border-rose-900/50 rounded-2xl p-3 space-y-2.5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-rose-600/30 text-rose-300 flex items-center justify-center border border-rose-500/40">
            <UtensilsCrossed className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-black text-rose-200">Dine-In Table Selector & KOT Terminal</span>
            <span className="text-[10px] text-rose-400/80 block font-mono">
              Active: <strong className="text-white">{activeTable.name}</strong> ({activeTable.status.toUpperCase()})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeTable.status === 'occupied' && (
            <button
              type="button"
              onClick={() => handleClearTable(activeTable.id)}
              className="px-2 py-1 rounded-lg bg-rose-900/60 hover:bg-rose-800 text-rose-300 text-[10px] font-bold transition-all border border-rose-700/60 cursor-pointer"
            >
              Clear Table
            </button>
          )}

          <button
            type="button"
            onClick={handleSendToKOT}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-md shadow-rose-900/40 transition-all cursor-pointer active:scale-95"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Send KOT</span>
          </button>
        </div>
      </div>

      {kotFeedback && (
        <div className="p-2 rounded-xl bg-rose-900/80 border border-rose-500/60 text-white text-xs font-bold flex items-center gap-1.5 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{kotFeedback}</span>
        </div>
      )}

      {/* Tables Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
        {tables.map((tbl) => {
          const isSelected = tbl.id === activeTableId;
          const isOccupied = tbl.status === 'occupied';

          return (
            <button
              key={tbl.id}
              type="button"
              onClick={() => handleSelectTable(tbl)}
              className={`p-2 rounded-xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                isSelected
                  ? 'bg-rose-600 text-white border-white ring-2 ring-rose-400 shadow-md'
                  : isOccupied
                  ? 'bg-amber-950/60 border-amber-600/60 text-amber-200'
                  : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black truncate">{tbl.name}</span>
                {tbl.capacity > 0 && (
                  <span className="text-[9px] opacity-75 flex items-center gap-0.5">
                    <Users className="w-2.5 h-2.5" /> {tbl.capacity}
                  </span>
                )}
              </div>

              <div className="mt-2 text-[10px] font-mono flex items-center justify-between">
                <span className={`px-1 py-0.2 rounded font-bold text-[9px] uppercase ${
                  isOccupied ? 'bg-amber-500/30 text-amber-300' : 'bg-emerald-500/20 text-emerald-400'
                }`}>
                  {tbl.status}
                </span>

                {isOccupied && tbl.currentTotal ? (
                  <span className="font-bold">₹{tbl.currentTotal}</span>
                ) : null}
              </div>

              {isOccupied && tbl.seatedAt && (
                <span className="text-[8px] opacity-60 flex items-center gap-0.5 mt-1">
                  <Clock className="w-2 h-2" /> {tbl.seatedAt}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

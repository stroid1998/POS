import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Sprout,
  ShoppingBag,
  Plus,
  Search,
  Wifi,
  WifiOff,
  User,
  Phone,
  Calendar,
  LogOut,
  MessageCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFieldSalesStore } from '../store/useFieldSalesStore';
import { FieldOrderModal } from '../components/field/FieldOrderModal';
import { OrchardVisitModal } from '../components/field/OrchardVisitModal';
import { weatherService } from '../services/weatherService';
import { WeatherDayForecast } from '../types/cropCalendar';
import { Customer } from '../types/database';
import { OrchardVisit } from '../services/fieldSalesService';

export const MobileFieldAgentApp: React.FC = () => {
  const { profile, signOut } = useAuth();
  const {
    customers,
    products,
    visits,
    fieldOrders,
    selectedVillage,
    searchQuery,
    isOnline,
    setSelectedVillage,
    setSearchQuery,
    setIsOnline,
    initData,
    logVisit,
    bookFieldOrder,
  } = useFieldSalesStore();

  const [activeBottomNav, setActiveBottomNav] = useState<'VISITS' | 'ORDERS' | 'FARMERS' | 'ADVISORY'>('VISITS');
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [advisoryWeather, setAdvisoryWeather] = useState<WeatherDayForecast[]>([]);
  const [sprayAlert, setSprayAlert] = useState<{ alertType: string; message: string } | null>(null);

  // Monitor connectivity
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setIsOnline]);

  useEffect(() => {
    initData();
  }, [initData]);

  // Load weather for Theog valley
  useEffect(() => {
    weatherService.fetch7DayForecast('WESTERN_HIMALAYAN_TEMPERATE').then((days: WeatherDayForecast[]) => {
      setAdvisoryWeather(days);
      const today = days[0];
      if (today && today.sprayCondition !== 'OPTIMAL') {
        setSprayAlert({
          alertType: today.sprayCondition,
          message: today.advisoryNote,
        });
      }
    });
  }, []);

  // Filtered farmers
  const filteredCustomers = customers.filter((c: Customer) => {
    const matchesVillage = selectedVillage === 'ALL' || c.village === selectedVillage;
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery);
    return matchesVillage && matchesSearch;
  });

  const villages = Array.from(new Set(customers.map((c: Customer) => c.village).filter(Boolean))).sort();

  // Metrics for today
  const todayVisits = visits.length;
  const todayOrders = fieldOrders.length;
  const todayOrderVal = fieldOrders.reduce((sum: number, o) => sum + (o.net_amount || 0), 0);

  return (
    <div className="flex flex-col min-h-screen bg-slate-100 text-slate-900 font-sans max-w-md mx-auto relative shadow-2xl pb-20 select-none">
      {/* 1. Top Lightweight Mobile Bar */}
      <header className="sticky top-0 z-40 bg-emerald-800 text-white px-4 py-3 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-700 border border-emerald-500/50 flex items-center justify-center font-black text-sm">
              <Smartphone className="w-4 h-4 text-emerald-200" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-tight leading-tight">Field Agent Terminal</h1>
              <p className="text-[10px] text-emerald-200 font-mono">
                {profile?.full_name || 'Field Officer'} • Theog Zone
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Online / Offline status badge */}
            <span
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                isOnline ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30' : 'bg-rose-500 text-white'
              }`}
            >
              {isOnline ? <Wifi className="w-3 h-3 text-emerald-300" /> : <WifiOff className="w-3 h-3 text-white" />}
              {isOnline ? 'LIVE' : 'OFFLINE'}
            </span>

            <button
              onClick={() => signOut()}
              title="Logout"
              className="p-1.5 text-emerald-200 hover:text-white rounded-lg hover:bg-emerald-700/50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Rapid KPI Ticker */}
        <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-emerald-700/60 text-center">
          <div className="bg-emerald-900/40 rounded-xl p-1.5 border border-emerald-700/40">
            <span className="text-[9px] uppercase tracking-wider text-emerald-200 font-semibold block">Visits</span>
            <span className="text-base font-black font-mono leading-none">{todayVisits}</span>
          </div>
          <div className="bg-emerald-900/40 rounded-xl p-1.5 border border-emerald-700/40">
            <span className="text-[9px] uppercase tracking-wider text-emerald-200 font-semibold block">Orders</span>
            <span className="text-base font-black font-mono leading-none">{todayOrders}</span>
          </div>
          <div className="bg-emerald-900/40 rounded-xl p-1.5 border border-emerald-700/40">
            <span className="text-[9px] uppercase tracking-wider text-emerald-200 font-semibold block">Booked</span>
            <span className="text-base font-black font-mono leading-none">₹{(todayOrderVal / 1000).toFixed(1)}k</span>
          </div>
        </div>
      </header>

      {/* Spray Alert Notice if weather is risky */}
      {sprayAlert && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-semibold flex items-center justify-between gap-2 shadow-xs">
          <span className="truncate">⚠️ {sprayAlert.message}</span>
          <button
            onClick={() => setActiveBottomNav('ADVISORY')}
            className="text-[10px] font-black underline uppercase shrink-0"
          >
            Check
          </button>
        </div>
      )}

      {/* 2. Main Mobile Views */}
      <main className="flex-1 p-3 space-y-3 overflow-y-auto">
        {/* TAB 1: VISITS (Scouting Log) */}
        {activeBottomNav === 'VISITS' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-slate-900">Orchard Scouting Logs</h2>
                <p className="text-xs text-slate-500">Record grower stages & pest observations</p>
              </div>
              <button
                onClick={() => setIsVisitModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-bold text-xs shadow-sm transition-transform"
              >
                <Plus className="w-4 h-4" />
                <span>Log Visit</span>
              </button>
            </div>

            {visits.length === 0 ? (
              <div className="text-center py-12 px-4 bg-white rounded-2xl border border-dashed border-slate-300">
                <Sprout className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-700 text-sm">No Orchard Visits Logged</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Tap '+ Log Visit' when visiting a farmer orchard to record tree phenology and pest outbreaks.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {visits.map((vis: OrchardVisit) => (
                  <div
                    key={vis.id}
                    className="p-3.5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-black text-sm text-slate-900">{vis.growerName}</h4>
                        <p className="text-xs text-slate-500">{vis.village} • {vis.growerPhone}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-50 text-purple-700 border border-purple-200">
                        {vis.cropStage}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span className="font-semibold text-slate-900">Scout: </span>
                      {vis.observation}
                    </p>

                    {vis.recommendedSpray && (
                      <div className="text-[11px] font-mono text-emerald-800 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                        💊 Rx: {vis.recommendedSpray}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: REMOTE ORDERS */}
        {activeBottomNav === 'ORDERS' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-slate-900">Field Orders</h2>
                <p className="text-xs text-slate-500">Book remote grower orders for dispatch</p>
              </div>
              <button
                onClick={() => setIsOrderModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs shadow-sm transition-transform"
              >
                <Plus className="w-4 h-4" />
                <span>Book Order</span>
              </button>
            </div>

            {fieldOrders.length === 0 ? (
              <div className="text-center py-12 px-4 bg-white rounded-2xl border border-dashed border-slate-300">
                <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-700 text-sm">No Field Orders Yet</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Tap '+ Book Order' to create an invoice request for pesticides or fertilizers with offline sync.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {fieldOrders.map((ord) => {
                  const cust = customers.find((c: Customer) => c.id === ord.customer_id);
                  return (
                    <div
                      key={ord.id}
                      className="p-3.5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1.5"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-black text-sm text-slate-900">{cust?.name || 'Farmer Order'}</h4>
                          <p className="text-xs text-slate-500">
                            {cust?.village || 'Theog Zone'} • {ord.items?.length || 0} line items
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-black font-mono text-base text-emerald-700">
                            ₹{(ord.net_amount || 0).toLocaleString('en-IN')}
                          </span>
                          <span className="block text-[10px] font-bold text-slate-400 uppercase">
                            {ord.payment_mode}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100 font-mono">
                        <span>Ref: {ord.client_order_id ? ord.client_order_id.slice(-8) : ord.id.slice(0, 8)}</span>
                        <span className="text-emerald-600 font-bold">✓ Synced to Dexie</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FARMERS DIRECTORY */}
        {activeBottomNav === 'FARMERS' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <h2 className="text-base font-black text-slate-900">Grower Directory</h2>
              <p className="text-xs text-slate-500">Fast contact & WhatsApp lookup for assigned territory</p>
            </div>

            {/* Village Selector & Search */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search farmer or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  onClick={() => setSelectedVillage('ALL')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                    selectedVillage === 'ALL'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  All ({customers.length})
                </button>
                {villages.map((v) => (
                  <button
                    key={v}
                    onClick={() => setSelectedVillage(v)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                      selectedVillage === v
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Farmer Cards */}
            <div className="space-y-2">
              {filteredCustomers.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No growers found matching your search.
                </div>
              ) : (
                filteredCustomers.map((farmer: Customer) => (
                  <div
                    key={farmer.id}
                    className="p-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-sm text-slate-900 truncate">{farmer.name}</h4>
                        {farmer.orchard_name && (
                          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-md shrink-0">
                            {farmer.orchard_name}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{farmer.village || 'Theog Zone'} • {farmer.phone}</p>
                      <p className="text-[11px] font-mono text-emerald-700 font-bold mt-0.5">
                        Khata Bal: ₹{(farmer.current_balance || 0).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${farmer.phone}`}
                        className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                        title="Call Farmer"
                      >
                        <Phone className="w-4 h-4 text-emerald-600" />
                      </a>
                      <a
                        href={`https://wa.me/91${farmer.phone.replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(farmer.name)}%20ji,%20Kanwar%20Enterprises%20Field%20Officer%20here.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-colors"
                        title="WhatsApp Farmer"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: LIVE SPRAY ADVISORY */}
        {activeBottomNav === 'ADVISORY' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <h2 className="text-base font-black text-slate-900">Valley Spray Advisory</h2>
              <p className="text-xs text-slate-500">Live micrometeorology forecast & chemical spray windows</p>
            </div>

            {advisoryWeather.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading Open-Meteo data...</div>
            ) : (
              <div className="space-y-2">
                {advisoryWeather.map((day) => {
                  const isSafe = day.sprayCondition === 'OPTIMAL';
                  return (
                    <div
                      key={day.dateStr}
                      className={`p-3.5 rounded-2xl border shadow-2xs space-y-2 ${
                        isSafe ? 'bg-white border-slate-200/90' : 'bg-amber-50/60 border-amber-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-black text-sm text-slate-900">
                            {day.dayName} ({new Date(day.dateStr).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })})
                          </h4>
                          <p className="text-xs text-slate-500">Rain Prob: {day.rainProbPct}%</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                            isSafe
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}
                        >
                          {day.sprayCondition}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center text-[11px] bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Temp</span>
                          <span className="font-bold text-slate-700">{day.tempMinC}° - {day.tempMaxC}°C</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Rainfall</span>
                          <span className={`font-bold ${day.rainfallMm > 2 ? 'text-rose-600' : 'text-slate-700'}`}>
                            {day.rainfallMm} mm
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Wind Drift</span>
                          <span className={`font-bold ${day.windSpeedKmh > 15 ? 'text-amber-600' : 'text-slate-700'}`}>
                            {day.windSpeedKmh} km/h
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 font-medium">
                        💡 {day.advisoryNote}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* 3. Bottom Mobile Fixed Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-slate-200/90 z-40 px-2 py-1.5 flex items-center justify-around shadow-lg">
        <button
          onClick={() => setActiveBottomNav('VISITS')}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-colors ${
            activeBottomNav === 'VISITS' ? 'text-purple-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sprout className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Scouting</span>
        </button>

        <button
          onClick={() => setActiveBottomNav('ORDERS')}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-colors ${
            activeBottomNav === 'ORDERS' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Orders</span>
        </button>

        <button
          onClick={() => setActiveBottomNav('FARMERS')}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-colors ${
            activeBottomNav === 'FARMERS' ? 'text-emerald-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Growers</span>
        </button>

        <button
          onClick={() => setActiveBottomNav('ADVISORY')}
          className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-colors ${
            activeBottomNav === 'ADVISORY' ? 'text-amber-600 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Advisory</span>
        </button>
      </nav>

      {/* Field Modals */}
      <OrchardVisitModal
        isOpen={isVisitModalOpen}
        onClose={() => setIsVisitModalOpen(false)}
        onSave={(data) => {
          logVisit(data);
          setIsVisitModalOpen(false);
        }}
      />

      <FieldOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        customers={customers}
        products={products}
        onConfirm={async (orderData) => {
          await bookFieldOrder(orderData);
          setIsOrderModalOpen(false);
        }}
      />
    </div>
  );
};

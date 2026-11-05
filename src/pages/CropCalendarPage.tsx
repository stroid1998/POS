import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  MapPin,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FS25ConsoleView } from '../components/calendar/FS25ConsoleView';
import { WeatherThreatBanner } from '../components/calendar/WeatherThreatBanner';
import {
  AGRO_CLIMATIC_ZONES,
  MASTER_CROPS,
  MOCK_WEATHER_RIBBON,
} from '../data/cropCalendarData';
import { AgroClimaticZoneId, CropCategory, WeatherDayForecast } from '../types/cropCalendar';
import { weatherService } from '../services/weatherService';

export const CropCalendarPage: React.FC = () => {
  const navigate = useNavigate();

  // Selected Zone - defaults to Western Himalayan for Himachal tenants, but switchable
  const [activeZoneId, setActiveZoneId] = useState<AgroClimaticZoneId>(
    'WESTERN_HIMALAYAN_TEMPERATE'
  );

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CropCategory>('ALL');

  // Live Weather State
  const [weatherForecast, setWeatherForecast] = useState<WeatherDayForecast[]>(MOCK_WEATHER_RIBBON);
  const [isWeatherLoading, setIsWeatherLoading] = useState<boolean>(false);

  const currentZone =
    AGRO_CLIMATIC_ZONES.find((z) => z.id === activeZoneId) || AGRO_CLIMATIC_ZONES[0];

  const zoneCoords = weatherService.getCoordinates(activeZoneId);

  // Load live weather when zone changes
  useEffect(() => {
    let isMounted = true;
    setIsWeatherLoading(true);

    weatherService
      .fetch7DayForecast(activeZoneId)
      .then((data) => {
        if (isMounted) {
          setWeatherForecast(data);
        }
      })
      .catch((err) => {
        console.warn('Weather fetch error:', err);
      })
      .finally(() => {
        if (isMounted) {
          setIsWeatherLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeZoneId]);

  const zoneCrops = MASTER_CROPS.filter(
    (c) =>
      (c.stagesByZone[activeZoneId] || []).length > 0 ||
      (c.plantingMonthsByZone[activeZoneId] || []).length > 0
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-900">
      {/* 1. Top Banner & Regional Selector */}
      <div className="rounded-3xl p-6 border border-slate-200/90 bg-white shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border bg-emerald-100 text-emerald-800 border-emerald-200">
              AGRONOMIC ENGINE
            </span>
            <span className="text-xs font-mono text-slate-500">
              12-Month Sowing, Harvest & Mandi Pricing
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-2xs">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                Crop Calendar & Market Price Matrix
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Farming Simulator 25 matrix layout calibrated to regional agricultural realities.
              </p>
            </div>
          </div>
        </div>

        {/* Regional Zone Switcher */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 p-2 rounded-2xl border border-slate-200 bg-slate-50">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs font-bold text-slate-600">Region:</span>
            <select
              value={activeZoneId}
              onChange={(e) => setActiveZoneId(e.target.value as AgroClimaticZoneId)}
              className="border border-slate-300 bg-white text-slate-900 text-xs font-bold rounded-xl px-2.5 py-1.5 shadow-2xs focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
            >
              {AGRO_CLIMATIC_ZONES.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Quick Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Active Regional Crops
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{zoneCrops.length}</span>
            <span className="text-xs font-medium text-emerald-700">Configured</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Sowing & Harvest Blocks
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {zoneCrops.reduce(
                (acc, c) =>
                  acc +
                  (c.plantingMonthsByZone[activeZoneId] || []).length +
                  (c.harvestMonthsByZone[activeZoneId] || []).length,
                0
              )}
            </span>
            <span className="text-xs font-medium text-blue-600">Active Blocks</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Spray Advisory
            </span>
            {isWeatherLoading && <RefreshCw className="w-3 h-3 text-slate-400 animate-spin" />}
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`text-2xl font-black ${
                weatherForecast[0]?.sprayCondition === 'OPTIMAL'
                  ? 'text-emerald-700'
                  : weatherForecast[0]?.sprayCondition === 'MARGINAL'
                  ? 'text-amber-600'
                  : 'text-rose-600'
              }`}
            >
              {weatherForecast[0]?.sprayCondition || 'OPTIMAL'}
            </span>
            <span className="text-xs font-medium text-slate-500">Today</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Fast POS Billing
          </span>
          <button
            type="button"
            onClick={() => navigate('/pos')}
            className="mt-1 flex items-center justify-between text-xs font-bold transition-colors text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            <span>Open 1-Click Bundles</span>
            <ArrowRight className="w-4 h-4 text-emerald-600" />
          </button>
        </div>
      </div>

      {/* 3. The Core FS25 Matrix & Prices Console */}
      <FS25ConsoleView
        crops={MASTER_CROPS}
        activeZoneId={activeZoneId}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* 4. 7-Day Live Weather Threat Ribbon (Connected to Live Open-Meteo API) */}
      <WeatherThreatBanner
        forecast={weatherForecast}
        locationLabel={zoneCoords.label}
        elevation={currentZone.elevationRange}
        isDarkTheme={false}
      />
    </div>
  );
};

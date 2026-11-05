import React from 'react';
import { CloudRain, Wind, AlertTriangle, CheckCircle2, ShieldAlert, Sparkles, MapPin } from 'lucide-react';
import { WeatherDayForecast } from '../../types/cropCalendar';

interface WeatherThreatBannerProps {
  forecast: WeatherDayForecast[];
  locationLabel: string;
  elevation: string;
  isDarkTheme?: boolean;
}

export const WeatherThreatBanner: React.FC<WeatherThreatBannerProps> = ({
  forecast,
  locationLabel,
  elevation,
  isDarkTheme = true,
}) => {
  return (
    <div
      className={`rounded-2xl p-4 shadow-md space-y-3 border transition-colors duration-200 ${
        isDarkTheme
          ? 'bg-slate-900 border-slate-800 text-white'
          : 'bg-white border-slate-200 text-slate-900 shadow-slate-200/50'
      }`}
    >
      {/* Top Header Row */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b pb-3 ${
          isDarkTheme ? 'border-slate-800' : 'border-slate-100'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
              isDarkTheme
                ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm font-black tracking-tight ${isDarkTheme ? 'text-white' : 'text-slate-900'}`}>
                7-Day Agronomic Weather & Spray Advisory
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                  isDarkTheme
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                }`}
              >
                LIVE METEO SYNC
              </span>
            </div>
            <div className={`flex items-center gap-2 text-xs ${isDarkTheme ? 'text-slate-400' : 'text-slate-500'}`}>
              <MapPin className="w-3 h-3" />
              <span>{locationLabel}</span>
              <span>•</span>
              <span className={`font-mono ${isDarkTheme ? 'text-slate-300' : 'text-slate-700'}`}>{elevation}</span>
            </div>
          </div>
        </div>

        {/* Safety Legend */}
        <div className="flex items-center gap-2 text-[11px] font-medium">
          <div
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border ${
              isDarkTheme
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Optimal Window
          </div>
          <div
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border ${
              isDarkTheme
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Marginal Foliage
          </div>
          <div
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border ${
              isDarkTheme
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            Drift / Rain Risk
          </div>
        </div>
      </div>

      {/* 7-Day Forecast Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {forecast.map((day, idx) => {
          const isToday = idx === 0;
          return (
            <div
              key={day.dateStr}
              className={`rounded-xl p-2.5 flex flex-col justify-between transition-all border ${
                day.sprayCondition === 'HAZARDOUS'
                  ? isDarkTheme
                    ? 'bg-rose-950/30 border-rose-800/40 text-rose-100 hover:bg-rose-950/50'
                    : 'bg-rose-50/80 border-rose-200 text-rose-950 hover:bg-rose-100/70'
                  : day.sprayCondition === 'MARGINAL'
                  ? isDarkTheme
                    ? 'bg-amber-950/30 border-amber-800/40 text-amber-100 hover:bg-amber-950/50'
                    : 'bg-amber-50/80 border-amber-200 text-amber-950 hover:bg-amber-100/70'
                  : isDarkTheme
                  ? 'bg-slate-800/60 border-slate-700/60 text-slate-100 hover:bg-slate-800'
                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100/80'
              } ${isToday ? (isDarkTheme ? 'ring-2 ring-emerald-500/70 shadow-emerald-500/10' : 'ring-2 ring-emerald-600 shadow-sm') : ''}`}
            >
              {/* Day title & Tag */}
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span
                  className={`text-xs font-black tracking-tight ${
                    isToday
                      ? isDarkTheme
                        ? 'text-emerald-400'
                        : 'text-emerald-700'
                      : isDarkTheme
                      ? 'text-slate-200'
                      : 'text-slate-700'
                  }`}
                >
                  {day.dayName}
                </span>
                {day.sprayCondition === 'OPTIMAL' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                ) : day.sprayCondition === 'MARGINAL' ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                )}
              </div>

              {/* Temperatures & Precipitation */}
              <div className="space-y-1 mb-2">
                <div className="flex items-baseline justify-between">
                  <span className={`text-sm font-mono font-black ${isDarkTheme ? 'text-white' : 'text-slate-900'}`}>
                    {day.tempMaxC}°
                  </span>
                  <span className={`text-[11px] font-mono ${isDarkTheme ? 'text-slate-400' : 'text-slate-500'}`}>
                    {day.tempMinC}°C
                  </span>
                </div>
                <div className={`flex items-center justify-between text-[11px] ${isDarkTheme ? 'text-slate-300' : 'text-slate-600'}`}>
                  <div className="flex items-center gap-1">
                    <CloudRain className="w-3 h-3 text-sky-500" />
                    <span>{day.rainProbPct}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Wind className="w-3 h-3 text-teal-500" />
                    <span>{day.windSpeedKmh}km/h</span>
                  </div>
                </div>
              </div>

              {/* Condition Badge & Advisory */}
              <div
                className={`mt-auto pt-1.5 border-t ${
                  isDarkTheme ? 'border-slate-700/40' : 'border-slate-200'
                }`}
              >
                <span
                  className={`block text-center text-[10px] font-bold py-0.5 px-1 rounded-md mb-1 uppercase tracking-wider border ${
                    day.sprayCondition === 'OPTIMAL'
                      ? isDarkTheme
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : day.sprayCondition === 'MARGINAL'
                      ? isDarkTheme
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-amber-100 text-amber-800 border-amber-200'
                      : isDarkTheme
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : 'bg-rose-100 text-rose-800 border-rose-200'
                  }`}
                >
                  {day.sprayCondition === 'HAZARDOUS' ? 'DO NOT SPRAY' : day.sprayCondition}
                </span>
                <p className={`text-[10px] leading-tight line-clamp-2 ${isDarkTheme ? 'text-slate-400' : 'text-slate-500'}`}>
                  {day.advisoryNote}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

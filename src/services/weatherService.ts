import { WeatherDayForecast, AgroClimaticZoneId } from '../types/cropCalendar';
import { MOCK_WEATHER_RIBBON } from '../data/cropCalendarData';

interface Coordinates {
  lat: number;
  lon: number;
  label: string;
}

const ZONE_COORDINATES: Record<AgroClimaticZoneId, Coordinates> = {
  WESTERN_HIMALAYAN_TEMPERATE: {
    lat: 31.12,
    lon: 77.35,
    label: 'Theog & Narkanda Ridge Basin, Shimla',
  },
  EASTERN_HIMALAYAN_HUMID: {
    lat: 26.75,
    lon: 94.22,
    label: 'Upper Assam & Brahmaputra Valley, Jorhat',
  },
  DECCAN_SEMI_ARID: {
    lat: 19.99,
    lon: 73.78,
    label: 'Deccan Plateau Valley, Nashik',
  },
  INDO_GANGETIC_PLAINS: {
    lat: 30.73,
    lon: 76.77,
    label: 'Indo-Gangetic Basin, Chandigarh Belt',
  },
};

export const weatherService = {
  getCoordinates(zoneId: AgroClimaticZoneId): Coordinates {
    return ZONE_COORDINATES[zoneId] || ZONE_COORDINATES.WESTERN_HIMALAYAN_TEMPERATE;
  },

  async fetch7DayForecast(zoneId: AgroClimaticZoneId): Promise<WeatherDayForecast[]> {
    const coords = this.getCoordinates(zoneId);

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=Asia%2FKolkata`;
      
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Open-Meteo HTTP ${res.status}`);
      }

      const data = await res.json();
      const daily = data.daily;

      if (!daily || !daily.time || daily.time.length === 0) {
        return MOCK_WEATHER_RIBBON;
      }

      const forecastList: WeatherDayForecast[] = daily.time.map((timeStr: string, idx: number) => {
        const dateObj = new Date(timeStr);
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayName = idx === 0 ? 'Today' : dayNames[dateObj.getDay()];

        const tempMax = Math.round(daily.temperature_2m_max?.[idx] ?? 16);
        const tempMin = Math.round(daily.temperature_2m_min?.[idx] ?? 3);
        const rainProb = Math.round(daily.precipitation_probability_max?.[idx] ?? 10);
        const rainMm = Number((daily.precipitation_sum?.[idx] ?? 0).toFixed(1));
        const windSpeed = Math.round(daily.wind_speed_10m_max?.[idx] ?? 8);

        // Calculate Spray Condition
        let condition: 'OPTIMAL' | 'MARGINAL' | 'HAZARDOUS' = 'OPTIMAL';
        let advisory = 'Clear conditions. Safe for foliar & systemic sprays.';

        if (windSpeed > 15 || rainProb > 50 || rainMm > 5) {
          condition = 'HAZARDOUS';
          if (windSpeed > 15 && rainProb > 50) {
            advisory = 'High wind drift (>15 km/h) & rain wash-off risk. Postpone spray.';
          } else if (windSpeed > 15) {
            advisory = `High winds (${windSpeed} km/h). Chemical drift hazard.`;
          } else {
            advisory = `Rain forecast (${rainMm}mm, ${rainProb}%). Spore release / wash-off risk.`;
          }
        } else if (rainProb > 25 || rainMm > 1 || windSpeed > 12) {
          condition = 'MARGINAL';
          advisory = 'Damp foliage or rising breeze. Ensure adjuvant/sticker is used.';
        }

        return {
          dateStr: timeStr,
          dayName,
          tempMaxC: tempMax,
          tempMinC: tempMin,
          rainProbPct: rainProb,
          rainfallMm: rainMm,
          windSpeedKmh: windSpeed,
          humidityPct: 55, // baseline
          sprayCondition: condition,
          advisoryNote: advisory,
        };
      });

      return forecastList;
    } catch (err) {
      console.warn('Weather fetch failed, falling back to local cached advisory:', err);
      return MOCK_WEATHER_RIBBON;
    }
  },
};

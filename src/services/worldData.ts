import { domains, type IndicatorDefinition } from '../data/domains';

export interface GeoOption {
  id: string;
  label: string;
  countryCode: string;
  lat: number;
  lon: number;
  isGlobal?: boolean;
}

export const locations: GeoOption[] = [
  { id: 'global', label: 'Global overview', countryCode: 'WLD', lat: 46.2, lon: 6.15, isGlobal: true },
  { id: 'us', label: 'United States', countryCode: 'USA', lat: 38.9, lon: -77.04 },
  { id: 'gb', label: 'United Kingdom', countryCode: 'GBR', lat: 51.51, lon: -0.12 },
  { id: 'jp', label: 'Japan', countryCode: 'JPN', lat: 35.68, lon: 139.69 },
  { id: 'in', label: 'India', countryCode: 'IND', lat: 19.08, lon: 72.88 },
  { id: 'ke', label: 'Kenya', countryCode: 'KEN', lat: -1.29, lon: 36.82 },
  { id: 'br', label: 'Brazil', countryCode: 'BRA', lat: -23.55, lon: -46.63 },
  { id: 'au', label: 'Australia', countryCode: 'AUS', lat: -33.87, lon: 151.21 },
];

export interface WeatherSnapshot {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  weatherCode: number;
  observedAt: string;
  source: string;
}

export interface IndicatorValue {
  value: number;
  year?: string;
  source: string;
  updatedAt: string;
  live: boolean;
}

export type IndicatorMap = Record<string, IndicatorValue>;

const fallback = (indicator: IndicatorDefinition): IndicatorValue => ({
  value: indicator.value,
  source: 'Illustrative baseline · not live',
  updatedAt: 'Baseline estimate',
  live: false,
});

async function fetchWorldBank(countryCode: string, indicator: string, signal: AbortSignal): Promise<IndicatorValue | null> {
  const url = `https://api.worldbank.org/v2/country/${countryCode}/indicator/${indicator}?format=json&per_page=1&mrv=1`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`World Bank returned ${response.status}`);
  const payload = await response.json() as [unknown, Array<{ value: number | null; date: string }> | null];
  const row = payload?.[1]?.find((item) => item.value !== null);
  if (!row || row.value === null) return null;
  return {
    value: row.value,
    year: row.date,
    source: 'World Bank Open Data',
    updatedAt: `Latest available · ${row.date}`,
    live: true,
  };
}

export async function fetchIndicators(countryCode: string, signal: AbortSignal): Promise<IndicatorMap> {
  const allDefinitions = domains.flatMap((domain) => domain.indicators);
  const definitions = allDefinitions.filter((indicator) => indicator.wbIndicator);
  const unique = [...new Map(definitions.map((indicator) => [indicator.wbIndicator!, indicator])).values()];
  const entries = await Promise.all(unique.map(async (indicator) => {
    try {
      const result = await fetchWorldBank(countryCode, indicator.wbIndicator!, signal);
      return [indicator.wbIndicator!, result] as const;
    } catch {
      return [indicator.wbIndicator!, null] as const;
    }
  }));
  const fetched = Object.fromEntries(entries.filter((entry): entry is readonly [string, IndicatorValue] => entry[1] !== null));
  const result: IndicatorMap = {};
  for (const indicator of allDefinitions) {
    const current = indicator.wbIndicator ? fetched[indicator.wbIndicator] : undefined;
    result[indicator.id] = current
      ? { ...current }
      : fallback(indicator);
  }
  return result;
}

export async function fetchWeather(location: GeoOption, signal: AbortSignal): Promise<WeatherSnapshot> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
  const payload = await response.json();
  const current = payload.current;
  return {
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    precipitation: current.precipitation,
    weatherCode: current.weather_code,
    observedAt: current.time,
    source: 'Open-Meteo · current conditions',
  };
}

export function fallbackWeather(): WeatherSnapshot {
  return { temperature: 18, feelsLike: 18, humidity: 55, windSpeed: 12, precipitation: 0, weatherCode: 2, observedAt: 'Unavailable', source: 'Weather unavailable · values are not live' };
}

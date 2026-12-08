import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Sun, Wind } from 'lucide-react';
import type { GeoOption, WeatherSnapshot } from '../services/worldData';

function weatherDescription(code: number) {
  if (code === 0) return 'Clear sky';
  if ([1, 2].includes(code)) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Rain showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Conditions unavailable';
}

function WeatherIcon({ code }: { code: number }) {
  const className = 'weather-icon';
  if (code === 0) return <Sun className={className} />;
  if ([1, 2].includes(code)) return <CloudSun className={className} />;
  if (code === 3) return <Cloud className={className} />;
  if ([45, 48].includes(code)) return <CloudFog className={className} />;
  if ([51, 53, 55, 56, 57].includes(code)) return <CloudDrizzle className={className} />;
  if ([95, 96, 99].includes(code)) return <CloudLightning className={className} />;
  if ([61, 63, 65, 66, 67, 80, 81, 82, 85, 86].includes(code)) return <CloudRain className={className} />;
  return <Cloud className={className} />;
}

export function WeatherPanel({ weather, location, compact = false }: { weather: WeatherSnapshot; location: GeoOption; compact?: boolean }) {
  const proxy = Boolean(location.isGlobal);
  return (
    <section className={`weather-panel ${compact ? 'weather-panel-compact' : ''}`} aria-label="Current weather conditions">
      <div className="weather-topline">
        <span className="eyebrow">{weather.source.includes('unavailable') ? <span className="offline-dot" /> : <span className="live-dot" />} PRIMARY FACTOR · WEATHER</span>
        <span className={`data-chip ${weather.source.includes('unavailable') ? 'data-chip-muted' : ''}`}>{weather.source.includes('unavailable') ? 'Offline' : 'Live'}</span>
      </div>
      <div className="weather-main">
        <div className="weather-reading">
          <div className="temperature">{Math.round(weather.temperature)}<sup>°</sup></div>
          <div className="weather-condition">{weather.source.includes('unavailable') ? 'Live conditions unavailable' : weatherDescription(weather.weatherCode)}<span>{weather.source.includes('unavailable') ? 'No live weather data' : `Feels like ${Math.round(weather.feelsLike)}°`}</span></div>
        </div>
        <WeatherIcon code={weather.weatherCode} />
      </div>
      <div className="weather-details">
        <div><span>Humidity</span><strong>{weather.humidity}%</strong></div>
        <div><span>Wind</span><strong><Wind size={12} /> {Math.round(weather.windSpeed)} <small>km/h</small></strong></div>
        <div><span>Rainfall</span><strong>{weather.precipitation} <small>mm</small></strong></div>
      </div>
      <div className="weather-footer">
        <span>{proxy ? 'Global reference point · Geneva' : `${location.label} · ${location.countryCode}`}</span>
        <span>{weather.observedAt === 'Unavailable' ? 'Waiting for data' : `Observed ${weather.observedAt.replace('T', ' ')}`}</span>
      </div>
      {proxy && !compact && <p className="proxy-note">Global weather is represented by Geneva conditions; select a country for local weather. This is not a global average.</p>}
    </section>
  );
}

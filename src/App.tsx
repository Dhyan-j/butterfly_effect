import { useCallback, useEffect, useRef, useState } from 'react';
import { domains, type DomainKey, type FailureScenario } from './data/domains';
import { Shell, type PageKey } from './components/Shell';
import { OverviewPage } from './pages/OverviewPage';
import { DomainPage } from './pages/DomainPage';
import { SimulationPage } from './pages/SimulationPage';
import { fetchIndicators, fetchWeather, fallbackWeather, locations, type GeoOption, type IndicatorMap, type WeatherSnapshot } from './services/worldData';

function pageFromPath(): PageKey {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (path === 'agriculture' || path === 'medicine' || path === 'transport' || path === 'finance' || path === 'simulations') return path;
  return 'overview';
}

export default function App() {
  const [page, setPage] = useState<PageKey>(pageFromPath);
  const [locationId, setLocationId] = useState('global');
  const location = locations.find((item) => item.id === locationId) ?? locations[0];
  const [weather, setWeather] = useState<WeatherSnapshot>(fallbackWeather);
  const [weatherUnavailable, setWeatherUnavailable] = useState(false);
  const [values, setValues] = useState<IndicatorMap>({});
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('—');
  const [indicatorUpdatedAt, setIndicatorUpdatedAt] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [initialDomain, setInitialDomain] = useState<DomainKey | undefined>();
  const [initialScenario, setInitialScenario] = useState<FailureScenario | undefined>();
  const requestId = useRef(0);
  const activeController = useRef<AbortController | null>(null);

  const loadData = useCallback(async (selectedLocation: GeoOption) => {
    const currentRequestId = ++requestId.current;
    activeController.current?.abort();
    const controller = new AbortController();
    activeController.current = controller;
    setLoading(true);
    const [indicatorResult, weatherResult] = await Promise.allSettled([
      fetchIndicators(selectedLocation.countryCode, controller.signal),
      fetchWeather(selectedLocation, controller.signal),
    ]);
    if (currentRequestId === requestId.current) {
      if (indicatorResult.status === 'fulfilled') {
        setValues(indicatorResult.value);
        const sourceDates = Object.values(indicatorResult.value).filter((item) => item.live && item.year).map((item) => Number(item.year));
        setIndicatorUpdatedAt(sourceDates.length ? `Latest indicator year: ${Math.max(...sourceDates)}` : 'No live sector indicators · illustrative baselines');
      }
      if (weatherResult.status === 'fulfilled') { setWeather(weatherResult.value); setWeatherUnavailable(false); }
      else { setWeather(fallbackWeather()); setWeatherUnavailable(true); }
      setLastUpdated(new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit' }).format(new Date()));
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData(location);
    return () => activeController.current?.abort();
  }, [location, loadData]);

  const navigate = (nextPage: PageKey) => {
    setPage(nextPage);
    const nextPath = nextPage === 'overview' ? '/' : `/${nextPage}`;
    window.history.pushState({ page: nextPage }, '', nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => setPage(pageFromPath());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const launchSimulation = (domain?: DomainKey, scenario?: FailureScenario) => {
    setInitialDomain(domain);
    setInitialScenario(scenario);
    navigate('simulations');
  };

  return <Shell page={page} onNavigate={navigate} locations={locations} location={location} onLocationChange={setLocationId} onRefresh={() => void loadData(location)} updated={indicatorUpdatedAt ? `${lastUpdated} · ${indicatorUpdatedAt}` : lastUpdated} loading={loading} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
    {page === 'overview' ? <OverviewPage location={location} weather={weather} values={values} weatherUnavailable={weatherUnavailable} onNavigate={navigate} onLaunchScenario={(domain) => launchSimulation(domain)} /> : page === 'simulations' ? <SimulationPage values={values} location={location} weather={weather} initialDomain={initialDomain} initialScenario={initialScenario} onClearInitial={() => { setInitialDomain(undefined); setInitialScenario(undefined); }} /> : <DomainPage domain={domains.find((domain) => domain.key === page)!} values={values} location={location} weather={weather} onNavigate={navigate} onSimulate={(scenario) => launchSimulation(page as DomainKey, scenario)} />}
  </Shell>;
}

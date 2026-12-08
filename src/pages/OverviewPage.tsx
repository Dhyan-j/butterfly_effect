import { ArrowRight, ArrowUpRight, BadgeAlert, ChevronRight, CircleHelp, Clock3, Globe2, Leaf, Radio, ShieldCheck, Sparkles, TrendingUp, Waves } from 'lucide-react';
import type { DomainKey } from '../data/domains';
import { domains } from '../data/domains';
import type { GeoOption, IndicatorMap, WeatherSnapshot } from '../services/worldData';
import { MetricCard } from '../components/MetricCard';
import { PageHeader } from '../components/PageHeader';
import { TrendChart } from '../components/Charts';
import { WeatherPanel } from '../components/WeatherPanel';
import type { PageKey } from '../components/Shell';

export function OverviewPage({ location, weather, values, weatherUnavailable, onNavigate, onLaunchScenario }: {
  location: GeoOption; weather: WeatherSnapshot; values: IndicatorMap; weatherUnavailable: boolean; onNavigate: (key: PageKey) => void; onLaunchScenario: (domain?: DomainKey) => void;
}) {
  const allMetrics = domains.flatMap((domain) => domain.indicators.slice(0, 1).map((metric, index) => ({ domain, metric, index })));
  return <div className="page-stack">
    <PageHeader eyebrow={`GLOBAL SYSTEMS · ${new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()).toUpperCase()}`} title="Good morning, World monitor" description="A living picture of the systems that keep our world moving." actions={<button className="button-primary" onClick={() => onLaunchScenario()}><Sparkles size={15} /> Run a simulation <ArrowRight size={14} /></button>} />
    <div className="overview-intro-grid">
      <section className="hero-panel">
        <div className="hero-panel-top"><span className="hero-label"><span className="hero-label-dot" /> WORLD PULSE <i>—</i> SYSTEMS IN FOCUS</span><span className="hero-period">GLOBAL VIEW <Globe2 size={13} /></span></div>
        <div className="hero-copy"><h2>Everything is<br />connected.</h2><p>Follow today's signals across food, health, mobility, and markets. Then test what could happen next.</p></div>
        <div className="pulse-graphic" aria-hidden="true"><div className="pulse-orbit orbit-one" /><div className="pulse-orbit orbit-two" /><div className="pulse-orbit orbit-three" /><div className="pulse-core"><Globe2 size={27} strokeWidth={1.3} /></div><span className="pulse-node node-food"><Leaf size={13} /></span><span className="pulse-node node-health">+</span><span className="pulse-node node-transit">↗</span><span className="pulse-node node-markets">$</span></div>
        <div className="hero-bottom"><span><Radio size={14} /> 4 essential systems tracked</span><button onClick={() => onNavigate('simulations')}>Explore scenarios <ArrowRight size={14} /></button></div>
      </section>
      <div className="overview-weather"><WeatherPanel weather={weather} location={location} /><div className="weather-warning"><div className="warning-icon"><Waves size={17} /></div><div><strong>{weatherUnavailable ? 'Weather feed unavailable' : 'Weather is a leading signal'}</strong><p>{weatherUnavailable ? 'Showing no live conditions. Refresh or check your connection.' : `Current conditions can shape crop yield, health demand, and transport reliability in ${location.isGlobal ? 'the reference region' : location.label}.`}</p></div><CircleHelp size={14} className="help-icon" /></div></div>
    </div>
    <section className="section-block">
      <div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> ESSENTIAL SYSTEMS</span><h2>Signals across our world</h2><p>Latest available indicators · choose a system to explore it deeper</p></div><button className="text-button" onClick={() => onNavigate('agriculture')}>All systems <ArrowRight size={14} /></button></div>
      <div className="system-card-grid">{domains.map((domain) => {
        const metric = domain.indicators[0]; const value = values[metric.id];
        return <button className="system-card" key={domain.key} onClick={() => onNavigate(domain.key)} style={{ '--domain-accent': domain.accent } as React.CSSProperties}>
          <div className="system-card-head"><span className="system-icon"><span>{domain.key === 'agriculture' ? 'AG' : domain.key === 'medicine' ? 'MD' : domain.key === 'transport' ? 'TR' : 'FN'}</span></span><span className="system-status"><i /> TRACKING</span><ArrowUpRight size={16} className="system-open" /></div>
          <span className="eyebrow system-eyebrow">{domain.eyebrow}</span><strong className="system-name">{domain.label}</strong>
          <div className="system-metric"><b>{new Intl.NumberFormat('en-US', { maximumFractionDigits: metric.decimals, notation: metric.value > 1_000_000 ? 'compact' : 'standard' }).format(value?.value ?? metric.value)}{metric.display === 'percent' ? '%' : ''}</b><span>{metric.label}</span></div>
          <div className="system-card-foot"><span className="metric-source"><i className={value?.live ? 'source-live' : 'source-modeled'} />{value?.live ? value.year : 'Illustrative baseline'}</span><span>Explore <ChevronRight size={13} /></span></div>
        </button>;
      })}</div>
    </section>
    <div className="overview-bottom-grid">
      <section className="chart-panel"><div className="panel-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> MOMENTUM</span><h3>Global system pressure</h3></div><button className="filter-button">Last 12 months <ChevronRight size={13} /></button></div><div className="chart-legend"><span><i style={{ background: '#6e8d5d' }} /> System resilience index</span><span><i className="legend-dash" /> Reference trend</span></div><TrendChart color="#708e61" title="System pressure" /><div className="chart-foot"><span><Clock3 size={13} /> Monthly composite · modeled for illustration</span><span className="chart-insight"><TrendingUp size={13} /> Resilience improving</span></div></section>
      <section className="briefing-panel"><div className="panel-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> FIELD NOTES</span><h3>Signals to watch</h3></div><button className="icon-button" title="More information"><CircleHelp size={16} /></button></div>
        <div className="briefing-item"><div className="briefing-symbol briefing-warm"><BadgeAlert size={16} /></div><div><strong>Climate cascades cross borders</strong><p>Weather stress can move quickly through food, health, and freight networks.</p><span>INTERCONNECTED RISK · 4 SYSTEMS</span></div></div>
        <div className="briefing-item"><div className="briefing-symbol briefing-blue"><ShieldCheck size={16} /></div><div><strong>Early action builds resilience</strong><p>Explore a scenario to see which essential services may need support first.</p><span>SCENARIO LAB · READY TO EXPLORE</span></div></div>
        <button className="briefing-link" onClick={() => onLaunchScenario()}>Open scenario lab <ArrowRight size={14} /></button>
      </section>
    </div>
    <section className="quick-metrics-section"><div className="section-heading compact-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> WORLD BANK OPEN DATA</span><h2>At a glance</h2><p>Country-level indicators · most recent available year</p></div><span className="data-chip">{location.isGlobal ? 'GLOBAL' : location.countryCode}</span></div><div className="metric-grid">{allMetrics.map(({ domain, metric, index }) => <MetricCard key={`${domain.key}-${metric.id}`} metric={metric} value={values[metric.id]} index={index} />)}</div><p className="data-caveat"><CircleHelp size={13} /> Public indicators can lag by 1–3 years. Modeled values are illustrative, not official statistics or forecasts.</p></section>
  </div>;
}

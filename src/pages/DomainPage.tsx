import { ArrowRight, ArrowUpRight, Check, ChevronRight, CircleHelp, Clock3, TriangleAlert, Waypoints } from 'lucide-react';
import type { DomainDefinition, FailureScenario } from '../data/domains';
import type { GeoOption, IndicatorMap, WeatherSnapshot } from '../services/worldData';
import { MetricCard } from '../components/MetricCard';
import { PageHeader } from '../components/PageHeader';
import { TrendChart } from '../components/Charts';
import { WeatherPanel } from '../components/WeatherPanel';
import type { PageKey } from '../components/Shell';

export function DomainPage({ domain, values, location, weather, onNavigate, onSimulate }: {
  domain: DomainDefinition; values: IndicatorMap; location: GeoOption; weather: WeatherSnapshot; onNavigate: (key: PageKey) => void; onSimulate: (scenario: FailureScenario) => void;
}) {
  const IconMark = domain.key === 'agriculture' ? 'AG' : domain.key === 'medicine' ? 'MD' : domain.key === 'transport' ? 'TR' : 'FN';
  return <div className="page-stack">
    <PageHeader eyebrow={`${domain.eyebrow} · SYSTEM PROFILE`} title={domain.title} description={domain.description} actions={<span className="geo-pill"><span className="geo-dot" /> {location.label}</span>} />
    <section className="domain-summary" style={{ '--domain-accent': domain.accent } as React.CSSProperties}>
      <div className="domain-summary-copy"><div className="domain-title-line"><span className="domain-monogram">{IconMark}</span><span className="eyebrow">SYSTEM HEALTH SNAPSHOT</span><span className="domain-live"><i /> MONITORING</span></div><h2>{domain.label} is part of a<br className="desktop-break" /> connected world.</h2><p>Explore observed context, then test how a disruption may ripple through this system and beyond.</p><button className="button-dark" onClick={() => onNavigate('simulations')}>Open scenario lab <ArrowRight size={14} /></button></div>
      <div className="domain-rings" aria-hidden="true"><div className="ring ring-outer" /><div className="ring ring-middle" /><div className="ring ring-inner" /><div className="ring-center">{IconMark}</div><span className="ring-caption caption-top">RESILIENCE<br />NETWORK</span><span className="ring-caption caption-bottom">LIVE SIGNALS · 04</span><i className="ring-dot" /></div>
      <div className="domain-summary-meta"><span><Waypoints size={14} /> INTERCONNECTED SYSTEM</span><span>01 / 04</span></div>
    </section>
    <div className="compact-weather"><WeatherPanel weather={weather} location={location} compact /></div>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> KEY INDICATORS</span><h2>The latest signals</h2><p>Current context for {domain.label.toLowerCase()} · {location.label}</p></div><span className="data-chip">{location.isGlobal ? 'LATEST GLOBAL' : 'LATEST COUNTRY DATA'}</span></div>
      <div className="metric-grid">{domain.indicators.map((metric, index) => <MetricCard key={metric.id} metric={metric} value={values[metric.id]} index={index} />)}</div>
    </section>
    <div className="domain-data-grid">
      <section className="chart-panel"><div className="panel-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> TREND CONTEXT</span><h3>{domain.label} resilience signal</h3></div><span className="model-chip">ILLUSTRATIVE INDEX</span></div><div className="chart-legend"><span><i style={{ background: domain.accent }} /> Systems signal</span><span><i className="legend-dash" /> Reference trend</span></div><TrendChart color={domain.accent} title={`${domain.label} signal`} /><div className="chart-foot"><span><Clock3 size={13} /> Illustrative monthly trend · not an observed historical series</span><span className="chart-insight" style={{ color: domain.accent }}><ArrowUpRight size={13} /> Explore scenarios</span></div></section>
      <section className="domain-note-panel"><div className="panel-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> INTERPRETATION</span><h3>Reading the signals</h3></div><CircleHelp size={15} /></div><p className="note-lead">A systems view, not a forecast.</p><p className="note-copy">Public statistics are reported on different schedules and may describe past conditions. The resilience index is a teaching aid to help reason about possible disruptions.</p><div className="note-separator" /><div className="source-row"><span><i className="source-live" /> Observed public data</span><small>World Bank · latest reported period</small></div><div className="source-row"><span><i className="source-modeled" /> Illustrative context</span><small>Clearly labeled estimate</small></div></section>
    </div>
    <section className="section-block failure-section"><div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> FAILURE MODES</span><h2>What could go wrong?</h2><p>Choose a disruption to preview cross-system impacts.</p></div><button className="text-button" onClick={() => onNavigate('simulations')}>Full scenario lab <ArrowRight size={14} /></button></div>
      <div className="failure-grid">{domain.failures.map((scenario, index) => <article key={scenario.id} className="failure-card"><div className="failure-card-top"><span className="failure-number">0{index + 1}</span><span className="failure-category">{scenario.category}</span><span className="failure-severity"><i /> Severity {scenario.severity}</span></div><h3>{scenario.title}</h3><p>{scenario.description}</p><div className="failure-card-impact"><div><TriangleAlert size={14} /><span>Duration</span><b>{scenario.duration} days</b></div><div><span className="impact-dot" /><span>Systems touched</span><b>{scenario.affected.length}</b></div></div><div className="failure-card-bottom"><span><Check size={13} /> Scenario assumptions ready</span><button onClick={() => onSimulate(scenario)} aria-label={`Simulate ${scenario.title}`}>Simulate <ChevronRight size={14} /></button></div></article>)}</div>
    </section>
    <div className="domain-disclaimer"><CircleHelp size={14} /><span>Scenario impacts are simplified, directional estimates for exploration only. They are not predictions and should not guide operational decisions.</span></div>
  </div>;
}

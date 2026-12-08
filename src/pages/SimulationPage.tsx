import { useEffect, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, Check, ChevronDown, CircleHelp, Clock3, CloudLightning, RotateCcw, SlidersHorizontal, TriangleAlert, Zap } from 'lucide-react';
import { domains, type DomainKey, type FailureScenario } from '../data/domains';
import { formatValue } from '../components/MetricCard';
import { PageHeader } from '../components/PageHeader';
import { getImpactedValue } from '../components/ScenarioImpact';
import { DomainFlowPlayground, ScenarioTrajectory } from '../components/ScenarioVisuals';
import type { GeoOption, IndicatorMap, WeatherSnapshot } from '../services/worldData';
import { WeatherPanel } from '../components/WeatherPanel';
import './SimulationPage.css';

interface ScenarioChoice extends FailureScenario { domainKey: DomainKey; domainLabel: string }
const scenarios: ScenarioChoice[] = domains.flatMap((domain) => domain.failures.map((item) => ({ ...item, domainKey: domain.key, domainLabel: domain.label })));
const defaultScenario = scenarios.find((scenario) => scenario.id === 'seedDelay') ?? scenarios[0];

export function SimulationPage({ values, location, weather, initialDomain, initialScenario, onClearInitial }: {
  values: IndicatorMap; location: GeoOption; weather: WeatherSnapshot; initialDomain?: DomainKey; initialScenario?: FailureScenario; onClearInitial: () => void;
}) {
  const [selectedId, setSelectedId] = useState(defaultScenario.id);
  const [intensity, setIntensity] = useState(defaultScenario.severity);
  const [duration, setDuration] = useState(defaultScenario.duration);
  const [scope, setScope] = useState<'primary' | 'cascade'>('cascade');
  const [showAll, setShowAll] = useState(false);
  const [currentDay, setCurrentDay] = useState(defaultScenario.duration);
  const [isPlaying, setIsPlaying] = useState(false);
  const [focusedDomain, setFocusedDomain] = useState<DomainKey>('agriculture');
  const selected = scenarios.find((scenario) => scenario.id === selectedId) ?? scenarios[0];

  useEffect(() => {
    if (initialScenario) {
      setSelectedId(initialScenario.id);
      setIntensity(initialScenario.severity);
      setDuration(initialScenario.duration);
      setScope('cascade');
    } else if (initialDomain) {
      const first = scenarios.find((item) => item.domainKey === initialDomain);
      if (first) { setSelectedId(first.id); setIntensity(first.severity); setDuration(first.duration); setScope('cascade'); }
    }
    if (initialDomain || initialScenario) onClearInitial();
  }, [initialDomain, initialScenario, onClearInitial]);

  useEffect(() => {
    setCurrentDay(duration);
    setIsPlaying(false);
    setFocusedDomain(selected.domainKey);
  }, [selected.id, selected.domainKey, intensity, duration, scope]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      const nextDay = Math.min(duration, currentDay + 1);
      setCurrentDay(nextDay);
      if (nextDay >= duration) setIsPlaying(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentDay, duration]);

  const affected = scope === 'primary' ? [selected.domainKey] : selected.affected;
  const affectedDomains = domains.filter((domain) => affected.includes(domain.key));
  const projectedExposures = affectedDomains.flatMap((domain) => domain.indicators.map((metric, index) => ({ domain, metric, index, ...getImpactedValue(domain, metric, selected, { intensity, duration, affected }, values) })));
  const progress = Math.pow(Math.min(currentDay / Math.max(duration, 1), 1), 0.82);
  const exposures = projectedExposures.map((exposure) => {
    const changePercent = exposure.changePercent * progress;
    return { ...exposure, changePercent, impacted: Math.max(0, exposure.baseline * (1 + changePercent / 100)) };
  });
  const impactTotal = exposures.reduce((sum, exposure) => sum + Math.abs(exposure.changePercent), 0);
  const networkStress = Math.min(99, Math.max(8, Math.round(impactTotal / Math.max(affected.length, 1) * 1.34)));
  const visibleExposures = showAll ? exposures : exposures.slice(0, 8);
  const flowSummaries = domains.map((domain) => {
    const linked = domain.key === selected.domainKey || selected.affected.includes(domain.key);
    const active = affected.includes(domain.key);
    const domainEffects = domain.indicators.map((metric) => ({
      label: metric.label,
      ...getImpactedValue(domain, metric, selected, { intensity, duration, affected: selected.affected }, values),
    }));
    const pressure = domainEffects.reduce((sum, effect) => sum + Math.abs(effect.changePercent), 0) / Math.max(domainEffects.length, 1);
    const effects = domainEffects
      .filter((effect) => effect.changePercent !== 0)
      .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
      .slice(0, 4)
      .map((effect) => ({ label: effect.label, changePercent: effect.changePercent * (active ? progress : 1) }));
    return { domain, linked, active, pressure, currentPressure: active ? pressure * progress : 0, effects };
  });
  const trajectorySeries = flowSummaries.map(({ domain, pressure, active }) => ({ domain, pressure, active }));

  const chooseScenario = (id: string) => {
    const next = scenarios.find((item) => item.id === id);
    if (!next) return;
    setSelectedId(id); setIntensity(next.severity); setDuration(next.duration);
  };
  const reset = () => { setSelectedId(defaultScenario.id); setIntensity(defaultScenario.severity); setDuration(defaultScenario.duration); setScope('cascade'); setCurrentDay(defaultScenario.duration); setIsPlaying(false); };
  const changeScope = (nextScope: 'primary' | 'cascade') => setScope(nextScope);
  const togglePlayback = () => {
    if (isPlaying) { setIsPlaying(false); return; }
    if (currentDay >= duration) setCurrentDay(0);
    setIsPlaying(true);
  };
  const seekToDay = (day: number) => { setCurrentDay(day); setIsPlaying(false); };
  const worst = [...exposures].sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))[0];

  return <div className="page-stack simulation-page">
    <PageHeader eyebrow="BUTTERFLY EFFECT LAB · EXPLORATORY MODEL" title="Start small. See the ripple." description="Try a small trigger or a major disruption, then watch modeled pressure move across connected systems." actions={<span className="simulation-tag"><span /> NOT A FORECAST</span>} />
    <div className="simulation-layout">
      <div className="simulation-controls-column">
        <section className="control-panel"><div className="control-panel-heading"><div className="control-icon"><SlidersHorizontal size={17} /></div><div><span className="eyebrow">SCENARIO CONFIGURATION</span><h2>Set the conditions</h2></div><button className="icon-button" title="Reset scenario" onClick={reset}><RotateCcw size={15} /></button></div>
          <label className="field-label" htmlFor="scenario-select">Select a failure event <span>{scenarios.length} SCENARIOS</span></label>
          <div className="select-field"><select id="scenario-select" value={selected.id} onChange={(event) => chooseScenario(event.target.value)}>{domains.map((domain) => <optgroup key={domain.key} label={domain.label}>{scenarios.filter((scenario) => scenario.domainKey === domain.key).map((scenario) => <option key={scenario.id} value={scenario.id}>{scenario.title}</option>)}</optgroup>)}</select><ChevronDown size={15} /></div>
          <div className="selected-scenario"><div className="scenario-icon"><CloudLightning size={17} /></div><div><div className="selected-scenario-title"><strong>{selected.title}</strong><span>{selected.category}</span></div><p>{selected.description}</p></div></div>
          <div className="field-divider" />
          <div className="slider-field"><div className="slider-label"><label htmlFor="intensity">Event intensity</label><output>{intensity}<small> / 100</small></output></div><input id="intensity" type="range" min="10" max="100" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))} style={{ '--range-progress': `${intensity}%` } as React.CSSProperties} /><div className="range-scale"><span>LOW IMPACT</span><span>EXTREME</span></div></div>
          <div className="slider-field duration-slider"><div className="slider-label"><label htmlFor="duration">Duration</label><output>{duration}<small> days</small></output></div><input id="duration" type="range" min="1" max="30" value={duration} onChange={(event) => setDuration(Number(event.target.value))} style={{ '--range-progress': `${(duration - 1) / 29 * 100}%` } as React.CSSProperties} /><div className="range-scale"><span>SHORT EVENT</span><span>PROLONGED</span></div></div>
          <div className="field-divider" />
          <div className="field-label">Impact scope</div><div className="scope-toggle"><button className={scope === 'primary' ? 'scope-selected' : ''} onClick={() => changeScope('primary')}><span className="scope-radio" /> Primary system only</button><button className={scope === 'cascade' ? 'scope-selected' : ''} onClick={() => changeScope('cascade')}><span className="scope-radio" /> Cascade across systems</button></div>
          <div className="affected-summary"><div className="affected-summary-head"><span>Systems in scope</span><b>{affectedDomains.length} {affectedDomains.length === 1 ? 'system' : 'systems'}</b></div><div className="affected-tags">{affectedDomains.map((domain) => <span key={domain.key} style={{ '--domain-accent': domain.accent } as React.CSSProperties}><i />{domain.label}</span>)}</div></div>
          <div className="simulation-live-status" role="status" aria-live="polite"><Zap size={14} /><span><strong>Live simulation</strong><small>Results recalculate automatically as you change controls</small></span><i /></div>
          <p className="model-assumption"><CircleHelp size={13} /> Impacts scale with intensity and duration. Missing secondary-domain effects use a simplified directional spillover assumption.</p>
        </section>
        <WeatherPanel weather={weather} location={location} compact />
      </div>
      <div className="simulation-results-column">
        <section className="simulation-result-hero"><div className="result-hero-top"><span className="eyebrow"><span className="result-pulse" /> SIMULATED SYSTEM RESPONSE · DAY {currentDay}</span><span className="scenario-weather-note">{location.isGlobal ? 'GLOBAL REFERENCE' : location.label.toUpperCase()}</span></div><div className="result-hero-body"><div><h2>Ripple effects<br />at a glance.</h2><p>Projected impacts under a {intensity}/100 event · {currentDay} of {duration} days.</p></div><div className="stress-gauge" style={{ '--gauge-value': `${networkStress * 3.6}deg` } as React.CSSProperties}><div className="gauge-inner"><strong>{networkStress}</strong><span>NETWORK<br />STRESS</span></div></div></div><div className="result-hero-footer"><div><span className="hero-stat-icon"><Activity size={14} /></span><span>Systems affected</span><b>{affectedDomains.length}</b></div><div><span className="hero-stat-icon"><Clock3 size={14} /></span><span>Simulation day</span><b>{currentDay} / {duration}</b></div><div><span className="hero-stat-icon"><TriangleAlert size={14} /></span><span>Highest pressure</span><b>{worst?.domain.label ?? '—'}</b></div></div></section>
        <ScenarioTrajectory series={trajectorySeries} duration={duration} currentDay={currentDay} isPlaying={isPlaying} onTogglePlayback={togglePlayback} onSeek={seekToDay} />
        <section className="results-panel"><div className="results-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> INDICATOR EXPOSURE</span><h3>Baseline vs. scenario</h3><p>Estimated change at day {currentDay} of {duration} · updates during playback</p></div><span className="data-chip">{exposures.length} INDICATORS</span></div>
          <div className="results-table-wrap"><table className="results-table"><thead><tr><th>SYSTEM / INDICATOR</th><th>BASELINE</th><th>SCENARIO</th><th>CHANGE</th></tr></thead><tbody>{visibleExposures.map(({ domain, metric, baseline, impacted, changePercent }) => {
            const impactWorsens = metric.lowerIsBetter ? changePercent > 0 : changePercent < 0;
            return <tr key={`${domain.key}-${metric.id}`}><td><div className="result-indicator"><i style={{ background: domain.accent }} /><span><strong>{metric.label}</strong><small>{domain.label}</small></span></div></td><td>{formatValue(baseline, metric)}</td><td className={changePercent ? (impactWorsens ? 'value-worse' : 'value-better') : ''}>{formatValue(impacted, metric)}</td><td>{changePercent ? <span className={`result-change ${impactWorsens ? 'change-bad' : 'change-good'}`}>{changePercent > 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{changePercent > 0 ? '+' : ''}{changePercent.toFixed(1)}%</span> : <span className="no-change">—</span>}</td></tr>;
          })}</tbody></table></div>{exposures.length > 8 && <button className="show-more-button" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer indicators' : `Show all ${exposures.length} indicators`} <ChevronDown size={14} className={showAll ? 'rotate-up' : ''} /></button>}
          <div className="results-footnote"><CircleHelp size={14} /><p>World Bank values are historical and may be 1–3 years old. Scenario deltas are illustrative model assumptions, not empirically validated forecasts.</p></div>
        </section>
      </div>
    </div>
    <DomainFlowPlayground origin={selected.domainKey} originLabel={selected.domainLabel} scenarioTitle={selected.title} scope={scope} currentDay={currentDay} duration={duration} summaries={flowSummaries} focusedDomain={focusedDomain} onFocus={setFocusedDomain} />
    <div className="scenario-warning"><div><TriangleAlert size={15} /></div><p><strong>For exploration only.</strong> This model is not an early-warning system, operational forecast, or investment/medical advice. Use authoritative local sources for real-world decisions.</p><Check size={14} className="warning-check" /></div>
  </div>;
}

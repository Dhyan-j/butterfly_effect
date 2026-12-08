import { Pause, Play, Radio, Sparkles } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DomainDefinition, DomainKey } from '../data/domains';
import './ScenarioVisuals.css';

export interface DomainTrajectory {
  domain: DomainDefinition;
  pressure: number;
  active: boolean;
}

export interface DomainFlowSummary extends DomainTrajectory {
  linked: boolean;
  currentPressure: number;
  effects: Array<{ label: string; changePercent: number }>;
}

export function ScenarioTrajectory({ series, duration, currentDay, isPlaying, onTogglePlayback, onSeek }: {
  series: DomainTrajectory[];
  duration: number;
  currentDay: number;
  isPlaying: boolean;
  onTogglePlayback: () => void;
  onSeek: (day: number) => void;
}) {
  const days = Math.max(duration, 1);
  const data = Array.from({ length: days + 1 }, (_, day) => {
    const progress = Math.pow(day / days, 0.82);
    const point: Record<string, number> = { day };
    series.forEach(({ domain, pressure, active }) => {
      point[domain.key] = active ? pressure * progress : 0;
    });
    return point;
  });

  return <section className="scenario-visual-panel trajectory-panel">
    <div className="scenario-visual-heading">
      <div><span className="eyebrow"><span className="eyebrow-line" /> PROJECTED IMPACT</span><h3>Pressure over time</h3><p>Modeled indicator change as the event develops</p></div>
      <span className="scenario-live-chip"><Radio size={12} /> DAY {currentDay} / {duration}</span>
    </div>
    <div className="trajectory-legend">{series.map(({ domain, active }) => <span key={domain.key} className={!active ? 'legend-muted' : ''}><i style={{ background: domain.accent }} />{domain.label}</span>)}</div>
    <div className="scenario-trajectory-chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 14, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e8ece7" />
          <XAxis type="number" dataKey="day" domain={[0, days]} tickCount={Math.min(days + 1, 6)} tickFormatter={(day) => day === 0 ? 'Start' : `Day ${day}`} axisLine={false} tickLine={false} tick={{ fill: '#929b92', fontSize: 10 }} dy={8} />
          <YAxis domain={[0, 'auto']} tickFormatter={(value) => `${value}%`} axisLine={false} tickLine={false} tick={{ fill: '#929b92', fontSize: 10 }} />
          <Tooltip labelFormatter={(day) => day === 0 ? 'Event begins' : `Day ${day}`} formatter={(value) => `${Number(value).toFixed(1)}%`} contentStyle={{ border: '1px solid #e6eae5', borderRadius: 10, fontSize: 12, boxShadow: '0 8px 28px #25342112' }} />
          {series.map(({ domain }) => <Line key={domain.key} type="monotone" dataKey={domain.key} name={domain.label} stroke={domain.accent} strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: domain.accent, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />)}
          <ReferenceLine x={currentDay} stroke="#34483a" strokeDasharray="4 4" />
        </LineChart>
      </ResponsiveContainer>
    </div>
    <div className="trajectory-controls">
      <button className="trajectory-play-button" type="button" onClick={onTogglePlayback} aria-label={isPlaying ? 'Pause simulation' : currentDay >= duration ? 'Replay simulation' : 'Play simulation'}>
        {isPlaying ? <Pause size={15} /> : <Play size={15} />}
        <span>{isPlaying ? 'Pause' : currentDay >= duration ? 'Replay' : 'Play'}</span>
      </button>
      <label className="trajectory-scrubber" htmlFor="simulation-day">
        <span>SIMULATION DAY</span>
        <input id="simulation-day" type="range" min="0" max={duration} value={currentDay} onChange={(event) => onSeek(Number(event.target.value))} />
      </label>
      <output className="trajectory-day-output">DAY {currentDay}<small> / {duration}</small></output>
    </div>
    <div className="scenario-chart-note"><Sparkles size={13} /><span>Every line updates with intensity, duration, scope, and playback. Illustrative model, not a forecast.</span></div>
  </section>;
}

const nodePositions: Record<DomainKey, { x: number; y: number }> = {
  agriculture: { x: 145, y: 68 },
  medicine: { x: 495, y: 68 },
  transport: { x: 145, y: 246 },
  finance: { x: 495, y: 246 },
};

const domainMonograms: Record<DomainKey, string> = {
  agriculture: 'AG',
  medicine: 'MD',
  transport: 'TR',
  finance: 'FN',
};

export function DomainFlowPlayground({ origin, originLabel, scenarioTitle, scope, currentDay, duration, summaries, focusedDomain, onFocus }: {
  origin: DomainKey;
  originLabel: string;
  scenarioTitle: string;
  scope: 'primary' | 'cascade';
  currentDay: number;
  duration: number;
  summaries: DomainFlowSummary[];
  focusedDomain: DomainKey;
  onFocus: (domain: DomainKey) => void;
}) {
  const focus = summaries.find(({ domain }) => domain.key === focusedDomain) ?? summaries[0];
  const activeConnections = scope === 'cascade';

  return <section className="scenario-visual-panel flow-playground-panel">
    <div className="scenario-visual-heading">
      <div><span className="eyebrow"><span className="eyebrow-line" /> SYSTEMS PLAYGROUND</span><h3>Follow the connections</h3><p>Explore how this disruption reaches other domains</p></div>
      <span className="model-chip"><Sparkles size={12} /> SCENARIO-DEFINED LINKS</span>
    </div>
    <div className="flow-context"><span className="flow-context-dot" /><span><b>{scenarioTitle}</b> begins in <b>{originLabel}</b></span><small>{activeConnections ? 'CASCADE ACTIVE' : 'SECONDARY LINKS MUTED'}</small></div>
    <div className="scenario-flow-stage" role="group" aria-label="Interactive domain connection map">
      <svg className="flow-connection-svg" viewBox="0 0 640 320" preserveAspectRatio="none" aria-hidden="true">
        <defs>{summaries.map(({ domain }) => <marker key={domain.key} id={`flow-arrow-${domain.key}`} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill={domain.accent} /></marker>)}</defs>
        {summaries.filter(({ domain, linked }) => linked && domain.key !== origin).map(({ domain }) => {
          const from = nodePositions[origin];
          const to = nodePositions[domain.key];
          const midpoint = (from.x + to.x) / 2;
          const connected = activeConnections;
          return <path key={domain.key} d={`M ${from.x} ${from.y} C ${midpoint} ${from.y}, ${midpoint} ${to.y}, ${to.x} ${to.y}`} className={connected ? 'flow-edge flow-edge-active' : 'flow-edge'} stroke={domain.accent} markerEnd={`url(#flow-arrow-${domain.key})`} />;
        })}
      </svg>
      {summaries.map(({ domain, linked, currentPressure, effects }) => {
        const position = nodePositions[domain.key];
        const isOrigin = domain.key === origin;
        const inCascade = isOrigin || (linked && activeConnections);
        const topEffect = effects[0];
        const stateLabel = isOrigin ? 'DISRUPTION ORIGIN' : linked ? (inCascade ? 'CASCADE EXPOSURE' : 'LINK MUTED') : 'NO MODELED LINK';
        const effectLabel = linked && topEffect
          ? `${topEffect.label} ${topEffect.changePercent > 0 ? '+' : ''}${topEffect.changePercent.toFixed(1)}%`
          : linked ? (inCascade ? 'Connected · no indicator delta' : 'Connected · outside scope') : 'No modeled link';
        return <button
          key={domain.key}
          type="button"
          className={`flow-domain-node${isOrigin ? ' flow-origin-node' : ''}${focusedDomain === domain.key ? ' flow-node-focused' : ''}${linked && !inCascade ? ' flow-node-muted' : ''}`}
          style={{ left: `${(position.x - 100) / 640 * 100}%`, top: `${(position.y - 36) / 320 * 100}%`, '--domain-accent': domain.accent } as React.CSSProperties}
          onClick={() => onFocus(domain.key)}
          aria-pressed={focusedDomain === domain.key}
        >
          <span className="flow-node-kicker">{stateLabel}</span>
          <strong>{domain.label}</strong>
          <span className="flow-node-effect">{effectLabel}</span>
          {linked && <span className="flow-node-pressure">{currentPressure.toFixed(1)}% avg</span>}
        </button>;
      })}
    </div>
    <div className="flow-map-legend"><span><i className="flow-legend-solid" /> Active cascade path</span><span><i className="flow-legend-dashed" /> Modeled link outside current scope</span><small>Click any domain to inspect its modeled effects · Day {currentDay} / {duration}</small></div>
    <div className="flow-domain-detail" style={{ '--domain-accent': focus.domain.accent } as React.CSSProperties} aria-live="polite">
      <div className="flow-detail-heading"><span className="flow-detail-monogram">{domainMonograms[focus.domain.key]}</span><div><span className="eyebrow">{focus.linked ? (focus.domain.key === origin ? 'ORIGIN SYSTEM' : 'CONNECTED SYSTEM') : 'UNLINKED SYSTEM'}</span><h4>{focus.domain.label} <small>{focus.active ? 'IN SCOPE' : focus.linked ? 'OUT OF SCOPE' : 'NO DIRECT EXPOSURE'}</small></h4></div><b className="flow-detail-score">{focus.currentPressure.toFixed(1)}<small>% avg shift</small></b></div>
      <div className="flow-effect-list">{focus.effects.length ? focus.effects.map((effect) => <div className="flow-effect-row" key={effect.label}><span>{effect.label}</span><div className="flow-effect-track"><i style={{ width: `${Math.min(100, Math.abs(effect.changePercent) * 2)}%` }} /></div><b className={effect.changePercent < 0 ? 'flow-effect-negative' : effect.changePercent > 0 ? 'flow-effect-positive' : ''}>{effect.changePercent > 0 ? '+' : ''}{effect.changePercent.toFixed(1)}%</b></div>) : <p>{focus.linked ? 'This connection has no indicator-level effect defined.' : 'No scenario-defined connection or indicator effect for this domain.'}</p>}</div>
      <p className="flow-detail-note">{focus.domain.key === origin ? 'The selected event starts here.' : focus.linked ? `A modeled connection links ${originLabel} to ${focus.domain.label}. ${focus.active ? 'Its effects are included in the current results.' : 'Enable cascade scope to include its projected effects.'}` : `${focus.domain.label} is not connected to this event in the current scenario assumptions.`}</p>
    </div>
  </section>;
}

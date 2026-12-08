import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { IndicatorDefinition } from '../data/domains';
import type { IndicatorValue } from '../services/worldData';
import { Sparkline } from './Charts';

export function formatValue(value: number, metric: IndicatorDefinition) {
  const options: Intl.NumberFormatOptions = { maximumFractionDigits: metric.decimals, minimumFractionDigits: metric.decimals };
  if (metric.display === 'currency') {
    const compact = Math.abs(value) >= 1_000_000;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: compact ? 'compact' : 'standard',
      maximumFractionDigits: compact ? 1 : metric.decimals,
    }).format(value);
  }
  return new Intl.NumberFormat('en-US', options).format(value);
}

export function MetricCard({ metric, value, index = 0, delta }: { metric: IndicatorDefinition; value?: IndicatorValue; index?: number; delta?: number }) {
  const displayValue = value?.value ?? metric.value;
  const change = delta ?? metric.change;
  const favorable = metric.lowerIsBetter ? change < 0 : change >= 0;
  const ChangeIcon = change === 0 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <article className="metric-card">
      <div className="metric-card-head">
        <span className="metric-icon" style={{ '--metric-accent': ['#6e8d5d', '#4f8f91', '#c48a50', '#7679bb'][index % 4] } as React.CSSProperties}>{['01', '02', '03', '04'][index % 4]}</span>
        <span className={`change-pill ${favorable ? 'change-good' : 'change-bad'}`}><ChangeIcon size={13} /> {Math.abs(change).toFixed(1)}%</span>
      </div>
      <p className="metric-label">{metric.label}</p>
      <div className="metric-value-row"><strong>{formatValue(displayValue, metric)}</strong><span>{metric.unit}</span></div>
      <div className="metric-card-bottom">
        <span className="metric-source"><span className={value?.live ? 'source-live' : 'source-modeled'} />{value?.source ?? `${metric.source} · not live`}</span>
        <Sparkline seed={index + displayValue % 7} color={['#6e8d5d', '#4f8f91', '#c48a50', '#7679bb'][index % 4]} positive={favorable} />
      </div>
    </article>
  );
}

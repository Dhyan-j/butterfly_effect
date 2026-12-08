import type { DomainDefinition, FailureScenario, IndicatorDefinition } from '../data/domains';
import type { IndicatorMap } from '../services/worldData';

const SECONDARY_CASCADE_FACTOR = 0.28;

export interface ScenarioOptions {
  intensity: number;
  duration: number;
  affected: string[];
}

export function getImpactedValue(domain: DomainDefinition, metric: IndicatorDefinition, failure: FailureScenario | null, options: ScenarioOptions, liveValues: IndicatorMap) {
  const baseline = liveValues[metric.id]?.value ?? metric.value;
  if (!failure || !options.affected.includes(domain.key)) return { baseline, impacted: baseline, changePercent: 0 };
  const hasDirectDomainImpacts = domain.indicators.some((indicator) => failure.impacts[indicator.id] !== undefined);
  const directImpacts = Object.values(failure.impacts).filter((value): value is number => typeof value === 'number' && value !== 0);
  const averageDirectImpact = directImpacts.reduce((sum, value) => sum + Math.abs(value), 0) / Math.max(directImpacts.length, 1);
  const secondaryImpact = (metric.lowerIsBetter ? 1 : -1) * averageDirectImpact * SECONDARY_CASCADE_FACTOR;
  const impact = failure.impacts[metric.id] ?? (
    !hasDirectDomainImpacts && failure.affected.includes(domain.key) ? secondaryImpact : 0
  );
  const severityScale = Math.max(0.25, options.intensity / Math.max(failure.severity, 1));
  const durationScale = Math.max(0.35, Math.sqrt(Math.max(options.duration, 1) / Math.max(failure.duration, 1)));
  const changePercent = impact * severityScale * durationScale;
  const impacted = Math.max(0, baseline * (1 + changePercent / 100));
  return { baseline, impacted, changePercent };
}

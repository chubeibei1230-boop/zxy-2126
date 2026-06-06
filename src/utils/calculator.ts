import type { Pen, Resources, Metrics, RiskEvent, TurnRecord } from '../types/game';
import { RESOURCE_COSTS } from '../data/initialData';

const FEED_HEALTH_COEFF = 1.5;
const CLEANING_HEALTH_COEFF = 2.0;
const PATROL_SATISFACTION_COEFF = 1.8;
const MAINTENANCE_SATISFACTION_COEFF = 2.2;
const BASE_DECAY = 3;
const PATROL_RISK_REDUCTION = 2.5;
const BASE_RISK = 20;

export function calculatePenHealthChange(pen: Pen): number {
  const { feed, cleaning } = pen.allocated;
  const randomFactor = (Math.random() - 0.5) * 2;
  const change = 
    feed * FEED_HEALTH_COEFF + 
    cleaning * CLEANING_HEALTH_COEFF - 
    BASE_DECAY + 
    randomFactor;
  return Math.round(change * 10) / 10;
}

export function calculatePenSatisfactionChange(pen: Pen): number {
  const { patrol, maintenance } = pen.allocated;
  const randomFactor = (Math.random() - 0.5) * 2;
  const change = 
    patrol * PATROL_SATISFACTION_COEFF + 
    maintenance * MAINTENANCE_SATISFACTION_COEFF - 
    BASE_DECAY + 
    randomFactor;
  return Math.round(change * 10) / 10;
}

export function calculateTurnCost(allocations: Record<string, Pen['allocated']>): number {
  let totalCost = 0;
  Object.values(allocations).forEach(alloc => {
    totalCost += alloc.feed * RESOURCE_COSTS.feed;
    totalCost += alloc.cleaning * RESOURCE_COSTS.cleaning;
    totalCost += alloc.patrol * RESOURCE_COSTS.patrol;
    totalCost += alloc.maintenance * RESOURCE_COSTS.maintenance;
  });
  return totalCost;
}

export function calculateTotalRisk(pens: Pen[]): number {
  const totalPatrol = pens.reduce((sum, pen) => sum + pen.allocated.patrol, 0);
  const risk = BASE_RISK - totalPatrol * PATROL_RISK_REDUCTION;
  return Math.max(0, Math.min(100, Math.round(risk * 10) / 10));
}

export function calculateAverageHealth(pens: Pen[]): number {
  if (pens.length === 0) return 0;
  const total = pens.reduce((sum, pen) => sum + pen.health, 0);
  return Math.round((total / pens.length) * 10) / 10;
}

export function calculateAverageSatisfaction(pens: Pen[]): number {
  if (pens.length === 0) return 0;
  const total = pens.reduce((sum, pen) => sum + pen.satisfaction, 0);
  return Math.round((total / pens.length) * 10) / 10;
}

export function calculateMetrics(pens: Pen[], accumulatedCost: number): Metrics {
  return {
    totalHealth: calculateAverageHealth(pens),
    totalCost: accumulatedCost,
    totalRisk: calculateTotalRisk(pens),
    totalSatisfaction: calculateAverageSatisfaction(pens),
  };
}

export function applyEventMitigation(
  event: RiskEvent,
  totalAllocated: Resources
): { mitigatedImpact: RiskEvent['impact']; mitigationSuccess: boolean; details: string } {
  if (!event.mitigation) {
    return { mitigatedImpact: event.impact, mitigationSuccess: false, details: '' };
  }

  const { resource, threshold, reduction } = event.mitigation;
  const allocated = totalAllocated[resource];
  const success = allocated >= threshold;

  const mitigatedImpact = { ...event.impact };
  let details = '';

  if (success) {
    Object.keys(mitigatedImpact).forEach(key => {
      const k = key as keyof typeof mitigatedImpact;
      if (mitigatedImpact[k] !== undefined) {
        mitigatedImpact[k] = Math.round((mitigatedImpact[k]! * (1 - reduction)) * 10) / 10;
      }
    });
    details = `✅ 应对成功！${resource === 'feed' ? '饲料' : resource === 'cleaning' ? '清洁人手' : resource === 'patrol' ? '巡查次数' : '维修点数'}投入 ${allocated} ≥ 阈值 ${threshold}，影响降低 ${Math.round(reduction * 100)}%`;
  } else {
    details = `⚠️ 应对失败！${resource === 'feed' ? '饲料' : resource === 'cleaning' ? '清洁人手' : resource === 'patrol' ? '巡查次数' : '维修点数'}投入 ${allocated} < 阈值 ${threshold}，影响将全额生效`;
  }

  return { mitigatedImpact, mitigationSuccess: success, details };
}

export function calculateTotalAllocated(
  allocations: Record<string, Pen['allocated']>
): Resources {
  const total: Resources = { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 };
  Object.values(allocations).forEach(alloc => {
    total.feed += alloc.feed;
    total.cleaning += alloc.cleaning;
    total.patrol += alloc.patrol;
    total.maintenance += alloc.maintenance;
  });
  return total;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function calculatePreviewMetrics(
  pens: Pen[],
  tempAllocations: Record<string, Pen['allocated']>,
  currentCost: number,
  event: RiskEvent | null
): { previewMetrics: Metrics; penPreviews: Array<{ id: string; healthChange: number; satisfactionChange: number }> } {
  const previewPens = pens.map(pen => ({
    ...pen,
    allocated: tempAllocations[pen.id] || pen.allocated,
  }));

  const penPreviews = previewPens.map(pen => ({
    id: pen.id,
    healthChange: calculatePenHealthChange(pen),
    satisfactionChange: calculatePenSatisfactionChange(pen),
  }));

  const turnCost = calculateTurnCost(tempAllocations);
  let totalRisk = calculateTotalRisk(previewPens);

  if (event) {
    const totalAllocated = calculateTotalAllocated(tempAllocations);
    const { mitigatedImpact } = applyEventMitigation(event, totalAllocated);
    if (mitigatedImpact.risk) {
      totalRisk = clamp(totalRisk + mitigatedImpact.risk, 0, 100);
    }
  }

  const updatedPens = previewPens.map((pen, index) => ({
    ...pen,
    health: clamp(pen.health + penPreviews[index].healthChange + (event?.impact.health || 0) / pens.length, 0, 100),
    satisfaction: clamp(pen.satisfaction + penPreviews[index].satisfactionChange + (event?.impact.satisfaction || 0) / pens.length, 0, 100),
  }));

  const previewMetrics: Metrics = {
    totalHealth: calculateAverageHealth(updatedPens),
    totalCost: currentCost + turnCost + (event?.impact.cost || 0),
    totalRisk: Math.round(totalRisk * 10) / 10,
    totalSatisfaction: calculateAverageSatisfaction(updatedPens),
  };

  return { previewMetrics, penPreviews };
}

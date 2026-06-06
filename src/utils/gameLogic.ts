import type { Pen, Resources, RiskEvent, GameState, TurnRecord } from '../types/game';
import { RISK_EVENTS, POSITIVE_EVENTS } from '../data/eventsDB';
import { 
  calculatePenHealthChange, 
  calculatePenSatisfactionChange, 
  calculateTurnCost, 
  calculateMetrics,
  applyEventMitigation,
  calculateTotalAllocated,
  clamp,
} from './calculator';

export function generateRandomEvent(): RiskEvent | null {
  const rand = Math.random();
  
  if (rand < 0.7) {
    const index = Math.floor(Math.random() * RISK_EVENTS.length);
    return { ...RISK_EVENTS[index] };
  } else if (rand < 0.85) {
    const index = Math.floor(Math.random() * POSITIVE_EVENTS.length);
    return { ...POSITIVE_EVENTS[index] };
  }
  
  return null;
}

export function processTurnSettlement(
  pens: Pen[],
  allocations: Record<string, Pen['allocated']>,
  currentMetrics: { totalCost: number },
  event: RiskEvent | null
): { updatedPens: Pen[]; settlement: TurnRecord } {
  const beforeMetrics = calculateMetrics(pens, currentMetrics.totalCost);
  const details: string[] = [];
  const penChanges: Record<string, { health: number; satisfaction: number }> = {};

  const tempPens = pens.map(pen => ({
    ...pen,
    allocated: allocations[pen.id] || pen.allocated,
  }));

  const turnCost = calculateTurnCost(allocations);
  details.push(`💰 本回合资源成本: ${turnCost} 金币`);

  if (event) {
    const totalAllocated = calculateTotalAllocated(allocations);
    const { mitigatedImpact, mitigationSuccess, details: mitigationDetails } = applyEventMitigation(event, totalAllocated);
    
    details.push(`📢 事件: ${event.emoji} ${event.title}`);
    if (mitigationDetails) {
      details.push(mitigationDetails);
    }

    const updatedPens = tempPens.map(pen => {
      const healthChange = calculatePenHealthChange(pen);
      const satisfactionChange = calculatePenSatisfactionChange(pen);
      
      let eventHealthMod = 0;
      let eventSatisfactionMod = 0;
      
      if (event.affectedPens === 'all' || event.affectedPens.includes(pen.id)) {
        eventHealthMod = (mitigatedImpact.health || 0) / pens.length;
        eventSatisfactionMod = (mitigatedImpact.satisfaction || 0) / pens.length;
      }

      const finalHealth = clamp(pen.health + healthChange + eventHealthMod, 0, 100);
      const finalSatisfaction = clamp(pen.satisfaction + satisfactionChange + eventSatisfactionMod, 0, 100);
      
      penChanges[pen.id] = {
        health: Math.round((finalHealth - pen.health) * 10) / 10,
        satisfaction: Math.round((finalSatisfaction - pen.satisfaction) * 10) / 10,
      };

      details.push(`${pen.emoji} ${pen.name}: 健康 ${pen.health.toFixed(1)} → ${finalHealth.toFixed(1)} (${penChanges[pen.id].health >= 0 ? '+' : ''}${penChanges[pen.id].health}), 满意度 ${pen.satisfaction.toFixed(1)} → ${finalSatisfaction.toFixed(1)} (${penChanges[pen.id].satisfaction >= 0 ? '+' : ''}${penChanges[pen.id].satisfaction})`);

      return {
        ...pen,
        health: finalHealth,
        satisfaction: finalSatisfaction,
        allocated: { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 },
      };
    });

    const newCost = currentMetrics.totalCost + turnCost + (mitigatedImpact.cost || 0);
    const baseMetrics = calculateMetrics(updatedPens, newCost);
    const eventRiskMod = mitigatedImpact.risk || 0;
    const afterMetrics = {
      ...baseMetrics,
      totalRisk: clamp(baseMetrics.totalRisk + eventRiskMod, 0, 100),
    };

    const settlement: TurnRecord = {
      turn: 0,
      beforeMetrics,
      afterMetrics,
      allocations,
      event,
      details,
      penChanges,
    };

    return { updatedPens, settlement };
  } else {
    details.push('☀️ 本回合平安无事');

    const updatedPens = tempPens.map(pen => {
      const healthChange = calculatePenHealthChange(pen);
      const satisfactionChange = calculatePenSatisfactionChange(pen);
      
      const finalHealth = clamp(pen.health + healthChange, 0, 100);
      const finalSatisfaction = clamp(pen.satisfaction + satisfactionChange, 0, 100);
      
      penChanges[pen.id] = {
        health: Math.round((finalHealth - pen.health) * 10) / 10,
        satisfaction: Math.round((finalSatisfaction - pen.satisfaction) * 10) / 10,
      };

      details.push(`${pen.emoji} ${pen.name}: 健康 ${pen.health.toFixed(1)} → ${finalHealth.toFixed(1)} (${penChanges[pen.id].health >= 0 ? '+' : ''}${penChanges[pen.id].health}), 满意度 ${pen.satisfaction.toFixed(1)} → ${finalSatisfaction.toFixed(1)} (${penChanges[pen.id].satisfaction >= 0 ? '+' : ''}${penChanges[pen.id].satisfaction})`);

      return {
        ...pen,
        health: finalHealth,
        satisfaction: finalSatisfaction,
        allocated: { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 },
      };
    });

    const newCost = currentMetrics.totalCost + turnCost;
    const afterMetrics = calculateMetrics(updatedPens, newCost);

    const settlement: TurnRecord = {
      turn: 0,
      beforeMetrics,
      afterMetrics,
      allocations,
      event: null,
      details,
      penChanges,
    };

    return { updatedPens, settlement };
  }
}

export function calculateStrategyPoints(finalMetrics: { totalHealth: number; totalSatisfaction: number }, completedTurns: number, maxTurns: number): number {
  const healthScore = Math.floor(finalMetrics.totalHealth / 10);
  const satisfactionScore = Math.floor(finalMetrics.totalSatisfaction / 10);
  const completionBonus = completedTurns >= maxTurns ? 5 : 0;
  return healthScore + satisfactionScore + completionBonus;
}

export function checkGameOver(metrics: { totalHealth: number; totalRisk: number }): boolean {
  return metrics.totalHealth <= 10 || metrics.totalRisk >= 90;
}

export function checkVictory(currentTurn: number, maxTurns: number, metrics: { totalHealth: number; totalSatisfaction: number }): boolean {
  return currentTurn >= maxTurns && metrics.totalHealth >= 50 && metrics.totalSatisfaction >= 50;
}

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { GameState, GameAction, Pen, Resources } from '../types/game';
import { INITIAL_PENS, EXTRA_PENS, INITIAL_RESOURCES, INITIAL_METRICS, MAX_TURNS, BONUSES } from '../data/initialData';
import { generateRandomEvent, processTurnSettlement, calculateStrategyPoints, checkGameOver, checkVictory } from '../utils/gameLogic';
import { calculateTotalAllocated, clamp } from '../utils/calculator';

const STORAGE_KEY = 'ranch_manager_save';

function getInitialTempAllocations(pens: Pen[]): Record<string, Pen['allocated']> {
  const allocations: Record<string, Pen['allocated']> = {};
  pens.forEach(pen => {
    allocations[pen.id] = { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 };
  });
  return allocations;
}

function createInitialState(unlockedBonuses: string[] = [], playthroughs: any[] = [], strategyPoints: number = 0): GameState {
  let pens = [...INITIAL_PENS];
  
  if (unlockedBonuses.includes('bonus-pen-horse')) {
    const horsePen = EXTRA_PENS.find(p => p.id === 'pen-5');
    if (horsePen) pens.push(horsePen);
  }
  if (unlockedBonuses.includes('bonus-pen-rabbit')) {
    const rabbitPen = EXTRA_PENS.find(p => p.id === 'pen-6');
    if (rabbitPen) pens.push(rabbitPen);
  }

  let resources = { ...INITIAL_RESOURCES };
  const activeBonuses = BONUSES.filter(b => unlockedBonuses.includes(b.id));
  
  activeBonuses.forEach(bonus => {
    if (bonus.type === 'initial_resource' && bonus.target) {
      resources[bonus.target] += bonus.value;
    }
  });

  const healthBonus = activeBonuses.find(b => b.id === 'bonus-health-1');
  const satisfactionBonus = activeBonuses.find(b => b.id === 'bonus-satisfaction-1');
  
  if (healthBonus) {
    pens = pens.map(pen => ({
      ...pen,
      health: clamp(pen.health + healthBonus.value, 0, 100),
    }));
  }
  if (satisfactionBonus) {
    pens = pens.map(pen => ({
      ...pen,
      satisfaction: clamp(pen.satisfaction + satisfactionBonus.value, 0, 100),
    }));
  }

  return {
    currentTurn: 1,
    maxTurns: MAX_TURNS,
    pens,
    availableResources: resources,
    tempAllocations: getInitialTempAllocations(pens),
    metrics: {
      ...INITIAL_METRICS,
      totalHealth: pens.reduce((s, p) => s + p.health, 0) / pens.length,
      totalSatisfaction: pens.reduce((s, p) => s + p.satisfaction, 0) / pens.length,
    },
    currentEvent: null,
    turnHistory: [],
    playthroughs,
    currentPlaythrough: playthroughs.length + 1,
    unlockedBonuses,
    strategyPoints,
    phase: 'menu',
    lastSettlement: null,
  };
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_NEW_GAME': {
      const newState = createInitialState(state.unlockedBonuses, state.playthroughs, state.strategyPoints);
      newState.phase = 'risk';
      newState.currentEvent = generateRandomEvent();
      return newState;
    }

    case 'CONTINUE_GAME': {
      return action.payload;
    }

    case 'START_TURN': {
      return {
        ...state,
        currentEvent: action.payload.event,
        phase: 'allocation',
        tempAllocations: getInitialTempAllocations(state.pens),
      };
    }

    case 'ALLOCATE_RESOURCE': {
      const { penId, resource, amount } = action.payload;
      const currentAlloc = state.tempAllocations[penId][resource];
      const totalAllocated = calculateTotalAllocated(state.tempAllocations);
      const newTotal = totalAllocated[resource] - currentAlloc + amount;
      
      if (newTotal > state.availableResources[resource] || amount < 0) {
        return state;
      }

      return {
        ...state,
        tempAllocations: {
          ...state.tempAllocations,
          [penId]: {
            ...state.tempAllocations[penId],
            [resource]: amount,
          },
        },
      };
    }

    case 'UPDATE_TEMP_ALLOCATIONS': {
      return {
        ...state,
        tempAllocations: action.payload,
      };
    }

    case 'RESET_ALLOCATIONS': {
      return {
        ...state,
        tempAllocations: getInitialTempAllocations(state.pens),
      };
    }

    case 'SUBMIT_ALLOCATIONS': {
      const { updatedPens, settlement } = processTurnSettlement(
        state.pens,
        state.tempAllocations,
        { totalCost: state.metrics.totalCost },
        state.currentEvent
      );
      settlement.turn = state.currentTurn;

      const newHistory = [...state.turnHistory, settlement];
      const isGameOver = checkGameOver(settlement.afterMetrics);
      const isVictory = checkVictory(state.currentTurn, state.maxTurns, settlement.afterMetrics);
      
      let newPhase: GameState['phase'] = 'settlement';
      let newPlaythroughs = state.playthroughs;
      let newStrategyPoints = state.strategyPoints;

      if (isGameOver || isVictory) {
        const earnedPoints = calculateStrategyPoints(settlement.afterMetrics, state.currentTurn, state.maxTurns);
        const newPlaythrough = {
          id: state.currentPlaythrough,
          completedTurns: state.currentTurn,
          finalMetrics: settlement.afterMetrics,
          earnedPoints,
        };
        newPlaythroughs = [...state.playthroughs, newPlaythrough];
        newStrategyPoints = state.strategyPoints + earnedPoints;
        newPhase = 'newgameplus';
      }

      return {
        ...state,
        pens: updatedPens,
        metrics: settlement.afterMetrics,
        turnHistory: newHistory,
        lastSettlement: settlement,
        playthroughs: newPlaythroughs,
        strategyPoints: newStrategyPoints,
        phase: newPhase,
      };
    }

    case 'COMPLETE_SETTLEMENT': {
      return state;
    }

    case 'GO_TO_NEXT_TURN': {
      if (state.currentTurn >= state.maxTurns) {
        return {
          ...state,
          phase: 'newgameplus',
        };
      }

      return {
        ...state,
        currentTurn: state.currentTurn + 1,
        phase: 'risk',
        currentEvent: generateRandomEvent(),
        tempAllocations: getInitialTempAllocations(state.pens),
      };
    }

    case 'FINISH_PLAYTHROUGH': {
      const earnedPoints = calculateStrategyPoints(state.metrics, state.currentTurn, state.maxTurns);
      const newPlaythrough = {
        id: state.currentPlaythrough,
        completedTurns: state.currentTurn,
        finalMetrics: state.metrics,
        earnedPoints,
      };

      return {
        ...state,
        playthroughs: [...state.playthroughs, newPlaythrough],
        strategyPoints: state.strategyPoints + earnedPoints,
        phase: 'newgameplus',
      };
    }

    case 'START_NEW_GAME_PLUS': {
      const { selectedBonuses } = action.payload;
      const totalCost = selectedBonuses.reduce((sum, id) => {
        const bonus = BONUSES.find(b => b.id === id);
        return sum + (bonus?.cost || 0);
      }, 0);

      if (totalCost > state.strategyPoints) {
        return state;
      }

      const newUnlockedBonuses = [...new Set([...state.unlockedBonuses, ...selectedBonuses])];
      const newStrategyPoints = state.strategyPoints - totalCost;

      const newState = createInitialState(newUnlockedBonuses, state.playthroughs, newStrategyPoints);
      newState.phase = 'risk';
      newState.currentEvent = generateRandomEvent();
      return newState;
    }

    case 'RETURN_TO_MENU': {
      return {
        ...state,
        phase: 'menu',
      };
    }

    default:
      return state;
  }
}

interface GameStore extends GameState {
  dispatch: (action: GameAction) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      ...createInitialState(),
      dispatch: (action) => set((state) => gameReducer(state, action)),
      resetGame: () => set(createInitialState()),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        unlockedBonuses: state.unlockedBonuses,
        playthroughs: state.playthroughs,
        strategyPoints: state.strategyPoints,
        currentTurn: state.currentTurn,
        maxTurns: state.maxTurns,
        pens: state.pens,
        availableResources: state.availableResources,
        tempAllocations: state.tempAllocations,
        metrics: state.metrics,
        currentEvent: state.currentEvent,
        turnHistory: state.turnHistory,
        currentPlaythrough: state.currentPlaythrough,
        lastSettlement: state.lastSettlement,
        phase: state.phase,
      }),
    }
  )
);

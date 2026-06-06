export interface Pen {
  id: string;
  name: string;
  animal: string;
  emoji: string;
  capacity: number;
  health: number;
  satisfaction: number;
  allocated: {
    feed: number;
    cleaning: number;
    patrol: number;
    maintenance: number;
  };
}

export interface Resources {
  feed: number;
  cleaning: number;
  patrol: number;
  maintenance: number;
}

export interface Metrics {
  totalHealth: number;
  totalCost: number;
  totalRisk: number;
  totalSatisfaction: number;
}

export type RiskEventType = 'health' | 'cost' | 'satisfaction' | 'multi';

export interface RiskEvent {
  id: string;
  title: string;
  description: string;
  type: RiskEventType;
  emoji: string;
  affectedPens: string[] | 'all';
  impact: {
    health?: number;
    cost?: number;
    satisfaction?: number;
    risk?: number;
  };
  mitigation?: {
    resource: keyof Resources;
    threshold: number;
    reduction: number;
  };
}

export interface TurnRecord {
  turn: number;
  beforeMetrics: Metrics;
  afterMetrics: Metrics;
  allocations: Record<string, Pen['allocated']>;
  event: RiskEvent | null;
  details: string[];
  penChanges: Record<string, { health: number; satisfaction: number }>;
}

export interface Bonus {
  id: string;
  name: string;
  description: string;
  type: 'initial_resource' | 'metric_boost' | 'unlock_pen' | 'resource_cap';
  target?: keyof Resources;
  value: number;
  cost: number;
  unlocked: boolean;
}

export interface Playthrough {
  id: number;
  completedTurns: number;
  finalMetrics: Metrics;
  earnedPoints: number;
}

export type GamePhase = 'menu' | 'risk' | 'allocation' | 'settlement' | 'newgameplus';

export interface GameState {
  currentTurn: number;
  maxTurns: number;
  pens: Pen[];
  availableResources: Resources;
  tempAllocations: Record<string, Pen['allocated']>;
  metrics: Metrics;
  currentEvent: RiskEvent | null;
  turnHistory: TurnRecord[];
  playthroughs: Playthrough[];
  currentPlaythrough: number;
  unlockedBonuses: string[];
  strategyPoints: number;
  phase: GamePhase;
  lastSettlement: TurnRecord | null;
}

export type GameAction =
  | { type: 'START_NEW_GAME' }
  | { type: 'CONTINUE_GAME'; payload: GameState }
  | { type: 'START_TURN'; payload: { event: RiskEvent | null } }
  | { type: 'ALLOCATE_RESOURCE'; payload: { penId: string; resource: keyof Resources; amount: number } }
  | { type: 'RESET_ALLOCATIONS' }
  | { type: 'SUBMIT_ALLOCATIONS' }
  | { type: 'COMPLETE_SETTLEMENT' }
  | { type: 'GO_TO_NEXT_TURN' }
  | { type: 'FINISH_PLAYTHROUGH' }
  | { type: 'START_NEW_GAME_PLUS'; payload: { selectedBonuses: string[] } }
  | { type: 'RETURN_TO_MENU' }
  | { type: 'UPDATE_TEMP_ALLOCATIONS'; payload: Record<string, Pen['allocated']> };

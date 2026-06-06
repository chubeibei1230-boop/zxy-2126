import type { Pen, Resources, Metrics, Bonus } from '../types/game';

export const INITIAL_PENS: Pen[] = [
  {
    id: 'pen-1',
    name: '牛棚',
    animal: '奶牛',
    emoji: '🐄',
    capacity: 10,
    health: 70,
    satisfaction: 65,
    allocated: { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 },
  },
  {
    id: 'pen-2',
    name: '鸡舍',
    animal: '蛋鸡',
    emoji: '🐔',
    capacity: 30,
    health: 75,
    satisfaction: 70,
    allocated: { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 },
  },
  {
    id: 'pen-3',
    name: '猪圈',
    animal: '肉猪',
    emoji: '🐷',
    capacity: 15,
    health: 65,
    satisfaction: 60,
    allocated: { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 },
  },
  {
    id: 'pen-4',
    name: '羊圈',
    animal: '绵羊',
    emoji: '🐑',
    capacity: 20,
    health: 72,
    satisfaction: 68,
    allocated: { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 },
  },
];

export const EXTRA_PENS: Pen[] = [
  {
    id: 'pen-5',
    name: '马场',
    animal: '赛马',
    emoji: '🐎',
    capacity: 5,
    health: 80,
    satisfaction: 75,
    allocated: { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 },
  },
  {
    id: 'pen-6',
    name: '兔笼',
    animal: '肉兔',
    emoji: '🐰',
    capacity: 40,
    health: 68,
    satisfaction: 62,
    allocated: { feed: 0, cleaning: 0, patrol: 0, maintenance: 0 },
  },
];

export const INITIAL_RESOURCES: Resources = {
  feed: 20,
  cleaning: 12,
  patrol: 8,
  maintenance: 6,
};

export const RESOURCE_COSTS = {
  feed: 10,
  cleaning: 15,
  patrol: 20,
  maintenance: 25,
};

export const INITIAL_METRICS: Metrics = {
  totalHealth: 70.5,
  totalCost: 0,
  totalRisk: 30,
  totalSatisfaction: 66.25,
};

export const MAX_TURNS = 10;

export const RESOURCE_NAMES: Record<keyof Resources, string> = {
  feed: '饲料',
  cleaning: '清洁人手',
  patrol: '巡查次数',
  maintenance: '维修点数',
};

export const RESOURCE_EMOJIS: Record<keyof Resources, string> = {
  feed: '🌾',
  cleaning: '🧹',
  patrol: '🔍',
  maintenance: '🔧',
};

export const METRIC_NAMES = {
  totalHealth: '健康度',
  totalCost: '总成本',
  totalRisk: '风险值',
  totalSatisfaction: '满意度',
};

export const BONUSES: Bonus[] = [
  {
    id: 'bonus-feed-1',
    name: '饲料储备',
    description: '每回合初始饲料 +5',
    type: 'initial_resource',
    target: 'feed',
    value: 5,
    cost: 2,
    unlocked: false,
  },
  {
    id: 'bonus-cleaning-1',
    name: '清洁团队',
    description: '每回合初始清洁人手 +3',
    type: 'initial_resource',
    target: 'cleaning',
    value: 3,
    cost: 2,
    unlocked: false,
  },
  {
    id: 'bonus-patrol-1',
    name: '安保升级',
    description: '每回合初始巡查次数 +2',
    type: 'initial_resource',
    target: 'patrol',
    value: 2,
    cost: 3,
    unlocked: false,
  },
  {
    id: 'bonus-maintenance-1',
    name: '维修基金',
    description: '每回合初始维修点数 +2',
    type: 'initial_resource',
    target: 'maintenance',
    value: 2,
    cost: 3,
    unlocked: false,
  },
  {
    id: 'bonus-health-1',
    name: '兽医顾问',
    description: '初始健康度 +10%',
    type: 'metric_boost',
    value: 10,
    cost: 4,
    unlocked: false,
  },
  {
    id: 'bonus-satisfaction-1',
    name: '动物福利',
    description: '初始满意度 +10%',
    type: 'metric_boost',
    value: 10,
    cost: 4,
    unlocked: false,
  },
  {
    id: 'bonus-pen-horse',
    name: '解锁马场',
    description: '解锁新栏区：马场（赛马）',
    type: 'unlock_pen',
    value: 0,
    cost: 5,
    unlocked: false,
  },
  {
    id: 'bonus-pen-rabbit',
    name: '解锁兔笼',
    description: '解锁新栏区：兔笼（肉兔）',
    type: 'unlock_pen',
    value: 0,
    cost: 5,
    unlocked: false,
  },
  {
    id: 'bonus-feed-cap',
    name: '大型仓库',
    description: '饲料上限 +10',
    type: 'resource_cap',
    target: 'feed',
    value: 10,
    cost: 3,
    unlocked: false,
  },
  {
    id: 'bonus-cleaning-cap',
    name: '员工宿舍',
    description: '清洁人手上限 +5',
    type: 'resource_cap',
    target: 'cleaning',
    value: 5,
    cost: 3,
    unlocked: false,
  },
];

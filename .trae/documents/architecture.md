## 1. 架构设计

```mermaid
flowchart LR
    A["React 组件层"] --> B["状态管理层 (useReducer)"]
    B --> C["游戏核心逻辑层"]
    C --> D["数据持久化层 (localStorage)"]
    
    subgraph "组件层"
    A1["主界面组件"]
    A2["资源分配组件"]
    A3["风险提示组件"]
    A4["结算复盘组件"]
    A5["周目继承组件"]
    end
    
    subgraph "状态层"
    B1["游戏全局状态"]
    B2["回合临时状态"]
    end
    
    subgraph "逻辑层"
    C1["资源分配计算"]
    C2["指标结算公式"]
    C3["风险事件生成"]
    C4["周目继承逻辑"]
    end
    
    subgraph "数据层"
    D1["游戏存档"]
    D2["周目记录"]
    D3["解锁内容"]
    end
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3 + CSS Variables
- **状态管理**: React useReducer + Context API
- **路由管理**: React Router DOM@6
- **数据可视化**: Recharts（趋势图表）
- **动画库**: Framer Motion（页面动效）
- **数据持久化**: localStorage（JSON序列化）
- **图标**: Lucide React + Emoji

## 3. 目录结构

```
src/
├── components/          # 组件目录
│   ├── MainMenu/       # 主界面
│   ├── ResourceAllocation/  # 资源分配
│   ├── RiskPrompt/     # 风险提示
│   ├── Settlement/     # 结算复盘
│   ├── NewGamePlus/    # 周目继承
│   └── ui/             # 通用UI组件
├── hooks/              # 自定义Hooks
│   ├── useGameState.ts # 游戏状态管理
│   └── useLocalStorage.ts # 本地存储
├── store/              # 状态管理
│   ├── gameReducer.ts  # 游戏Reducer
│   └── gameContext.ts  # Context定义
├── types/              # TypeScript类型
│   └── game.ts         # 游戏相关类型
├── utils/              # 工具函数
│   ├── gameLogic.ts    # 游戏核心逻辑
│   ├── calculator.ts   # 结算计算器
│   └── events.ts       # 风险事件生成
├── data/               # 静态数据
│   ├── initialData.ts  # 初始游戏数据
│   └── eventsDB.ts     # 事件库
└── App.tsx             # 应用入口
```

## 4. 数据模型

### 4.1 核心类型定义

```typescript
// 栏区类型
interface Pen {
  id: string;
  name: string;
  animal: string;
  capacity: number;
  health: number;      // 健康度 0-100
  satisfaction: number; // 满意度 0-100
  allocated: {
    feed: number;
    cleaning: number;
    patrol: number;
    maintenance: number;
  };
}

// 资源类型
interface Resources {
  feed: number;
  cleaning: number;
  patrol: number;
  maintenance: number;
}

// 全局指标
interface Metrics {
  totalHealth: number;      // 总健康度
  totalCost: number;        // 总成本
  totalRisk: number;        // 总风险
  totalSatisfaction: number; // 总满意度
}

// 风险事件
interface RiskEvent {
  id: string;
  title: string;
  description: string;
  type: 'health' | 'cost' | 'satisfaction' | 'multi';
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

// 回合结算记录
interface TurnRecord {
  turn: number;
  beforeMetrics: Metrics;
  afterMetrics: Metrics;
  allocations: Record<string, Pen['allocated']>;
  event: RiskEvent | null;
  details: string[];
}

// 周目数据
interface Playthrough {
  id: number;
  completedTurns: number;
  finalMetrics: Metrics;
  strategyPoints: number;
  unlockedBonuses: Bonus[];
}

// 解锁加成
interface Bonus {
  id: string;
  name: string;
  description: string;
  type: 'initial_resource' | 'metric_boost' | 'unlock_pen';
  value: number;
}

// 游戏状态
interface GameState {
  currentTurn: number;
  maxTurns: number;
  pens: Pen[];
  availableResources: Resources;
  metrics: Metrics;
  currentEvent: RiskEvent | null;
  turnHistory: TurnRecord[];
  playthroughs: Playthrough[];
  currentPlaythrough: number;
  unlockedBonuses: Bonus[];
  strategyPoints: number;
  phase: 'menu' | 'risk' | 'allocation' | 'settlement' | 'newgameplus';
}
```

### 4.2 localStorage 存储结构

```typescript
// 存储键名
const STORAGE_KEY = 'ranch_manager_save';

// 存储数据结构
interface SaveData {
  gameState: GameState;
  savedAt: number;
  version: string;
}
```

## 5. 核心算法

### 5.1 资源分配计算
```
每栏区健康度增量 = 饲料系数 * 饲料量 + 清洁系数 * 清洁人手 
                    - 基础衰减值 + 随机波动
每栏区满意度增量 = 巡查系数 * 巡查次数 + 维修系数 * 维修点数
                    - 基础衰减值
总成本 = Σ(饲料量*饲料单价 + 清洁人手*清洁单价 + 
         巡查次数*巡查单价 + 维修点数*维修单价)
总风险 = 基础风险值 - Σ(各栏区巡查次数*风险降低系数)
```

### 5.2 结算公式
```
回合结束健康度 = 上回合健康度 + 健康度增量 + 事件影响
回合结束满意度 = 上回合满意度 + 满意度增量 + 事件影响
回合结束成本 = 上回合成本 + 本回合总成本
回合结束风险 = 基础风险 + 事件风险 -  mitigation减免
```

## 6. 路由定义

| 路由 | 页面 | 说明 |
|-------|---------|------|
| / | 主界面 | 游戏开始入口 |
| /game | 游戏主界面 | 资源分配、状态显示 |
| /settlement | 结算界面 | 回合结算复盘 |
| /newgameplus | 周目继承 | 策略点分配、解锁内容 |

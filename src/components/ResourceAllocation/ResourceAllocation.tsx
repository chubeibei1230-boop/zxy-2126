import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Send, RotateCcw, Home, AlertTriangle } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { ResourceCounter } from '@/components/ui/ResourceCounter';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { MetricCard } from '@/components/ui/MetricCard';
import { RESOURCE_NAMES, RESOURCE_EMOJIS } from '@/data/initialData';
import { calculatePreviewMetrics, calculateTotalAllocated } from '@/utils/calculator';
import type { Resources } from '@/types/game';

export const ResourceAllocation: React.FC = () => {
  const {
    pens,
    availableResources,
    tempAllocations,
    metrics,
    currentEvent,
    currentTurn,
    maxTurns,
    dispatch,
  } = useGameStore();

  const totalAllocated = useMemo(() => 
    calculateTotalAllocated(tempAllocations),
    [tempAllocations]
  );

  const { previewMetrics } = useMemo(() => 
    calculatePreviewMetrics(pens, tempAllocations, metrics.totalCost, currentEvent),
    [pens, tempAllocations, metrics.totalCost, currentEvent]
  );

  const remainingResources: Resources = {
    feed: availableResources.feed - totalAllocated.feed,
    cleaning: availableResources.cleaning - totalAllocated.cleaning,
    patrol: availableResources.patrol - totalAllocated.patrol,
    maintenance: availableResources.maintenance - totalAllocated.maintenance,
  };

  const handleResourceChange = (penId: string, resource: keyof Resources, amount: number) => {
    dispatch({ type: 'ALLOCATE_RESOURCE', payload: { penId, resource, amount } });
  };

  const handleReset = () => {
    dispatch({ type: 'RESET_ALLOCATIONS' });
  };

  const handleSubmit = () => {
    dispatch({ type: 'SUBMIT_ALLOCATIONS' });
  };

  const handleReturnMenu = () => {
    if (confirm('确定要返回主菜单吗？当前进度将不会保存。')) {
      dispatch({ type: 'RETURN_TO_MENU' });
    }
  };

  return (
    <div className="min-h-screen bg-wood-pattern p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* 顶部栏 */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleReturnMenu}
            className="p-2 rounded-lg bg-white/80 hover:bg-white text-wood-600 hover:text-wood-800 transition-all"
          >
            <Home size={20} />
          </button>
          <div className="px-6 py-2 bg-gradient-to-r from-ranch-600 to-ranch-700 text-white rounded-full font-bold shadow-lg">
            第 {currentTurn} / {maxTurns} 回合
          </div>
          <div className="w-10" />
        </div>

        {/* 事件提示 */}
        {currentEvent && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-4 bg-amber-50 border-2 border-amber-300 rounded-xl"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">{currentEvent.emoji}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="text-amber-600" size={16} />
                  <span className="font-bold text-amber-800">{currentEvent.title}</span>
                </div>
                <p className="text-sm text-amber-700 line-clamp-1">{currentEvent.description}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* 指标预览 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <MetricCard
            label="健康度"
            value={previewMetrics.totalHealth}
            emoji="❤️"
            trend={previewMetrics.totalHealth - metrics.totalHealth}
            color="green"
          />
          <MetricCard
            label="总成本"
            value={previewMetrics.totalCost}
            emoji="💰"
            trend={previewMetrics.totalCost - metrics.totalCost}
            color="gold"
          />
          <MetricCard
            label="风险值"
            value={previewMetrics.totalRisk}
            emoji="⚠️"
            trend={previewMetrics.totalRisk - metrics.totalRisk}
            color={previewMetrics.totalRisk > 60 ? 'red' : previewMetrics.totalRisk > 30 ? 'yellow' : 'green'}
          />
          <MetricCard
            label="满意度"
            value={previewMetrics.totalSatisfaction}
            emoji="😊"
            trend={previewMetrics.totalSatisfaction - metrics.totalSatisfaction}
            color="blue"
          />
        </div>

        {/* 资源面板 */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-wood-200 p-5 mb-6">
          <h3 className="text-lg font-bold text-wood-800 mb-4 flex items-center gap-2">
            📦 可用资源
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(Object.keys(availableResources) as Array<keyof Resources>).map(resource => (
              <div key={resource} className="bg-wood-50 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{RESOURCE_EMOJIS[resource]}</span>
                  <span className="text-sm font-medium text-wood-700">{RESOURCE_NAMES[resource]}</span>
                </div>
                <div className="flex items-end gap-2">
                  <span className="text-2xl font-bold text-ranch-700">
                    {remainingResources[resource]}
                  </span>
                  <span className="text-sm text-wood-400 mb-1">
                    / {availableResources[resource]}
                  </span>
                </div>
                <ProgressBar
                  value={totalAllocated[resource]}
                  max={availableResources[resource]}
                  color="green"
                  showLabel={false}
                  size="sm"
                  className="mt-2"
                />
              </div>
            ))}
          </div>
        </div>

        {/* 栏区列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          {pens.map((pen, index) => (
            <motion.div
              key={pen.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg border-2 border-wood-200 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-ranch-100 to-ranch-200 p-4">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{pen.emoji}</span>
                  <div>
                    <h3 className="font-bold text-ranch-800 text-lg">{pen.name}</h3>
                    <p className="text-sm text-ranch-600">{pen.animal} · 容量 {pen.capacity}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <ProgressBar
                    value={pen.health}
                    label="健康"
                    size="sm"
                  />
                  <ProgressBar
                    value={pen.satisfaction}
                    label="满意"
                    color="blue"
                    size="sm"
                  />
                </div>

                <div className="border-t border-wood-100 pt-3 space-y-2">
                  {(Object.keys(pen.allocated) as Array<keyof Resources>).map(resource => (
                    <ResourceCounter
                      key={resource}
                      value={tempAllocations[pen.id]?.[resource] || 0}
                      max={availableResources[resource]}
                      onChange={(amount) => handleResourceChange(pen.id, resource, amount)}
                      label={RESOURCE_NAMES[resource]}
                      emoji={RESOURCE_EMOJIS[resource]}
                      disabled={remainingResources[resource] <= 0 && (tempAllocations[pen.id]?.[resource] || 0) === 0}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 底部操作栏 */}
        <div className="sticky bottom-4 bg-white/95 backdrop-blur rounded-2xl shadow-xl border-2 border-wood-200 p-4">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-wood-100 text-wood-700 rounded-xl font-bold
                         hover:bg-wood-200 transition-all flex items-center gap-2"
            >
              <RotateCcw size={18} />
              重置分配
            </button>

            <div className="text-sm text-wood-500 hidden md:block">
              提示：合理分配资源，平衡各项指标
            </div>

            <button
              onClick={handleSubmit}
              className="px-8 py-3 bg-gradient-to-r from-ranch-600 to-ranch-700 text-white 
                         rounded-xl font-bold shadow-lg
                         hover:from-ranch-500 hover:to-ranch-600 
                         transform hover:scale-105 active:scale-95
                         transition-all flex items-center gap-2"
            >
              <Send size={18} />
              确认结算
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, FileText, TrendingUp } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { MetricCard } from '@/components/ui/MetricCard';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export const Settlement: React.FC = () => {
  const { lastSettlement, turnHistory, currentTurn, maxTurns, pens, dispatch } = useGameStore();

  const handleNextTurn = () => {
    dispatch({ type: 'GO_TO_NEXT_TURN' });
  };

  if (!lastSettlement) return null;

  const chartData = turnHistory.map((record, index) => ({
    name: `R${index + 1}`,
    健康度: record.afterMetrics.totalHealth,
    满意度: record.afterMetrics.totalSatisfaction,
    风险值: record.afterMetrics.totalRisk,
  }));

  const isLastTurn = currentTurn >= maxTurns;

  return (
    <div className="min-h-screen bg-wood-pattern p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-5xl mx-auto"
      >
        {/* 标题 */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-6 py-2 bg-ranch-100 rounded-full mb-4">
            <FileText className="text-ranch-600" size={20} />
            <span className="font-bold text-ranch-700">复盘员结算</span>
          </div>
          <h1 className="text-3xl font-display text-wood-800">
            第 {currentTurn} 回合结算
          </h1>
        </motion.div>

        {/* 指标对比 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6"
        >
          <MetricCard
            label="健康度"
            value={lastSettlement.afterMetrics.totalHealth}
            emoji="❤️"
            trend={lastSettlement.afterMetrics.totalHealth - lastSettlement.beforeMetrics.totalHealth}
            color="green"
          />
          <MetricCard
            label="总成本"
            value={lastSettlement.afterMetrics.totalCost}
            emoji="💰"
            trend={lastSettlement.afterMetrics.totalCost - lastSettlement.beforeMetrics.totalCost}
            color="gold"
          />
          <MetricCard
            label="风险值"
            value={lastSettlement.afterMetrics.totalRisk}
            emoji="⚠️"
            trend={lastSettlement.afterMetrics.totalRisk - lastSettlement.beforeMetrics.totalRisk}
            color={lastSettlement.afterMetrics.totalRisk > 60 ? 'red' : lastSettlement.afterMetrics.totalRisk > 30 ? 'yellow' : 'green'}
          />
          <MetricCard
            label="满意度"
            value={lastSettlement.afterMetrics.totalSatisfaction}
            emoji="😊"
            trend={lastSettlement.afterMetrics.totalSatisfaction - lastSettlement.beforeMetrics.totalSatisfaction}
            color="blue"
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* 结算详情 */}
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg border-2 border-wood-200 p-5"
          >
            <h3 className="text-lg font-bold text-wood-800 mb-4 flex items-center gap-2">
              📋 结算详情
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {lastSettlement.details.map((detail, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className="p-3 bg-wood-50 rounded-lg text-sm text-wood-700 border-l-4 border-ranch-400"
                >
                  {detail}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* 各栏区状态 */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg border-2 border-wood-200 p-5"
          >
            <h3 className="text-lg font-bold text-wood-800 mb-4 flex items-center gap-2">
              🏠 各栏区状态
            </h3>
            <div className="space-y-4">
              {pens.map((pen, index) => {
                const change = lastSettlement.penChanges[pen.id];
                return (
                  <motion.div
                    key={pen.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="p-3 bg-wood-50 rounded-xl"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{pen.emoji}</span>
                      <div className="flex-1">
                        <div className="font-medium text-wood-800">{pen.name}</div>
                        <div className="flex gap-3 text-xs">
                          <span className="text-green-600">
                            ❤️ {pen.health.toFixed(1)}
                            {change && (
                              <span className={change.health >= 0 ? 'text-green-500' : 'text-red-500'}>
                                ({change.health >= 0 ? '+' : ''}{change.health})
                              </span>
                            )}
                          </span>
                          <span className="text-blue-600">
                            😊 {pen.satisfaction.toFixed(1)}
                            {change && (
                              <span className={change.satisfaction >= 0 ? 'text-green-500' : 'text-red-500'}>
                                ({change.satisfaction >= 0 ? '+' : ''}{change.satisfaction})
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <ProgressBar value={pen.health} showLabel={false} size="sm" />
                      <ProgressBar value={pen.satisfaction} showLabel={false} size="sm" color="blue" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* 趋势图表 */}
        {turnHistory.length > 1 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl shadow-lg border-2 border-wood-200 p-5 mb-6"
          >
            <h3 className="text-lg font-bold text-wood-800 mb-4 flex items-center gap-2">
              <TrendingUp className="text-ranch-600" size={20} />
              历史趋势
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8d4b1" />
                  <XAxis dataKey="name" stroke="#8B6914" fontSize={12} />
                  <YAxis stroke="#8B6914" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '2px solid #e8d4b1',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="健康度" stroke="#52C41A" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="满意度" stroke="#1890FF" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="风险值" stroke="#FAAD14" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* 操作按钮 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex justify-center"
        >
          <button
            onClick={handleNextTurn}
            className="px-10 py-4 bg-gradient-to-r from-ranch-600 to-ranch-700 text-white 
                       text-lg font-bold rounded-xl shadow-lg
                       hover:from-ranch-500 hover:to-ranch-600 
                       transform hover:scale-105 active:scale-95
                       transition-all flex items-center gap-3"
          >
            {isLastTurn ? '查看周目结算' : '下一回合'}
            <ArrowRight size={20} />
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

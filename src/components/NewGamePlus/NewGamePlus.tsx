import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Lock, Unlock, Play, Home, Sparkles } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { BONUSES } from '@/data/initialData';
import type { Bonus } from '@/types/game';

export const NewGamePlus: React.FC = () => {
  const {
    metrics,
    currentTurn,
    maxTurns,
    strategyPoints,
    unlockedBonuses,
    playthroughs,
    dispatch,
  } = useGameStore();

  const [selectedBonuses, setSelectedBonuses] = useState<string[]>([]);

  const isVictory = currentTurn >= maxTurns && metrics.totalHealth >= 50 && metrics.totalSatisfaction >= 50;
  const isGameOver = metrics.totalHealth <= 10 || metrics.totalRisk >= 90;

  const totalCost = selectedBonuses.reduce((sum, id) => {
    const bonus = BONUSES.find(b => b.id === id);
    return sum + (bonus?.cost || 0);
  }, 0);

  const canAfford = totalCost <= strategyPoints;

  const handleToggleBonus = (bonus: Bonus) => {
    if (unlockedBonuses.includes(bonus.id)) return;

    setSelectedBonuses(prev => {
      if (prev.includes(bonus.id)) {
        return prev.filter(id => id !== bonus.id);
      }
      return [...prev, bonus.id];
    });
  };

  const handleStartNewGame = () => {
    dispatch({ type: 'START_NEW_GAME_PLUS', payload: { selectedBonuses } });
  };

  const handleReturnMenu = () => {
    dispatch({ type: 'RETURN_TO_MENU' });
  };

  return (
    <div className="min-h-screen bg-wood-pattern p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-4xl mx-auto"
      >
        {/* 结果标题 */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <div className="text-6xl mb-4">
            {isVictory ? '🏆' : isGameOver ? '💔' : '🎯'}
          </div>
          <h1 className={`text-4xl font-display mb-2 ${
            isVictory ? 'text-amber-600' : isGameOver ? 'text-red-600' : 'text-ranch-700'
          }`}>
            {isVictory ? '恭喜通关！' : isGameOver ? '牧场倒闭了...' : '游戏结束'}
          </h1>
          <p className="text-wood-600">
            第 {playthroughs.length + 1} 周目 · 完成 {currentTurn} / {maxTurns} 回合
          </p>
        </motion.div>

        {/* 最终成绩 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl border-4 border-amber-200 p-6 mb-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="text-amber-500" size={24} />
            <h2 className="text-xl font-bold text-wood-800">最终成绩</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <div className="text-3xl mb-1">❤️</div>
              <div className="text-2xl font-bold text-green-700">{metrics.totalHealth.toFixed(1)}</div>
              <div className="text-sm text-green-600">健康度</div>
            </div>
            <div className="bg-amber-50 rounded-xl p-4 text-center">
              <div className="text-3xl mb-1">💰</div>
              <div className="text-2xl font-bold text-amber-700">{metrics.totalCost}</div>
              <div className="text-sm text-amber-600">总成本</div>
            </div>
            <div className="bg-red-50 rounded-xl p-4 text-center">
              <div className="text-3xl mb-1">⚠️</div>
              <div className="text-2xl font-bold text-red-700">{metrics.totalRisk.toFixed(1)}</div>
              <div className="text-sm text-red-600">风险值</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <div className="text-3xl mb-1">😊</div>
              <div className="text-2xl font-bold text-blue-700">{metrics.totalSatisfaction.toFixed(1)}</div>
              <div className="text-sm text-blue-600">满意度</div>
            </div>
          </div>

          {/* 获得策略点 */}
          <div className="mt-6 p-4 bg-gradient-to-r from-amber-100 to-yellow-100 rounded-xl border-2 border-amber-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="text-amber-600" size={20} />
                <span className="font-bold text-amber-800">获得策略点数</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="text-amber-500 fill-amber-500" size={24} />
                <span className="text-3xl font-bold text-amber-700 font-display">
                  +{Math.floor(metrics.totalHealth / 10) + Math.floor(metrics.totalSatisfaction / 10) + (currentTurn >= maxTurns ? 5 : 0)}
                </span>
              </div>
            </div>
            <p className="text-sm text-amber-600 mt-2">
              可用策略点数：⭐ {strategyPoints + Math.floor(metrics.totalHealth / 10) + Math.floor(metrics.totalSatisfaction / 10) + (currentTurn >= maxTurns ? 5 : 0)}
            </p>
          </div>
        </motion.div>

        {/* 解锁加成 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-xl border-2 border-wood-200 p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Unlock className="text-ranch-600" size={24} />
              <h2 className="text-xl font-bold text-wood-800">解锁加成</h2>
            </div>
            <div className="px-4 py-1 bg-amber-100 rounded-full">
              <span className="text-amber-700 font-bold">
                ⭐ {strategyPoints - totalCost} 剩余
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BONUSES.map((bonus, index) => {
              const isUnlocked = unlockedBonuses.includes(bonus.id);
              const isSelected = selectedBonuses.includes(bonus.id);
              const canSelect = !isUnlocked && strategyPoints >= bonus.cost;

              return (
                <motion.div
                  key={bonus.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  onClick={() => canSelect && handleToggleBonus(bonus)}
                  className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    isUnlocked
                      ? 'bg-green-50 border-green-300 cursor-default'
                      : isSelected
                      ? 'bg-ranch-100 border-ranch-500 shadow-md scale-[1.02]'
                      : canSelect
                      ? 'bg-white border-wood-200 hover:border-ranch-400 hover:bg-ranch-50'
                      : 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        {isUnlocked ? (
                          <Unlock className="text-green-500" size={16} />
                        ) : (
                          <Lock className={canSelect ? 'text-wood-400' : 'text-gray-400'} size={16} />
                        )}
                        <span className="font-bold text-wood-800">{bonus.name}</span>
                      </div>
                      <p className="text-sm text-wood-600 mt-1">{bonus.description}</p>
                    </div>
                    <div className={`px-2 py-1 rounded-lg text-sm font-bold ${
                      isUnlocked
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      ⭐ {bonus.cost}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* 操作按钮 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={handleReturnMenu}
            className="w-full sm:w-auto px-8 py-3 bg-wood-100 text-wood-700 
                       rounded-xl font-bold hover:bg-wood-200 transition-all
                       flex items-center justify-center gap-2"
          >
            <Home size={18} />
            返回主菜单
          </button>
          <button
            onClick={handleStartNewGame}
            disabled={!canAfford}
            className={`w-full sm:w-auto px-10 py-4 text-white 
                       text-lg font-bold rounded-xl shadow-lg
                       transform transition-all flex items-center justify-center gap-3 ${
              canAfford
                ? 'bg-gradient-to-r from-ranch-600 to-ranch-700 hover:from-ranch-500 hover:to-ranch-600 hover:scale-105 active:scale-95'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            <Play size={20} />
            开始新周目
            {selectedBonuses.length > 0 && (
              <span className="text-sm bg-white/20 px-2 py-0.5 rounded-full">
                +{selectedBonuses.length} 加成
              </span>
            )}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

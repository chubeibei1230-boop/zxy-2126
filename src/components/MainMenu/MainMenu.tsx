import React from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw, Trophy, Info, ArrowRight } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { MAX_TURNS } from '@/data/initialData';
import { generateRandomEvent } from '@/utils/gameLogic';

export const MainMenu: React.FC = () => {
  const { dispatch, playthroughs, strategyPoints, unlockedBonuses, currentTurn, pens, turnHistory } = useGameStore();

  const hasOngoingGame = turnHistory.length > 0 || currentTurn > 1 || pens.some(p => p.allocated.feed > 0 || p.allocated.cleaning > 0);

  const handleNewGame = () => {
    if (hasOngoingGame && !confirm('当前有进行中的游戏，确定要开始新游戏吗？')) {
      return;
    }
    dispatch({ type: 'START_NEW_GAME' });
  };

  const handleContinue = () => {
    const event = generateRandomEvent();
    dispatch({ type: 'START_TURN', payload: { event } });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-wood-pattern">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <div className="text-7xl mb-4 animate-bounce-slow">🏡</div>
        <h1 className="text-5xl font-display text-ranch-800 mb-2">
          牧场管理者
        </h1>
        <p className="text-wood-600 text-lg">
          回合制资源分配策略游戏
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full max-w-md space-y-4"
      >
        {hasOngoingGame && (
          <button
            onClick={handleContinue}
            className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-blue-600 
                       text-white text-xl font-bold rounded-xl shadow-lg
                       hover:from-blue-400 hover:to-blue-500 
                       transform hover:scale-105 active:scale-95
                       transition-all duration-200 flex items-center justify-center gap-3"
          >
            <ArrowRight size={24} />
            继续游戏（第 {currentTurn} 回合）
          </button>
        )}

        <button
          onClick={handleNewGame}
          className={`w-full py-4 px-6 text-white text-xl font-bold rounded-xl shadow-lg
                     transform hover:scale-105 active:scale-95
                     transition-all duration-200 flex items-center justify-center gap-3 ${
                       hasOngoingGame 
                         ? 'bg-gradient-to-r from-wood-500 to-wood-600 hover:from-wood-400 hover:to-wood-500' 
                         : 'bg-gradient-to-r from-ranch-600 to-ranch-700 hover:from-ranch-500 hover:to-ranch-600'
                     }`}
        >
          <Play size={24} />
          {hasOngoingGame ? '重新开始' : '开始新游戏'}
        </button>

        {playthroughs.length > 0 && (
          <div className="bg-white/80 backdrop-blur rounded-xl p-5 border-2 border-wood-200 shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="text-amber-500" size={20} />
              <span className="font-bold text-wood-800">周目记录</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-ranch-50 rounded-lg p-3">
                <div className="text-ranch-600 text-xs">已通关</div>
                <div className="text-2xl font-bold text-ranch-800">{playthroughs.length} 周目</div>
              </div>
              <div className="bg-amber-50 rounded-lg p-3">
                <div className="text-amber-600 text-xs">策略点数</div>
                <div className="text-2xl font-bold text-amber-800">⭐ {strategyPoints}</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-wood-500">
              已解锁 {unlockedBonuses.length} 项加成
            </div>
          </div>
        )}

        <div className="bg-white/60 backdrop-blur rounded-xl p-5 border border-wood-200">
          <div className="flex items-center gap-2 mb-3">
            <Info className="text-blue-500" size={18} />
            <span className="font-bold text-wood-800">游戏说明</span>
          </div>
          <ul className="text-sm text-wood-600 space-y-2">
            <li>🎯 目标：在 {MAX_TURNS} 回合内保持牧场健康运营</li>
            <li>📊 平衡：健康度、成本、风险、满意度四大指标</li>
            <li>🎲 随机：每回合有不同事件需要应对</li>
            <li>🔄 继承：通关获得策略点数，解锁新内容</li>
          </ul>
        </div>

        {playthroughs.length > 0 && (
          <button
            onClick={() => {
              if (confirm('确定要重置所有存档吗？这将清除所有周目记录和解锁内容。')) {
                localStorage.removeItem('ranch_manager_save');
                window.location.reload();
              }
            }}
            className="w-full py-3 px-6 bg-wood-100 text-wood-700 
                       rounded-xl hover:bg-wood-200 transition-all
                       flex items-center justify-center gap-2 text-sm"
          >
            <RotateCcw size={16} />
            重置所有存档
          </button>
        )}
      </motion.div>
    </div>
  );
};

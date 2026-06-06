import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Sparkles, Sun, ArrowRight } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { RESOURCE_NAMES } from '@/data/initialData';

export const RiskPrompt: React.FC = () => {
  const { currentEvent, currentTurn, maxTurns, dispatch } = useGameStore();

  const handleContinue = () => {
    dispatch({ type: 'START_TURN', payload: { event: currentEvent } });
  };

  const isPositive = currentEvent && currentEvent.impact.health !== undefined && currentEvent.impact.health > 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-wood-pattern">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-6">
          <span className="inline-block px-4 py-1 bg-ranch-100 text-ranch-700 rounded-full text-sm font-bold">
            第 {currentTurn} / {maxTurns} 回合
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl border-4 border-wood-200 overflow-hidden">
          {currentEvent ? (
            <>
              <div className={`p-6 ${isPositive ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center text-4xl 
                                  ${isPositive ? 'bg-white/30' : 'bg-white/30 animate-pulse'}`}>
                    {currentEvent.emoji}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      {isPositive ? (
                        <Sparkles className="text-white" size={20} />
                      ) : (
                        <AlertTriangle className="text-white" size={20} />
                      )}
                      <span className="text-white/80 text-sm font-medium">
                        提示员播报
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-white font-display">
                      {currentEvent.title}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <p className="text-wood-700 mb-4 leading-relaxed">
                  {currentEvent.description}
                </p>

                <div className="bg-wood-50 rounded-xl p-4 mb-4">
                  <div className="text-sm font-bold text-wood-700 mb-2">预计影响：</div>
                  <div className="flex flex-wrap gap-2">
                    {currentEvent.impact.health && (
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        currentEvent.impact.health >= 0 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        ❤️ 健康 {currentEvent.impact.health >= 0 ? '+' : ''}{currentEvent.impact.health}
                      </span>
                    )}
                    {currentEvent.impact.satisfaction && (
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        currentEvent.impact.satisfaction >= 0 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        😊 满意度 {currentEvent.impact.satisfaction >= 0 ? '+' : ''}{currentEvent.impact.satisfaction}
                      </span>
                    )}
                    {currentEvent.impact.cost && (
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        currentEvent.impact.cost <= 0 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        💰 成本 {currentEvent.impact.cost >= 0 ? '+' : ''}{currentEvent.impact.cost}
                      </span>
                    )}
                    {currentEvent.impact.risk && (
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        currentEvent.impact.risk <= 0 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        ⚠️ 风险 {currentEvent.impact.risk >= 0 ? '+' : ''}{currentEvent.impact.risk}
                      </span>
                    )}
                  </div>
                </div>

                {currentEvent.mitigation && !isPositive && (
                  <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                    <div className="text-sm font-bold text-blue-700 mb-1">💡 应对建议：</div>
                    <p className="text-sm text-blue-600">
                      增加 <span className="font-bold">{RESOURCE_NAMES[currentEvent.mitigation.resource]}</span> 投入
                      （≥ {currentEvent.mitigation.threshold}）可降低 {Math.round(currentEvent.mitigation.reduction * 100)}% 影响
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="p-6 bg-gradient-to-r from-sky-400 to-blue-500">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center text-4xl bg-white/30">
                    ☀️
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Sun className="text-white" size={20} />
                      <span className="text-white/80 text-sm font-medium">
                        提示员播报
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-white font-display">
                      风平浪静
                    </h2>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <p className="text-wood-700 mb-4">
                  本回合没有特殊事件发生，牧场一切正常。可以安心分配资源了！
                </p>
                <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                  <p className="text-sm text-green-600">
                    ✨ 利用这个机会好好改善牧场状况吧！
                  </p>
                </div>
              </div>
            </>
          )}

          <div className="p-6 pt-0">
            <button
              onClick={handleContinue}
              className="w-full py-4 bg-gradient-to-r from-ranch-600 to-ranch-700 
                         text-white text-lg font-bold rounded-xl shadow-lg
                         hover:from-ranch-500 hover:to-ranch-600 
                         transform hover:scale-102 active:scale-98
                         transition-all duration-200 flex items-center justify-center gap-2"
            >
              开始分配资源
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

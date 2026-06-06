import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResourceCounterProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  label: string;
  emoji: string;
  disabled?: boolean;
  className?: string;
}

export const ResourceCounter: React.FC<ResourceCounterProps> = ({
  value,
  min = 0,
  max = 99,
  onChange,
  label,
  emoji,
  disabled = false,
  className,
}) => {
  const handleDecrease = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrease = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="text-lg">{emoji}</span>
      <span className="text-xs text-wood-700 w-16">{label}</span>
      <button
        onClick={handleDecrease}
        disabled={disabled || value <= min}
        className={cn(
          'w-7 h-7 rounded-md flex items-center justify-center transition-all',
          'bg-wood-100 hover:bg-wood-200 text-wood-700',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          'active:scale-95'
        )}
      >
        <Minus size={14} />
      </button>
      <span className={cn(
        'w-8 text-center font-bold text-lg count-animate',
        value > 0 ? 'text-ranch-700' : 'text-wood-400'
      )}>
        {value}
      </span>
      <button
        onClick={handleIncrease}
        disabled={disabled || value >= max}
        className={cn(
          'w-7 h-7 rounded-md flex items-center justify-center transition-all',
          'bg-ranch-100 hover:bg-ranch-200 text-ranch-700',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          'active:scale-95'
        )}
      >
        <Plus size={14} />
      </button>
    </div>
  );
};

import React from 'react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: number | string;
  emoji: string;
  trend?: number;
  color?: 'green' | 'yellow' | 'red' | 'blue' | 'gold';
  className?: string;
}

const colorBgs = {
  green: 'bg-green-50 border-green-200',
  yellow: 'bg-yellow-50 border-yellow-200',
  red: 'bg-red-50 border-red-200',
  blue: 'bg-blue-50 border-blue-200',
  gold: 'bg-amber-50 border-amber-200',
};

const colorTexts = {
  green: 'text-green-700',
  yellow: 'text-yellow-700',
  red: 'text-red-700',
  blue: 'text-blue-700',
  gold: 'text-amber-700',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  emoji,
  trend,
  color = 'green',
  className,
}) => {
  return (
    <div className={cn(
      'p-3 rounded-xl border-2 card-hover',
      colorBgs[color],
      className
    )}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">{emoji}</span>
        <span className="text-sm font-medium text-wood-700">{label}</span>
      </div>
      <div className="flex items-end gap-2">
        <span className={cn('text-2xl font-bold font-display', colorTexts[color])}>
          {typeof value === 'number' ? value.toFixed(1) : value}
        </span>
        {trend !== undefined && trend !== 0 && (
          <span className={cn(
            'text-sm font-medium mb-1',
            trend > 0 ? 'text-green-600' : 'text-red-600'
          )}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend).toFixed(1)}
          </span>
        )}
      </div>
    </div>
  );
};

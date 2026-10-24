import { cn } from '@/lib/utils';
import { Badge } from '../ui/Badge';

const phaseConfig = {
  MENSTRUAL: { label: 'Menstrual', color: 'wellness', icon: '🩸', description: 'Days 1-5' },
  FOLLICULAR: { label: 'Follicular', color: 'primary', icon: '🌱', description: 'Days 6-14' },
  OVULATORY: { label: 'Ovulatory', color: 'accent', icon: '🥚', description: 'Days 15-17' },
  LUTEAL: { label: 'Luteal', color: 'wellness', icon: '🌙', description: 'Days 18-28' },
  UNKNOWN: { label: 'Unknown', color: 'secondary', icon: '❓', description: 'Cycle not tracked' },
} as const;

type CyclePhase = keyof typeof phaseConfig;

interface CyclePhaseBadgeProps {
  phase: CyclePhase;
  cycleDay?: number;
  size?: 'sm' | 'md' | 'lg';
  showDescription?: boolean;
}

export function CyclePhaseBadge({ phase, cycleDay, size = 'md', showDescription = true }: CyclePhaseBadgeProps) {
  const config = phaseConfig[phase];
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  return (
    <span className={cn(
      'inline-flex items-center rounded-full font-medium transition-colors',
      `bg-${config.color}-100 dark:bg-${config.color}-900/50`,
      `text-${config.color}-700 dark:text-${config.color}-300`,
      `border border-${config.color}-200 dark:border-${config.color}-800`,
      sizeClasses[size]
    )}>
      <span aria-hidden="true">{config.icon}</span>
      <span>{config.label}</span>
      {cycleDay && (
        <span className="ml-1 px-1.5 py-0.5 rounded bg-white/50 dark:bg-black/30 text-[10px] font-mono">
          Day {cycleDay}
        </span>
      )}
      {showDescription && (
        <TooltipProvider>
          <Tooltip content={<p className="text-sm">{config.description}</p>} side="top" align="center">
            <TooltipTrigger asChild>
              <Info className="h-3 w-3 ml-1 opacity-70 cursor-help" />
            </TooltipTrigger>
          </Tooltip>
        </TooltipProvider>
      )}
    </span>
  );
}

import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '../ui/Tooltip';
import { Info } from 'lucide-react';
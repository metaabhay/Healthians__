import { cn } from '@/lib/utils';
import { Badge } from '../ui/Badge';
import { BIOMARKER_CYCLE_GUIDANCE } from '@/lib/constants';

interface BiomarkerChipProps {
  code: string;
  cycleDay?: string;
  variant?: 'default' | 'compact';
}

export function BiomarkerChip({ code, cycleDay, variant = 'default' }: BiomarkerChipProps) {
  const guidance = cycleDay || BIOMARKER_CYCLE_GUIDANCE[code];

  if (variant === 'compact') {
    return (
      <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">
        {code}
      </Badge>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Badge variant="secondary" className="text-xs font-mono">
        {code}
      </Badge>
      {guidance && (
        <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 text-text-tertiary border-border-secondary">
          {guidance}
        </Badge>
      )}
    </div>
  );
}
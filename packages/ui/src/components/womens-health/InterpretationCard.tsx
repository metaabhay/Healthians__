import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CyclePhaseBadge } from './CyclePhaseBadge';
import { formatPrice } from '@/lib/utils';
import { TrendingUp, AlertCircle, CheckCircle, Calendar, Share2, Download, Info, AlertTriangle } from 'lucide-react';

export interface BiomarkerInterpretation {
  biomarkerCode: string;
  value: number;
  unit: string;
  referenceRange: { min: number; max: number; context?: string };
  flag?: 'LOW' | 'HIGH' | 'CRITICAL_LOW' | 'CRITICAL_HIGH' | 'NORMAL';
  interpretation: string;
  severity: 'INFO' | 'MILD' | 'MODERATE' | 'SEVERE';
  actionItems: string[];
  cycleDayContext?: number;
  trend?: { date: string; value: number }[];
}

interface InterpretationCardProps {
  data: BiomarkerInterpretation;
  showTrend?: boolean;
  showCycleContext?: boolean;
  actions?: ('book-followup' | 'share' | 'download')[];
}

const severityConfig = {
  INFO: { bg: 'blue-50 dark:blue-900/20', border: 'blue-200 dark:blue-800', icon: Info, color: 'blue-700 dark:blue-300' },
  MILD: { bg: 'amber-50 dark:amber-900/20', border: 'amber-200 dark:amber-800', icon: AlertTriangle, color: 'amber-700 dark:amber-300' },
  MODERATE: { bg: 'orange-50 dark:orange-900/20', border: 'orange-200 dark:orange-800', icon: AlertCircle, color: 'orange-700 dark:orange-300' },
  SEVERE: { bg: 'red-50 dark:red-900/20', border: 'red-200 dark:red-800', icon: AlertCircle, color: 'red-700 dark:red-300' },
};

export function InterpretationCard({ data, showTrend = true, showCycleContext = true, actions = [] }: InterpretationCardProps) {
  const config = severityConfig[data.severity];
  const Icon = config.icon;

  const flagColors = {
    LOW: 'text-biomarker-low',
    HIGH: 'text-biomarker-high',
    CRITICAL_LOW: 'text-biomarker-critical',
    CRITICAL_HIGH: 'text-biomarker-critical',
    NORMAL: 'text-biomarker-normal',
  };

  const getPhaseFromDay = (day: number): 'MENSTRUAL' | 'FOLLICULAR' | 'OVULATORY' | 'LUTEAL' => {
    if (day <= 5) return 'MENSTRUAL';
    if (day <= 14) return 'FOLLICULAR';
    if (day <= 17) return 'OVULATORY';
    return 'LUTEAL';
  };

  return (
    <Card className={cn('overflow-hidden', `border-${config.border}`)}>
      <CardContent className="p-5">
        <div className="flex items-start gap-3 mb-4">
          <div className={cn('flex-shrink-0 p-2 rounded-lg', config.bg)}>
            <Icon className={cn('h-5 w-5', config.color)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h3 className="font-semibold text-text-primary">{data.biomarkerCode}</h3>
              <span className="text-lg font-mono font-bold text-text-primary">{data.value} {data.unit}</span>
              <Badge variant="outline" className={cn('text-xs', `border-${config.border}`, flagColors[data.flag || 'NORMAL'])}>{data.flag || 'NORMAL'}</Badge>
            </div>
            <p className="text-sm text-text-secondary mt-1">
              Reference: {data.referenceRange.min}–{data.referenceRange.max} {data.unit}
              {data.referenceRange.context && ` (${data.referenceRange.context})`}
            </p>
          </div>
        </div>

        {showCycleContext && data.cycleDayContext && (
          <CyclePhaseBadge phase={getPhaseFromDay(data.cycleDayContext)} cycleDay={data.cycleDayContext} size="sm" />
        )}

        {showTrend && data.trend && data.trend.length > 1 && (
          <div className="mt-4 p-3 rounded-lg bg-surface-secondary border border-border-primary">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-text-tertiary" />
              <span className="text-sm font-medium text-text-secondary">6-Month Trend</span>
            </div>
            <TrendChart data={data.trend} referenceRange={data.referenceRange} height={80} />
          </div>
        )}

        <div className="mt-4 p-4 rounded-lg bg-surface-secondary border border-border-primary">
          <p className="text-sm text-text-primary whitespace-pre-wrap">{data.interpretation}</p>
        </div>

        {data.actionItems.length > 0 && (
          <div className="mt-4 space-y-2">
            {data.actionItems.map((action, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                <CheckCircle className="h-4 w-4 flex-shrink-0 mt-0.5 text-biomarker-normal" />
                <span>{action}</span>
              </div>
            ))}
          </div>
        )}

        {actions.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 pt-4 border-t border-border-primary">
            {actions.map((action) => (
              <Button key={action} variant="outline" size="sm" className="gap-1.5">
                {action === 'book-followup' && <Calendar className="h-3.5 w-3.5" />}
                {action === 'share' && <Share2 className="h-3.5 w-3.5" />}
                {action === 'download' && <Download className="h-3.5 w-3.5" />}
                {action.replace('-', ' ')}
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TrendChart({ data, referenceRange, height = 80 }: { data: { date: string; value: number }[]; referenceRange: { min: number; max: number }; height: number }) {
  const minVal = Math.min(...data.map((d) => d.value), referenceRange.min * 0.8);
  const maxVal = Math.max(...data.map((d) => d.value), referenceRange.max * 1.2);
  const range = maxVal - minVal || 1;
  const bandTop = height - ((referenceRange.max - minVal) / range) * height;
  const bandBottom = height - ((referenceRange.min - minVal) / range) * height;
  const bandHeight = Math.max(0, bandBottom - bandTop);

  return (
    <svg width="100%" height={height} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="w-full">
      <defs>
        <linearGradient id="trend-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        x="0"
        y={bandTop}
        width="100%"
        height={bandHeight}
        fill="var(--color-biomarker-normal)"
        opacity="0.1"
      />
      <path
        d={data
          .map((d, i) => {
            const x = (i / (data.length - 1)) * 100;
            const y = height - ((d.value - minVal) / range) * height;
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
          })
          .join(' ')}
        stroke="var(--color-primary)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={data
          .map((d, i) => {
            const x = (i / (data.length - 1)) * 100;
            const y = height - ((d.value - minVal) / range) * height;
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
          })
          .join(' ')}
        stroke="url(#trend-gradient)"
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((d, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = height - ((d.value - minVal) / range) * height;
        return (
          <circle key={i} cx={x} cy={y} r="3" fill="var(--color-background-primary)" stroke="var(--color-primary)" strokeWidth="2" />
        );
      })}
    </svg>
  );
}
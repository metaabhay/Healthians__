import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Separator } from '../ui/Separator';
import { CyclePhaseBadge } from './CyclePhaseBadge';
import { calculateCycleDay, getCyclePhase, BIOMARKER_CYCLE_GUIDANCE } from '@/lib/utils';

interface PregnancyProgressProps {
  dueDate: string;
  currentDate?: string;
  showDetails?: boolean;
}

export function PregnancyProgress({ dueDate, currentDate = new Date().toISOString(), showDetails = true }: PregnancyProgressProps) {
  const due = new Date(dueDate);
  const now = new Date(currentDate);
  const diffTime = due.getTime() - now.getTime();
  const weeksRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7)));
  const currentWeek = Math.max(1, Math.min(40, 40 - weeksRemaining));
  const progress = (currentWeek / 40) * 100;

  const trimester = currentWeek <= 13 ? 1 : currentWeek <= 27 ? 2 : 3;
  const trimesterLabels = { 1: 'First Trimester (Weeks 1-13)', 2: 'Second Trimester (Weeks 14-27)', 3: 'Third Trimester (Weeks 28-40)' };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-text-primary">Pregnancy Progress</h3>
            <p className="text-sm text-text-secondary">Due: {due.toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-text-primary">{currentWeek} weeks</p>
            <p className="text-sm text-text-tertiary">{weeksRemaining} weeks to go</p>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex-1 h-3 bg-surface-tertiary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-medium text-text-primary">{progress.toFixed(0)}%</span>
          </div>
          <div className="flex justify-between text-xs text-text-tertiary">
            <span>Week 1</span>
            <span>{trimesterLabels[trimester as 1 | 2 | 3]}</span>
            <span>Week 40</span>
          </div>
        </div>

        {showDetails && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="p-4 rounded-lg bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800">
              <p className="text-xs text-text-tertiary uppercase tracking-wide">Current Trimester</p>
              <p className="text-lg font-semibold text-primary-700 dark:text-primary-300">Trimester {trimester}</p>
              <p className="text-sm text-text-secondary mt-1">{trimesterLabels[trimester as 1 | 2 | 3]}</p>
            </div>
            <div className="p-4 rounded-lg bg-wellness-50 dark:bg-wellness-900/20 border border-wellness-100 dark:border-wellness-800">
              <p className="text-xs text-text-tertiary uppercase tracking-wide">Key Milestone</p>
              <p className="text-lg font-semibold text-wellness-700 dark:text-wellness-300">
                {trimester === 1 && 'Organ formation complete'}
                {trimester === 2 && 'Anatomy scan window'}
                {trimester === 3 && 'Lung maturation'}
              </p>
              <p className="text-sm text-text-secondary mt-1">
                {trimester === 1 && 'Week 12: Nuchal translucency scan'}
                {trimester === 2 && 'Week 18-22: Anomaly scan'}
                {trimester === 3 && 'Week 36: GBS screening'}
              </p>
            </div>
            <div className="p-4 rounded-lg bg-surface-secondary border border-border-primary">
              <p className="text-xs text-text-tertiary uppercase tracking-wide">Recommended Tests</p>
              <p className="text-lg font-semibold text-text-primary">
                {trimester === 1 && 'NIPT, Thyroid, CBC'}
                {trimester === 2 && 'Glucose Tolerance, Anomaly Scan'}
                {trimester === 3 && 'GBS Culture, Growth Scan'}
              </p>
              <Button variant="outline" size="sm" className="mt-2 w-full">View Packages</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
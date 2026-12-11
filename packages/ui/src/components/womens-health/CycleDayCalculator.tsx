'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Badge } from '../ui/Badge';
import { Separator } from '../ui/Separator';
import { CyclePhaseBadge } from './CyclePhaseBadge';
import { BiomarkerChip } from './BiomarkerChip';
import { calculateCycleDay, getCyclePhase, BIOMARKER_CYCLE_GUIDANCE } from '@/lib/utils';
import { Calendar, AlertCircle, CheckCircle, Info } from 'lucide-react';

interface CycleDayCalculatorProps {
  onCalculate?: (result: CycleCalculationResult) => void;
  defaultCycleLength?: number;
  packageBiomarkers?: string[];
}

interface CycleCalculationResult {
  cycleDay: number;
  phase: 'MENSTRUAL' | 'FOLLICULAR' | 'OVULATORY' | 'LUTEAL';
  optimalBiomarkers: string[];
  suboptimalBiomarkers: string[];
  nextOptimalWindow?: { startDay: number; endDay: number; biomarkers: string[] };
}

export function CycleDayCalculator({ onCalculate, defaultCycleLength = 28, packageBiomarkers = [] }: CycleDayCalculatorProps) {
  const [lastMenstrualDate, setLastMenstrualDate] = useState('');
  const [cycleLength, setCycleLength] = useState(defaultCycleLength);
  const [result, setResult] = useState<CycleCalculationResult | null>(null);
  const [error, setError] = useState('');

  const handleCalculate = () => {
    setError('');
    if (!lastMenstrualDate) {
      setError('Please select your last menstrual period date');
      return;
    }

    const lmpDate = new Date(lastMenstrualDate);
    if (lmpDate > new Date()) {
      setError('Last menstrual period cannot be in the future');
      return;
    }

    const calculation = calculateCycleDay(lastMenstrualDate, cycleLength);
    const phase = getCyclePhase(calculation, cycleLength);

    const optimal: string[] = [];
    const suboptimal: string[] = [];
    const biomarkers = packageBiomarkers.length > 0 ? packageBiomarkers : Object.keys(BIOMARKER_CYCLE_GUIDANCE);

    biomarkers.forEach((bio) => {
      const guidance = BIOMARKER_CYCLE_GUIDANCE[bio];
      if (!guidance || guidance === 'Any day' || guidance.includes('Any day')) {
        optimal.push(bio);
        return;
      }
      if (guidance.includes('Day 2-3') && calculation >= 2 && calculation <= 3) optimal.push(bio);
      else if (guidance.includes('Day 21') && calculation >= 19 && calculation <= 23) optimal.push(bio);
      else if (guidance.includes('Morning') || guidance.includes('Fasting')) optimal.push(bio);
      else suboptimal.push(bio);
    });

    const nextWindow = suboptimal.length > 0 ? { startDay: 2, endDay: 3, biomarkers: ['FSH', 'LH', 'ESTRADIOL'] } : undefined;

    const calcResult: CycleCalculationResult = { cycleDay: calculation, phase, optimalBiomarkers: optimal, suboptimalBiomarkers: suboptimal, nextOptimalWindow: nextWindow };
    setResult(calcResult);
    onCalculate?.(calcResult);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Cycle Day Calculator
        </CardTitle>
        <CardDescription>Enter your last period date to find the best time for testing</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="lmp">Last Menstrual Period</Label>
            <Input
              id="lmp"
              type="date"
              max={new Date().toISOString().split('T')[0]}
              value={lastMenstrualDate}
              onChange={(e) => setLastMenstrualDate(e.target.value)}
              aria-describedby="lmp-help"
            />
            <p id="lmp-help" className="text-xs text-text-tertiary">First day of your last period</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="cycle-length">Cycle Length (days)</Label>
            <Input
              id="cycle-length"
              type="number"
              min="21"
              max="45"
              value={cycleLength}
              onChange={(e) => setCycleLength(Math.max(21, Math.min(45, parseInt(e.target.value) || 28)))}
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        <Button onClick={handleCalculate} className="w-full" disabled={!lastMenstrualDate}>
          Calculate Cycle Day
        </Button>

        {result && (
          <div className="space-y-4 animate-slide-up">
            <Separator />
            <div className="flex items-center gap-3 p-4 rounded-lg bg-surface-secondary border border-border-primary">
              <div className="flex-shrink-0 p-3 rounded-full bg-primary-100 dark:bg-primary-900/30">
                <Calendar className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">You are on</p>
                <p className="text-2xl font-bold text-text-primary font-mono">Cycle Day {result.cycleDay}</p>
                <CyclePhaseBadge phase={result.phase} cycleDay={result.cycleDay} size="md" />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="p-4 rounded-lg bg-biomarker-normal/10 border border-biomarker-normal/20">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-biomarker-normal" />
                  <span className="font-medium text-text-primary">Optimal for ({result.optimalBiomarkers.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.optimalBiomarkers.map((bio) => (
                    <BiomarkerChip key={bio} code={bio} variant="compact" />
                  ))}
                </div>
              </div>

              {result.suboptimalBiomarkers.length > 0 && (
                <div className="p-4 rounded-lg bg-biomarker-low/10 border border-biomarker-low/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="h-4 w-4 text-biomarker-low" />
                    <span className="font-medium text-text-primary">Better on other days ({result.suboptimalBiomarkers.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.suboptimalBiomarkers.map((bio) => (
                      <BiomarkerChip key={bio} code={bio} variant="compact" />
                    ))}
                  </div>
                  {result.nextOptimalWindow && (
                    <p className="mt-2 text-xs text-text-secondary">
                      Next optimal window: Days {result.nextOptimalWindow.startDay}–{result.nextOptimalWindow.endDay}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
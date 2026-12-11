'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CyclePhaseBadge } from '../womens-health/CyclePhaseBadge';
import { calculateCycleDay, getCyclePhase, BIOMARKER_CYCLE_GUIDANCE } from '@/lib/utils';
import { Calendar, AlertCircle, Info } from 'lucide-react';

interface CycleInputProps {
  value: { lastMenstrualDate: string; cycleLength: number };
  onChange: (value: { lastMenstrualDate: string; cycleLength: number }) => void;
  packageBiomarkers?: string[];
  showGuidance?: boolean;
  label?: string;
}

export function CycleInput({ value, onChange, packageBiomarkers = [], showGuidance = true, label = 'Cycle Information' }: CycleInputProps) {
  const [errors, setErrors] = useState<{ lmp?: string; cycleLength?: string }>({});

  const handleLmpChange = (date: string) => {
    setErrors((prev) => ({ ...prev, lmp: undefined }));
    if (date && new Date(date) > new Date()) {
      setErrors((prev) => ({ ...prev, lmp: 'Date cannot be in the future' }));
      return;
    }
    onChange({ ...value, lastMenstrualDate: date });
  };

  const handleCycleLengthChange = (length: number) => {
    setErrors((prev) => ({ ...prev, cycleLength: undefined }));
    if (length < 21 || length > 45) {
      setErrors((prev) => ({ ...prev, cycleLength: 'Cycle length must be between 21-45 days' }));
      return;
    }
    onChange({ ...value, cycleLength: length });
  };

  const cycleDay = value.lastMenstrualDate ? calculateCycleDay(value.lastMenstrualDate, value.cycleLength) : null;
  const phase = cycleDay ? getCyclePhase(cycleDay, value.cycleLength) : null;

  const biomarkers = packageBiomarkers.length > 0 ? packageBiomarkers : Object.keys(BIOMARKER_CYCLE_GUIDANCE);
  const optimal: string[] = [];
  const suboptimal: string[] = [];

  if (cycleDay) {
    biomarkers.forEach((bio) => {
      const guidance = BIOMARKER_CYCLE_GUIDANCE[bio];
      if (!guidance || guidance === 'Any day' || guidance.includes('Any day')) {
        optimal.push(bio);
        return;
      }
      if (guidance.includes('Day 2-3') && cycleDay >= 2 && cycleDay <= 3) optimal.push(bio);
      else if (guidance.includes('Day 21') && cycleDay >= 19 && cycleDay <= 23) optimal.push(bio);
      else if (guidance.includes('Morning') || guidance.includes('Fasting')) optimal.push(bio);
      else suboptimal.push(bio);
    });
  }

  return (
    <div className="space-y-4">
      <Label className="block">{label}</Label>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="lmp">Last Menstrual Period</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
            <Input
              id="lmp"
              type="date"
              max={new Date().toISOString().split('T')[0]}
              value={value.lastMenstrualDate}
              onChange={(e) => handleLmpChange(e.target.value)}
              className="pl-10"
              aria-invalid={!!errors.lmp}
              aria-describedby={errors.lmp ? 'lmp-error' : undefined}
            />
          </div>
          {errors.lmp && <p id="lmp-error" className="text-sm text-red-600 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.lmp}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="cycle-length">Cycle Length (days)</Label>
          <Input
            id="cycle-length"
            type="number"
            min="21"
            max="45"
            value={value.cycleLength}
            onChange={(e) => handleCycleLengthChange(parseInt(e.target.value) || 28)}
            aria-invalid={!!errors.cycleLength}
            aria-describedby={errors.cycleLength ? 'cycle-error' : undefined}
          />
          {errors.cycleLength && <p id="cycle-error" className="text-sm text-red-600 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.cycleLength}</p>}
        </div>
      </div>

      {cycleDay && phase && (
        <div className="p-4 rounded-lg bg-surface-secondary border border-border-primary animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <CyclePhaseBadge phase={phase} cycleDay={cycleDay} size="md" />
              <div>
                <p className="text-sm text-text-tertiary">Your Cycle Status</p>
                <p className="font-medium text-text-primary">Cycle Day {cycleDay} • {phase}</p>
              </div>
            </div>
          </div>

          {showGuidance && (optimal.length > 0 || suboptimal.length > 0) && (
            <div className="grid gap-3 sm:grid-cols-2 mt-4">
              {optimal.length > 0 && (
                <div className="p-3 rounded-lg bg-biomarker-normal/10 border border-biomarker-normal/20">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-2 w-2 rounded-full bg-biomarker-normal" />
                    <span className="text-sm font-medium text-text-primary">Optimal for ({optimal.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {optimal.map((bio) => (
                      <Badge key={bio} variant="secondary" className="text-[10px] px-1.5 py-0.5">{bio}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {suboptimal.length > 0 && (
                <div className="p-3 rounded-lg bg-biomarker-low/10 border border-biomarker-low/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="h-3 w-3 text-biomarker-low" />
                    <span className="text-sm font-medium text-text-primary">Better on other days ({suboptimal.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {suboptimal.map((bio) => (
                      <Badge key={bio} variant="outline" className="text-[10px] px-1.5 py-0.5">{bio}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
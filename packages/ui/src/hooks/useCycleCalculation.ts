import { useMemo } from 'react';
import { calculateCycleDay, getCyclePhase, BIOMARKER_CYCLE_GUIDANCE, BIOMARKER_CODES } from '@/lib/utils';

interface UseCycleCalculationOptions {
  lastMenstrualDate?: string;
  cycleLength?: number;
  packageBiomarkers?: string[];
}

interface CycleCalculationResult {
  cycleDay: number | null;
  phase: 'MENSTRUAL' | 'FOLLICULAR' | 'OVULATORY' | 'LUTEAL' | null;
  optimalBiomarkers: string[];
  suboptimalBiomarkers: string[];
  anyDayBiomarkers: string[];
  nextOptimalWindow?: { startDay: number; endDay: number; biomarkers: string[] };
}

export function useCycleCalculation({ lastMenstrualDate, cycleLength = 28, packageBiomarkers = [] }: UseCycleCalculationOptions): CycleCalculationResult {
  return useMemo(() => {
    if (!lastMenstrualDate) {
      return {
        cycleDay: null,
        phase: null,
        optimalBiomarkers: [],
        suboptimalBiomarkers: [],
        anyDayBiomarkers: [],
      };
    }

    const cycleDay = calculateCycleDay(lastMenstrualDate, cycleLength);
    const phase = getCyclePhase(cycleDay, cycleLength);

    const biomarkers = packageBiomarkers.length > 0 ? packageBiomarkers : BIOMARKER_CODES;

    const optimal: string[] = [];
    const suboptimal: string[] = [];
    const anyDay: string[] = [];

    biomarkers.forEach((bio) => {
      const guidance = BIOMARKER_CYCLE_GUIDANCE[bio];
      if (!guidance || guidance === 'Any day' || guidance.includes('Any day') || guidance.includes('Fasting')) {
        anyDay.push(bio);
        return;
      }
      if (guidance.includes('Day 2-3') && cycleDay <= 3) optimal.push(bio);
      else if (guidance.includes('Day 21') && cycleDay >= 19 && cycleDay <= 23) optimal.push(bio);
      else if (guidance.includes('Morning')) anyDay.push(bio);
      else suboptimal.push(bio);
    });

    let nextOptimalWindow: CycleCalculationResult['nextOptimalWindow'] = undefined;
    if (suboptimal.length > 0) {
      if (cycleDay > 3) {
        nextOptimalWindow = { startDay: 2, endDay: 3, biomarkers: ['FSH', 'LH', 'ESTRADIOL'] };
      } else if (cycleDay < 19) {
        nextOptimalWindow = { startDay: 19, endDay: 23, biomarkers: ['PROGESTERONE'] };
      }
    }

    return { cycleDay, phase, optimalBiomarkers: optimal, suboptimalBiomarkers: suboptimal, anyDayBiomarkers: anyDay, nextOptimalWindow };
  }, [lastMenstrualDate, cycleLength, packageBiomarkers]);
}

export function getBiomarkerGuidance(biomarker: string): string {
  return BIOMARKER_CYCLE_GUIDANCE[biomarker] || 'Any day';
}

export function isBiomarkerOptimal(biomarker: string, cycleDay: number): 'OPTIMAL' | 'ACCEPTABLE' | 'SUBOPTIMAL' {
  const guidance = BIOMARKER_CYCLE_GUIDANCE[biomarker];
  if (!guidance || guidance === 'Any day' || guidance.includes('Any day') || guidance.includes('Fasting')) {
    return 'ACCEPTABLE';
  }
  if (guidance.includes('Day 2-3') && cycleDay <= 3) return 'OPTIMAL';
  if (guidance.includes('Day 21') && cycleDay >= 19 && cycleDay <= 23) return 'OPTIMAL';
  if (guidance.includes('Morning')) return 'ACCEPTABLE';
  return 'SUBOPTIMAL';
}
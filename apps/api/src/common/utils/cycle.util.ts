import { TestPackage } from '@prisma/client';

export type CyclePhase = 'MENSTRUAL' | 'FOLLICULAR' | 'OVULATORY' | 'LUTEAL';
export type BiomarkerSuitability = 'OPTIMAL' | 'ACCEPTABLE' | 'SUBOPTIMAL';

export const DEFAULT_BIOMARKER_GUIDANCE: Record<string, string> = {
  FSH: 'Day 2-3',
  LH: 'Day 2-3',
  ESTRADIOL: 'Day 2-3',
  PROGESTERONE: 'Day 21±2',
  AMH: 'Any day',
  TESTOSTERONE: 'Any day',
  DHEA_S: 'Any day',
  TSH: 'Any day',
};

/**
 * Computes the 1-based menstrual cycle day for a given reference date.
 */
export function calculateCycleDay(
  lastMenstrualDate: Date | string,
  cycleLength = 28,
  referenceDate: Date = new Date(),
): number {
  const lmp = new Date(lastMenstrualDate);
  const diffTime = referenceDate.getTime() - lmp.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const safeLength = cycleLength > 0 ? cycleLength : 28;
  return (((diffDays % safeLength) + safeLength) % safeLength) + 1;
}

/**
 * Maps a cycle day to a physiological cycle phase.
 */
export function getCyclePhase(day: number, cycleLength = 28): CyclePhase {
  if (day <= 5) return 'MENSTRUAL';
  const ovulationEnd = Math.max(15, Math.round(cycleLength / 2) + 3);
  if (day <= ovulationEnd - 3) return 'FOLLICULAR';
  if (day <= ovulationEnd) return 'OVULATORY';
  return 'LUTEAL';
}

/**
 * Parses a package's JSON cycleDayGuidance field safely into a string map.
 */
export function parseCycleGuidance(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') {
      result[key] = value;
    }
  }
  return result;
}

/**
 * Determines whether a given cycle day satisfies a biomarker's timing guidance.
 */
export function isBiomarkerOptimalForDay(guidanceText: string | undefined, cycleDay: number): boolean {
  if (!guidanceText || guidanceText.toLowerCase().includes('any day')) {
    return true;
  }
  if (guidanceText.includes('Day 2-3')) {
    return cycleDay >= 2 && cycleDay <= 3;
  }
  if (guidanceText.includes('Day 21')) {
    return cycleDay >= 19 && cycleDay <= 23;
  }
  return true;
}

/**
 * Evaluates suitability of each biomarker in a package for a specific cycle day.
 */
export function evaluateBiomarkerSuitability(
  biomarkers: string[],
  guidance: Record<string, string>,
  cycleDay: number | null,
): { suitability: Record<string, BiomarkerSuitability>; isOptimalWindow: boolean } {
  const suitability: Record<string, BiomarkerSuitability> = {};
  let hasCycleSpecific = false;
  let allCycleSpecificOptimal = true;

  for (const bio of biomarkers) {
    const rule = guidance[bio] ?? DEFAULT_BIOMARKER_GUIDANCE[bio];
    if (!rule || rule.toLowerCase().includes('any day')) {
      suitability[bio] = 'ACCEPTABLE';
      continue;
    }
    hasCycleSpecific = true;
    if (cycleDay === null) {
      suitability[bio] = 'ACCEPTABLE';
      allCycleSpecificOptimal = false;
    } else if (isBiomarkerOptimalForDay(rule, cycleDay)) {
      suitability[bio] = 'OPTIMAL';
    } else {
      suitability[bio] = 'SUBOPTIMAL';
      allCycleSpecificOptimal = false;
    }
  }

  return {
    suitability,
    isOptimalWindow: hasCycleSpecific && cycleDay !== null && allCycleSpecificOptimal,
  };
}

export interface ProfileMatchInput {
  lifeStage: string | null;
  gender: string;
  conditions: string[];
  pregnancyStatus: string;
}

/**
 * Scores and ranks test packages against a user's health profile.
 */
export function scorePackagesForProfile(packages: TestPackage[], profile: ProfileMatchInput) {
  return packages
    .map((pkg) => {
      let score = 0;
      const reasons: string[] = [];

      if (profile.lifeStage && pkg.targetLifeStages.includes(profile.lifeStage as never)) {
        score += 50;
        reasons.push(`Matches your life stage (${profile.lifeStage.replace('_', ' ')})`);
      }

      if (
        profile.pregnancyStatus !== 'NOT_PREGNANT' &&
        pkg.pregnancyTrimester === profile.pregnancyStatus
      ) {
        score += 60;
        reasons.push(`Tailored for ${profile.pregnancyStatus.replace('_', ' ')}`);
      }

      if (pkg.targetGenders.includes(profile.gender as never)) {
        score += 20;
      }

      if (profile.conditions.length > 0) {
        const conditionMatches = pkg.biomarkers.filter((b) =>
          profile.conditions.some(
            (c) =>
              b.toLowerCase().includes(c.toLowerCase()) ||
              pkg.name.toLowerCase().includes(c.toLowerCase()),
          ),
        );
        if (conditionMatches.length > 0) {
          score += 30;
          reasons.push(`Relevant for: ${profile.conditions.join(', ')}`);
        }
      }

      return { ...pkg, matchScore: score, matchReasons: reasons };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

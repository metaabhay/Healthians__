import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(priceInPaise: number): string {
  return (priceInPaise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function calculateCycleDay(lastMenstrualDate: string | Date, cycleLength = 28): number {
  const lmp = new Date(lastMenstrualDate);
  const today = new Date();
  const diffTime = today.getTime() - lmp.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;
}

export function getCyclePhase(cycleDay: number, cycleLength = 28): 'MENSTRUAL' | 'FOLLICULAR' | 'OVULATORY' | 'LUTEAL' {
  if (cycleDay <= 5) return 'MENSTRUAL';
  const ovulationEnd = Math.max(15, Math.round(cycleLength / 2) + 3);
  if (cycleDay <= ovulationEnd - 3) return 'FOLLICULAR';
  if (cycleDay <= ovulationEnd) return 'OVULATORY';
  return 'LUTEAL';
}

export const BIOMARKER_CODES = [
  'FSH', 'LH', 'TESTOSTERONE', 'DHEA_S', 'AMH', 'ESTRADIOL', 'PROGESTERONE',
  'TSH', 'FREE_T3', 'FREE_T4', 'ANTI_TPO', 'ANTI_TG', 'REVERSE_T3',
  'INSULIN_FASTING', 'GLUCOSE_FASTING', 'LIPID_PROFILE', 'VITAMIN_D', 'B12',
  'FERRITIN', 'CBC', 'BETA_HCG', 'PROLACTIN', 'RUBELLA_IGG', 'VARICELLA_IGG',
  'HIV', 'SYPHILIS', 'HEP_B', 'THALASSEMIA_SCREEN', 'CA_125', 'CA_15_3', 'CEA',
  'CALCIUM', 'PTH', 'CTX', 'P1NP', 'CORTISOL',
] as const;

export type BiomarkerCode = typeof BIOMARKER_CODES[number];

export const LIFE_STAGES = [
  'REPRODUCTIVE', 'PRECONCEPTION', 'PREGNANT', 'POSTPARTUM',
  'PERIMENOPAUSE', 'POSTMENOPAUSE',
] as const;

export type LifeStage = typeof LIFE_STAGES[number];

export const PACKAGE_CATEGORIES = [
  'GENERAL', 'WOMENS_HEALTH', 'PREGNANCY', 'FERTILITY', 'MENOPAUSE', 'CONDITION_SPECIFIC',
] as const;

export type PackageCategory = typeof PACKAGE_CATEGORIES[number];

export const BIOMARKER_CYCLE_GUIDANCE: Record<string, string> = {
  FSH: 'Day 2-3',
  LH: 'Day 2-3',
  ESTRADIOL: 'Day 2-3',
  PROGESTERONE: 'Day 21±2',
  AMH: 'Any day',
  TESTOSTERONE: 'Any day',
  DHEA_S: 'Any day',
  PROLACTIN: 'Any day (morning preferred)',
  TSH: 'Any day',
  FREE_T3: 'Any day',
  FREE_T4: 'Any day',
  ANTI_TPO: 'Any day',
  ANTI_TG: 'Any day',
  INSULIN_FASTING: 'Fasting, any day',
  GLUCOSE_FASTING: 'Fasting, any day',
  LIPID_PROFILE: 'Fasting, any day',
  VITAMIN_D: 'Any day',
  B12: 'Any day',
  FERRITIN: 'Any day',
  BETA_HCG: 'Any day',
  CORTISOL: 'Morning (8 AM)',
};
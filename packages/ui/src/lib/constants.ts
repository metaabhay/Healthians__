export const GENDERS = ['FEMALE', 'MALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY', 'TRANSGENDER'] as const;
export type Gender = typeof GENDERS[number];

export const MENSTRUAL_STATUSES = ['REGULAR', 'IRREGULAR', 'PERIMENOPAUSE', 'POSTMENOPAUSE', 'NOT_APPLICABLE'] as const;
export type MenstrualStatus = typeof MENSTRUAL_STATUSES[number];

export const PREGNANCY_STATUSES = ['NOT_PREGNANT', 'TRIMESTER_1', 'TRIMESTER_2', 'TRIMESTER_3'] as const;
export type PregnancyStatus = typeof PREGNANCY_STATUSES[number];

export const LIFE_STAGES = ['REPRODUCTIVE', 'PRECONCEPTION', 'PREGNANT', 'POSTPARTUM', 'PERIMENOPAUSE', 'POSTMENOPAUSE'] as const;
export type LifeStage = typeof LIFE_STAGES[number];

export const PACKAGE_CATEGORIES = ['GENERAL', 'WOMENS_HEALTH', 'PREGNANCY', 'FERTILITY', 'MENOPAUSE', 'CONDITION_SPECIFIC'] as const;
export type PackageCategory = typeof PACKAGE_CATEGORIES[number];

export const TRIMESTERS = ['TRIMESTER_1', 'TRIMESTER_2', 'TRIMESTER_3'] as const;
export type Trimester = typeof TRIMESTERS[number];

export const ORDER_STATUSES = ['PENDING', 'SAMPLE_COLLECTED', 'PROCESSING', 'COMPLETED', 'CANCELLED'] as const;
export type OrderStatus = typeof ORDER_STATUSES[number];

export const BIOMARKER_FLAGS = ['LOW', 'HIGH', 'CRITICAL_LOW', 'CRITICAL_HIGH', 'NORMAL'] as const;
export type BiomarkerFlag = typeof BIOMARKER_FLAGS[number];

export const SEVERITY_LEVELS = ['INFO', 'MILD', 'MODERATE', 'SEVERE'] as const;
export type SeverityLevel = typeof SEVERITY_LEVELS[number];

export const CYCLE_PHASES = ['MENSTRUAL', 'FOLLICULAR', 'OVULATORY', 'LUTEAL', 'UNKNOWN'] as const;
export type CyclePhase = typeof CYCLE_PHASES[number];

export const COMMON_CONDITIONS = [
  'PCOS', 'THYROID', 'ENDOMETRIOSIS', 'DIABETES', 'HYPERTENSION',
  'ANEMIA', 'VITAMIN_D_DEFICIENCY', 'B12_DEFICIENCY', 'INFERTILITY',
  'RECURRENT_MISCARRIAGE', 'MENOPAUSE_SYMPTOMS',
] as const;

export const WOMENS_HEALTH_GOALS = [
  'WELLNESS', 'TRYING_TO_CONCEIVE', 'PREGNANT', 'POSTPARTUM', 'MANAGING_CONDITION',
] as const;

export type WomensHealthGoal = typeof WOMENS_HEALTH_GOALS[number];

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
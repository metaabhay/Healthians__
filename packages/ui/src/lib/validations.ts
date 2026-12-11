import { z } from 'zod';

const emptyToUndefined = (val: unknown) => (val === '' || val === null ? undefined : val);
const nanToUndefined = (val: unknown) =>
  val === '' || val === null || (typeof val === 'number' && Number.isNaN(val)) ? undefined : val;

export const healthProfileSchema = z.object({
  name: z.string().optional(),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['FEMALE', 'MALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY', 'TRANSGENDER']),
  lifeStage: z.preprocess(
    emptyToUndefined,
    z
      .enum(['REPRODUCTIVE', 'PRECONCEPTION', 'PREGNANT', 'POSTPARTUM', 'PERIMENOPAUSE', 'POSTMENOPAUSE'])
      .optional(),
  ),
  menstrualStatus: z.preprocess(
    emptyToUndefined,
    z
      .enum(['REGULAR', 'IRREGULAR', 'PERIMENOPAUSE', 'POSTMENOPAUSE', 'NOT_APPLICABLE'])
      .optional(),
  ),
  lastMenstrualDate: z.preprocess(emptyToUndefined, z.string().optional()),
  cycleLength: z.preprocess(nanToUndefined, z.number().min(21).max(45).optional()),
  conditions: z.array(z.string()).default([]),
  pregnancyStatus: z
    .enum(['NOT_PREGNANT', 'TRIMESTER_1', 'TRIMESTER_2', 'TRIMESTER_3'])
    .default('NOT_PREGNANT'),
  dueDate: z.preprocess(emptyToUndefined, z.string().optional()),
  preparationNotes: z.string().optional(),
  privacyFlags: z
    .object({
      discreetPackaging: z.boolean().default(false),
      privateResults: z.boolean().default(false),
      noSensitiveMarketing: z.boolean().default(false),
    })
    .default({}),
});

export const lifeStageWizardSchema = z.object({
  step: z.number().min(1).max(4),
  age: z.number().min(10).max(100),
  menstrualStatus: z
    .enum(['REGULAR', 'IRREGULAR', 'PERIMENOPAUSE', 'POSTMENOPAUSE', 'NOT_APPLICABLE'])
    .optional(),
  lastMenstrualDate: z.string().optional(),
  cycleLength: z.number().min(21).max(45).optional(),
  lifeStage: z
    .enum(['REPRODUCTIVE', 'PRECONCEPTION', 'PREGNANT', 'POSTPARTUM', 'PERIMENOPAUSE', 'POSTMENOPAUSE'])
    .optional(),
  goal: z
    .enum(['WELLNESS', 'TRYING_TO_CONCEIVE', 'PREGNANT', 'POSTPARTUM', 'MANAGING_CONDITION'])
    .optional(),
  conditions: z.array(z.string()).default([]),
  pregnancyTrimester: z.enum(['TRIMESTER_1', 'TRIMESTER_2', 'TRIMESTER_3']).optional(),
});

export const bookingSchema = z.object({
  packageCode: z.string().min(1),
  targetUserId: z.string().optional(),
  preferredDate: z.string().optional(),
  preferredTimeSlot: z.string().optional(),
  addressId: z.string().optional(),
  notes: z.string().optional(),
});

export const cycleCalculationSchema = z.object({
  lastMenstrualDate: z.string().min(1, 'Last menstrual period date is required'),
  cycleLength: z.number().min(21).max(45).default(28),
});

export type HealthProfileInput = z.infer<typeof healthProfileSchema>;
export type LifeStageWizardInput = z.infer<typeof lifeStageWizardSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type CycleCalculationInput = z.infer<typeof cycleCalculationSchema>;

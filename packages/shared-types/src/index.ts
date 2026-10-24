export interface UserHealthProfile {
  id: string;
  userId: string;
  dateOfBirth: string;
  gender: 'FEMALE' | 'MALE' | 'NON_BINARY' | 'PREFER_NOT_TO_SAY' | 'TRANSGENDER';
  lifeStage?: 'REPRODUCTIVE' | 'PRECONCEPTION' | 'PREGNANT' | 'POSTPARTUM' | 'PERIMENOPAUSE' | 'POSTMENOPAUSE';
  menstrualStatus?: 'REGULAR' | 'IRREGULAR' | 'PERIMENOPAUSE' | 'POSTMENOPAUSE' | 'NOT_APPLICABLE';
  lastMenstrualDate?: string;
  cycleLength?: number;
  conditions: string[];
  pregnancyStatus: 'NOT_PREGNANT' | 'TRIMESTER_1' | 'TRIMESTER_2' | 'TRIMESTER_3';
  dueDate?: string;
  organInventory?: Record<string, boolean>;
  privacyFlags: {
    discreetPackaging: boolean;
    privateResults: boolean;
    noSensitiveMarketing: boolean;
  };
}

export interface TestPackage {
  id: string;
  code: string;
  name: string;
  description: string;
  category: 'GENERAL' | 'WOMENS_HEALTH' | 'PREGNANCY' | 'FERTILITY' | 'MENOPAUSE' | 'CONDITION_SPECIFIC';
  targetLifeStages: ('REPRODUCTIVE' | 'PRECONCEPTION' | 'PREGNANT' | 'POSTPARTUM' | 'PERIMENOPAUSE' | 'POSTMENOPAUSE')[];
  targetGenders: ('FEMALE' | 'MALE' | 'NON_BINARY' | 'PREFER_NOT_TO_SAY' | 'TRANSGENDER')[];
  basePrice: number;
  discountedPrice?: number;
  biomarkers: string[];
  cycleDayGuidance: Record<string, string>;
  pregnancyTrimester?: 'TRIMESTER_1' | 'TRIMESTER_2' | 'TRIMESTER_3';
  isSensitive: boolean;
  discreetPackaging: boolean;
  requiresFasting: boolean;
  preparationNotes?: string;
  isActive: boolean;
}

export interface RecommendedPackage extends TestPackage {
  matchScore: number;
  matchReasons: string[];
}

export interface CycleDayCalculation {
  cycleDay: number;
  phase: 'MENSTRUAL' | 'FOLLICULAR' | 'OVULATORY' | 'LUTEAL' | 'UNKNOWN';
  optimalBiomarkers: string[];
  suboptimalBiomarkers: string[];
  anyDayBiomarkers: string[];
  nextOptimalWindow?: {
    startDay: number;
    endDay: number;
    biomarkers: string[];
  };
}

export interface Booking {
  id: string;
  userId: string;
  packageId: string;
  targetUserId?: string;
  status: 'PENDING' | 'CONFIRMED' | 'SAMPLE_COLLECTED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  scheduledAt?: string;
  addressId?: string;
  totalAmount: number;
  paymentStatus: string;
  paymentId?: string;
  cycleDayAtBooking?: number;
  optimalWindow: boolean;
  healthProfileId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LabInterpretation {
  id: string;
  bookingId: string;
  reportId: string;
  payload: {
    bookingId: string;
    reportId: string;
    interpretations: BiomarkerInterpretation[];
    generatedAt: string;
  };
  receivedAt: string;
}

export interface BiomarkerInterpretation {
  biomarkerCode: string;
  value: number;
  unit: string;
  referenceRange: {
    min: number;
    max: number;
    context?: string;
  };
  flag?: 'LOW' | 'HIGH' | 'CRITICAL_LOW' | 'CRITICAL_HIGH' | 'NORMAL';
  interpretation: string;
  severity: 'INFO' | 'MILD' | 'MODERATE' | 'SEVERE';
  actionItems: string[];
  cycleDayContext?: number;
  trend?: { date: string; value: number }[];
}
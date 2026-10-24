export interface TestPackage {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  targetLifeStages: string[];
  targetGenders: string[];
  basePrice: number;
  discountedPrice?: number;
  biomarkers: string[];
  cycleDayGuidance: Record<string, string>;
  pregnancyTrimester?: string;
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
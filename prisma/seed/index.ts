import { PrismaClient, PackageCategory, LifeStage, Gender, Trimester } from '@prisma/client';
import * as path from 'path';

// Resolve bcrypt from workspace root or apps/api so seed works from any cwd
// eslint-disable-next-line @typescript-eslint/no-var-requires
const bcrypt: { hash: (data: string, rounds: number) => Promise<string> } = require(
  require.resolve('bcrypt', {
    paths: [__dirname, process.cwd(), path.resolve(__dirname, '../../apps/api')],
  }),
);

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Seed demo patient & provider users for local testing
  const [patientHash, providerHash] = await Promise.all([
    bcrypt.hash('Patient@123', 12),
    bcrypt.hash('Provider@123', 12),
  ]);

  await prisma.user.upsert({
    where: { email: 'patient@healthians.dev' },
    update: {},
    create: {
      email: 'patient@healthians.dev',
      name: 'Priya Sharma',
      passwordHash: patientHash,
      role: 'USER',
      gender: Gender.FEMALE,
      dateOfBirth: new Date('1995-03-15'),
    },
  });

  await prisma.user.upsert({
    where: { email: 'provider@healthians.dev' },
    update: {},
    create: {
      email: 'provider@healthians.dev',
      name: 'Dr. Kavita Rao',
      passwordHash: providerHash,
      role: 'PROVIDER',
      gender: Gender.FEMALE,
    },
  });

  // Core Women's Health & General Packages
  const packages = [
    {
      code: 'PCOS_PANEL',
      name: 'PCOS Hormonal Panel',
      description: 'Comprehensive hormonal assessment for PCOS diagnosis and monitoring',
      category: PackageCategory.WOMENS_HEALTH,
      targetLifeStages: [LifeStage.REPRODUCTIVE],
      basePrice: 249900,
      discountedPrice: 219900,
      biomarkers: ['FSH', 'LH', 'TESTOSTERONE', 'DHEA_S', 'AMH', 'INSULIN_FASTING', 'GLUCOSE_FASTING', 'LIPID_PROFILE'],
      cycleDayGuidance: { FSH: 'Day 2-3', LH: 'Day 2-3', TESTOSTERONE: 'Any day', AMH: 'Any day' },
      isSensitive: true,
      discreetPackaging: true,
      requiresFasting: true,
      preparationNotes: 'Fast 10-12 hours. Best done Day 2-3 of menstrual cycle.',
      sortOrder: 1,
    },
    {
      code: 'FERTILITY_PRECONCEPTION',
      name: 'Fertility & Preconception Panel',
      description: 'Essential tests for family planning and fertility assessment',
      category: PackageCategory.FERTILITY,
      targetLifeStages: [LifeStage.PRECONCEPTION],
      basePrice: 399900,
      biomarkers: ['AMH', 'FSH', 'LH', 'ESTRADIOL', 'PROGESTERONE', 'TSH', 'PROLACTIN', 'RUBELLA_IGG', 'VARICELLA_IGG'],
      cycleDayGuidance: { FSH: 'Day 2-3', LH: 'Day 2-3', ESTRADIOL: 'Day 2-3', PROGESTERONE: 'Day 21±2', AMH: 'Any day' },
      isSensitive: true,
      discreetPackaging: true,
      sortOrder: 2,
    },
    {
      code: 'THYROID_DEEP_DIVE',
      name: 'Thyroid Comprehensive Panel',
      description: 'Complete thyroid function with antibodies for autoimmune screening',
      category: PackageCategory.WOMENS_HEALTH,
      targetLifeStages: [LifeStage.REPRODUCTIVE, LifeStage.PERIMENOPAUSE, LifeStage.POSTMENOPAUSE],
      basePrice: 189900,
      biomarkers: ['TSH', 'FREE_T3', 'FREE_T4', 'ANTI_TPO', 'ANTI_TG', 'REVERSE_T3'],
      cycleDayGuidance: {},
      preparationNotes: 'No fasting required. Avoid biotin supplements 48h prior.',
      sortOrder: 3,
    },
    {
      code: 'PREGNANCY_TRIMESTER_1',
      name: 'First Trimester Panel',
      description: 'Essential screening for early pregnancy (weeks 4-12)',
      category: PackageCategory.PREGNANCY,
      targetLifeStages: [LifeStage.PREGNANT],
      basePrice: 299900,
      pregnancyTrimester: Trimester.TRIMESTER_1,
      biomarkers: ['BETA_HCG', 'TSH', 'CBC', 'BLOOD_GROUP', 'HIV', 'SYPHILIS', 'HEP_B', 'RUBELLA_IGG', 'THALASSEMIA_SCREEN'],
      cycleDayGuidance: {},
      isSensitive: true,
      discreetPackaging: true,
      sortOrder: 4,
    },
    {
      code: 'MENOPAUSE_WELLNESS',
      name: 'Perimenopause & Menopause Wellness',
      description: 'Hormonal, metabolic, and bone health assessment for midlife transition',
      category: PackageCategory.MENOPAUSE,
      targetLifeStages: [LifeStage.PERIMENOPAUSE, LifeStage.POSTMENOPAUSE],
      basePrice: 349900,
      biomarkers: ['FSH', 'ESTRADIOL', 'AMH', 'TSH', 'LIPID_PANEL', 'VITAMIN_D', 'CALCIUM', 'PTH', 'CTX', 'P1NP'],
      cycleDayGuidance: { FSH: 'Day 2-3 (if cycling)', ESTRADIOL: 'Day 2-3 (if cycling)' },
      preparationNotes: 'Fast 10-12 hours for lipid panel.',
      sortOrder: 5,
    },
    {
      code: 'COMPLETE_HEALTH',
      name: 'Complete Health Checkup',
      description: 'Comprehensive full-body health assessment',
      category: PackageCategory.GENERAL,
      targetLifeStages: [LifeStage.REPRODUCTIVE, LifeStage.PRECONCEPTION, LifeStage.PERIMENOPAUSE, LifeStage.POSTMENOPAUSE],
      targetGenders: [Gender.FEMALE, Gender.MALE],
      basePrice: 499900,
      biomarkers: ['CBC', 'LIPID_PROFILE', 'LIVER_FUNCTION', 'KIDNEY_FUNCTION', 'THYROID_PANEL', 'VITAMIN_D', 'B12', 'HbA1C', 'IRON_STUDIES'],
      cycleDayGuidance: {},
      requiresFasting: true,
      preparationNotes: 'Fast 10-12 hours. Avoid alcohol 24h prior.',
      sortOrder: 6,
    },
    {
      code: 'PREGNANCY_TRIMESTER_2',
      name: 'Second Trimester Panel',
      description: 'Monitoring for weeks 13-27 including glucose tolerance and anomaly markers',
      category: PackageCategory.PREGNANCY,
      targetLifeStages: [LifeStage.PREGNANT],
      basePrice: 249900,
      pregnancyTrimester: Trimester.TRIMESTER_2,
      biomarkers: ['GCT', 'CBC', 'URINE_ROUTINE', 'TSH', 'GLUCOSE_FASTING'],
      cycleDayGuidance: {},
      sortOrder: 7,
    },
    {
      code: 'PREGNANCY_TRIMESTER_3',
      name: 'Third Trimester Panel',
      description: 'Final trimester monitoring including GBS and growth assessment',
      category: PackageCategory.PREGNANCY,
      targetLifeStages: [LifeStage.PREGNANT],
      basePrice: 199900,
      pregnancyTrimester: Trimester.TRIMESTER_3,
      biomarkers: ['GBS_CULTURE', 'CBC', 'GLUCOSE_FASTING', 'TSH', 'IRON_STUDIES'],
      cycleDayGuidance: {},
      sortOrder: 8,
    },
  ];

  for (const pkg of packages) {
    await prisma.testPackage.upsert({
      where: { code: pkg.code },
      update: pkg,
      create: pkg,
    });
  }

  console.log(`✅ Seeded ${packages.length} test packages`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
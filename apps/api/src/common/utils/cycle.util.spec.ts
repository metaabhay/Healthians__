import {
  calculateCycleDay,
  getCyclePhase,
  evaluateBiomarkerSuitability,
  scorePackagesForProfile,
} from './cycle.util';
import { TestPackage } from '@prisma/client';

describe('cycle.util', () => {
  it('calculates cycle day 1 on LMP date and cycles cleanly', () => {
    const lmp = new Date('2026-01-01T00:00:00Z');
    expect(calculateCycleDay(lmp, 28, new Date('2026-01-01T00:00:00Z'))).toBe(1);
    expect(calculateCycleDay(lmp, 28, new Date('2026-01-03T00:00:00Z'))).toBe(3);
    expect(calculateCycleDay(lmp, 28, new Date('2026-01-29T00:00:00Z'))).toBe(1);
  });

  it('maps cycle phases accurately', () => {
    expect(getCyclePhase(2, 28)).toBe('MENSTRUAL');
    expect(getCyclePhase(9, 28)).toBe('FOLLICULAR');
    expect(getCyclePhase(15, 28)).toBe('OVULATORY');
    expect(getCyclePhase(22, 28)).toBe('LUTEAL');
  });

  it('evaluates Day 2-3 biomarker suitability accurately', () => {
    const guidance = { FSH: 'Day 2-3', LH: 'Day 2-3', AMH: 'Any day' };
    const onDay2 = evaluateBiomarkerSuitability(['FSH', 'LH', 'AMH'], guidance, 2);
    expect(onDay2.isOptimalWindow).toBe(true);
    expect(onDay2.suitability.FSH).toBe('OPTIMAL');
    expect(onDay2.suitability.AMH).toBe('ACCEPTABLE');

    const onDay10 = evaluateBiomarkerSuitability(['FSH', 'LH', 'AMH'], guidance, 10);
    expect(onDay10.isOptimalWindow).toBe(false);
    expect(onDay10.suitability.FSH).toBe('SUBOPTIMAL');
  });

  it('ranks pregnancy trimester packages highest for pregnant profile', () => {
    const mockPackages = [
      {
        id: '1',
        code: 'PCOS_PANEL',
        name: 'PCOS',
        targetLifeStages: ['REPRODUCTIVE'],
        targetGenders: ['FEMALE'],
        pregnancyTrimester: null,
        biomarkers: ['FSH'],
      },
      {
        id: '2',
        code: 'PREGNANCY_TRIMESTER_1',
        name: 'First Trimester Panel',
        targetLifeStages: ['PREGNANT'],
        targetGenders: ['FEMALE'],
        pregnancyTrimester: 'TRIMESTER_1',
        biomarkers: ['BETA_HCG'],
      },
    ] as unknown as TestPackage[];

    const ranked = scorePackagesForProfile(mockPackages, {
      lifeStage: 'PREGNANT',
      gender: 'FEMALE',
      conditions: [],
      pregnancyStatus: 'TRIMESTER_1',
    });

    expect(ranked[0].code).toBe('PREGNANCY_TRIMESTER_1');
    expect(ranked[0].matchScore).toBeGreaterThan(ranked[1].matchScore);
  });
});

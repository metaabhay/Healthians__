import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateHealthProfileDto, UpdateHealthProfileDto } from './dto/create-health-profile.dto';
import { LifeStageWizardDto } from './dto/life-stage-wizard.dto';

@Injectable()
export class HealthProfileService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    return this.prisma.userHealthProfile.findUnique({ where: { userId } });
  }

  async createOrUpdateProfile(userId: string, dto: CreateHealthProfileDto | UpdateHealthProfileDto) {
    const existing = await this.prisma.userHealthProfile.findUnique({ where: { userId } });

    const data: any = { ...dto };
    if (dto.dateOfBirth) data.dateOfBirth = new Date(dto.dateOfBirth);
    if (dto.lastMenstrualDate) data.lastMenstrualDate = new Date(dto.lastMenstrualDate);
    if (dto.dueDate) data.dueDate = new Date(dto.dueDate);
    if (dto.privacyFlags) data.privacyFlags = dto.privacyFlags;

    if (existing) {
      return this.prisma.userHealthProfile.update({ where: { userId }, data });
    } else {
      return this.prisma.userHealthProfile.create({ data: { userId, ...data } });
    }
  }

  async processWizard(userId: string, dto: LifeStageWizardDto) {
    const profileData: any = {};

    if (dto.step >= 1 && dto.step1) {
      const { age, menstrualStatus, lastMenstrualDate, cycleLength } = dto.step1;
      const currentYear = new Date().getFullYear();
      profileData.dateOfBirth = new Date(currentYear - age, 0, 1);
      if (menstrualStatus) profileData.menstrualStatus = menstrualStatus;
      if (lastMenstrualDate) profileData.lastMenstrualDate = new Date(lastMenstrualDate);
      if (cycleLength) profileData.cycleLength = cycleLength;
    }

    if (dto.step >= 2 && dto.step2) {
      const { lifeStage, goal, pregnancyTrimester } = dto.step2;
      if (lifeStage) profileData.lifeStage = lifeStage;
      if (pregnancyTrimester) profileData.pregnancyStatus = pregnancyTrimester;
    }

    if (dto.step >= 3 && dto.step3) {
      if (dto.step3.conditions) profileData.conditions = dto.step3.conditions;
    }

    return this.createOrUpdateProfile(userId, profileData);
  }

  async getRecommendations(userId: string) {
    const profile = await this.getProfile(userId);
    if (!profile) return [];

    const packages = await this.prisma.testPackage.findMany({
      where: {
        isActive: true,
        OR: [
          { targetLifeStages: { hasSome: profile.lifeStage ? [profile.lifeStage] : [] } },
          { targetGenders: { has: profile.gender } },
        ],
      },
      orderBy: { sortOrder: 'asc' },
    });

    return packages.map((pkg) => {
      let score = 0;
      const reasons: string[] = [];

      if (profile.lifeStage && pkg.targetLifeStages.includes(profile.lifeStage)) {
        score += 50;
        reasons.push(`Matches your life stage (${profile.lifeStage})`);
      }
      if (pkg.targetGenders.includes(profile.gender)) {
        score += 20;
      }
      if (profile.conditions.length > 0) {
        const conditionMatches = pkg.biomarkers.filter((b) =>
          profile.conditions.some((c) => b.toLowerCase().includes(c.toLowerCase()))
        );
        if (conditionMatches.length > 0) {
          score += 30;
          reasons.push(`Relevant for: ${profile.conditions.join(', ')}`);
        }
      }

      return { ...pkg, matchScore: score, matchReasons: reasons };
    }).sort((a, b) => b.matchScore - a.matchScore);
  }

  async calculateCycleDay(userId: string, lastMenstrualDate: string, cycleLength = 28) {
    const lmp = new Date(lastMenstrualDate);
    const today = new Date();
    const diffTime = today.getTime() - lmp.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const cycleDay = ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;

    const phase = this.getCyclePhase(cycleDay, cycleLength);

    return { cycleDay, phase, lastMenstrualDate: lmp.toISOString() };
  }

  private getCyclePhase(day: number, length = 28): string {
    if (day <= 5) return 'MENSTRUAL';
    if (day <= 14) return 'FOLLICULAR';
    if (day <= 17) return 'OVULATORY';
    return 'LUTEAL';
  }
}
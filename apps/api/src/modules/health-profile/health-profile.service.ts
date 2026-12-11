import { Injectable, BadRequestException } from '@nestjs/common';
import { Gender, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateHealthProfileDto } from './dto/create-health-profile.dto';
import { UpdateHealthProfileDto } from './dto/update-health-profile.dto';
import { LifeStageWizardDto } from './dto/life-stage-wizard.dto';
import {
  calculateCycleDay,
  getCyclePhase,
  scorePackagesForProfile,
} from '../../common/utils/cycle.util';

interface StoredPrivacyFlags {
  discreetPackaging?: boolean;
  privateResults?: boolean;
  noSensitiveMarketing?: boolean;
  pinHash?: string;
  hasPin?: boolean;
}

@Injectable()
export class HealthProfileService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.userHealthProfile.findUnique({ where: { userId } });
    return profile ? this.sanitizeProfile(profile) : null;
  }

  async createOrUpdateProfile(userId: string, dto: CreateHealthProfileDto | UpdateHealthProfileDto) {
    const existing = await this.prisma.userHealthProfile.findUnique({ where: { userId } });

    const data: Record<string, unknown> = { ...dto };
    if (dto.dateOfBirth) data.dateOfBirth = new Date(dto.dateOfBirth);
    if (dto.lastMenstrualDate) data.lastMenstrualDate = new Date(dto.lastMenstrualDate);
    if (dto.dueDate) data.dueDate = new Date(dto.dueDate);

    if (dto.privacyFlags) {
      const prevFlags = (existing?.privacyFlags as StoredPrivacyFlags | null) || {};
      const { pin, ...restFlags } = dto.privacyFlags;
      const nextFlags: StoredPrivacyFlags = {
        ...prevFlags,
        ...restFlags,
      };
      if (pin) {
        nextFlags.pinHash = await bcrypt.hash(pin, 10);
        nextFlags.hasPin = true;
      }
      data.privacyFlags = nextFlags as unknown as Prisma.InputJsonValue;
    }

    if (existing) {
      const updated = await this.prisma.userHealthProfile.update({
        where: { userId },
        data: data as Prisma.UserHealthProfileUpdateInput,
      });
      return this.sanitizeProfile(updated);
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const resolvedDob = (data.dateOfBirth as Date | undefined) || user?.dateOfBirth;
    const resolvedGender = (data.gender as Gender | undefined) || user?.gender || Gender.FEMALE;

    if (!resolvedDob) {
      throw new BadRequestException('dateOfBirth is required when creating a health profile');
    }

    const created = await this.prisma.userHealthProfile.create({
      data: {
        ...(data as Omit<Prisma.UserHealthProfileUncheckedCreateInput, 'userId' | 'dateOfBirth' | 'gender'>),
        userId,
        dateOfBirth: resolvedDob,
        gender: resolvedGender,
      },
    });
    return this.sanitizeProfile(created);
  }

  async verifyPin(userId: string, pin: string): Promise<{ valid: boolean }> {
    const profile = await this.prisma.userHealthProfile.findUnique({ where: { userId } });
    const flags = (profile?.privacyFlags as StoredPrivacyFlags | null) || {};
    if (!flags.pinHash) {
      return { valid: false };
    }
    const valid = await bcrypt.compare(pin, flags.pinHash);
    return { valid };
  }

  async processWizard(userId: string, dto: LifeStageWizardDto) {
    const profileData: Partial<CreateHealthProfileDto> = {};
    const existing = await this.prisma.userHealthProfile.findUnique({ where: { userId } });
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (dto.step1) {
      const { age, menstrualStatus, lastMenstrualDate, cycleLength } = dto.step1;
      const currentYear = new Date().getFullYear();
      profileData.dateOfBirth = new Date(currentYear - age, 0, 1).toISOString();
      if (menstrualStatus) profileData.menstrualStatus = menstrualStatus as CreateHealthProfileDto['menstrualStatus'];
      if (lastMenstrualDate) profileData.lastMenstrualDate = lastMenstrualDate;
      if (cycleLength) profileData.cycleLength = cycleLength;
    } else if (!existing) {
      const fallbackDob = user?.dateOfBirth || new Date(new Date().getFullYear() - 28, 0, 1);
      profileData.dateOfBirth = fallbackDob.toISOString();
    }

    if (!existing) {
      profileData.gender =
        (user?.gender as CreateHealthProfileDto['gender']) || ('FEMALE' as CreateHealthProfileDto['gender']);
    }

    if (dto.step2) {
      const { lifeStage, pregnancyTrimester } = dto.step2;
      if (lifeStage) profileData.lifeStage = lifeStage as CreateHealthProfileDto['lifeStage'];
      if (pregnancyTrimester) {
        profileData.pregnancyStatus =
          pregnancyTrimester as unknown as CreateHealthProfileDto['pregnancyStatus'];
      }
    }

    if (dto.step3?.conditions) {
      profileData.conditions = dto.step3.conditions;
    }

    return this.createOrUpdateProfile(userId, profileData);
  }

  async getRecommendations(userId: string) {
    const profile = await this.prisma.userHealthProfile.findUnique({ where: { userId } });
    if (!profile) {
      return this.prisma.testPackage.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      });
    }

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

    return scorePackagesForProfile(packages, profile);
  }

  async calculateCycleDay(_userId: string, lastMenstrualDate: string, cycleLength = 28) {
    const lmp = new Date(lastMenstrualDate);
    const cycleDay = calculateCycleDay(lmp, cycleLength);
    const phase = getCyclePhase(cycleDay, cycleLength);

    return { cycleDay, phase, lastMenstrualDate: lmp.toISOString() };
  }

  private sanitizeProfile<T extends { privacyFlags: Prisma.JsonValue }>(profile: T): T {
    const flags = (profile.privacyFlags as StoredPrivacyFlags | null) || {};
    const { pinHash, ...publicFlags } = flags;
    return {
      ...profile,
      privacyFlags: {
        ...publicFlags,
        hasPin: Boolean(pinHash || publicFlags.hasPin),
      },
    };
  }
}

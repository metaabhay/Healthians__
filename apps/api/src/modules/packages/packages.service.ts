import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PackageCategory, PackageQueryDto } from './dto/package-query.dto';
import { scorePackagesForProfile } from '../../common/utils/cycle.util';

@Injectable()
export class PackagesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: PackageQueryDto) {
    const where: Prisma.TestPackageWhereInput = { isActive: true };
    if (query.category) where.category = query.category;
    if (query.lifeStage) where.targetLifeStages = { has: query.lifeStage };
    if (query.gender) where.targetGenders = { has: query.gender };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.testPackage.findMany({ where, orderBy: { sortOrder: 'asc' } });
  }

  async findWomensHealth() {
    return this.prisma.testPackage.findMany({
      where: {
        isActive: true,
        category: {
          in: [
            PackageCategory.WOMENS_HEALTH,
            PackageCategory.FERTILITY,
            PackageCategory.PREGNANCY,
            PackageCategory.MENOPAUSE,
          ],
        },
      },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findByCode(code: string) {
    const pkg = await this.prisma.testPackage.findUnique({ where: { code } });
    if (!pkg) {
      throw new NotFoundException(`Package with code "${code}" not found`);
    }
    return pkg;
  }

  async getRecommended(userId: string) {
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
}

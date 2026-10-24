import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PackageQueryDto } from './dto/package-query.dto';

@Injectable()
export class PackagesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: PackageQueryDto) {
    const where: any = { isActive: true };
    if (query.category) where.category = query.category;
    if (query.lifeStage) where.targetLifeStages = { has: query.lifeStage };
    if (query.gender) where.targetGenders = { has: query.gender };
    if (query.search) where.OR = [{ name: { contains: query.search, mode: 'insensitive' } }, { description: { contains: query.search, mode: 'insensitive' } }];

    return this.prisma.testPackage.findMany({ where, orderBy: { sortOrder: 'asc' } });
  }

  async findWomensHealth() {
    return this.findAll({ category: 'WOMENS_HEALTH' });
  }

  async findByCode(code: string) {
    return this.prisma.testPackage.findUnique({ where: { code } });
  }

  async getRecommended(profileId: string) {
    const profile = await this.prisma.userHealthProfile.findUnique({ where: { userId: profileId } });
    if (!profile) return [];

    const packages = await this.prisma.testPackage.findMany({
      where: { isActive: true, OR: [{ targetLifeStages: { hasSome: profile.lifeStage ? [profile.lifeStage] : [] } }, { targetGenders: { has: profile.gender } }] },
    });

    return packages.map((pkg) => {
      let score = 0, reasons: string[] = [];
      if (profile.lifeStage && pkg.targetLifeStages.includes(profile.lifeStage)) { score += 50; reasons.push(`Matches your life stage (${profile.lifeStage})`); }
      if (pkg.targetGenders.includes(profile.gender)) score += 20;
      if (profile.conditions.length > 0) {
        const matches = pkg.biomarkers.filter(b => profile.conditions.some(c => b.toLowerCase().includes(c.toLowerCase())));
        if (matches.length > 0) { score += 30; reasons.push(`Relevant for: ${profile.conditions.join(', ')}`); }
      }
      return { ...pkg, matchScore: score, matchReasons: reasons };
    }).sort((a, b) => b.matchScore - a.matchScore);
  }
}
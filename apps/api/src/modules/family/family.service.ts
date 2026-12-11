import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { AddFamilyMemberDto } from './dto/family.dto';

@Injectable()
export class FamilyService {
  constructor(private prisma: PrismaService) {}

  async list(ownerId: string) {
    return this.prisma.familyMember.findMany({
      where: { ownerId },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            email: true,
            gender: true,
            dateOfBirth: true,
            healthProfile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addMember(ownerId: string, dto: AddFamilyMemberDto) {
    const normalizedEmail = dto.email?.trim().toLowerCase();
    let memberUser = normalizedEmail
      ? await this.prisma.user.findUnique({ where: { email: normalizedEmail } })
      : null;

    if (memberUser && memberUser.id === ownerId) {
      throw new BadRequestException('You cannot add yourself as a family member');
    }

    if (!memberUser) {
      const placeholderEmail =
        normalizedEmail || `dependent.${Date.now()}.${randomBytes(4).toString('hex')}@family.local`;
      const passwordHash = await bcrypt.hash(randomBytes(24).toString('hex'), 10);

      memberUser = await this.prisma.user.create({
        data: {
          email: placeholderEmail,
          passwordHash,
          name: dto.name.trim(),
          role: 'USER',
          gender: dto.gender,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
        },
      });
    }

    const existingLink = await this.prisma.familyMember.findUnique({
      where: { ownerId_memberId: { ownerId, memberId: memberUser.id } },
    });
    if (existingLink) {
      throw new BadRequestException('This family member is already added');
    }

    return this.prisma.familyMember.create({
      data: {
        ownerId,
        memberId: memberUser.id,
        relationship: dto.relationship,
        canManage: dto.canManage ?? true,
      },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            email: true,
            gender: true,
            dateOfBirth: true,
            healthProfile: true,
          },
        },
      },
    });
  }

  async removeMember(id: string, ownerId: string) {
    const existing = await this.prisma.familyMember.findFirst({ where: { id, ownerId } });
    if (!existing) throw new NotFoundException('Family member not found');
    await this.prisma.familyMember.delete({ where: { id } });
    return { success: true };
  }
}

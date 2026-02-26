import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateProfileDto, UpdateProfileDto } from './dto/create.profile.dto';

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.profile.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
            avatar_url: true,
            created_at: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async create(userId: string, dto: CreateProfileDto) {
  const existing = await this.prisma.profile.findUnique({
    where: { user_id: userId },
  });

  if (existing) {
    throw new ConflictException('Profil allaqachon mavjud');
  }

  return this.prisma.profile.create({
    data: {
      user_id: userId,
      full_name: dto.fullName,
      phone: dto.phone,
      country: dto.country,
    },
  });
}

  async findOne(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { user_id: userId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
            avatar_url: true,
            created_at: true,
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Profil topilmadi. Iltimos, profil yarating.');
    }

    return profile;
  }

  async update(userId: string, dto: UpdateProfileDto) {
    const profile = await this.prisma.profile.findUnique({
      where: { user_id: userId },
    });

    if (!profile) {
      throw new NotFoundException('Profil topilmadi');
    }

    return this.prisma.profile.update({
      where: { user_id: userId },
      data: {
        full_name: dto.fullName,
        phone: dto.phone,
        country: dto.country,
      },
    });
  }
}

import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateSubscriptionPlanDto, UpdateSubscriptionPlanDto } from './dto/create.subscription-plan.dto';

@Injectable()
export class SubscriptionPlanService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSubscriptionPlanDto, currentUser: any) {
    if (!['admin', 'superadmin'].includes(currentUser.role)) {
      throw new ForbiddenException('Faqat admin yoki superadmin obuna rejasi qo\'shishi mumkin');
    }

    const existing = await this.prisma.subscriptionPlan.findFirst({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException('Bunday nomdagi obuna rejasi allaqachon mavjud');
    }

    return this.prisma.subscriptionPlan.create({
      data: {
        name: dto.name,
        price: dto.price,
        duration_days: dto.duration_days,
        features: dto.features,  
        is_active: dto.is_active ?? true,
      },
    });
  }

  async findAll() {
    return this.prisma.subscriptionPlan.findMany({
      where: { is_active: true },
      orderBy: { price: 'asc' },
    });
  }

  async findOne(id: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { id },
    });

    if (!plan) {
      throw new NotFoundException('Obuna rejasi topilmadi');
    }

    return plan;
  }

  async update(id: string, dto: UpdateSubscriptionPlanDto, currentUser: any) {
    if (!['admin', 'superadmin'].includes(currentUser.role)) {
      throw new ForbiddenException('Faqat admin yoki superadmin obuna rejasini yangilashi mumkin');
    }

    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id } });

    if (!plan) {
      throw new NotFoundException('Obuna rejasi topilmadi');
    }

    return this.prisma.subscriptionPlan.update({
      where: { id },
      data: {
        name: dto.name,
        price: dto.price,
        duration_days: dto.duration_days,
        features: dto.features,
        is_active: dto.is_active,
      },
    });
  }

  async remove(id: string, currentUser: any) {
    if (currentUser.role !== 'superadmin') {
      throw new ForbiddenException('Faqat superadmin obuna rejasini ochirishi mumkin');
    }

    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id } });

    if (!plan) {
      throw new NotFoundException('Obuna rejasi topilmadi');
    }

    await this.prisma.subscriptionPlan.delete({ where: { id } });

    return { message: 'Obuna rejasi muvaffaqiyatli ochirildi' };
  }
}
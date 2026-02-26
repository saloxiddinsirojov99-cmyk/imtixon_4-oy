import { Injectable, NotFoundException, BadRequestException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateUserSubscriptionDto, UpdateUserSubscriptionDto } from './dto/create.user-subscription.dto';
import { SubscriptionStatus, Role } from '@prisma/client';

@Injectable()
export class UserSubscriptionService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateUserSubscriptionDto) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id: dto.planId } });
    if (!plan) throw new NotFoundException('Obuna rejasi topilmadi');
    if (!plan.is_active) throw new BadRequestException('Bu obuna rejasi faol emas');

    const activeSub = await this.prisma.userSubscription.findFirst({ where: { user_id: userId, status: SubscriptionStatus.active } });
    if (activeSub) throw new ConflictException('Sizda allaqachon faol obuna mavjud');

    const endDate = plan.duration_days > 0 ? new Date(Date.now() + plan.duration_days * 24 * 60 * 60 * 1000) : null;

    return this.prisma.userSubscription.create({
      data: {
        user_id: userId,
        plan_id: dto.planId,
        start_date: new Date(),
        end_date: endDate,
        status: SubscriptionStatus.pending_payment,
        auto_renew: dto.auto_renew ?? false,
      },
      include: { plan: true },
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.userSubscription.findMany({
      where: { user_id: userId },
      include: { plan: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async update(id: string, dto: UpdateUserSubscriptionDto, currentUser: { id: string; role: Role }) {
    const sub = await this.prisma.userSubscription.findUnique({ where: { id } });
    if (!sub) throw new NotFoundException('Obuna topilmadi');

    if (sub.user_id !== currentUser.id && !(currentUser.role === Role.admin || currentUser.role === Role.superadmin)) {
      throw new ForbiddenException('Bu obunani yangilashga ruxsat yoq');
    }

    return this.prisma.userSubscription.update({
      where: { id },
      data: {
        status: dto.status ? (dto.status as any) : sub.status,
        auto_renew: dto.auto_renew ?? sub.auto_renew,
      },
      include: { plan: true },
    });
  }

  async cancel(id: string, currentUser: { id: string; role: Role }) {
    const sub = await this.prisma.userSubscription.findUnique({ where: { id } });
    if (!sub) throw new NotFoundException('Obuna topilmadi');
    if (sub.user_id !== currentUser.id && currentUser.role !== Role.superadmin) throw new ForbiddenException('Bu obunani bekor qilishga ruxsat yoq');

    return this.prisma.userSubscription.update({
      where: { id },
      data: { status: SubscriptionStatus.canceled },
      include: { plan: true },
    });
  }
}
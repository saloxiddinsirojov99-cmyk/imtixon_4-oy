import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreatePaymentDto } from './dto/create.payment.dto';
import { Role } from '@prisma/client';

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeStatus(status?: string): 'pending' | 'completed' | 'failed' | 'refunded' {
    const raw = String(status || 'pending').trim().toLowerCase();
    const map: Record<string, 'pending' | 'completed' | 'failed' | 'refunded'> = {
      pending: 'pending',
      waiting: 'pending',
      new: 'pending',
      completed: 'completed',
      success: 'completed',
      successful: 'completed',
      paid: 'completed',
      tolandi: 'completed',
      failed: 'failed',
      error: 'failed',
      cancelled: 'failed',
      canceled: 'failed',
      refunded: 'refunded',
      refund: 'refunded',
    };
    return map[raw] ?? 'pending';
  }

  private normalizeMethod(method?: string): 'card' | 'paypal' | 'bank_transfer' | 'crypto' {
    const raw = String(method || '').trim().toLowerCase();
    const map: Record<string, 'card' | 'paypal' | 'bank_transfer' | 'crypto'> = {
      card: 'card',
      visa: 'card',
      mastercard: 'card',
      humo: 'card',
      uzcard: 'card',
      paypal: 'paypal',
      bank_transfer: 'bank_transfer',
      bank: 'bank_transfer',
      transfer: 'bank_transfer',
      crypto: 'crypto',
      usdt: 'crypto',
      bitcoin: 'crypto',
      btc: 'crypto',
    };
    const normalized = map[raw];
    if (!normalized) {
      throw new BadRequestException('payment_method notogri. Masalan: card, paypal, bank_transfer, crypto');
    }
    return normalized;
  }

  async create(dto: CreatePaymentDto) {
    const subscription = await this.prisma.userSubscription.findUnique({
      where: { id: dto.user_subscription_id },
      include: {
        plan: {
          select: { price: true },
        },
      },
    });

    if (!subscription) throw new NotFoundException('Obuna topilmadi');

    const expectedAmount = Number(subscription.plan.price.toString());
    const sentAmount = Number(dto.amount);
    if (Number.isNaN(sentAmount)) {
      throw new BadRequestException("amount notogri formatda");
    }

    if (sentAmount.toFixed(2) !== expectedAmount.toFixed(2)) {
      throw new BadRequestException(
        `Tolov summasi notogri. Kerakli summa: ${expectedAmount.toFixed(2)}`,
      );
    }

    const status = this.normalizeStatus(dto.status);
    const method = this.normalizeMethod(dto.payment_method);

    try {
      return await this.prisma.payment.create({
        data: {
          user_subscription_id: dto.user_subscription_id,
          amount: sentAmount,
          payment_method: method,
          payment_details: dto.payment_details ?? {},
          status: status,
          external_transaction_id: dto.external_transaction_id ?? null,
        },
      });
    } catch (err: any) {
      
      if (err?.code === 'P2002') {
        throw new ConflictException('Unique constraint failed while creating payment');
      }
      throw new BadRequestException(err?.message || 'Failed to create payment');
    }
  }

  async findMyPayments(userId: string) {
    return this.prisma.payment.findMany({
      where: {
        userSubscription: {
          is: { user_id: userId },
        },
      },
      include: {
        userSubscription: {
          include: { plan: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findBySubscription(
    subscriptionId: string,
    currentUser: { id: string; role: Role | string },
  ) {
    const subscription = await this.prisma.userSubscription.findUnique({
      where: { id: subscriptionId },
      select: { id: true, user_id: true },
    });

    if (!subscription) throw new NotFoundException('Obuna topilmadi');

    const isAdmin = currentUser.role === Role.admin || currentUser.role === Role.superadmin;
    if (subscription.user_id !== currentUser.id && !isAdmin) {
      throw new ForbiddenException('Bu obunadagi tolovlarni korishga ruxsat yoq');
    }

    return this.prisma.payment.findMany({
      where: { user_subscription_id: subscription.id },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string, currentUser: { id: string; role: Role | string }) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        userSubscription: {
          select: { user_id: true },
        },
      },
    });

    if (!payment) throw new NotFoundException('Tolov topilmadi');

    const isAdmin = currentUser.role === Role.admin || currentUser.role === Role.superadmin;
    if (payment.userSubscription.user_id !== currentUser.id && !isAdmin) {
      throw new ForbiddenException('Bu tolovni korishga ruxsat yoq');
    }

    return payment;
  }
}

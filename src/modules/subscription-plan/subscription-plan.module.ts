import { Module } from '@nestjs/common';
import { SubscriptionPlanService } from './subscription-plan.service';
import { SubscriptionPlanController } from './subscription-plan.controller';
import { PrismaService } from 'src/core/database/prisma.service';

@Module({
  controllers: [SubscriptionPlanController],
  providers: [SubscriptionPlanService, PrismaService],
  exports: [SubscriptionPlanService],
})
export class SubscriptionPlanModule {}
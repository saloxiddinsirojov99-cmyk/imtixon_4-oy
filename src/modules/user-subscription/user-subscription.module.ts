import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UserSubscriptionController } from './user-subscription.controller';
import { UserSubscriptionService } from './user-subscription.service';
import { PrismaService } from 'src/core/database/prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [UserSubscriptionController],
  providers: [UserSubscriptionService, PrismaService],
})
export class UserSubscriptionModule {}
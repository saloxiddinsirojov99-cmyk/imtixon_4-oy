import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { ProfileModule } from './modules/profile/profile.module';
import { SubscriptionPlanModule } from './modules/subscription-plan/subscription-plan.module';
import { UserSubscriptionModule } from './modules/user-subscription/user-subscription.module';
import { PaymentModule } from './modules/payment/payment.module';
import { CategoryModule } from './modules/category/category.module';
import { MoviesModule } from './modules/movie/movie.module';
import { MovieFileModule } from './modules/movie-file/movie-file.module';
import { FavoriteModule } from './modules/favorite/favorite.module';
import { ReviewModule } from './modules/review/review.module';
import { WatchHistoryModule } from './modules/watch-history/watch-history.module';
import { PrismaService } from './core/database/prisma.service';
import { JwtAuthGuard } from './common/guards/jwt.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { GuardModule } from './common/guards/guards.module';
import { MovieCategoryModule } from './modules/movie-category/movie-category.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      ignoreEnvFile: false,
    }),

    JwtModule.registerAsync({
      global: true,  
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');

        if (!secret) {
          throw new Error('JWT_SECRET topilmadi!');
        }

        return {
          secret,
          signOptions: { expiresIn: '1h' },
        };
      },
    }),

    AuthModule,
    UserModule,
    ProfileModule,
    SubscriptionPlanModule,
    UserSubscriptionModule,
    PaymentModule,
    CategoryModule,
    MoviesModule,
    MovieFileModule,
    FavoriteModule,
    ReviewModule,
    WatchHistoryModule,
    GuardModule,
    MovieCategoryModule,
  ],
  providers: [
    PrismaService,
    JwtAuthGuard,
    RolesGuard,
  ],
})
export class AppModule {}
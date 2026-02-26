import { Module } from '@nestjs/common';
import { WatchHistoryService } from './watch-history.service';
import { WatchHistoryController } from './watch-history.controller';
import { PrismaService } from 'src/core/database/prisma.service';

@Module({
  controllers: [WatchHistoryController],
  providers: [WatchHistoryService, PrismaService],
  exports: [WatchHistoryService],
})
export class WatchHistoryModule {}
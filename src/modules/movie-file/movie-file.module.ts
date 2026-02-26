import { Module } from '@nestjs/common';
import { MovieFileService } from './movie-file.service';
import { MovieFileController } from './movie-file.controller';
import { PrismaService } from 'src/core/database/prisma.service';

@Module({
  controllers: [MovieFileController],
  providers: [MovieFileService, PrismaService],
  exports: [MovieFileService],
})
export class MovieFileModule {}
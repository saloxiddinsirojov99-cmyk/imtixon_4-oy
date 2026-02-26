import { Module } from '@nestjs/common';
import { MovieCategoryService } from './movie-category.service';
import { MovieCategoryController } from './movie-category.controller';
import { PrismaService } from 'src/core/database/prisma.service';

@Module({
  controllers: [MovieCategoryController],
  providers: [MovieCategoryService, PrismaService],
  exports: [MovieCategoryService],
})
export class MovieCategoryModule {}
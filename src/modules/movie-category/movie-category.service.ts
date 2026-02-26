import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateMovieCategoryDto } from './dto/create.movie-category.dto';

@Injectable()
export class MovieCategoryService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateMovieCategoryDto, currentUser: any) {
    if (!['admin', 'superadmin'].includes(currentUser.role)) {
      throw new ForbiddenException('Faqat admin yoki superadmin kino kategoriyasini boglashi mumkin');
    }

    const movie = await this.prisma.movie.findUnique({
      where: { id: dto.movieId },
    });

    if (!movie) {
      throw new NotFoundException('Kino topilmadi');
    }

    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Kategoriya topilmadi');
    }

    const existing = await this.prisma.movieCategory.findUnique({
      where: {
        movie_id_category_id: {
          movie_id: dto.movieId,
          category_id: dto.categoryId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Bu kino allaqachon shu kategoriyaga boglangan');
    }

    return this.prisma.movieCategory.create({
      data: {
        movie_id: dto.movieId,
        category_id: dto.categoryId,
      },
      include: {
        movie: { select: { title: true, slug: true } },
        category: { select: { name: true, slug: true } },
      },
    });
  }

  async findByMovie(movieId: string) {
    return this.prisma.movieCategory.findMany({
      where: { movie_id: movieId },
      include: { category: true },
    });
  }

  async findByCategory(categoryId: string) {
    return this.prisma.movieCategory.findMany({
      where: { category_id: categoryId },
      include: { movie: true },
    });
  }

  async remove(dto: CreateMovieCategoryDto, currentUser: any) {
    if (!['admin', 'superadmin'].includes(currentUser.role)) {
      throw new ForbiddenException('Faqat admin yoki superadmin boglanishni ochirishi mumkin');
    }

    const relation = await this.prisma.movieCategory.findUnique({
      where: {
        movie_id_category_id: {
          movie_id: dto.movieId,
          category_id: dto.categoryId,
        },
      },
    });

    if (!relation) {
      throw new NotFoundException('Bu boglanish topilmadi');
    }

    await this.prisma.movieCategory.delete({
      where: {
        movie_id_category_id: {
          movie_id: dto.movieId,
          category_id: dto.categoryId,
        },
      },
    });

    return { message: 'Kino kategoriyadan muvaffaqiyatli ochirildi' };
  }
}
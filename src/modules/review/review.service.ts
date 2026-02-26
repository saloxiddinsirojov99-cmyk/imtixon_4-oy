import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/create.review.dto';

@Injectable()
export class ReviewService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    const movie = await this.prisma.movie.findUnique({
      where: { id: dto.movieId },
    });

    if (!movie) {
      throw new NotFoundException('Kino topilmadi');
    }

    const existing = await this.prisma.review.findFirst({
    where: {
        user_id: userId,
        movie_id: dto.movieId,
    },
    });

    if (existing) {
      throw new ForbiddenException('Siz bu kinoga allaqachon sharh qoldirgansiz');
    }

    const review = await this.prisma.review.create({
      data: {
        user_id: userId,
        movie_id: dto.movieId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: { select: { username: true, avatar_url: true } },
        movie: { select: { title: true, slug: true } },
      },
    });

    await this.updateMovieAverageRating(dto.movieId);

    return review;
  }

  async findByMovie(movieId: string) {
    return this.prisma.review.findMany({
      where: { movie_id: movieId },
      include: {
        user: { select: { username: true, avatar_url: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findByUser(userId: string) {
    return this.prisma.review.findMany({
      where: { user_id: userId },
      include: {
        movie: { select: { id: true, title: true, slug: true, poster_url: true } },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async update(id: string, dto: UpdateReviewDto, currentUser: any) {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Sharh topilmadi');
    }

    if (review.user_id !== currentUser.id && currentUser.role !== 'superadmin') {
      throw new ForbiddenException('Faqat oz sharhingizni yangilashingiz mumkin');
    }

    const updatedReview = await this.prisma.review.update({
      where: { id },
      data: {
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: { select: { username: true } },
        movie: { select: { title: true } },
      },
    });

    await this.updateMovieAverageRating(review.movie_id);

    return updatedReview;
  }

  async remove(id: string, currentUser: any) {
    const review = await this.prisma.review.findUnique({ where: { id } });

    if (!review) {
      throw new NotFoundException('Sharh topilmadi');
    }

    if (review.user_id !== currentUser.id && currentUser.role !== 'superadmin') {
      throw new ForbiddenException('Faqat oz sharhingizni ochirishingiz mumkin');
    }

    await this.prisma.review.delete({ where: { id } });

    await this.updateMovieAverageRating(review.movie_id);

    return { message: 'Sharh muvaffaqiyatli ochirildi' };
  }

  private async updateMovieAverageRating(movieId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { movie_id: movieId },
      select: { rating: true },
    });

    if (reviews.length === 0) {
      await this.prisma.movie.update({
        where: { id: movieId },
        data: { rating: null },
      });
      return;
    }

    const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await this.prisma.movie.update({
      where: { id: movieId },
      data: { rating: Math.round(average * 10) / 10 },
    });
  }
}

import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateFavoriteDto } from './dto/create.favorite.dto';

@Injectable()
export class FavoriteService {
  constructor(private prisma: PrismaService) {}

  private isUuid(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  private slugify(text: string) {
    return text
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private async resolveMovieId(movieIdOrSlug: string): Promise<string> {
    const input = decodeURIComponent(String(movieIdOrSlug || '')).trim().replace(/^["']|["']$/g, '');

    const movie = await this.prisma.movie.findFirst({
      where: {
        OR: [
          ...(this.isUuid(input) ? [{ id: input }] : []),
          { slug: input.toLowerCase() },
          { slug: this.slugify(input) },
          { title: { equals: input, mode: 'insensitive' } },
        ],
      },
      select: { id: true },
    });

    if (!movie) throw new NotFoundException('Kino topilmadi');
    return movie.id;
  }

  async addToFavorites(userId: string, dto: CreateFavoriteDto) {
    const movieId = await this.resolveMovieId(dto.movieId ?? dto.title ?? '');

    const existing = await this.prisma.favorite.findUnique({
      where: {
        user_id_movie_id: {
          user_id: userId,
          movie_id: movieId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Bu kino allaqachon sevimlilarda');
    }

    return this.prisma.favorite.create({
      data: {
        user_id: userId,
        movie_id: movieId,
      },
      include: {
        movie: {
          select: {
            id: true,
            title: true,
            slug: true,
            poster_url: true,
            subscription_type: true,
          },
        },
      },
    });
  }

  async getUserFavorites(userId: string) {
    return this.prisma.favorite.findMany({
      where: { user_id: userId },
      include: {
        movie: {
          select: {
            id: true,
            title: true,
            slug: true,
            poster_url: true,
            release_year: true,
            rating: true,
            subscription_type: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async removeFromFavorites(userId: string, movieId: string) {
    const resolvedMovieId = await this.resolveMovieId(movieId);

    const favorite = await this.prisma.favorite.findUnique({
      where: {
        user_id_movie_id: {
          user_id: userId,
          movie_id: resolvedMovieId,
        },
      },
    });

    if (!favorite) {
      throw new NotFoundException('Bu kino sevimlilarda mavjud emas');
    }

    await this.prisma.favorite.delete({
      where: {
        user_id_movie_id: {
          user_id: userId,
          movie_id: resolvedMovieId,
        },
      },
    });

    return { message: 'Kino sevimlilardan ochirildi' };
  }

  async isFavorite(userId: string, movieId: string) {
    const resolvedMovieId = await this.resolveMovieId(movieId);

    const favorite = await this.prisma.favorite.findUnique({
      where: {
        user_id_movie_id: {
          user_id: userId,
          movie_id: resolvedMovieId,
        },
      },
    });

    return !!favorite;
  }
}

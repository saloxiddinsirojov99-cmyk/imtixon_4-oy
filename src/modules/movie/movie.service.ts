import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateMovieDto, UpdateMovieDto } from './dto/create.movie.dto';
import { Prisma, Role } from '@prisma/client';

const slugify = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+|-+$/g, '');

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

@Injectable()
export class MoviesService {
  constructor(private readonly prisma: PrismaService) {}

  private getPosterUrl(file?: Express.Multer.File) {
    return file ? `/uploads/movies/${Date.now()}-${file.originalname}` : null;
  }

  private parseSubscriptionType(value?: string): 'free' | 'premium' | undefined {
    if (!value) return undefined;
    const v = value.trim().toLowerCase();
    if (v !== 'free' && v !== 'premium') {
      throw new BadRequestException("subscription_type faqat free yoki premium bo'lishi kerak");
    }
    return v as 'free' | 'premium';
  }

  private parseCategoryIds(input: unknown): string[] {
    if (!input) return [];
    const ids = Array.isArray(input) ? input : [String(input)];
    return [...new Set(ids.map((id) => String(id).trim()).filter(Boolean))];
  }

  private async validateCategories(categoryIds: string[]) {
    if (!categoryIds.length) return;
    const count = await this.prisma.category.count({ where: { id: { in: categoryIds } } });
    if (count !== categoryIds.length) {
      throw new BadRequestException("Berilgan category_ids ichida mavjud bo'lmagan category bor");
    }
  }

  private asBadRequest(err: any, fallback = 'Sorovda xatolik bor') {
    if (err instanceof BadRequestException || err instanceof NotFoundException || err instanceof ForbiddenException) {
      throw err;
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      throw new BadRequestException(err.message);
    }
    throw new BadRequestException(err?.message || fallback);
  }

  async create(dto: CreateMovieDto, poster: Express.Multer.File | undefined, userId: string) {
    const categoryIds = this.parseCategoryIds(dto.category_ids);
    await this.validateCategories(categoryIds);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const movie = await tx.movie.create({
          data: {
            title: dto.title,
            slug: slugify(dto.title),
            description: dto.description ?? null,
            release_year: dto.release_year ?? null,
            duration_minutes: dto.duration_minutes ?? null,
            poster_url: this.getPosterUrl(poster),
            created_by: userId,
            subscription_type: this.parseSubscriptionType(dto.subscription_type) as any,
          },
        });

        if (categoryIds.length) {
          await tx.movieCategory.createMany({
            data: categoryIds.map((category_id) => ({ movie_id: movie.id, category_id })),
          });
        }

        return movie;
      });
    } catch (err) {
      this.asBadRequest(err, 'Kino yaratishda xatolik');
    }
  }

  async findAll() {
    const movies = await this.prisma.movie.findMany({
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        release_year: true,
        duration_minutes: true,
        poster_url: true,
        rating: true,
        view_count: true,
        created_at: true,
        created_by: true,
        categories: { include: { category: true } },
        files: { select: { id: true, file_url: true, quality: true, language: true } },
        createdBy: { select: { id: true, username: true } },
      },
    });
    return movies.map((movie: any) => ({
      ...movie,
      videos: movie.files ?? [],
    }));
  }

  async findOne(idOrSlug: string) {
    const input = decodeURIComponent(String(idOrSlug || '')).trim().replace(/^["']|["']$/g, '');
    const slug = slugify(input);

    const movie = await this.prisma.movie.findFirst({
      where: {
        OR: [
          ...(isUuid(input) ? [{ id: input }] : []),
          { slug: input.toLowerCase() },
          { slug },
          { title: { equals: input, mode: 'insensitive' } },
          { title: { contains: input, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        release_year: true,
        duration_minutes: true,
        poster_url: true,
        rating: true,
        view_count: true,
        created_at: true,
        created_by: true,
        categories: { include: { category: true } },
        files: { select: { id: true, file_url: true, quality: true, language: true } },
        createdBy: { select: { id: true, username: true } },
      },
    });
    if (!movie) throw new NotFoundException('Kino topilmadi');
    return {
      ...movie,
      videos: movie.files ?? [],
    };
  }

  async update(id: string, dto: UpdateMovieDto, poster: Express.Multer.File | undefined) {
    const existing = await this.prisma.movie.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Kino topilmadi');

    const data: any = Object.fromEntries(Object.entries(dto as any).filter(([, v]) => v !== undefined));
    if (data.title) data.slug = slugify(data.title);
    if (data.subscription_type !== undefined) data.subscription_type = this.parseSubscriptionType(data.subscription_type) as any;

    let categoryIds: string[] | undefined;
    if (data.category_ids !== undefined) {
      categoryIds = this.parseCategoryIds(data.category_ids);
      await this.validateCategories(categoryIds);
      delete data.category_ids;
    }

    if (poster) data.poster_url = this.getPosterUrl(poster);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const movie = await tx.movie.update({ where: { id }, data });

        if (categoryIds !== undefined) {
          await tx.movieCategory.deleteMany({ where: { movie_id: id } });
          if (categoryIds.length) {
            await tx.movieCategory.createMany({
              data: categoryIds.map((category_id) => ({ movie_id: id, category_id })),
            });
          }
        }

        return movie;
      });
    } catch (err) {
      this.asBadRequest(err, 'Kino yangilashda xatolik');
    }
  }

  async remove(id: string, user: { id: string; role: Role }) {
    if (user.role !== Role.superadmin) throw new ForbiddenException('Faqat superadmin ochira oladi');

    const existing = await this.prisma.movie.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Kino topilmadi');

    try {
      await this.prisma.movie.delete({ where: { id } });
      return { message: 'Kino muvaffaqiyatli ochirildi' };
    } catch (err) {
      this.asBadRequest(err, 'Kino ochirishda xatolik');
    }
  }

  async incrementViewCount(id: string) {
    return this.prisma.movie.update({ where: { id }, data: { view_count: { increment: 1 } } });
  }
}

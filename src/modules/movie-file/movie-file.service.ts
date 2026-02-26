import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { CreateMovieFileDto, UpdateMovieFileDto } from './dto/create.movie-file.dto';

@Injectable()
export class MovieFileService {
  constructor(private prisma: PrismaService) {}

  private slugify(text: string) {
    return text
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private isUuid(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  private async resolveMovieId(movieIdOrSlug: string, dto: any): Promise<string> {
    const candidates = [
      movieIdOrSlug,
      dto?.movie_id,
      dto?.slug,
      dto?.movieSlug,
      dto?.title,
    ]
      .map((v) => {
        if (typeof v !== 'string') return '';
        const cleaned = decodeURIComponent(v).trim().replace(/^["']|["']$/g, '');
        return cleaned;
      })
      .filter(Boolean);

    if (!candidates.length) {
      throw new BadRequestException("movieId (yoki movie_id/slug/title) yuborilishi shart");
    }

    for (const candidate of [...new Set(candidates)]) {
      const lower = candidate.toLowerCase();
      const slug = this.slugify(candidate);
      const movie = await this.prisma.movie.findFirst({
        where: {
          OR: [
            ...(this.isUuid(candidate) ? [{ id: candidate }] : []),
            { slug: lower },
            { slug },
            { slug: { contains: lower, mode: 'insensitive' } },
            { title: { equals: candidate, mode: 'insensitive' } },
            { title: { contains: candidate, mode: 'insensitive' } },
          ],
        },
        select: { id: true },
      });

      if (movie) return movie.id;
    }

    throw new NotFoundException('Kino topilmadi');
  }

  async create(dto: CreateMovieFileDto, currentUser: any, file?: Express.Multer.File) {
    if (!['admin', 'superadmin'].includes(currentUser.role)) {
      throw new ForbiddenException('Faqat admin yoki superadmin kino faylini qo\'shishi mumkin');
    }
    const movieId = await this.resolveMovieId(dto.movieId ?? dto.title ?? '', dto as any);

    if (!file) {
      throw new BadRequestException("file yuborilishi shart");
    }

    return this.prisma.movieFile.create({
      data: {
        movie_id: movieId,
        file_url: `/uploads/videos/${file.filename}`,
        quality: dto.quality,
        language: dto.language,
      },
    });
  }

  async findOne(id: string) {
    const file = await this.prisma.movieFile.findUnique({
      where: { id },
      include: { movie: { select: { title: true, slug: true } } },
    });

    if (!file) {
      throw new NotFoundException('Kino fayli topilmadi');
    }

    return file;
  }

  async update(id: string, dto: UpdateMovieFileDto, currentUser: any, file?: Express.Multer.File) {
    if (!['admin', 'superadmin'].includes(currentUser.role)) {
      throw new ForbiddenException('Faqat admin yoki superadmin kino faylini yangilashi mumkin');
    }

    const movieFile = await this.prisma.movieFile.findUnique({ where: { id } });

    if (!movieFile) {
      throw new NotFoundException('Kino fayli topilmadi');
    }

    const uploadedFileUrl = file ? `/uploads/videos/${file.filename}` : undefined;

    return this.prisma.movieFile.update({
      where: { id },
      data: {
        ...(uploadedFileUrl ? { file_url: uploadedFileUrl } : {}),
        quality: dto.quality,
        language: dto.language,
      },
    });
  }

  async remove(id: string, currentUser: any) {
    if (!['admin', 'superadmin'].includes(currentUser.role)) {
      throw new ForbiddenException('Faqat admin yoki superadmin kino faylini ochirishi mumkin');
    }

    const file = await this.prisma.movieFile.findUnique({ where: { id } });

    if (!file) {
      throw new NotFoundException('Kino fayli topilmadi');
    }

    await this.prisma.movieFile.delete({ where: { id } });

    return { message: 'Kino fayli muvaffaqiyatli ochirildi' };
  }
}

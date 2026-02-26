import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';

@Injectable()
export class WatchHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async save(userId: string, movieId: string, duration = 0, percent = 0) {
    const existing = await this.prisma.watchHistory.findFirst({
      where: { user_id: userId, movie_id: movieId },
      select: { id: true },
    });

    const data = {
      watched_duration: duration,
      watched_percentage: percent,
      last_watched: new Date(),
    };

    if (existing) {
      return this.prisma.watchHistory.update({ where: { id: existing.id }, data });
    }

    return this.prisma.watchHistory.create({
      data: {
        user_id: userId,
        movie_id: movieId,
        ...data,
      },
    });
  }

  async getAll(userId: string) {
    return this.prisma.watchHistory.findMany({
      where: { user_id: userId },
      include: { movie: true },
      orderBy: { last_watched: 'desc' },
    });
  }
}
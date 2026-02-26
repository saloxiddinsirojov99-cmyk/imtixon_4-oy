import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { WatchHistoryService } from './watch-history.service';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';

@ApiTags('Watch History')
@Controller('watch-history')
@UseGuards(JwtAuthGuard)
export class WatchHistoryController {
  constructor(private readonly service: WatchHistoryService) {}

  private getTokenUserId(req: any): string {
    if (req?.authSource !== 'token') {
      throw new UnauthorizedException('Watch history uchun token bilan kirish kerak');
    }
    const userId = req?.user?.id ?? req?.user?.sub;
    if (!userId) throw new UnauthorizedException('Token ichida user id topilmadi');
    return String(userId);
  }

  @Post(':movieId')
  save(
    @Param('movieId') movieId: string,
    @Body('duration', ParseIntPipe) duration: number = 0,
    @Body('percent', ParseIntPipe) percent: number = 0,
    @Req() req: any,
  ) {
    return this.service.save(this.getTokenUserId(req), movieId, duration, percent);
  }

  @Get()
  getAll(@Req() req: any) {
    return this.service.getAll(this.getTokenUserId(req));
  }
}

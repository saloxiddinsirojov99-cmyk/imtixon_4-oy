import { Controller, Post, Get, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { FavoriteService } from './favorite.service';
import { CreateFavoriteDto } from './dto/create.favorite.dto';

@ApiTags('Favorites')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  private getUserId(req: any): string {
    return req?.user?.id ?? req?.user?.sub;
  }

  @Post()
  @ApiOperation({ summary: 'superadmin/admin/users' })
  addToFavorites(@Req() req: any, @Body() dto: CreateFavoriteDto) {
    return this.favoriteService.addToFavorites(this.getUserId(req), dto);
  }

  @Get()
  @ApiOperation({ summary: 'superadmin/admin/users' })
  getFavorites(@Req() req: any) {
    return this.favoriteService.getUserFavorites(this.getUserId(req));
  }

  @Get('me')
  getMyFavorites(@Req() req: any) {
    return this.favoriteService.getUserFavorites(this.getUserId(req));
  }

  @Delete(':movieId')
  @ApiOperation({ summary: 'superadmin/admin/users' })
  removeFromFavorites(@Param('movieId') movieId: string, @Req() req: any) {
    return this.favoriteService.removeFromFavorites(this.getUserId(req), movieId);
  }

  @Get('check/:movieId')
  @ApiOperation({ summary: 'superadmin/admin/users' })
  isFavorite(@Param('movieId') movieId: string, @Req() req: any) {
    return this.favoriteService.isFavorite(this.getUserId(req), movieId);
  }
}

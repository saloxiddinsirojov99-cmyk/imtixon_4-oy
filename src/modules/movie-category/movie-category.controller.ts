import { Controller, Post, Body, Get, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { MovieCategoryService } from './movie-category.service';
import { CreateMovieCategoryDto } from './dto/create.movie-category.dto';

@ApiTags('Movie Categories')
@Controller('movie-categories')
export class MovieCategoryController {
  constructor(private readonly movieCategoryService: MovieCategoryService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'superadmin/admin' })
  create(@Body() payload: CreateMovieCategoryDto, @Req() req: any) {
    return this.movieCategoryService.create(payload, req.user);
  }

  @Get('movie/:movieId')
  findByMovie(@Param('movieId') movieId: string) {
    return this.movieCategoryService.findByMovie(movieId);
  }

  @Get('category/:categoryId')
  findByCategory(@Param('categoryId') categoryId: string) {
    return this.movieCategoryService.findByCategory(categoryId);
  }

  @Delete()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'superadmin/admin' })
  remove(@Body() payload: CreateMovieCategoryDto, @Req() req: any) {
    return this.movieCategoryService.remove(payload, req.user);
  }
}
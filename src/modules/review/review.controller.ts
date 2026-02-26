import { Controller, Get, Post, Body, Patch, Delete, Param, UseGuards, Req, Put } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { ReviewService } from './review.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/create.review.dto';

@ApiTags('Reviews')
@Controller('reviews')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @ApiOperation({ summary: 'superadmin/admin/user' })
    create(@Req() req: any, @Body() dto: CreateReviewDto) {
      return this.reviewService.create(req.user.id, dto);
  }

  @Get('movie/:movieId')
  @ApiOperation({ summary: 'superadmin/admin/user' })
  getByMovie(@Param('movieId') movieId: string) {
    return this.reviewService.findByMovie(movieId);
  }

  @Get('me')
  @ApiOperation({ summary: 'superadmin/admin/user' })
  getMyReviews(@Req() req: any) {
    return this.reviewService.findByUser(req.user.id);
  }

  @Get('user')
  @ApiOperation({ summary: 'superadmin/admin/user' })
  getMyReviewsLegacy(@Req() req: any) {
    return this.reviewService.findByUser(req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'superadmin/admin/user' })
  update(@Param('id') id: string, @Body() dto: UpdateReviewDto, @Req() req: any) {
    return this.reviewService.update(id, dto, req.user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'superadmin/admin/user' })
  remove(@Param('id') id: string, @Req() req: any) {
    return this.reviewService.remove(id, req.user);
  }
}

import {
  Controller,
  Post,
  Get,
  Param,
  Put,
  Delete,
  Body,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  UnauthorizedException,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { MoviesService } from './movie.service';
import { CreateMovieDto, UpdateMovieDto } from './dto/create.movie.dto';
import { Role } from '@prisma/client';
import { Request } from 'express';

@ApiTags('Movies')
@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.admin, Role.superadmin)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('poster'))
  @ApiOperation({ summary: 'admin/superadmin' })
  async create(
    @UploadedFile() poster: Express.Multer.File,
    @Body() dto: CreateMovieDto,
    @Req() req: Request & { user?: { id: string } },
  ) {
    const userId = req.user?.id;
    if (!userId) throw new UnauthorizedException('Unauthorized');
    return this.moviesService.create(dto, poster, userId);
  }

  @Get()
  @ApiOperation({ summary: 'superadmin/admin/user' })
  findAll() {
    return this.moviesService.findAll();
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: 'superadmin/admin/user' })
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.moviesService.findOne(idOrSlug);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.admin, Role.superadmin)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('poster'))
  @ApiOperation({ summary: 'admin/superadmin' })
  async update(
    @Param('id') id: string,
    @UploadedFile() poster: Express.Multer.File,
    @Body() dto: UpdateMovieDto,
    @Req() req: Request & { user?: { id: string; role: any } },
  ) {
    const user = req.user;
    if (!user) throw new UnauthorizedException('Unauthorized');
    return this.moviesService.update(id, dto, poster);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.superadmin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'superadmin' })
  async remove(@Param('id') id: string, @Req() req) {
    return this.moviesService.remove(id, req.user);
  }

  @Post(':id/view')
  incrementView(@Param('id') id: string) {
    return this.moviesService.incrementViewCount(id);
  }
}

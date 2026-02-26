import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  UseGuards,
  Req,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { MovieFileService } from './movie-file.service';
import { CreateMovieFileDto, UpdateMovieFileDto } from './dto/create.movie-file.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

const movieFileMulterOptions = {
  storage: diskStorage({
    destination: (req, file, cb) => {
      const dest = join(process.cwd(), 'uploads', 'videos');
      if (!existsSync(dest)) mkdirSync(dest, { recursive: true });
      cb(null, dest);
    },
    filename: (req, file, callback) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
    },
  }),
};

@ApiTags('Movie Files')
@Controller('movie-files')
export class MovieFileController {
  constructor(private readonly movieFileService: MovieFileService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', movieFileMulterOptions))
  @ApiOperation({ summary: 'superadmin/admin' })
  create(
    @Body() dto: CreateMovieFileDto,
    @Req() req: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.movieFileService.create(dto, req.user, file);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.movieFileService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', movieFileMulterOptions))
  @ApiOperation({ summary: 'superadmin/admin' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMovieFileDto,
    @Req() req: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.movieFileService.update(id, dto, req.user, file);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'superadmin' })
  remove(@Param('id') id: string, @Req() req: any) {
    return this.movieFileService.remove(id, req.user);
  }
}

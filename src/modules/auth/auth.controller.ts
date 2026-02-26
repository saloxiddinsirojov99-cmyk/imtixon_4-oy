import { Controller, Post, Body, UploadedFile, UseInterceptors, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ApiTags, ApiOperation, ApiBody, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';
import { RegisterDto } from './dto/register.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerOptions } from 'src/common/interceptors/multer-options';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'superadmin/admin' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('avatar', multerOptions))
  @ApiBody({
    type: RegisterDto,
  })
  async register(@Body() dto: RegisterDto, @UploadedFile() avatar?: Express.Multer.File) {
    return this.authService.register(dto, avatar);
  }

  @Post('register-admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'superadmin' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('avatar', multerOptions))
  @ApiBody({
    type: RegisterDto,
  })
  async registerAdmin(@Body() dto: RegisterDto, @UploadedFile() avatar?: Express.Multer.File) {
    return this.authService.registerAdmin(dto, avatar);
  }

  @Post('login')
  @ApiOperation({ summary: 'superadmin/admin/users' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }
}

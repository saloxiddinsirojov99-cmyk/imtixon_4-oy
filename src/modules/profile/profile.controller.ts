import { Controller, Get, Post, Patch, Body, UseGuards, Req, Put } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { ProfileService } from './profile.service';
import { CreateProfileDto, UpdateProfileDto } from './dto/create.profile.dto';

@ApiTags('Profile')
@Controller('profile')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  @ApiOperation({ summary: 'superadmin/admin/user' })
  create(@Req() req: any, @Body() dto: CreateProfileDto) {
    return this.profileService.create(req.user.id, dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('superadmin', 'admin')
  @ApiOperation({ summary: 'superadmin/admin' })
  findAll() {
    return this.profileService.findAll();
  }

  @Get('me')
  findMyProfile(@Req() req: any) {
    return this.profileService.findOne(req.user.id);
  }

  @Put()
  @ApiOperation({ summary: 'superadmin/admin/user' })
  update(@Req() req: any, @Body() dto: UpdateProfileDto) {
    return this.profileService.update(req.user.id, dto);
  }
}

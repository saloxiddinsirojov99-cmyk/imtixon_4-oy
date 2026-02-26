import { Controller, Post, Body, Req, UseGuards, Get, Param, Put, Delete } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserSubscriptionService } from './user-subscription.service';
import { CreateUserSubscriptionDto, UpdateUserSubscriptionDto } from './dto/create.user-subscription.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { Role } from '@prisma/client';

@ApiTags('User Subscriptions')
@ApiBearerAuth()
@Controller('subscription/users')
@UseGuards(JwtAuthGuard)
export class UserSubscriptionController {
  constructor(private readonly service: UserSubscriptionService) {}

  @Post('purchase')
  @ApiOperation({ summary: 'superadmin/admin/user' }) 
  async purchase(@Req() req, @Body() dto: CreateUserSubscriptionDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'superadmin/admin' })
  async getAll(@Req() req) {
    return this.service.findAllByUser(req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'superadmin/admin' })

  async update(@Param('id') id: string, @Body() dto: UpdateUserSubscriptionDto, @Req() req) {
    return this.service.update(id, dto, req.user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'superadmin' })
  async cancel(@Param('id') id: string, @Req() req) {
    return this.service.cancel(id, req.user);
  }
}

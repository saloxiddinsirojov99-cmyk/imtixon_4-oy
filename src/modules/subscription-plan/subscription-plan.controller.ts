import { Controller, Get, Post, Body, Patch, Delete, Param, UseGuards, Req, Put } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { SubscriptionPlanService } from './subscription-plan.service';
import { CreateSubscriptionPlanDto, UpdateSubscriptionPlanDto } from './dto/create.subscription-plan.dto';

@ApiTags('Subscription Plans')
@Controller('subscription-plans')
export class SubscriptionPlanController {
  constructor(private readonly subscriptionPlanService: SubscriptionPlanService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'superadmin/admin' })
  create(@Req() req: any, @Body() dto: CreateSubscriptionPlanDto) {
    return this.subscriptionPlanService.create(dto, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'superadmin/admin/user' })
  findAll() {
    return this.subscriptionPlanService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'superadmin/admin' })
  findOne(@Param('id') id: string) {
    return this.subscriptionPlanService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'superadmin/admin' })
  update(@Param('id') id: string, @Body() dto: UpdateSubscriptionPlanDto, @Req() req: any) {
    return this.subscriptionPlanService.update(id, dto, req.user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'superadmin' })
  remove(@Param('id') id: string, @Req() req: any) {
    return this.subscriptionPlanService.remove(id, req.user);
  }
}
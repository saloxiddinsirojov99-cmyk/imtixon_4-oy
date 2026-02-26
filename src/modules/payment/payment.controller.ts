import { Controller, Post, Body, Get, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt.guard';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create.payment.dto';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @ApiOperation({ summary: 'superadmin/admin' })
  async create(@Body() dto: CreatePaymentDto) {
    return this.paymentService.create(dto);
  }

  @Get('me')
  async findMine(@Req() req: any) {
    return this.paymentService.findMyPayments(req.user.id);
  }

  @Get('subscription/:subscriptionId')
  @ApiOperation({ summary: 'superadmin/admin' })
  async findBySubscription(@Param('subscriptionId') subscriptionId: string, @Req() req: any) {
    return this.paymentService.findBySubscription(subscriptionId, req.user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'superadmin/admin' })
  async findOne(@Param('id') id: string, @Req() req: any) {
    return this.paymentService.findOne(id, req.user);
  }
}

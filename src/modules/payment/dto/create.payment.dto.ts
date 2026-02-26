import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsNumber, IsString, IsOptional, IsObject } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440010' })
  @IsUUID('4')
  user_subscription_id: string;

  @ApiProperty({ example: 49.99 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'card' })
  @IsString()
  payment_method: string;

  @ApiPropertyOptional({ example: { card_number: '4242XXXXXXXX4242' } })
  @IsOptional()
  @IsObject()
  payment_details?: object;

  @ApiPropertyOptional({ example: 'pending' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ example: 'txn_123456789' })
  @IsOptional()
  external_transaction_id?: string;
}
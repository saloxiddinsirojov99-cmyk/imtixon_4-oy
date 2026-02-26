import { IsUUID, IsBoolean, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserSubscriptionDto {
  @ApiProperty({ 
    example: '550e8400-e29b-41d4-a716-446655440002', 
  })
  @IsUUID('4')
  planId: string;

  @ApiProperty({ 
    example: true, 
    default: false,
    required: false 
  })
  @IsBoolean()
  @IsOptional()
  auto_renew?: boolean = false;
}

export class UpdateUserSubscriptionDto {
  @ApiProperty({ 
    example: true,  
    default: false, 
    required: false 
  })
  @IsBoolean()
  @IsOptional()
  auto_renew?: boolean = false;

  @ApiProperty({
    example: 'active',
    required: false,
  })
  @IsString()
  @IsOptional()
  status?: string;
}
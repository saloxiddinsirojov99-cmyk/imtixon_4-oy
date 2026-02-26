import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Action' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'action' })
  @IsString()
  slug: string;

  @ApiPropertyOptional({ example: 'Tezkor harakatlar va jang sahnalari bilan tola filmlar' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Action & Adventure' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'action-adventure' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ example: 'Yangilangan tarif' })
  @IsOptional()
  @IsString()
  description?: string;
}
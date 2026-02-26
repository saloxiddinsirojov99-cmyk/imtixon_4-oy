import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class UpdateWatchHistoryDto {
  @ApiPropertyOptional({ example: 7200, description: 'Korilgan vaqt (soniyalarda)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  watched_duration?: number;

  @ApiPropertyOptional({ example: 75.5, description: 'Korilgan foiz (0-100)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  watched_percentage?: number;
}
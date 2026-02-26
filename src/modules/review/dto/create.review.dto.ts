import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, Min, Max, IsString, IsOptional } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ example: 'movie-uuid-here' })
  @IsString()
  movieId: string;

  @ApiProperty({ example: 8, description: 'Reyting 1 dan 10 gacha' })
  @IsInt()
  @Min(1)
  @Max(10)
  rating: number;

  @ApiPropertyOptional({ example: 'Juda zor film, tavsiya qilaman!' })
  @IsOptional()
  @IsString()
  comment?: string;
}

export class UpdateReviewDto {
  @ApiPropertyOptional({ example: 9 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  rating?: number;

  @ApiPropertyOptional({ example: 'Yangilangan sharh' })
  @IsOptional()
  @IsString()
  comment?: string;
}
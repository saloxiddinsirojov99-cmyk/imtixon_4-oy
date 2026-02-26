import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateMovieCategoryDto {
  @ApiProperty({ example: 'movie-uuid-here' })
  @IsString()
  movieId: string;

  @ApiProperty({ example: 'category-uuid-here' })
  @IsString()
  categoryId: string;
}

export class DeleteMovieCategoryDto {
  @ApiProperty({ example: 'movie-uuid-here' })
  @IsString()
  movieId: string;

  @ApiProperty({ example: 'category-uuid-here' })
  @IsString()
  categoryId: string;
}
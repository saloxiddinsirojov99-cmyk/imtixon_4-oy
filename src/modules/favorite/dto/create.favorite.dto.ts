import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateFavoriteDto {
  @ApiProperty({ example: 'movie-uuid-here', description: 'Movie id yoki slug', required: false })
  @IsString()
  @IsOptional()
  movieId?: string;

  @ApiProperty({ example: 'Oppenheimer', description: 'movieId berilmasa title bilan qidiradi', required: false })
  @IsString()
  @IsOptional()
  title?: string;
}

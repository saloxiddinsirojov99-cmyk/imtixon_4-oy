import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateMovieFileDto {
  @ApiPropertyOptional({ example: 'movie-uuid-here', description: 'Movie id yoki slug' })
  @IsString()
  @IsOptional()
  movieId?: string;

  @ApiPropertyOptional({ example: 'Oppenheimer', description: 'movieId yuborilmasa title orqali qidiriladi' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ type: 'string', format: 'binary', description: 'Movie video file' })
  @IsOptional()
  file?: any;

  @ApiProperty({ example: '1080p' })
  @IsString()
  @IsNotEmpty()
  quality: string;

  @ApiProperty({ example: 'uz', default: 'uz' })
  @IsString()
  language?: string = 'uz';
}

export class UpdateMovieFileDto {
  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Movie video file' })
  @IsOptional()
  file?: any;

  @ApiPropertyOptional({ example: '4K' })
  @IsString()
  quality?: string;

  @ApiPropertyOptional({ example: 'uz' })
  @IsString()
  language?: string;
}

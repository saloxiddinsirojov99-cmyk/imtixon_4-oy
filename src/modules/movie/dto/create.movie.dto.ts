import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsInt, IsArray, IsNumber, IsIn } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class CreateMovieDto {
  @ApiProperty({ example: 'Oppenheimer' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Epik film haqida...' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 2023 })
  @Type(() => Number)
  @IsInt()
  release_year: number;

  @ApiProperty({ example: 180 })
  @Type(() => Number)
  @IsInt()
  duration_minutes: number;

  @ApiPropertyOptional({ enum: ['free', 'premium'], example: 'premium' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsIn(['free', 'premium'], { message: "subscription_type faqat free yoki premium bo'lishi kerak" })
  @IsOptional()
  subscription_type?: string;

  @ApiProperty({ type: 'array', items: { type: 'string' }, example: ['uuid1', 'uuid2'] })
  @Transform(({ value }) => {
    if (value == null) return value;
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
      return value.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
    return value;
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  category_ids?: string[];

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Movie poster fayli' })
  @IsOptional()
  poster?: any;
}

export class UpdateMovieDto {
  @ApiPropertyOptional({ example: 'Yangi Sarlavha' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ example: 'yangi-sarlavha' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({ example: 'Yangilangan tarif' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 2024 })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  release_year?: number;

  @ApiPropertyOptional({ example: 142 })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  duration_minutes?: number;

  @ApiPropertyOptional({ example: 'https://example.com/poster.jpg' })
  @IsString()
  @IsOptional()
  poster_url?: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Movie poster fayli (only used with multipart)' })
  @IsOptional()
  poster?: any;

  @ApiPropertyOptional({ example: 8.7 })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  rating?: number;

  @ApiPropertyOptional({ enum: ['free', 'premium'], example: 'free' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsIn(['free', 'premium'], { message: "subscription_type faqat free yoki premium bo'lishi kerak" })
  @IsOptional()
  subscription_type?: string;

  @ApiPropertyOptional({ type: 'array', items: { type: 'string' }, example: ['uuid1', 'uuid2'] })
  @Transform(({ value }) => {
    if (value == null) return value;
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
      return value.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
    return value;
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  category_ids?: string[];
}

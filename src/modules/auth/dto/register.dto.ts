import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength, IsOptional } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'alijon123' })
  @IsString()
  @IsNotEmpty({ message: 'Username majburiy' })
  @MaxLength(50, { message: 'Username 50 ta belgidan oshmasligi kerak' })
  username: string;

  @ApiProperty({ example: 'alijon@gmail.com' })
  @IsEmail({}, { message: 'Notogri email formati' })
  @IsNotEmpty({ message: 'Email majburiy' })
  email: string;

  @ApiProperty({ example: 'Secret123!' })
  @IsString()
  @IsNotEmpty({ message: 'Parol majburiy' })
  @MinLength(8, { message: 'Parol kamida 8 ta belgidan iborat bolishi kerak' })
  password: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Avatar rasm fayli' })
  @IsOptional()
  avatar?: any;
}

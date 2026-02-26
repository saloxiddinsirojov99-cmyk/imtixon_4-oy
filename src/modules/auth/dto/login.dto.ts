import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'saloxiddinsirojov99@gmail.com' })
  @IsEmail({}, { message: 'Notogri email formati' })
  @IsNotEmpty({ message: 'Email majburiy' })
  email: string;

  @ApiProperty({ example: 'shaftoli' })
  @IsString()
  @IsNotEmpty({ message: 'Parol majburiy' })
  @MinLength(8, { message: 'Parol kamida 8 ta belgidan iborat bolishi kerak' })
  password: string;
}
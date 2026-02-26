import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class UpdateAvatarDto {
  @ApiProperty({
    example: 5,
    description: 'Avatar qo\'yiladigan foydalanuvchi ID si',
  })
  @IsInt()
  @IsPositive()
  userId: number;
}
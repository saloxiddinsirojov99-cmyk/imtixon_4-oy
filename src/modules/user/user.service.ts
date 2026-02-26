import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatar_url: true,
        created_at: true,
      },
      orderBy: { username: 'asc' },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatar_url: true,
        created_at: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`ID ${id} topilmadi`);
    }

    return user;
  }

  async findMe(userId: string) {
    return this.findOne(userId);
  }

  async update(id: string, dto: UpdateUserDto, currentUser: any, file?: Express.Multer.File) {
    const existing = await this.prisma.user.findUnique({ where: { id } });

    if (!existing) {
      throw new NotFoundException(`ID ${id} topilmadi`);
    }

    if (dto.role && currentUser.role !== 'superadmin') {
      throw new ForbiddenException('Faqat superadmin role o\'zgartira oladi');
    }

    let hashedPassword: string | undefined;
    if (dto.password) {
      hashedPassword = await bcrypt.hash(dto.password, 10);
    }

    const data: any = {
      username: dto.username,
      email: dto.email,
      role: dto.role as any,
      password_hash: hashedPassword,
    };

    if (file) {
      const fileName = file.filename;
      data.avatar_url = `/uploads/avatars/${fileName}`;
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatar_url: true,
        created_at: true,
      },
    });
  }

  async updateMe(userId: string, dto: UpdateUserDto, file?: Express.Multer.File) {
    if (dto.role) {
      throw new BadRequestException("Role'ni me endpoint orqali ozgartirib bolmaydi");
    }

    return this.update(userId, { ...dto, role: undefined }, { role: 'user' }, file);
  }

  async remove(id: string, currentUser: any) {
    if (currentUser.role !== 'superadmin') {
      throw new ForbiddenException('Faqat superadmin o\'chira oladi');
    }

    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`ID ${id} topilmadi`);
    }

    await this.prisma.user.delete({ where: { id } });

    return { message: `Foydalanuvchi (ID: ${id}) o'chirildi` };
  }

  async updateAvatar(userId: string, file: Express.Multer.File) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`ID ${userId} dagi foydalanuvchi topilmadi`);
    }

    const fileName = file.filename;
    const filePath = `/uploads/avatars/${fileName}`;
    const fullUrl = filePath;

    await this.prisma.user.update({
      where: { id: userId },
      data: { avatar_url: fullUrl },
    });

    return {
      message: 'Avatar muvaffaqiyatli yuklandi',
      avatar_url: fullUrl,
      userId,
    };
  }
}

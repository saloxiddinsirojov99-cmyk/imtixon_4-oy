import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/core/database/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  private async registerByRole(
    dto: RegisterDto,
    role: 'user' | 'admin',
    avatar?: Express.Multer.File,
  ) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const username = dto.username.trim();

    
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          { username },
        ],
      },
    });

    if (existing) {
      if (existing.email === normalizedEmail) {
        throw new ConflictException('Bu email allaqachon mavjud');
      }
      if (existing.username === username) {
        throw new ConflictException('Bu username allaqachon mavjud');
      }
      throw new ConflictException('Foydalanuvchi allaqachon mavjud');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    try {
      const user = await this.prisma.user.create({
        data: {
          username,
          email: normalizedEmail,
          password_hash: hashedPassword,
          role,
          avatar_url: avatar ? `/uploads/avatars/${avatar.filename}` : null,
        },
      });

      const payload = { sub: user.id, role: user.role };
      const access_token = this.jwtService.sign(payload);

      return {
        access_token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          created_at: user.created_at,
        },
      };
    } catch (err: any) {
      if (err?.code === 'P2002' || err?.meta?.cause?.originalCode === '23505') {
        throw new ConflictException('Unique constraint failed (email or username already exists)');
      }
      throw err;
    }
  }

  async register(dto: RegisterDto, avatar?: Express.Multer.File) {
    return this.registerByRole(dto, 'user', avatar);
  }

  async registerAdmin(dto: RegisterDto, avatar?: Express.Multer.File) {
    return this.registerByRole(dto, 'admin', avatar);
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) throw new UnauthorizedException('Email yoki parol xato');

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) throw new UnauthorizedException('Email yoki parol xato');

    const payload = { sub: user.id, role: user.role };
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    };
  }
}

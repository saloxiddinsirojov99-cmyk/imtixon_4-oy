import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  private getHeaderUserId(request: any): string | null {
    const raw =
      request.headers?.['x-user-id'] ||
      request.headers?.['x-userid'] ||
      request.headers?.['user-id'] ||
      request.headers?.['user_id'] ||
      request.headers?.userId ||
      request.headers?.userid ||
      request.headers?.id ||
      request.body?.userId ||
      request.body?.user_id ||
      request.body?.id ||
      request.query?.userId ||
      request.query?.user_id ||
      request.query?.id ||
      request.params?.id ||
      request.params?.userId ||
      request.params?.user_id;
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (!value) return null;
    return String(value).trim() || null;
  }

  private getTokenFromRawCookie(cookieHeader?: string): string | null {
    if (!cookieHeader) return null;
    const parts = cookieHeader.split(';').map((p) => p.trim());
    for (const part of parts) {
      const [key, ...rest] = part.split('=');
      if (!key || !rest.length) continue;
      if (key === 'auth_token' || key === 'access_token' || key === 'token') {
        return decodeURIComponent(rest.join('='));
      }
    }
    return null;
  }

  private extractToken(request: any): string | null {
    const rawCookieToken = this.getTokenFromRawCookie(request.headers?.cookie);

    let raw: any =
      request.headers?.authorization ||
      request.headers?.Authorization ||
      request.headers?.['access-token'] ||
      request.headers?.['access_token'] ||
      request.headers?.['x-access-token'] ||
      request.headers?.token ||
      request.headers?.['x-token'] ||
      request.cookies?.auth_token ||
      request.cookies?.access_token ||
      rawCookieToken ||
      request.query?.token;

    // For beginner/frontend convenience: also allow token in JSON body.
    if (!raw) {
      raw = request.body?.token || request.body?.access_token;
    }

    if (Array.isArray(raw)) raw = raw[0];
    if (!raw || typeof raw !== 'string') return null;

    const value = raw.trim();
    if (!value) return null;

    // Accept: "Bearer xxx", "bearer xxx", or raw token.
    const bearer = value.match(/^bearer\s+(.+)$/i);
    return bearer ? bearer[1].trim() : value;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // CORS preflight requests should pass without auth.
    if (request.method === 'OPTIONS') {
      return true;
    }

    const token = this.extractToken(request);
    if (token) {
      try {
        const payload = await this.jwtService.verifyAsync(token);
        const userId = payload?.sub ?? payload?.id ?? payload?.userId;
        if (!userId) {
          throw new UnauthorizedException('Token ichida user id topilmadi');
        }
        request.user = { id: String(userId), sub: String(userId), role: payload.role };
        request.authSource = 'token';
        return true;
      } catch {
        throw new UnauthorizedException('Token notogri yoki muddati tugagan');
      }
    }

    // Fallback for modules that still send user id without token.
    const headerUserId = this.getHeaderUserId(request);
    if (headerUserId) {
      request.user = { id: headerUserId, sub: headerUserId, role: 'user' };
      request.authSource = 'header-id';
      return true;
    }

    throw new UnauthorizedException(
      'Authorization token topilmadi. Headerga Bearer token yuboring.',
    );
  }
}

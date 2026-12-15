import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service.js';
import { JwtPayload } from '../auth.service.js';

/**
 * JwtStrategy - memvalidasi JWT yang dikirim client pada
 * header "Authorization: Bearer <token>".
 *
 * passport-jwt otomatis:
 *  1. Mengekstrak token dari header Authorization (scheme Bearer)
 *  2. Memverifikasi signature memakai JWT_SECRET
 *  3. Mengecek masa berlaku (exp) -> token kedaluwarsa = ditolak
 *  4. Memanggil validate() dengan payload yang sudah terverifikasi
 *
 * Kalau validate() return null/throw -> 401 Unauthorized.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly prisma: PrismaService,
    configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') ??
        'fallback-dev-secret-jangan-dipakai-di-production',
    });
  }

  // Payload hasil decode JWT. return dari method ini disimpan di request.user
  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, nama: true, email: true, role: true },
    });

    if (!user) {
      throw new UnauthorizedException('User pemilik token sudah tidak ada.');
    }

    return user;
  }
}

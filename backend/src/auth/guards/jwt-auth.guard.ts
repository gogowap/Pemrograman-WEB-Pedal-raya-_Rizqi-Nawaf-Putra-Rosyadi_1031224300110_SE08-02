import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard - Guard untuk memproteksi endpoint privat.
 *
 * Cara pakai: @UseGuards(JwtAuthGuard) pada route atau controller.
 * Request tanpa header "Authorization: Bearer <token>" atau dengan
 * token tidak valid/kedaluwarsa akan otomatis ditolak dengan 401.
 *
 * Extends AuthGuard('jwt') yang menjalankan JwtStrategy (passport-jwt).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // Override agar response error 401 punya pesan yang seragam
  handleRequest<TUser>(err: Error | null, user: TUser, info: Error | null): TUser {
    if (err || !user) {
      const reason =
        info?.name === 'TokenExpiredError'
          ? 'Token sudah kedaluwarsa. Silakan login ulang.'
          : info?.name === 'JsonWebTokenError'
            ? 'Token tidak valid.'
            : 'Token tidak ditemukan. Sertakan header: Authorization: Bearer <token>';

      throw new UnauthorizedException(reason);
    }
    return user;
  }

  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
}

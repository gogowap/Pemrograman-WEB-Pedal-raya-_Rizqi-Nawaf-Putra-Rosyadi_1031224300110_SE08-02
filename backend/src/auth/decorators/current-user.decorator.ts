import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthenticatedUser {
  id: string;
  nama: string;
  email: string;
  role: string;
}

/**
 * @CurrentUser() - mengambil data user yang sudah terautentikasi
 * dari request (hasil validate() di JwtStrategy).
 *
 * Contoh: create(@Body() dto, @CurrentUser() user: AuthenticatedUser)
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthenticatedUser }>();
    return request.user;
  },
);

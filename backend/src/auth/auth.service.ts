import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

/**
 * Jumlah salt round bcrypt.
 * Makin besar -> makin lambat di-hash -> makin tahan brute-force.
 * 10 adalah default industri yang seimbang (≈100ms per hash).
 */
const BCRYPT_SALT_ROUNDS = 10;

export interface JwtPayload {
  sub: string; // subject = user id
  email: string;
  role: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * REGISTER - hash password dengan bcrypt sebelum disimpan.
   * Password plaintext TIDAK PERNAH masuk ke database.
   */
  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException(
        `Email "${email}" sudah terdaftar. Gunakan email lain atau login.`,
      );
    }

    // ============================================================
    // bcrypt.hash() menghasilkan string acak (salt + hash), contoh:
    //   $2b$10$N9qo8uLO.../XsaQn3sZ0i -> 60 karakter, tidak bisa
    //   dikembalikan ke plaintext (one-way hashing + salt per user).
    // ============================================================
    const hashedPassword = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);

    const user = await this.prisma.user.create({
      data: {
        nama: dto.nama.trim(),
        email,
        password: hashedPassword,
      },
      // Jangan pernah kembalikan field password ke client
      select: { id: true, nama: true, email: true, role: true, createdAt: true },
    });

    return {
      message: 'Registrasi berhasil. Password tersimpan dalam bentuk hash.',
      user,
    };
  }

  /**
   * LOGIN - verifikasi password dengan bcrypt.compare().
   * Jika cocok, terbitkan accessToken (JWT) yang ditandatangani JWT_SECRET.
   */
  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();

    const user = await this.prisma.user.findUnique({ where: { email } });
    // Pesan error dibuat generik supaya tidak membocorkan email mana yang terdaftar
    if (!user) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    // bcrypt.compare() mengambil salt dari hash di database lalu
    // meng-hash input login, kemudian membandingkan hasilnya.
    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      message: 'Login berhasil.',
      accessToken,
      tokenType: 'Bearer',
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    };
  }

  /**
   * PROFILE - data user yang sedang login (dari payload JWT).
   */
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, nama: true, email: true, role: true, createdAt: true },
    });

    if (!user) {
      throw new UnauthorizedException('User tidak ditemukan.');
    }

    return user;
  }
}

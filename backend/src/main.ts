import 'dotenv/config';
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // ============================================================
  // KEAMANAN DASAR: HELMET (Security Headers)
  // ============================================================
  // Helmet memasang HTTP security header secara otomatis, antara lain:
  //   X-Content-Type-Options: nosniff
  //   X-Frame-Options: SAMEORIGIN
  //   Strict-Transport-Security
  //   Content-Security-Policy
  //   X-DNS-Prefetch-Control: off
  // Header ini memitigasi serangan XSS, clickjacking, dan MIME-sniffing.
  app.use(helmet());

  // Aktifkan CORS agar frontend Vite React (localhost:5173) bisa mengakses backend
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Aktifkan ValidationPipe secara global (Instruksi Bab 9 butir 5)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`PedalRaya Backend berjalan di: http://localhost:${port}`);
  console.log(`Endpoint Routes: http://localhost:${port}/routes`);
}
await bootstrap();

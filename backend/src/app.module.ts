import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { RoutesModule } from './routes/routes.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AiModule } from './ai/ai.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Membaca konfigurasi dari file .env (DATABASE_URL, JWT_SECRET, dll)
    ConfigModule.forRoot({ isGlobal: true }),
    // Rate limiting global: maksimal 100 request per 60 detik per IP.
    // Endpoint login memperketat lagi menjadi 5 request per 60 detik.
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    PrismaModule,
    AuthModule,
    RoutesModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // ThrottlerGuard dipasang secara global untuk semua route
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}

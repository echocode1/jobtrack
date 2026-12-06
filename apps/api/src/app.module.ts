import { AccountModule } from './account/account';
import { RemindersModule } from './reminders/reminders';
import { ApplicationsModule } from './applications/applications.module';
import { ContactsModule } from './contacts/contacts';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { validateEnv } from './config/env.validation';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // 100 requests per minute per IP overall. Sensitive routes get a stricter @Throttle() later.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    PrismaModule,
    HealthModule,
    AuthModule,
    ApplicationsModule,
    RemindersModule,
    ContactsModule,
    AccountModule,
    // Add feature modules here, one folder per domain (auth, applications, ...)
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}

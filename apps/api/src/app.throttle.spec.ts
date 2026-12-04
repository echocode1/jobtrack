import { Controller, Get, type INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import type { AddressInfo } from 'node:net';
import { PrismaService } from './prisma/prisma.service';
import { HealthController } from './health/health.controller';
import { HealthService } from './health/health.service';

@Controller('ping')
class PingController {
  @Get()
  ping() {
    return { pong: true };
  }
}

describe('Rate limiting wiring', () => {
  let app: INestApplication;
  let base: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 2 }])],
      controllers: [PingController, HealthController],
      providers: [
        HealthService,
        { provide: PrismaService, useValue: { $queryRaw: jest.fn() } },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0);
    base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  it('blocks a normal route after the limit', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 3; i++) statuses.push((await fetch(`${base}/ping`)).status);
    expect(statuses).toEqual([200, 200, 429]);
  });

  it('never throttles /health, so the keep-alive ping is always answered', async () => {
    for (let i = 0; i < 6; i++) {
      expect((await fetch(`${base}/health`)).status).toBe(200);
    }
  });
});

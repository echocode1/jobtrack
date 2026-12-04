import { ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  const queryRaw = jest.fn();
  let controller: HealthController;

  beforeEach(async () => {
    queryRaw.mockReset();
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService, { provide: PrismaService, useValue: { $queryRaw: queryRaw } }],
    }).compile();
    controller = moduleRef.get(HealthController);
  });

  it('returns the demo service message without touching the database', () => {
    const result = controller.check();
    expect(result.message).toBe('This is my service');
    expect(result.status).toBe('ok');
    expect(queryRaw).not.toHaveBeenCalled();
  });

  it('reports the database as up when the query succeeds', async () => {
    queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    const result = await controller.checkDatabase();
    expect(result.database).toBe('up');
    expect(result.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it('answers 503 when the database cannot be reached', async () => {
    queryRaw.mockRejectedValue(new Error('connect ECONNREFUSED'));
    await expect(controller.checkDatabase()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});

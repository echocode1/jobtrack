import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { DbHealthStatus, HealthStatus } from '@jobtrack/types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Liveness only. Deliberately does NOT touch the database: the keep-alive pinger calls this,
   * and a database query on every ping would keep Neon awake and burn its free compute hours.
   */
  check(): HealthStatus {
    return {
      message: 'This is my service',
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  /** Readiness: proves the API can reach Postgres. Call it by hand, never from a pinger. */
  async checkDatabase(): Promise<DbHealthStatus> {
    const started = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException('Database is not reachable');
    }
    return {
      database: 'up',
      latencyMs: Date.now() - started,
      timestamp: new Date().toISOString(),
    };
  }
}

import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

/**
 * One shared Prisma client for the whole API (Rust-free client + pg driver adapter).
 * Uses the pooled DATABASE_URL. Migrations use DIRECT_URL through the Prisma CLI.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: ConfigService) {
    super({
      adapter: new PrismaPg({ connectionString: config.getOrThrow<string>('DATABASE_URL') }),
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
    } catch (error) {
      // Neon can be waking from scale-to-zero. Do not crash the boot; queries retry the connection.
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Database not reachable yet: ${reason}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}

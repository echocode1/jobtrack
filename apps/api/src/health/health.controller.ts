import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { HealthService } from './health.service';

@ApiTags('health')
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  /** Cheap, database-free liveness check. */
  @Get()
  check() {
    return this.health.check();
  }

  /** Database connectivity check. */
  @Get('db')
  checkDatabase() {
    return this.health.checkDatabase();
  }
}

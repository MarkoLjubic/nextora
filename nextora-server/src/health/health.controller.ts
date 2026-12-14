import { Public } from '@nestjs/authentication';
import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';

// AuthenticationModule guards every route by default, and a readiness probe
// carries no session. It should never be rate-limited either: probes come from
// one address, and a 429 here would read as the service being down. Every
// throttler is named, because the bare decorator skips only `default`.
@Public()
@SkipThrottle({ default: true, account: true })
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: TypeOrmHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.database.pingCheck('database').withTimeout(1500),
    ]);
  }
}

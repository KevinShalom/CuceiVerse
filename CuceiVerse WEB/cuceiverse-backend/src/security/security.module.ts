import { Global, Module } from '@nestjs/common';

import { RateLimitService } from './rate-limit.service';

/** Global para que login, SIIAU y asistente compartan los mismos contadores. */
@Global()
@Module({
  providers: [RateLimitService],
  exports: [RateLimitService],
})
export class SecurityModule {}

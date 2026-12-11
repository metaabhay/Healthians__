import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

interface RateEntry {
  count: number;
  resetAt: number;
}

/**
 * Lightweight in-memory sliding window rate limiter for sensitive endpoints.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly store = new Map<string, RateEntry>();
  private readonly windowMs = 60_000;
  private readonly maxRequests = 20;

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const key = `${ip}:${req.path || ''}`;
    const now = Date.now();

    const current = this.store.get(key);
    if (!current || current.resetAt <= now) {
      this.store.set(key, { count: 1, resetAt: now + this.windowMs });
      if (this.store.size > 1000) {
        this.cleanup(now);
      }
      return true;
    }

    if (current.count >= this.maxRequests) {
      throw new HttpException('Too many requests, please try again later', HttpStatus.TOO_MANY_REQUESTS);
    }

    current.count += 1;
    return true;
  }

  private cleanup(now: number) {
    for (const [key, entry] of this.store.entries()) {
      if (entry.resetAt <= now) {
        this.store.delete(key);
      }
    }
  }
}

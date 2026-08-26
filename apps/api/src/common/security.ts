import { Injectable, OnModuleInit } from '@nestjs/common';

/** Simple in-memory sliding-window rate limiter for auth endpoints. */
@Injectable()
export class AuthRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly windowMs = 60_000;
  private readonly max = Number(process.env.AUTH_RATE_LIMIT_PER_MIN || 30);

  allow(key: string): boolean {
    const now = Date.now();
    const arr = (this.hits.get(key) || []).filter((t) => now - t < this.windowMs);
    if (arr.length >= this.max) {
      this.hits.set(key, arr);
      return false;
    }
    arr.push(now);
    this.hits.set(key, arr);
    return true;
  }
}

export function assertSecretsConfigured() {
  const access = process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me';
  const refresh = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me';
  if (process.env.NODE_ENV === 'production') {
    if (!process.env.JWT_ACCESS_SECRET || access.length < 16) {
      throw new Error('JWT_ACCESS_SECRET must be set and at least 16 characters in production');
    }
    if (!process.env.JWT_REFRESH_SECRET || refresh.length < 16) {
      throw new Error('JWT_REFRESH_SECRET must be set and at least 16 characters in production');
    }
    if (access.includes('dev-') || refresh.includes('dev-')) {
      throw new Error('JWT secrets must not use development defaults in production');
    }
  }
}

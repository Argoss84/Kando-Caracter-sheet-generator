import { Body, Controller, Post, Req, HttpException, HttpStatus } from '@nestjs/common';
import { loginSchema } from '@kandorya/validation-schemas';
import { AuthService } from './auth.service';
import { AuthRateLimiter } from '../../../common/security';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly limiter: AuthRateLimiter,
  ) {}

  @Post('login')
  async login(@Req() req: { ip?: string; headers?: Record<string, string> }, @Body() body: unknown) {
    const key = String(req.ip || req.headers?.['x-forwarded-for'] || 'unknown');
    if (!this.limiter.allow(`login:${key}`)) {
      throw new HttpException('Too many login attempts', HttpStatus.TOO_MANY_REQUESTS);
    }
    const parsed = loginSchema.parse(body);
    return this.auth.login(parsed.email, parsed.password);
  }
}

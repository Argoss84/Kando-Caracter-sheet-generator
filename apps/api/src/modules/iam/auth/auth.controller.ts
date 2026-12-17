import {
  Body,
  Controller,
  Post,
  Req,
  HttpException,
  HttpStatus,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { loginSchema } from '@kandorya/validation-schemas';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthRateLimiter } from '../../../common/security';
import { z } from 'zod';
import { RegistrationService } from './registration.service';

const requestSchema = z
  .object({ email: z.string().trim().max(254).email().toLowerCase() })
  .strict();
const confirmSchema = z
  .object({
    token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
    displayName: z.string().trim().min(1).max(80),
    password: z
      .string()
      .min(12)
      .max(72)
      .refine((s) => Buffer.byteLength(s) <= 72),
  })
  .strict();
const passwordChange = z
  .object({
    currentPassword: z.string().min(1).max(1024),
    newPassword: confirmSchema.shape.password,
  })
  .strict()
  .refine((v) => v.currentPassword !== v.newPassword);

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly registration: RegistrationService,
    private readonly limiter: AuthRateLimiter,
  ) {}

  @Post('register')
  async register(@Req() req: { ip: string }, @Body() body: unknown) {
    if (!this.limiter.allow('register:' + req.ip)) throw new HttpException('Rate limit', 429);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException('INVALID_EMAIL');
    return this.registration.request(parsed.data.email);
  }

  @Post('confirm-email')
  async confirm(@Req() req: { ip: string }, @Body() body: unknown) {
    if (!this.limiter.allow('confirm:' + req.ip)) throw new HttpException('Rate limit', 429);
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException('INVALID_CONFIRMATION');
    const { token, displayName, password } = parsed.data;
    return this.registration.confirm(token, displayName, password);
  }

  @Post('password')
  @UseGuards(JwtAuthGuard)
  async changePassword(@Req() req: { user: { userId: string } }, @Body() body: unknown) {
    if (!this.limiter.allow('password:' + req.user.userId))
      throw new HttpException('Rate limit', 429);
    const parsed = passwordChange.safeParse(body);
    if (!parsed.success) throw new BadRequestException('INVALID_PASSWORD');
    return this.auth.changePassword(
      req.user.userId,
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );
  }

  @Post('login')
  async login(
    @Req() req: { ip?: string; headers?: Record<string, string> },
    @Body() body: unknown,
  ) {
    const key = String(req.ip || req.headers?.['x-forwarded-for'] || 'unknown');
    if (!this.limiter.allow(`login:${key}`)) {
      throw new HttpException('Too many login attempts', HttpStatus.TOO_MANY_REQUESTS);
    }
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException('Invalid credentials');
    return this.auth.login(parsed.data.email, parsed.data.password);
  }
}

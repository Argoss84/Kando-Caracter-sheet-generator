import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpException,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { AuthRateLimiter } from '../../../common/security';
import { JwtAuthGuard } from './jwt-auth.guard';
import { PrivateLarpProvider } from './private-larp.provider';
import { PrivateLarpService } from './private-larp.service';

const key = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const callback = z
  .object({ state: key, verifier: key, code: z.string().min(1).max(8192) })
  .strict();
const password = z.string().min(1).max(1024);
const link = z.object({ password, confirmation: key }).strict();
const unlink = z.object({ password }).strict();
type UserRequest = { ip: string; user: { userId: string } };

function parse<T>(schema: z.ZodType<T>, input: unknown) {
  const result = schema.safeParse(input);
  if (!result.success) throw new BadRequestException('PRIVATE_LARP_INVALID');
  return result.data;
}

@Controller('auth/private-larp')
export class PrivateLarpController {
  constructor(
    private readonly service: PrivateLarpService,
    private readonly provider: PrivateLarpProvider,
    private readonly limiter: AuthRateLimiter,
  ) {}

  private check(ip: string) {
    if (!this.limiter.allow('private-larp:' + ip)) {
      throw new HttpException('PRIVATE_LARP_LIMIT', HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  @Get('config')
  @Header('Cache-Control', 'no-store')
  config() {
    return { origin: this.provider.origin };
  }

  @Post('start')
  @Header('Cache-Control', 'no-store')
  start(@Req() req: { ip: string }) {
    this.check(req.ip);
    return this.service.start(null);
  }

  @Post('link/start')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  startLink(@Req() req: UserRequest) {
    this.check(req.ip);
    return this.service.start(req.user.userId);
  }

  @Post('login')
  @Header('Cache-Control', 'no-store')
  login(@Req() req: { ip: string }, @Body() input: unknown) {
    this.check(req.ip);
    return this.service.login(parse(callback, input));
  }

  @Post('link/verify')
  @UseGuards(JwtAuthGuard)
  @Header('Cache-Control', 'no-store')
  verify(@Req() req: UserRequest, @Body() input: unknown) {
    this.check(req.ip);
    return this.service.verify(parse(callback, input), req.user.userId);
  }

  @Post('link')
  @UseGuards(JwtAuthGuard)
  link(@Req() req: UserRequest, @Body() input: unknown) {
    this.check(req.ip);
    const { password, confirmation } = parse(link, input);
    return this.service.changeLink(req.user.userId, password, confirmation);
  }

  @Post('unlink')
  @UseGuards(JwtAuthGuard)
  unlink(@Req() req: UserRequest, @Body() input: unknown) {
    this.check(req.ip);
    return this.service.changeLink(req.user.userId, parse(unlink, input).password);
  }
}

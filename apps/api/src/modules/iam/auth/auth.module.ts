import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { DatabaseModule } from '../../../database/database.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { AuthRateLimiter } from '../../../common/security';
import { RegistrationMail } from './registration-mail';
import { RegistrationService } from './registration.service';

import { AuditModule } from '../../audit/audit.module';
import { PrivateLarpProvider } from './private-larp.provider';
import { PrivateLarpController } from './private-larp.controller';
import { PrivateLarpService } from './private-larp.service';

@Module({
  imports: [DatabaseModule, AuditModule, PassportModule, JwtModule.register({})],
  controllers: [AuthController, PrivateLarpController],
  providers: [
    AuthService,
    JwtStrategy,
    AuthRateLimiter,
    PrivateLarpProvider,
    PrivateLarpService,
    RegistrationMail,
    RegistrationService,
  ],
  exports: [AuthService],
})
export class AuthModule {}

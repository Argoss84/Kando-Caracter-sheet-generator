import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DatabaseService } from '../../../database/database.service';

export type JwtPayload = {
  sub: string;
  sessionVersion?: number;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly db: DatabaseService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
    });
  }

  async validate(payload: JwtPayload) {
    // Roles are current even when the access token predates a revocation.
    const { rows } = await this.db.query(
      `SELECT a.id AS "userId", a.email,
       ARRAY(SELECT role_code FROM iam.account_role WHERE account_id=a.id
         AND scope_type='GLOBAL' AND scope_id IS NULL) AS roles
       FROM iam.account a WHERE a.id=$1 AND a.status='ACTIVE' AND a.session_version=$2`,
      [payload.sub, payload.sessionVersion ?? 0],
    );
    if (!rows[0]) throw new UnauthorizedException();
    return rows[0];
  }
}

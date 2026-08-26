import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../../database/database.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const acc = await this.db.query<{
      id: string;
      email: string;
      password_hash: string;
      display_name: string;
    }>(
      `SELECT id, email, password_hash, display_name FROM iam.account
       WHERE lower(email) = lower($1) AND status = 'ACTIVE' LIMIT 1`,
      [email],
    );
    const row = acc.rows[0];
    if (!row?.password_hash || !(await bcrypt.compare(password, row.password_hash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const rolesRes = await this.db.query<{ role_code: string }>(
      `SELECT role_code FROM iam.account_role WHERE account_id = $1`,
      [row.id],
    );
    const roles = rolesRes.rows.map((r) => r.role_code);
    const payload = { sub: row.id, email: row.email, roles };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
      expiresIn: process.env.JWT_ACCESS_TTL || '15m',
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me',
      expiresIn: process.env.JWT_REFRESH_TTL || '7d',
    });
    return { accessToken, refreshToken, expiresIn: 900 };
  }
}

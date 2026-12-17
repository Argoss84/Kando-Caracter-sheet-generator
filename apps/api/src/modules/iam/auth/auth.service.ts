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
      session_version: number;
    }>(
      `SELECT id, email, password_hash, session_version FROM iam.account
       WHERE lower(email) = lower($1) AND status = 'ACTIVE' LIMIT 1`,
      [email],
    );
    const row = acc.rows[0];
    if (!row?.password_hash || !(await bcrypt.compare(password, row.password_hash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.issueTokens(row);
  }

  async changePassword(id: string, currentPassword: string, newPassword: string) {
    const { rows } = await this.db.query(
      "SELECT password_hash FROM iam.account WHERE id=$1 AND status='ACTIVE'",
      [id],
    );
    const old = rows[0]?.password_hash;
    if (!old || !(await bcrypt.compare(currentPassword, old))) {
      throw new UnauthorizedException('INCORRECT_PASSWORD');
    }
    const result = await this.db.query(
      `UPDATE iam.account SET password_hash=$2,session_version=session_version+1,updated_at=now()
       WHERE id=$1 AND password_hash=$3 AND status='ACTIVE' RETURNING id`,
      [id, await bcrypt.hash(newPassword, 12), old],
    );
    if (!result.rows.length) throw new UnauthorizedException();
    return { changed: true };
  }

  async issueTokens(row: { id: string; email: string; session_version: number }) {
    const rolesRes = await this.db.query<{ role_code: string }>(
      `SELECT role_code FROM iam.account_role WHERE account_id = $1 AND scope_type='GLOBAL' AND scope_id IS NULL`,
      [row.id],
    );
    const roles = rolesRes.rows.map((r) => r.role_code);
    const payload = { sub: row.id, email: row.email, roles, sessionVersion: row.session_version };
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

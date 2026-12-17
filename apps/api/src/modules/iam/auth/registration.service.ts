import { BadRequestException, Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../../database/database.service';
import { RegistrationMail } from './registration-mail';

const digest = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class RegistrationService {
  constructor(
    private readonly db: DatabaseService,
    private readonly mail: RegistrationMail,
  ) {}

  async request(email: string) {
    const token = randomBytes(32).toString('base64url');
    const hash = digest(token);
    await this.db.query('DELETE FROM iam.email_registration WHERE expires_at <= now()');
    const result = await this.db.query(
      `INSERT INTO iam.email_registration AS r (email, digest)
       SELECT $1::text, $2::text WHERE NOT EXISTS (SELECT 1 FROM iam.account WHERE lower(email)=$1)
       ON CONFLICT (email) DO UPDATE SET digest=EXCLUDED.digest,
         created_at=EXCLUDED.created_at, expires_at=EXCLUDED.expires_at
       WHERE r.created_at <= now() - interval '1 minute' RETURNING email`,
      [email, hash],
    );
    // Never return the code, or disclose whether the address already has an account.
    if (result.rows.length) {
      try {
        await this.mail.send(email, token);
      } catch (error) {
        await this.db.query('DELETE FROM iam.email_registration WHERE digest=$1', [hash]);
        throw error;
      }
    }
    return { accepted: true };
  }

  async confirm(token: string, displayName: string, password: string) {
    return this.db.transaction(async (db) => {
      const { rows } = await db.query(
        'DELETE FROM iam.email_registration WHERE digest=$1 AND expires_at>now() RETURNING email',
        [digest(token)],
      );
      if (!rows[0]) throw new BadRequestException('INVALID_CONFIRMATION');
      const hash = await bcrypt.hash(password, 12);
      const account = await db.query(
        `INSERT INTO iam.account(email,display_name,password_hash,status,email_verified_at)
         VALUES ($1,$2,$3,'ACTIVE',now()) ON CONFLICT DO NOTHING RETURNING id`,
        [rows[0].email, displayName, hash],
      );
      if (!account.rows[0]) throw new BadRequestException('INVALID_CONFIRMATION');
      await db.query("INSERT INTO iam.account_role(account_id,role_code) VALUES ($1,'PLAYER')", [
        account.rows[0].id,
      ]);
      return { confirmed: true };
    });
  }
}

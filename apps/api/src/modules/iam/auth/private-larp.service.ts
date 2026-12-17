import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../../database/database.service';
import { AuditService } from '../../audit/audit.service';
import { AuthService } from './auth.service';
import { digest, PrivateLarpProvider, randomKey } from './private-larp.provider';

type Callback = { state: string; verifier: string; code: string };

@Injectable()
export class PrivateLarpService {
  constructor(
    private readonly db: DatabaseService,
    private readonly auth: AuthService,
    private readonly audit: AuditService,
    private readonly provider: PrivateLarpProvider,
  ) {}

  async start(accountId: string | null) {
    const flow = await this.provider.start();
    await this.db.query('DELETE FROM iam.private_larp_flow WHERE expires_at <= now()');
    await this.db.query('INSERT INTO iam.private_larp_flow(digest, account_id) VALUES ($1,$2)', [
      digest(flow.state + '.' + flow.verifier),
      accountId,
    ]);
    return flow;
  }

  private async exchange({ state, verifier, code }: Callback, accountId: string | null) {
    // Atomically consume the challenge before exchanging the code, even on failure.
    const challenge = await this.db.query(
      `DELETE FROM iam.private_larp_flow
       WHERE digest=$1 AND account_id IS NOT DISTINCT FROM $2::uuid
         AND verified_subject IS NULL AND expires_at > now() RETURNING digest`,
      [digest(state + '.' + verifier), accountId],
    );
    if (!challenge.rows.length) throw new BadRequestException('PRIVATE_LARP_EXPIRED');
    return this.provider.member(code, verifier);
  }

  async login(input: Callback) {
    const { subject } = await this.exchange(input, null);
    const { rows } = await this.db.query<{ id: string; email: string; session_version: number }>(
      "SELECT id, email, session_version FROM iam.account WHERE status='ACTIVE' AND external_subject=$1",
      [subject],
    );
    // Never infer account ownership from email, including for privileged accounts.
    if (!rows[0]) throw new UnauthorizedException('PRIVATE_LARP_NOT_LINKED');
    return this.auth.issueTokens(rows[0]);
  }

  async verify(input: Callback, accountId: string) {
    const { subject, label } = await this.exchange(input, accountId);
    const confirmation = randomKey();
    await this.db.query(
      'INSERT INTO iam.private_larp_flow(digest, account_id, verified_subject) VALUES ($1,$2,$3)',
      [digest(confirmation), accountId, subject],
    );
    return { confirmation, label };
  }

  async changeLink(accountId: string, password: string, confirmation?: string) {
    return this.db.transaction(async (db) => {
      const account = (
        await db.query(
          "SELECT password_hash, external_subject FROM iam.account WHERE id=$1 AND status='ACTIVE' FOR UPDATE",
          [accountId],
        )
      ).rows[0];
      if (!account?.password_hash || !(await bcrypt.compare(password, account.password_hash))) {
        throw new UnauthorizedException('PRIVATE_LARP_PASSWORD');
      }
      let subject: string | null = null;
      if (confirmation) {
        if (account.external_subject !== null) throw new ConflictException('PRIVATE_LARP_CONFLICT');
        const verified = await db.query(
          `DELETE FROM iam.private_larp_flow WHERE digest=$1 AND account_id=$2
             AND expires_at > now() AND verified_subject IS NOT NULL RETURNING verified_subject`,
          [digest(confirmation), accountId],
        );
        if (!verified.rows[0]) throw new BadRequestException('PRIVATE_LARP_EXPIRED');
        subject = verified.rows[0].verified_subject;
      } else if (!account.external_subject?.startsWith('private-larp:')) {
        throw new ConflictException('PRIVATE_LARP_NOT_LINKED');
      }
      try {
        await db.query('UPDATE iam.account SET external_subject=$1, updated_at=now() WHERE id=$2', [
          subject,
          accountId,
        ]);
      } catch (error) {
        if ((error as { code?: string }).code === '23505')
          throw new ConflictException('PRIVATE_LARP_CONFLICT');
        throw error;
      }
      await db.query('DELETE FROM iam.private_larp_flow WHERE account_id=$1', [accountId]);
      await this.audit.record(
        {
          actorId: accountId,
          entityId: accountId,
          entityType: 'account',
          action: subject ? 'PRIVATE_LARP_LINK' : 'PRIVATE_LARP_UNLINK',
        },
        db,
      );
      return { linked: !!subject };
    });
  }
}

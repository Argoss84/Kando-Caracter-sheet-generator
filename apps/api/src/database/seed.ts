import { config } from 'dotenv';
import { resolve } from 'path';
import { Pool } from 'pg';
import { readdirSync, readFileSync } from 'fs';
import * as bcrypt from 'bcryptjs';

config({ path: resolve(__dirname, '../../../../.env') });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL missing');
  const pool = new Pool({ connectionString: url });

  const dir = resolve(__dirname, '../../../../database/seeds');
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    if (file === '002_demo_accounts.sql') continue; // handled in TS for password hash
    const sql = readFileSync(resolve(dir, file), 'utf8');
    await pool.query(sql);
    console.log('seeded', file);
  }

  const hash = await bcrypt.hash('password123', 10);
  const accounts = [
    { id: '11111111-1111-1111-1111-111111111111', email: 'player@example.com', name: 'Demo Player', role: 'PLAYER', pe: 20 },
    { id: '22222222-2222-2222-2222-222222222222', email: 'orga@example.com', name: 'Demo Orga', role: 'ORGANIZER', pe: 0 },
    { id: '33333333-3333-3333-3333-333333333333', email: 'rules@example.com', name: 'Demo Rules', role: 'RULE_ADMIN', pe: 0 },
  ];
  for (const a of accounts) {
    await pool.query(
      `INSERT INTO iam.account (id, email, display_name, password_hash, status, preferred_locale, pe_balance)
       VALUES ($1,$2,$3,$4,'ACTIVE','fr',$5)
       ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash, pe_balance = EXCLUDED.pe_balance`,
      [a.id, a.email, a.name, hash, a.pe],
    );
    await pool.query(
      `INSERT INTO iam.account_role (account_id, role_code, scope_type)
       SELECT $1, $2, 'GLOBAL'
       WHERE NOT EXISTS (
         SELECT 1 FROM iam.account_role WHERE account_id = $1 AND role_code = $2
       )`,
      [a.id, a.role],
    );
  }
  console.log('seeded demo accounts (password123)');
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

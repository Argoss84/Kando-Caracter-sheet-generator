import { config } from 'dotenv';
import { resolve } from 'path';
import { Pool } from 'pg';
import { readdirSync, readFileSync } from 'fs';

config({ path: resolve(__dirname, '../../../../.env') });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL missing');
  const pool = new Pool({ connectionString: url });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.schema_migrations (
      id text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    );
  `);
  const dir = resolve(__dirname, '../../../../database/migrations');
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    const exists = await pool.query('SELECT 1 FROM public.schema_migrations WHERE id = $1', [file]);
    if (exists.rowCount) continue;
    const sql = readFileSync(resolve(dir, file), 'utf8');
    await pool.query('BEGIN');
    try {
      await pool.query(sql);
      await pool.query('INSERT INTO public.schema_migrations (id) VALUES ($1)', [file]);
      await pool.query('COMMIT');
      console.log('applied', file);
    } catch (e) {
      await pool.query('ROLLBACK');
      throw e;
    }
  }
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

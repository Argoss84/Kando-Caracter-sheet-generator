const { Client } = require('pg');
const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const tables = require('./reference.cjs');

module.exports = async function initialize(connectionString, { updateOnly = false } = {}) {
  const db = new Client({ connectionString, connectionTimeoutMillis: 10000 });
  await db.connect();
  try {
    await db.query('BEGIN');
    await db.query('SELECT pg_advisory_xact_lock(76423561)');
    const existing = (
      await db.query("SELECT to_regclass('public.schema_migrations') AS migrations")
    ).rows[0].migrations;
    if (updateOnly && !existing) throw Error('NOT_INITIALIZED');
    const dir = join(__dirname, 'migrations');
    const files = readdirSync(dir)
      .filter((f) => f.endsWith('.sql'))
      .sort();
    if (!existing) {
      const schemas = await db.query(
        "SELECT 1 FROM pg_namespace WHERE nspname IN ('iam','rules','i18n','game','audit','academy')",
      );
      if (schemas.rows.length) throw Error('NOT_EMPTY');
      await db.query(
        'CREATE TABLE public.schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
      );
    }
    const done = (await db.query('SELECT id FROM public.schema_migrations')).rows.map((r) => r.id);
    if (existing && !done.includes('genericgn-initialized')) throw Error('DIFFERENT_DATABASE');
    for (const file of files) {
      if (done.includes(file)) continue;
      let sql = readFileSync(join(dir, file), 'utf8');
      if (file === '001_init_schemas.sql') {
        sql = sql.replace('CREATE EXTENSION IF NOT EXISTS pgcrypto;', '');
        if (!(await db.query("SELECT to_regprocedure('gen_random_uuid()') AS uuid")).rows[0].uuid) {
          // Shared PostgreSQL may have neither pgcrypto nor permission to install it.
          // Only relational IDs use this sequence. All access tokens use node:crypto.
          const salt = require('node:crypto').randomBytes(32).toString('hex');
          await db.query(`CREATE SEQUENCE public.genericgn_id;
          CREATE FUNCTION public.gen_random_uuid() RETURNS uuid LANGUAGE SQL VOLATILE AS $fn$
            SELECT overlay(overlay(md5('${salt}' || nextval('public.genericgn_id')::text)
              placing '4' from 13 for 1) placing 'a' from 17 for 1)::uuid
          $fn$`);
        }
      }
      try {
        await db.query(sql);
      } catch (e) {
        e.code = file + ' ' + e.code;
        throw e;
      }
      await db.query('INSERT INTO public.schema_migrations(id) VALUES ($1)', [file]);
    }
    if (!existing) {
      const data = JSON.parse(readFileSync(join(__dirname, 'catalog.json'), 'utf8'));
      for (const name of tables) {
        const records = JSON.parse(data[name]);
        const size = records.length;
        const meta = await db.query(
          'SELECT column_name,data_type FROM information_schema.columns WHERE table_schema=$1 AND table_name=$2 ORDER BY ordinal_position',
          name.split('.'),
        );
        const cols = meta.rows
          .map((c) => '"' + c.column_name.replaceAll('"', '""') + '"')
          .join(',');
        const args = meta.rows.map((_, i) => '$' + (i + 1)).join(',');
        for (const row of records) {
          const values = meta.rows.map((c) => {
            const val = row[c.column_name];
            return val != null && ['json', 'jsonb'].includes(c.data_type)
              ? JSON.stringify(val)
              : val;
          });
          try {
            await db.query(
              'INSERT INTO ' +
                name +
                ' (' +
                cols +
                ') VALUES (' +
                args +
                ') ON CONFLICT DO NOTHING',
              values,
            );
          } catch (e) {
            e.code = name + ' ' + e.code;
            throw e;
          }
        }
        const { rows } = await db.query('SELECT count(*)::int AS n FROM ' + name);
        if (rows[0].n !== size) throw Error('CATALOG_MISMATCH');
      }
      const checks = await db.query(
        'SELECT (SELECT count(*) FROM iam.account) AS accounts,(SELECT count(*) FROM game.character) AS sheets,(SELECT count(*) FROM rules.rule_entry) AS entries, (SELECT count(*) FROM academy.discipline) AS disciplines',
      );
      const result = checks.rows[0];
      if (+result.accounts || +result.sheets || !+result.entries || !+result.disciplines)
        throw Error('INVALID_IMPORT');
      await db.query("INSERT INTO public.schema_migrations(id) VALUES ('genericgn-initialized')");
      await db.query(
        'CREATE TABLE public.genericgn_initial_counts AS SELECT (SELECT count(*) FROM iam.account) AS accounts,(SELECT count(*) FROM game.character) AS sheets,(SELECT count(*) FROM rules.rule_entry) AS entries, (SELECT count(*) FROM academy.discipline) AS disciplines',
      );
      console.log('Initial import', result);
    }
    const report = (await db.query('SELECT * FROM public.genericgn_initial_counts')).rows[0];
    await db.query('COMMIT');
    const fs = require('node:fs');
    try {
      fs.accessSync('/usr/sbin/sendmail', fs.constants.X_OK);
      report.sendmail = true;
    } catch {
      report.sendmail = false;
    }
    report.sender = process.env.MAIL_FROM;
    fs.writeFileSync(join(__dirname, '../init-status.txt'), JSON.stringify(report), {
      mode: 0o600,
    });
  } catch (e) {
    await db.query('ROLLBACK');
    throw e;
  } finally {
    await db.end();
  }
};

const { Client } = require('pg');
const { writeFileSync } = require('node:fs');
const tables = require('./reference.cjs');
require('dotenv').config();

async function run() {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const data = {};
    for (const name of tables) {
      const rows = await db.query('SELECT row_to_json(t)::text AS doc FROM ' + name + ' AS t');
      data[name] = '[' + rows.rows.map((r) => r.doc).join(',') + ']';
      console.log(name, rows.rowCount);
    }
    await db.query('COMMIT');
    writeFileSync('.release/stage/runtime/catalog.json', JSON.stringify(data));
  } finally {
    await db.end();
  }
}
run().catch((e) => {
  console.error(e.code);
  process.exitCode = 1;
});

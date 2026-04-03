const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '.env') });

(async () => {
  const requiredTables = ['users', 'events', 'tickets', 'payments', 'validations'];
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error('DATABASE_URL is missing in backend/.env');
    process.exit(1);
  }

  const client = new Client({ connectionString: databaseUrl });

  try {
    await client.connect();

    const schemaPath = path.join(__dirname, '..', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    try {
      await client.query(schemaSql);
      console.log('schema_apply=success');
    } catch (err) {
      console.log('schema_apply=warning');
      console.log('schema_message=' + err.message.replace(/\r?\n/g, ' '));
    }

    const result = await client.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ANY($1::text[]) ORDER BY table_name",
      [requiredTables]
    );

    const found = result.rows.map((r) => r.table_name);
    const missing = requiredTables.filter((t) => !found.includes(t));

    console.log('tables_found=' + found.join(','));
    console.log('tables_missing=' + (missing.length ? missing.join(',') : 'none'));

    if (missing.length > 0) {
      process.exitCode = 2;
    }
  } catch (err) {
    console.error('db_error=' + err.message.replace(/\r?\n/g, ' '));
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
})();

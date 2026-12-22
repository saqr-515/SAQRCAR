import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Pool } from 'pg';
import { databaseConnectionString } from '../server/repository';

async function main() {
  const connectionString = databaseConnectionString();
  if (!connectionString) {
    throw new Error('Set DATABASE_URL (external Postgres) or NETLIFY_DB_URL before running db:apply');
  }

  const directory = join(process.cwd(), 'netlify/database/migrations');
  const files = (await readdir(directory)).filter((file) => file.endsWith('.sql')).sort();
  if (files.length === 0) throw new Error('No SQL migrations found');

  const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(connectionString);
  const pool = new Pool({
    connectionString,
    max: 1,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  try {
    for (const file of files) {
      const sql = await readFile(join(directory, file), 'utf8');
      process.stdout.write(`Applying ${file}...\n`);
      await pool.query(sql);
    }
    process.stdout.write('Migrations applied. Existing Dashboard car edits were preserved by the seed conflict rule.\n');
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

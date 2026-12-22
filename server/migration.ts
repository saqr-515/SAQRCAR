import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

export const AUTO_MIGRATE_ENV = 'SAQRCAR_AUTO_MIGRATE';
export const MIGRATION_RELATIVE_PATH = 'netlify/database/migrations/20261222082000_saqrcar_phase1.sql';

export type AutoMigrationStatus = 'applied' | 'already_current';

export interface AutoMigrationResult {
  status: AutoMigrationStatus;
  renamedTables: number;
  seededCars: boolean;
}

export interface MigrationQueryResult {
  rows: Array<Record<string, unknown>>;
}

export interface MigrationClient {
  query(text: string, params?: unknown[]): Promise<MigrationQueryResult>;
}

type ColumnSpec = Record<string, string>;

// Exact public schema created by the Phase 1 migration. Extra, missing, or
// differently typed columns mean the existing table is not trusted as the
// production schema and is preserved under a legacy name before migration.
export const EXPECTED_SCHEMA: Record<string, ColumnSpec> = {
  cars: {
    id: 'text',
    payload: 'jsonb',
    status: 'text',
    is_published: 'boolean',
    price: 'numeric',
    price_per_month: 'numeric',
    created_at: 'timestamp with time zone',
    updated_at: 'timestamp with time zone',
  },
  bookings: {
    id: 'uuid',
    reference: 'text',
    car_id: 'text',
    car_name_ar: 'text',
    car_name_en: 'text',
    full_name: 'text',
    phone: 'text',
    email: 'text',
    start_date: 'date',
    end_date: 'date',
    pickup_location: 'text',
    notes: 'text',
    status: 'text',
    admin_notes: 'text',
    created_at: 'timestamp with time zone',
    updated_at: 'timestamp with time zone',
  },
  service_requests: {
    id: 'uuid',
    reference: 'text',
    full_name: 'text',
    phone: 'text',
    location: 'text',
    action_type: 'text',
    requested_date: 'date',
    notes: 'text',
    status: 'text',
    admin_notes: 'text',
    created_at: 'timestamp with time zone',
    updated_at: 'timestamp with time zone',
  },
  notifications: {
    id: 'uuid',
    type: 'text',
    title: 'text',
    body: 'text',
    entity_type: 'text',
    entity_id: 'text',
    reference: 'text',
    is_read: 'boolean',
    external_status: 'text',
    external_error: 'text',
    external_attempts: 'integer',
    created_at: 'timestamp with time zone',
    updated_at: 'timestamp with time zone',
  },
  admin_sessions: {
    id: 'uuid',
    username: 'text',
    token_hash: 'text',
    expires_at: 'timestamp with time zone',
    revoked_at: 'timestamp with time zone',
    created_at: 'timestamp with time zone',
  },
  audit_log: {
    id: 'uuid',
    username: 'text',
    action: 'text',
    entity_type: 'text',
    entity_id: 'text',
    metadata: 'jsonb',
    created_at: 'timestamp with time zone',
  },
  rate_limits: {
    bucket_hash: 'text',
    window_started_at: 'timestamp with time zone',
    request_count: 'integer',
    updated_at: 'timestamp with time zone',
  },
};

export const TARGET_TABLES = Object.keys(EXPECTED_SCHEMA);

export interface SchemaAssessment {
  existingTables: string[];
  missingTables: string[];
  mismatchedTables: string[];
  isCurrent: boolean;
}

export function assessSchema(rows: Array<Record<string, unknown>>): SchemaAssessment {
  const actual = new Map<string, ColumnSpec>();
  for (const row of rows) {
    const table = String(row.table_name ?? '');
    const column = String(row.column_name ?? '');
    const type = String(row.data_type ?? '');
    if (!TARGET_TABLES.includes(table) || !column || !type) continue;
    const columns = actual.get(table) ?? {};
    columns[column] = type;
    actual.set(table, columns);
  }

  const existingTables = TARGET_TABLES.filter((table) => actual.has(table));
  const missingTables = TARGET_TABLES.filter((table) => !actual.has(table));
  const mismatchedTables = existingTables.filter((table) => {
    const expected = EXPECTED_SCHEMA[table];
    const columns = actual.get(table) ?? {};
    const expectedNames = Object.keys(expected).sort();
    const actualNames = Object.keys(columns).sort();
    return (
      expectedNames.length !== actualNames.length ||
      expectedNames.some((name, index) => name !== actualNames[index] || expected[name] !== columns[name])
    );
  });

  return {
    existingTables,
    missingTables,
    mismatchedTables,
    isCurrent: missingTables.length === 0 && mismatchedTables.length === 0,
  };
}

export function splitMigrationSql(sql: string): { schemaSql: string; seedSql: string } {
  const marker = 'insert into cars (id, payload, status, is_published, price, price_per_month)';
  const index = sql.toLowerCase().indexOf(marker);
  if (index < 0) throw new Error('Migration seed statement was not found');
  return {
    schemaSql: sql.slice(0, index),
    seedSql: sql.slice(index),
  };
}

function quoteIdentifier(identifier: string): string {
  if (!/^[a-z][a-z0-9_]*$/.test(identifier)) throw new Error('Unsafe database identifier');
  return `"${identifier}"`;
}

function legacyTableName(table: string): string {
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const suffix = randomBytes(3).toString('hex');
  return `legacy_auto_migrate_${table}_${stamp}_${suffix}`.slice(0, 63);
}

async function inspectSchema(client: MigrationClient): Promise<SchemaAssessment> {
  const result = await client.query(
    `select table_name, column_name, data_type
       from information_schema.columns
      where table_schema = 'public'
        and table_name = any($1::text[])
      order by table_name, ordinal_position`,
    [TARGET_TABLES],
  );
  return assessSchema(result.rows);
}

export async function runAutoMigrationWithClient(
  client: MigrationClient,
  migrationSql: string,
): Promise<AutoMigrationResult> {
  const { schemaSql } = splitMigrationSql(migrationSql);

  await client.query('begin');
  try {
    await client.query(`select pg_advisory_xact_lock(hashtext('saqrcar-phase1-auto-migrate'))`);
    const before = await inspectSchema(client);

    if (before.isCurrent) {
      await client.query('commit');
      return { status: 'already_current', renamedTables: 0, seededCars: false };
    }

    let renamedTables = 0;
    const carsWillBeCreated = before.missingTables.includes('cars') || before.mismatchedTables.length > 0;

    // If any target table has an untrusted shape, preserve every existing
    // target table as one coherent legacy set. This also avoids leaving a
    // matching-looking bookings table with a foreign key to a legacy cars
    // table. Nothing is deleted.
    if (before.mismatchedTables.length > 0) {
      for (const table of before.existingTables) {
        const legacyName = legacyTableName(table);
        await client.query(
          `alter table public.${quoteIdentifier(table)} rename to ${quoteIdentifier(legacyName)}`,
        );
        renamedTables += 1;
      }
    }

    // When cars is newly created, run the migration file exactly as stored,
    // including its catalogue seed. When only non-car tables are missing,
    // run the schema portion from that same file and do not re-seed cars, so
    // Dashboard edits/deletions are not overwritten or resurrected.
    await client.query(carsWillBeCreated ? migrationSql : schemaSql);

    const after = await inspectSchema(client);
    if (!after.isCurrent) throw new Error('Migration verification failed');

    await client.query('commit');
    return { status: 'applied', renamedTables, seededCars: carsWillBeCreated };
  } catch (error) {
    await client.query('rollback').catch(() => undefined);
    throw error;
  }
}

export async function loadMigrationSql(): Promise<string> {
  const moduleDirectory = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(process.cwd(), MIGRATION_RELATIVE_PATH),
    join(moduleDirectory, '..', MIGRATION_RELATIVE_PATH),
    join(moduleDirectory, '..', '..', MIGRATION_RELATIVE_PATH),
  ];

  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      const sql = await readFile(candidate, 'utf8');
      splitMigrationSql(sql);
      return sql;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Migration file could not be loaded');
}

export function autoMigrateEnabled(env: NodeJS.ProcessEnv): boolean {
  return env[AUTO_MIGRATE_ENV]?.trim().toLowerCase() === 'true';
}

import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

export interface DBData {
  cars: Array<Record<string, any>>;
  bookings: Array<Record<string, any>>;
  services: Array<Record<string, any>>;
  users: Array<Record<string, any>>;
}

const defaultDbFilePath = path.resolve(__dirname, '../../src/data/db.json');

export function getDbFilePath(): string {
  return process.env.DB_FILE_PATH
    ? path.resolve(process.env.DB_FILE_PATH)
    : defaultDbFilePath;
}

function assertDbShape(value: unknown): asserts value is DBData {
  if (!value || typeof value !== 'object') {
    throw new Error('Database file does not contain an object');
  }
  const data = value as Record<string, unknown>;
  for (const key of ['cars', 'bookings', 'services', 'users'] as const) {
    if (!Array.isArray(data[key])) {
      throw new Error(`Database file is missing the "${key}" array`);
    }
  }
}

export async function readDB(): Promise<DBData> {
  const raw = await fs.readFile(getDbFilePath(), 'utf-8');
  const parsed: unknown = JSON.parse(raw);
  assertDbShape(parsed);
  return parsed;
}

export async function writeDB(data: DBData): Promise<void> {
  const dbFilePath = getDbFilePath();
  await fs.mkdir(path.dirname(dbFilePath), { recursive: true });
  // Write to a sibling temp file, then rename. A crash during the write
  // cannot leave a half-written database behind.
  const tempPath = `${dbFilePath}.tmp-${process.pid}-${randomUUID()}`;
  await fs.writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8');
  await fs.rename(tempPath, dbFilePath);
}

let writeQueue: Promise<unknown> = Promise.resolve();

/**
 * Serializes read-modify-write cycles inside this process so concurrent
 * booking/service requests cannot overwrite each other's records.
 * This is still a JSON file store for development/prototype use, not a
 * production database.
 */
export function updateDB<T>(mutator: (db: DBData) => T | Promise<T>): Promise<T> {
  const operation = writeQueue.then(async () => {
    const db = await readDB();
    const result = await mutator(db);
    await writeDB(db);
    return result;
  });
  writeQueue = operation.catch(() => undefined);
  return operation;
}

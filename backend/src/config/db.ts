import fs from 'fs/promises';
import path from 'path';

const dbFilePath = path.join(__dirname, '../data/db.json');

export interface DBData {
  cars: any[];
  bookings: any[];
  services: any[];
  users: any[];
}

export async function readDB(): Promise<DBData> {
  try {
    const data = await fs.readFile(dbFilePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return { cars: [], bookings: [], services: [], users: [] };
  }
}

export async function writeDB(data: DBData): Promise<void> {
  await fs.writeFile(dbFilePath, JSON.stringify(data, null, 2), 'utf-8');
}

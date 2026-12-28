import { Pool, type PoolClient, type QueryResultRow } from 'pg';
import type { Car } from '../src/types/car';
import { cloneSiteSettings, defaultSiteSettings, type SiteSettings } from '../src/types/site-settings';
import { runAutoMigrationWithClient, type AutoMigrationResult } from './migration';
import { siteSettingsSchema } from './validation';
import type {
  AdminCar,
  AdminNotification,
  BookingLead,
  CarStatus,
  CreateBookingInput,
  CreateServiceInput,
  LeadStatus,
  NotificationExternalStatus,
  OverviewStats,
  Repository,
  ServiceLead,
} from './types';

let pool: Pool | undefined;
let poolConnectionString: string | undefined;
let siteSettingsTableReadyFor: string | undefined;

export function databaseConnectionString(env: NodeJS.ProcessEnv = process.env): string | undefined {
  return env.DATABASE_URL?.trim() || env.NETLIFY_DB_URL?.trim() || undefined;
}

function getPool(connectionString: string): Pool {
  if (!pool || poolConnectionString !== connectionString) {
    if (pool) void pool.end().catch(() => undefined);
    const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(connectionString);
    pool = new Pool({
      connectionString,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
    poolConnectionString = connectionString;
  }
  return pool;
}

function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return new Date(String(value)).toISOString();
}

function dateOnly(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function mapAdminCar(row: QueryResultRow): AdminCar {
  const payload = row.payload as Car;
  return {
    car: {
      ...payload,
      price: Number(row.price),
      pricePerMonth: row.price_per_month === null ? undefined : Number(row.price_per_month),
      createdAt: iso(row.created_at),
    },
    status: row.status as CarStatus,
    isPublished: Boolean(row.is_published),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

function mapBooking(row: QueryResultRow): BookingLead {
  return {
    id: String(row.id),
    reference: row.reference,
    carId: row.car_id,
    carNameAr: row.car_name_ar,
    carNameEn: row.car_name_en,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    startDate: dateOnly(row.start_date),
    endDate: dateOnly(row.end_date),
    pickupLocation: row.pickup_location,
    notes: row.notes,
    status: row.status,
    adminNotes: row.admin_notes,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

function mapService(row: QueryResultRow): ServiceLead {
  return {
    id: String(row.id),
    reference: row.reference,
    fullName: row.full_name,
    phone: row.phone,
    location: row.location,
    actionType: row.action_type,
    date: dateOnly(row.requested_date),
    notes: row.notes,
    status: row.status,
    adminNotes: row.admin_notes,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

function mapNotification(row: QueryResultRow): AdminNotification {
  return {
    id: String(row.id),
    type: row.type,
    title: row.title,
    body: row.body,
    entityType: row.entity_type,
    entityId: row.entity_id === null ? null : String(row.entity_id),
    reference: row.reference,
    isRead: Boolean(row.is_read),
    externalStatus: row.external_status,
    externalError: row.external_error,
    externalAttempts: Number(row.external_attempts),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

function parseSiteSettings(payload: unknown): SiteSettings {
  const parsed = siteSettingsSchema.safeParse(payload);
  return parsed.success ? parsed.data : cloneSiteSettings(defaultSiteSettings);
}

export class PostgresRepository implements Repository {
  private readonly db: Pool;
  private readonly connectionString: string;

  constructor(connectionString: string) {
    this.db = getPool(connectionString);
    this.connectionString = connectionString;
  }

  async healthCheck(): Promise<void> {
    await this.db.query('select 1');
  }

  private async ensureSiteSettingsTable(): Promise<void> {
    if (siteSettingsTableReadyFor === this.connectionString) return;
    await this.db.query(
      `create table if not exists site_settings (
         id smallint primary key check (id = 1),
         payload jsonb not null,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now()
       )`,
    );
    siteSettingsTableReadyFor = this.connectionString;
  }

  async getSiteSettings(): Promise<SiteSettings> {
    await this.ensureSiteSettingsTable();
    const seeded = await this.db.query(
      `insert into site_settings (id, payload)
       values (1, $1::jsonb)
       on conflict (id) do nothing
       returning payload`,
      [JSON.stringify(defaultSiteSettings)],
    );
    if (seeded.rows[0]?.payload) return parseSiteSettings(seeded.rows[0].payload);
    const result = await this.db.query(`select payload from site_settings where id = 1`);
    return result.rows[0]?.payload
      ? parseSiteSettings(result.rows[0].payload)
      : cloneSiteSettings(defaultSiteSettings);
  }

  async updateSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
    await this.ensureSiteSettingsTable();
    const result = await this.db.query(
      `insert into site_settings (id, payload)
       values (1, $1::jsonb)
       on conflict (id) do update set payload = excluded.payload, updated_at = now()
       returning payload`,
      [JSON.stringify(settings)],
    );
    return parseSiteSettings(result.rows[0].payload);
  }

  async runAutoMigration(migrationSql: string): Promise<AutoMigrationResult> {
    const client = await this.db.connect();
    try {
      return await runAutoMigrationWithClient(client, migrationSql);
    } finally {
      client.release();
    }
  }

  async listPublicCars(): Promise<Car[]> {
    const result = await this.db.query(
      `select * from cars
       where is_published = true and status <> 'archived'
       order by created_at asc, id asc`,
    );
    return result.rows.map((row) => mapAdminCar(row).car);
  }

  async getPublicCar(id: string): Promise<Car | null> {
    const result = await this.db.query(
      `select * from cars where id = $1 and is_published = true and status <> 'archived'`,
      [id],
    );
    return result.rows[0] ? mapAdminCar(result.rows[0]).car : null;
  }

  private async insertNotification(
    client: PoolClient,
    type: 'booking' | 'service',
    title: string,
    body: string,
    entityType: string,
    entityId: string,
    reference: string,
  ): Promise<AdminNotification> {
    const result = await client.query(
      `insert into notifications (type, title, body, entity_type, entity_id, reference)
       values ($1, $2, $3, $4, $5, $6)
       returning *`,
      [type, title, body, entityType, entityId, reference],
    );
    return mapNotification(result.rows[0]);
  }

  async createBooking(input: CreateBookingInput, reference: string) {
    const client = await this.db.connect();
    try {
      await client.query('begin');
      const carResult = await client.query(
        `select payload, status, is_published from cars where id = $1 for share`,
        [input.carId],
      );
      const carRow = carResult.rows[0];
      if (!carRow || !carRow.is_published || carRow.status === 'archived' || carRow.status === 'sold') {
        const error = new Error('Selected car is not available for booking') as Error & { code?: string; status?: number };
        error.code = 'CAR_NOT_AVAILABLE';
        error.status = 409;
        throw error;
      }
      const car = carRow.payload as Car;
      const result = await client.query(
        `insert into bookings (
           reference, car_id, car_name_ar, car_name_en, full_name, phone, email,
           start_date, end_date, pickup_location, notes
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         returning *`,
        [
          reference,
          input.carId,
          car.nameAr,
          car.nameEn,
          input.fullName,
          input.phone,
          input.email ?? null,
          input.startDate ?? null,
          input.endDate ?? null,
          input.pickupLocation,
          input.notes ?? null,
        ],
      );
      const lead = mapBooking(result.rows[0]);
      const notification = await this.insertNotification(
        client,
        'booking',
        'طلب حجز جديد',
        `${lead.fullName} — ${lead.carNameAr} (${lead.reference})`,
        'booking',
        lead.id,
        lead.reference,
      );
      await client.query('commit');
      return { lead, notification };
    } catch (error) {
      await client.query('rollback').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  async createService(input: CreateServiceInput, reference: string) {
    const client = await this.db.connect();
    try {
      await client.query('begin');
      const result = await client.query(
        `insert into service_requests (
           reference, full_name, phone, location, action_type, requested_date, notes
         ) values ($1,$2,$3,$4,$5,$6,$7)
         returning *`,
        [
          reference,
          input.fullName,
          input.phone,
          input.location,
          input.actionType,
          input.date ?? null,
          input.notes ?? null,
        ],
      );
      const lead = mapService(result.rows[0]);
      const notification = await this.insertNotification(
        client,
        'service',
        'طلب خدمة جديد',
        `${lead.fullName} — ${lead.actionType} (${lead.reference})`,
        'service_request',
        lead.id,
        lead.reference,
      );
      await client.query('commit');
      return { lead, notification };
    } catch (error) {
      await client.query('rollback').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  async updateNotificationDelivery(id: string, status: NotificationExternalStatus, error?: string | null): Promise<void> {
    await this.db.query(
      `update notifications
       set external_status = $2,
           external_error = $3,
           external_attempts = external_attempts + 1,
           updated_at = now()
       where id = $1`,
      [id, status, error ? error.slice(0, 500) : null],
    );
  }

  async consumeRateLimit(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
    const result = await this.db.query(
      `insert into rate_limits (bucket_hash, window_started_at, request_count, updated_at)
       values ($1, now(), 1, now())
       on conflict (bucket_hash) do update set
         window_started_at = case
           when rate_limits.window_started_at <= now() - ($2::int * interval '1 second') then now()
           else rate_limits.window_started_at
         end,
         request_count = case
           when rate_limits.window_started_at <= now() - ($2::int * interval '1 second') then 1
           else rate_limits.request_count + 1
         end,
         updated_at = now()
       returning request_count`,
      [bucket, windowSeconds],
    );
    return Number(result.rows[0].request_count) <= limit;
  }

  private async ensureAdminSettingsTable(client?: PoolClient): Promise<void> {
    const query = client ? client.query.bind(client) : this.db.query.bind(this.db);
    await query(
      `create table if not exists admin_settings (
         id smallint primary key check (id = 1),
         password_hash text not null,
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now()
       )`,
    );
  }

  async getAdminPasswordHash(): Promise<string | null> {
    await this.ensureAdminSettingsTable();
    const result = await this.db.query(`select password_hash from admin_settings where id = 1`);
    return result.rows[0]?.password_hash ? String(result.rows[0].password_hash) : null;
  }

  async createAdminPasswordHash(passwordHash: string): Promise<boolean> {
    const client = await this.db.connect();
    try {
      await client.query('begin');
      await client.query(`select pg_advisory_xact_lock(hashtext('saqrcar-admin-setup'))`);
      await this.ensureAdminSettingsTable(client);
      const result = await client.query(
        `insert into admin_settings (id, password_hash)
         values (1, $1)
         on conflict (id) do nothing
         returning id`,
        [passwordHash],
      );
      await client.query('commit');
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      await client.query('rollback').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  async createAdminSession(username: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.db.query(
      `insert into admin_sessions (username, token_hash, expires_at)
       values ($1, $2, $3)
       on conflict (token_hash) do update set username = excluded.username, expires_at = excluded.expires_at, revoked_at = null`,
      [username, tokenHash, expiresAt],
    );
  }

  async findAdminSession(tokenHash: string) {
    const result = await this.db.query(
      `select username, expires_at from admin_sessions
       where token_hash = $1 and revoked_at is null and expires_at > now()`,
      [tokenHash],
    );
    if (!result.rows[0]) return null;
    return { username: result.rows[0].username, expiresAt: iso(result.rows[0].expires_at) };
  }

  async revokeAdminSession(tokenHash: string): Promise<void> {
    await this.db.query(`update admin_sessions set revoked_at = now() where token_hash = $1`, [tokenHash]);
  }

  async getOverview(): Promise<OverviewStats> {
    const [counts, bookings, services] = await Promise.all([
      this.db.query(`
        select
          (select count(*) from cars)::int as cars_total,
          (select count(*) from cars where is_published = true and status <> 'archived')::int as cars_published,
          (select count(*) from cars where status = 'available' and is_published = true)::int as cars_available,
          (select count(*) from bookings)::int as bookings_total,
          (select count(*) from bookings where status = 'new')::int as bookings_new,
          (select count(*) from service_requests)::int as services_total,
          (select count(*) from service_requests where status = 'new')::int as services_new,
          (select count(*) from notifications where is_read = false)::int as unread_notifications
      `),
      this.db.query(`select * from bookings order by created_at desc limit 5`),
      this.db.query(`select * from service_requests order by created_at desc limit 5`),
    ]);
    const row = counts.rows[0];
    return {
      carsTotal: row.cars_total,
      carsPublished: row.cars_published,
      carsAvailable: row.cars_available,
      bookingsTotal: row.bookings_total,
      bookingsNew: row.bookings_new,
      servicesTotal: row.services_total,
      servicesNew: row.services_new,
      unreadNotifications: row.unread_notifications,
      recentBookings: bookings.rows.map(mapBooking),
      recentServices: services.rows.map(mapService),
    };
  }

  async listAdminCars(): Promise<AdminCar[]> {
    const result = await this.db.query(`select * from cars order by created_at asc, id asc`);
    return result.rows.map(mapAdminCar);
  }

  async upsertAdminCar(car: Car, status: CarStatus, isPublished: boolean): Promise<AdminCar> {
    const result = await this.db.query(
      `insert into cars (id, payload, status, is_published, price, price_per_month)
       values ($1, $2::jsonb, $3, $4, $5, $6)
       on conflict (id) do update set
         payload = excluded.payload,
         status = excluded.status,
         is_published = excluded.is_published,
         price = excluded.price,
         price_per_month = excluded.price_per_month,
         updated_at = now()
       returning *`,
      [car.id, JSON.stringify(car), status, isPublished, car.price, car.pricePerMonth ?? null],
    );
    return mapAdminCar(result.rows[0]);
  }

  async deleteAdminCar(id: string): Promise<boolean> {
    const result = await this.db.query(`delete from cars where id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  async listBookings(status?: LeadStatus): Promise<BookingLead[]> {
    const result = status
      ? await this.db.query(`select * from bookings where status = $1 order by created_at desc limit 500`, [status])
      : await this.db.query(`select * from bookings order by created_at desc limit 500`);
    return result.rows.map(mapBooking);
  }

  async updateBooking(id: string, status: LeadStatus, adminNotes?: string | null): Promise<BookingLead | null> {
    const result = await this.db.query(
      `update bookings set status = $2, admin_notes = $3, updated_at = now() where id = $1 returning *`,
      [id, status, adminNotes ?? null],
    );
    return result.rows[0] ? mapBooking(result.rows[0]) : null;
  }

  async listServices(status?: LeadStatus): Promise<ServiceLead[]> {
    const result = status
      ? await this.db.query(`select * from service_requests where status = $1 order by created_at desc limit 500`, [status])
      : await this.db.query(`select * from service_requests order by created_at desc limit 500`);
    return result.rows.map(mapService);
  }

  async updateService(id: string, status: LeadStatus, adminNotes?: string | null): Promise<ServiceLead | null> {
    const result = await this.db.query(
      `update service_requests set status = $2, admin_notes = $3, updated_at = now() where id = $1 returning *`,
      [id, status, adminNotes ?? null],
    );
    return result.rows[0] ? mapService(result.rows[0]) : null;
  }

  async listNotifications(unreadOnly = false): Promise<AdminNotification[]> {
    const result = unreadOnly
      ? await this.db.query(`select * from notifications where is_read = false order by created_at desc limit 200`)
      : await this.db.query(`select * from notifications order by created_at desc limit 200`);
    return result.rows.map(mapNotification);
  }

  async markNotificationRead(id: string): Promise<boolean> {
    const result = await this.db.query(
      `update notifications set is_read = true, updated_at = now() where id = $1`,
      [id],
    );
    return (result.rowCount ?? 0) > 0;
  }

  async markAllNotificationsRead(): Promise<number> {
    const result = await this.db.query(
      `update notifications set is_read = true, updated_at = now() where is_read = false`,
    );
    return result.rowCount ?? 0;
  }

  async writeAudit(
    username: string,
    action: string,
    entityType?: string,
    entityId?: string,
    metadata: Record<string, unknown> = {},
  ): Promise<void> {
    await this.db.query(
      `insert into audit_log (username, action, entity_type, entity_id, metadata)
       values ($1, $2, $3, $4, $5::jsonb)`,
      [username, action, entityType ?? null, entityId ?? null, JSON.stringify(metadata)],
    );
  }
}

export function createRepository(env: NodeJS.ProcessEnv = process.env): Repository | null {
  const connectionString = databaseConnectionString(env);
  return connectionString ? new PostgresRepository(connectionString) : null;
}

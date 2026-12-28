import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { hashAdminPassword } from '../server/auth';
import { handleApiRequest } from '../server/handler';
import {
  EXPECTED_SCHEMA,
  TARGET_TABLES,
  loadMigrationSql,
  runAutoMigrationWithClient,
  type MigrationClient,
} from '../server/migration';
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
} from '../server/types';
import { cloneSiteSettings, defaultSiteSettings, type SiteSettings } from '../src/types/site-settings';
import type { Car } from '../src/types/car';

function fixtureCar(index: number): Car {
  return {
    id: `car-${index}`,
    nameAr: `سيارة ${index}`,
    nameEn: `Car ${index}`,
    brandAr: 'تويوتا',
    brandEn: 'Toyota',
    model: 'كامري',
    category: 'السيدان',
    price: 100000 + index,
    pricePerMonth: 1000,
    year: 2025,
    mileage: 0,
    transmission: 'أوتوماتيك',
    fuelType: 'هجين',
    bodyTypeAr: 'سيدان',
    bodyTypeEn: 'Sedan',
    engineAr: '2.5 لتر',
    engineEn: '2.5L',
    drivetrainAr: 'دفع أمامي',
    drivetrainEn: 'FWD',
    locationAr: 'رام الله · الفرع الرئيسي',
    locationEn: 'Ramallah · Main Branch',
    conditionTagAr: 'جديد - وكالة',
    conditionTagEn: 'Brand New',
    seats: 5,
    image: 'https://example.com/car.jpg',
    gallery: [],
    featuresAr: [],
    featuresEn: [],
    specs: [],
    rating: 5,
    reviewsCount: 1,
    descriptionAr: 'وصف',
    descriptionEn: 'Description',
  };
}

class FakeRepository implements Repository {
  siteSettings: SiteSettings = cloneSiteSettings(defaultSiteSettings);
  cars: AdminCar[] = Array.from({ length: 8 }, (_, index) => fixtureCar(index + 1)).map((car) => ({
    car: structuredClone(car),
    status: 'available',
    isPublished: true,
    createdAt: '2026-12-22T00:00:00.000Z',
    updatedAt: '2026-12-22T00:00:00.000Z',
  }));
  bookings: BookingLead[] = [];
  services: ServiceLead[] = [];
  notifications: AdminNotification[] = [];
  sessions = new Map<string, { username: string; expiresAt: string }>();
  rateCounts = new Map<string, number>();
  audits: string[] = [];
  autoMigrationCalls = 0;
  autoMigrationShouldFail = false;
  adminPasswordHash: string | null = null;

  async healthCheck() {}
  async getSiteSettings() { return cloneSiteSettings(this.siteSettings); }
  async updateSiteSettings(settings: SiteSettings) {
    this.siteSettings = cloneSiteSettings(settings);
    return cloneSiteSettings(this.siteSettings);
  }
  async runAutoMigration() {
    this.autoMigrationCalls += 1;
    if (this.autoMigrationShouldFail) throw new Error('database connection failed with a private detail');
    return { status: 'applied' as const, renamedTables: 0, seededCars: true };
  }
  async listPublicCars(): Promise<Car[]> {
    return this.cars.filter((item) => item.isPublished && item.status !== 'archived').map((item) => item.car);
  }
  async getPublicCar(id: string) {
    return (await this.listPublicCars()).find((car) => car.id === id) ?? null;
  }
  private notification(type: 'booking' | 'service', entityId: string, reference: string): AdminNotification {
    const item: AdminNotification = {
      id: `notification-${this.notifications.length + 1}`,
      type,
      title: type === 'booking' ? 'طلب حجز جديد' : 'طلب خدمة جديد',
      body: reference,
      entityType: type,
      entityId,
      reference,
      isRead: false,
      externalStatus: 'pending',
      externalError: null,
      externalAttempts: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.notifications.push(item);
    return item;
  }
  async createBooking(input: CreateBookingInput, reference: string) {
    const car = this.cars.find((item) => item.car.id === input.carId);
    if (!car || !car.isPublished || car.status === 'archived' || car.status === 'sold') {
      const error = new Error('Selected car is not available for booking') as Error & { code?: string; status?: number };
      error.code = 'CAR_NOT_AVAILABLE';
      error.status = 409;
      throw error;
    }
    const lead: BookingLead = {
      id: `booking-${this.bookings.length + 1}`,
      reference,
      carId: input.carId,
      carNameAr: car.car.nameAr,
      carNameEn: car.car.nameEn,
      fullName: input.fullName,
      phone: input.phone,
      email: input.email ?? null,
      startDate: input.startDate ?? null,
      endDate: input.endDate ?? null,
      pickupLocation: input.pickupLocation,
      notes: input.notes ?? null,
      status: 'new',
      adminNotes: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.bookings.push(lead);
    return { lead, notification: this.notification('booking', lead.id, reference) };
  }
  async createService(input: CreateServiceInput, reference: string) {
    const lead: ServiceLead = {
      id: `service-${this.services.length + 1}`,
      reference,
      fullName: input.fullName,
      phone: input.phone,
      location: input.location,
      actionType: input.actionType,
      date: input.date ?? null,
      notes: input.notes ?? null,
      status: 'new',
      adminNotes: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.services.push(lead);
    return { lead, notification: this.notification('service', lead.id, reference) };
  }
  async updateNotificationDelivery(id: string, status: NotificationExternalStatus, error?: string | null) {
    const item = this.notifications.find((notification) => notification.id === id);
    if (item) {
      item.externalStatus = status;
      item.externalError = error ?? null;
      item.externalAttempts += 1;
    }
  }
  async consumeRateLimit(bucket: string, limit: number) {
    const next = (this.rateCounts.get(bucket) ?? 0) + 1;
    this.rateCounts.set(bucket, next);
    return next <= limit;
  }
  async getAdminPasswordHash() { return this.adminPasswordHash; }
  async createAdminPasswordHash(passwordHash: string) {
    if (this.adminPasswordHash) return false;
    this.adminPasswordHash = passwordHash;
    return true;
  }
  async createAdminSession(username: string, tokenHash: string, expiresAt: Date) {
    this.sessions.set(tokenHash, { username, expiresAt: expiresAt.toISOString() });
  }
  async findAdminSession(tokenHash: string) {
    return this.sessions.get(tokenHash) ?? null;
  }
  async revokeAdminSession(tokenHash: string) {
    this.sessions.delete(tokenHash);
  }
  async getOverview(): Promise<OverviewStats> {
    return {
      carsTotal: this.cars.length,
      carsPublished: this.cars.filter((item) => item.isPublished && item.status !== 'archived').length,
      carsAvailable: this.cars.filter((item) => item.isPublished && item.status === 'available').length,
      bookingsTotal: this.bookings.length,
      bookingsNew: this.bookings.filter((item) => item.status === 'new').length,
      servicesTotal: this.services.length,
      servicesNew: this.services.filter((item) => item.status === 'new').length,
      unreadNotifications: this.notifications.filter((item) => !item.isRead).length,
      recentBookings: this.bookings.slice(-5).reverse(),
      recentServices: this.services.slice(-5).reverse(),
    };
  }
  async listAdminCars() { return this.cars; }
  async upsertAdminCar(car: Car, status: CarStatus, isPublished: boolean) {
    const existing = this.cars.find((item) => item.car.id === car.id);
    const saved: AdminCar = {
      car,
      status,
      isPublished,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.cars = existing ? this.cars.map((item) => (item.car.id === car.id ? saved : item)) : [...this.cars, saved];
    return saved;
  }
  async deleteAdminCar(id: string) {
    const before = this.cars.length;
    this.cars = this.cars.filter((item) => item.car.id !== id);
    return this.cars.length !== before;
  }
  async listBookings(status?: LeadStatus) {
    return status ? this.bookings.filter((item) => item.status === status) : this.bookings;
  }
  async updateBooking(id: string, status: LeadStatus, adminNotes?: string | null) {
    const item = this.bookings.find((lead) => lead.id === id);
    if (!item) return null;
    item.status = status;
    item.adminNotes = adminNotes ?? null;
    return item;
  }
  async listServices(status?: LeadStatus) {
    return status ? this.services.filter((item) => item.status === status) : this.services;
  }
  async updateService(id: string, status: LeadStatus, adminNotes?: string | null) {
    const item = this.services.find((lead) => lead.id === id);
    if (!item) return null;
    item.status = status;
    item.adminNotes = adminNotes ?? null;
    return item;
  }
  async listNotifications(unreadOnly = false) {
    return unreadOnly ? this.notifications.filter((item) => !item.isRead) : this.notifications;
  }
  async markNotificationRead(id: string) {
    const item = this.notifications.find((notification) => notification.id === id);
    if (!item) return false;
    item.isRead = true;
    return true;
  }
  async markAllNotificationsRead() {
    const count = this.notifications.filter((item) => !item.isRead).length;
    this.notifications.forEach((item) => { item.isRead = true; });
    return count;
  }
  async writeAudit(_username: string, action: string) {
    this.audits.push(action);
  }
}

async function request(
  repository: Repository | null,
  env: NodeJS.ProcessEnv,
  path: string,
  init: RequestInit = {},
  loadMigrationSqlOverride?: () => Promise<string>,
) {
  return handleApiRequest(new Request(`https://saqrcar.example${path}`, init), {
    repository,
    env,
    loadMigrationSql: loadMigrationSqlOverride,
    deliverNotification: async (repo, notification) => {
      await repo.updateNotificationDelivery(notification.id, 'skipped', 'No external notification provider configured');
    },
  });
}

async function json(response: Response) {
  return response.json() as Promise<any>;
}

test('production frontend defaults to same-origin API, not localhost', async () => {
  const source = await readFile(new URL('../src/services/api.ts', import.meta.url), 'utf8');
  assert.match(source, /VITE_API_URL\?\.trim\(\) \|\| ''/);
  assert.doesNotMatch(source, /localhost:5000/);
});

test('cars have no bundled fallback without database and lead writes fail closed', async () => {
  const carsResponse = await request(null, {}, '/api/cars');
  assert.equal(carsResponse.status, 503);
  const carsPayload = await json(carsResponse);
  assert.equal(carsPayload.code, 'DATABASE_NOT_CONFIGURED');
  assert.equal(carsPayload.data, undefined);

  const carResponse = await request(null, {}, '/api/cars/car-1');
  assert.equal(carResponse.status, 503);

  const bookingResponse = await request(null, {}, '/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      carId: 'car-1',
      fullName: 'Test Customer',
      phone: '0590000000',
      pickupLocation: 'رام الله · الفرع الرئيسي',
      website: '',
    }),
  });
  assert.equal(bookingResponse.status, 503);
  assert.equal((await json(bookingResponse)).code, 'DATABASE_NOT_CONFIGURED');
});

test('booking and service leads create references and dashboard notifications', async () => {
  const repository = new FakeRepository();
  const bookingResponse = await request(repository, {}, '/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.10' },
    body: JSON.stringify({
      carId: 'car-1',
      fullName: 'Test Customer',
      phone: '0590000000',
      pickupLocation: 'رام الله · الفرع الرئيسي',
      website: '',
    }),
  });
  assert.equal(bookingResponse.status, 201);
  const bookingPayload = await json(bookingResponse);
  assert.match(bookingPayload.data.reference, /^SAQR-B-\d{8}-[A-F0-9]{6}$/);
  assert.equal(repository.bookings.length, 1);
  assert.equal(repository.notifications.length, 1);
  assert.equal(repository.notifications[0].externalStatus, 'skipped');

  const serviceResponse = await request(repository, {}, '/api/services/inquire', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.11' },
    body: JSON.stringify({
      fullName: 'Test Customer',
      phone: '0590000000',
      location: 'غزة · فرع الجلاء',
      actionType: 'test-drive',
      website: '',
    }),
  });
  assert.equal(serviceResponse.status, 201);
  assert.match((await json(serviceResponse)).data.reference, /^SAQR-S-\d{8}-[A-F0-9]{6}$/);
  assert.equal(repository.services.length, 1);
  assert.equal(repository.notifications.length, 2);
});

test('validation and honeypot reject invalid public leads', async () => {
  const repository = new FakeRepository();
  const response = await request(repository, {}, '/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      carId: 'car-1',
      fullName: 'T',
      phone: '123',
      pickupLocation: 'Ramallah',
      website: 'spam',
    }),
  });
  assert.equal(response.status, 400);
  assert.equal(repository.bookings.length, 0);
});

test('admin auth protects dashboard and supports CRUD, lead updates, notifications, logout', async () => {
  const repository = new FakeRepository();
  const password = 'test-admin-password-123';
  const env = {
    ADMIN_USERNAME: 'saqr-admin',
    ADMIN_PASSWORD_HASH: await hashAdminPassword(password),
    ADMIN_SESSION_SECRET: 'test-session-secret-with-at-least-32-characters',
  };

  const unauthorized = await request(repository, env, '/api/admin/overview');
  assert.equal(unauthorized.status, 401);

  const wrong = await request(repository, env, '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.20' },
    body: JSON.stringify({ username: 'saqr-admin', password: 'wrong-password' }),
  });
  assert.equal(wrong.status, 401);

  const login = await request(repository, env, '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.20' },
    body: JSON.stringify({ username: 'saqr-admin', password }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie);
  assert.match(login.headers.get('set-cookie') ?? '', /HttpOnly/);
  assert.match(login.headers.get('set-cookie') ?? '', /Secure/);
  assert.match(login.headers.get('set-cookie') ?? '', /SameSite=Strict/);

  const authHeaders = { cookie, 'x-saqrcar-admin': '1', 'content-type': 'application/json' };
  const overview = await request(repository, env, '/api/admin/overview', { headers: { cookie } });
  assert.equal(overview.status, 200);
  assert.equal((await json(overview)).data.carsTotal, 8);

  const edited = structuredClone(repository.cars[0]);
  edited.car.price = 139000;
  const updateCar = await request(repository, env, '/api/admin/cars/car-1', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ car: edited.car, status: 'reserved', isPublished: true }),
  });
  assert.equal(updateCar.status, 200);
  assert.equal(repository.cars[0].car.price, 139000);
  assert.equal(repository.cars[0].status, 'reserved');

  const booking = await request(repository, env, '/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.21' },
    body: JSON.stringify({
      carId: 'car-2',
      fullName: 'Lead Customer',
      phone: '0591111111',
      pickupLocation: 'غزة · فرع الجلاء',
      website: '',
    }),
  });
  assert.equal(booking.status, 201);
  const bookingId = repository.bookings[0].id;
  const updateLead = await request(repository, env, `/api/admin/bookings/${bookingId}`, {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({ status: 'contacted', adminNotes: 'Called customer' }),
  });
  assert.equal(updateLead.status, 200);
  assert.equal(repository.bookings[0].status, 'contacted');

  const notifications = await request(repository, env, '/api/admin/notifications', { headers: { cookie } });
  assert.equal(notifications.status, 200);
  assert.equal((await json(notifications)).data.length, 1);
  const markRead = await request(repository, env, `/api/admin/notifications/${repository.notifications[0].id}/read`, {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({}),
  });
  assert.equal(markRead.status, 200);
  assert.equal(repository.notifications[0].isRead, true);

  const csrfBlocked = await request(repository, env, '/api/admin/cars/car-8', {
    method: 'DELETE',
    headers: { cookie },
  });
  assert.equal(csrfBlocked.status, 403);

  const deleteCar = await request(repository, env, '/api/admin/cars/car-8', {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(deleteCar.status, 200);
  assert.equal(repository.cars.length, 7);

  const logout = await request(repository, env, '/api/admin/logout', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({}),
  });
  assert.equal(logout.status, 200);
  const afterLogout = await request(repository, env, '/api/admin/me', { headers: { cookie } });
  assert.equal(afterLogout.status, 401);
});

test('customer phone OTP remains explicitly disabled', async () => {
  const response = await request(new FakeRepository(), {}, '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: '0590000000' }),
  });
  assert.equal(response.status, 501);
  assert.equal((await json(response)).code, 'OTP_NOT_CONFIGURED');
});


test('one-time admin setup stores only a hash and login works after the flag is removed', async () => {
  const repository = new FakeRepository();
  const baseEnv = {
    ADMIN_USERNAME: 'saqr',
    ADMIN_SESSION_SECRET: 'test-session-secret-with-at-least-32-characters',
  };
  const setupToken = 'test-setup-token-123456';
  const setupEnv = { ...baseEnv, SAQRCAR_ADMIN_SETUP: 'true', SAQRCAR_ADMIN_SETUP_TOKEN: setupToken };
  const password = 'a-new-admin-password-123';
  const headers = { 'content-type': 'application/json', 'x-saqrcar-admin': '1', 'x-forwarded-for': '192.0.2.30' };

  const disabledStatus = await request(repository, baseEnv, '/api/admin/setup-status');
  assert.equal((await json(disabledStatus)).data.setupAvailable, false);
  const disabled = await request(repository, baseEnv, '/api/admin/setup', {
    method: 'POST', headers, body: JSON.stringify({ setupToken, password, passwordConfirmation: password }),
  });
  assert.equal(disabled.status, 403);
  assert.equal(repository.adminPasswordHash, null);

  const enabledStatus = await request(repository, setupEnv, '/api/admin/setup-status');
  assert.deepEqual((await json(enabledStatus)).data, { adminConfigured: false, setupAvailable: true });

  const noTokenEnv = { ...baseEnv, SAQRCAR_ADMIN_SETUP: 'true' };
  const noTokenStatus = await request(repository, noTokenEnv, '/api/admin/setup-status');
  assert.equal((await json(noTokenStatus)).data.setupAvailable, false);
  const noToken = await request(repository, noTokenEnv, '/api/admin/setup', {
    method: 'POST', headers, body: JSON.stringify({ setupToken, password, passwordConfirmation: password }),
  });
  assert.equal(noToken.status, 503);
  assert.equal((await json(noToken)).code, 'ADMIN_SETUP_TOKEN_NOT_CONFIGURED');
  assert.equal(repository.adminPasswordHash, null);

  const wrongToken = await request(repository, setupEnv, '/api/admin/setup', {
    method: 'POST', headers: { ...headers, 'x-forwarded-for': '192.0.2.33' }, body: JSON.stringify({ setupToken: 'wrong-token', password, passwordConfirmation: password }),
  });
  assert.equal(wrongToken.status, 403);
  assert.equal((await json(wrongToken)).code, 'ADMIN_SETUP_TOKEN_INVALID');
  assert.equal(repository.adminPasswordHash, null);

  const missingToken = await request(repository, setupEnv, '/api/admin/setup', {
    method: 'POST', headers: { ...headers, 'x-forwarded-for': '192.0.2.34' }, body: JSON.stringify({ password, passwordConfirmation: password }),
  });
  assert.equal(missingToken.status, 400);
  assert.equal(repository.adminPasswordHash, null);

  const csrfBlocked = await request(repository, setupEnv, '/api/admin/setup', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.31' },
    body: JSON.stringify({ password, passwordConfirmation: password }),
  });
  assert.equal(csrfBlocked.status, 403);

  const short = await request(repository, setupEnv, '/api/admin/setup', {
    method: 'POST', headers, body: JSON.stringify({ setupToken, password: 'short', passwordConfirmation: 'short' }),
  });
  assert.equal(short.status, 400);
  const mismatch = await request(repository, setupEnv, '/api/admin/setup', {
    method: 'POST', headers, body: JSON.stringify({ setupToken, password, passwordConfirmation: `${password}-x` }),
  });
  assert.equal(mismatch.status, 400);
  assert.equal(repository.adminPasswordHash, null);

  const created = await request(repository, setupEnv, '/api/admin/setup', {
    method: 'POST', headers, body: JSON.stringify({ setupToken, password, passwordConfirmation: password }),
  });
  assert.equal(created.status, 201);
  const createdPayload = await json(created);
  assert.equal(createdPayload.data.adminConfigured, true);
  assert.ok(String(repository.adminPasswordHash).startsWith('scrypt$16384$8$1$'));
  assert.doesNotMatch(JSON.stringify(createdPayload), new RegExp(password));
  assert.doesNotMatch(JSON.stringify(createdPayload), /scrypt\$/);
  assert.match(created.headers.get('set-cookie') ?? '', /HttpOnly/);

  const repeat = await request(repository, setupEnv, '/api/admin/setup', {
    method: 'POST', headers, body: JSON.stringify({ setupToken, password: 'another-admin-password-456', passwordConfirmation: 'another-admin-password-456' }),
  });
  assert.equal(repeat.status, 409);

  const health = await request(repository, baseEnv, '/api/health');
  assert.equal((await json(health)).data.adminConfigured, true);

  const login = await request(repository, baseEnv, '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.32' },
    body: JSON.stringify({ username: 'saqr', password }),
  });
  assert.equal(login.status, 200);
});

test('environment admin hash takes priority and setup cannot override it', async () => {
  const repository = new FakeRepository();
  repository.adminPasswordHash = await hashAdminPassword('database-admin-password-123');
  const envPassword = 'environment-admin-password-123';
  const env = {
    ADMIN_USERNAME: 'saqr',
    ADMIN_PASSWORD_HASH: await hashAdminPassword(envPassword),
    ADMIN_SESSION_SECRET: 'test-session-secret-with-at-least-32-characters',
    SAQRCAR_ADMIN_SETUP: 'true',
    SAQRCAR_ADMIN_SETUP_TOKEN: 'test-setup-token-123456',
  };
  const status = await request(repository, env, '/api/admin/setup-status');
  assert.deepEqual((await json(status)).data, { adminConfigured: true, setupAvailable: false });
  const setup = await request(repository, env, '/api/admin/setup', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-saqrcar-admin': '1', 'x-forwarded-for': '192.0.2.40' },
    body: JSON.stringify({ setupToken: 'test-setup-token-123456', password: 'replacement-password-123', passwordConfirmation: 'replacement-password-123' }),
  });
  assert.equal(setup.status, 409);

  const databaseLogin = await request(repository, env, '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.41' },
    body: JSON.stringify({ username: 'saqr', password: 'database-admin-password-123' }),
  });
  assert.equal(databaseLogin.status, 401);
  const environmentLogin = await request(repository, env, '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.41' },
    body: JSON.stringify({ username: 'saqr', password: envPassword }),
  });
  assert.equal(environmentLogin.status, 200);
});

class FakeMigrationClient implements MigrationClient {
  columns = new Map<string, Record<string, string>>();
  queries: string[] = [];
  renamed: string[] = [];
  appliedSql: string[] = [];

  constructor(initial: Record<string, Record<string, string>>) {
    for (const [table, columns] of Object.entries(initial)) this.columns.set(table, { ...columns });
  }

  async query(text: string) {
    this.queries.push(text);
    if (text.includes('information_schema.columns')) {
      const rows: Array<Record<string, unknown>> = [];
      for (const [table, columns] of this.columns) {
        for (const [column, type] of Object.entries(columns)) {
          rows.push({ table_name: table, column_name: column, data_type: type });
        }
      }
      return { rows };
    }
    const rename = text.match(/alter table public\."([^"]+)" rename to "([^"]+)"/);
    if (rename) {
      const [, from, to] = rename;
      const columns = this.columns.get(from);
      assert.ok(columns);
      this.columns.delete(from);
      this.columns.set(to, columns);
      this.renamed.push(`${from}->${to}`);
      return { rows: [] };
    }
    if (text.includes('create table if not exists cars')) {
      this.appliedSql.push(text);
      for (const table of TARGET_TABLES) this.columns.set(table, { ...EXPECTED_SCHEMA[table] });
      return { rows: [] };
    }
    return { rows: [] };
  }
}

test('auto-migration is disabled unless the explicit environment flag is true', async () => {
  const repository = new FakeRepository();
  let loaderCalls = 0;
  const response = await request(
    repository,
    { DATABASE_URL: 'postgresql://private-user:private-password@example.invalid/db' },
    '/api/health',
    {},
    async () => {
      loaderCalls += 1;
      return loadMigrationSql();
    },
  );
  assert.equal(response.status, 200);
  const payload = await json(response);
  assert.equal(payload.data.migration, 'disabled');
  assert.equal(repository.autoMigrationCalls, 0);
  assert.equal(loaderCalls, 0);
  assert.doesNotMatch(JSON.stringify(payload), /private-user|private-password|DATABASE_URL/);
});

test('auto-migration health response reports status without exposing secrets', async () => {
  const repository = new FakeRepository();
  const env = {
    SAQRCAR_AUTO_MIGRATE: 'true',
    DATABASE_URL: 'postgresql://private-user:private-password@example.invalid/db',
    ADMIN_SESSION_SECRET: 'private-session-secret-value-with-enough-length',
  };
  const response = await request(repository, env, '/api/health', {}, loadMigrationSql);
  assert.equal(response.status, 200);
  const payload = await json(response);
  assert.equal(payload.data.migration, 'applied');
  assert.equal(repository.autoMigrationCalls, 1);
  assert.doesNotMatch(JSON.stringify(payload), /private-user|private-password|private-session-secret|DATABASE_URL/);

  repository.autoMigrationShouldFail = true;
  const failed = await request(repository, env, '/api/health', {}, loadMigrationSql);
  assert.equal(failed.status, 503);
  const failedPayload = await json(failed);
  assert.equal(failedPayload.data.migration, 'failed');
  assert.doesNotMatch(JSON.stringify(failedPayload), /private-user|private-password|private-session-secret|private detail/);
});

test('auto-migration preserves mismatched tables, applies the stored migration, and is idempotent', async () => {
  const migrationSql = await loadMigrationSql();
  const client = new FakeMigrationClient({
    cars: { id: 'text', monthly: 'numeric', payload: 'jsonb' },
    bookings: { ...EXPECTED_SCHEMA.bookings },
    legacy_setup_cars: { id: 'text' },
  });

  const first = await runAutoMigrationWithClient(client, migrationSql);
  assert.equal(first.status, 'applied');
  assert.equal(first.renamedTables, 2);
  assert.equal(first.seededCars, true);
  assert.equal(client.renamed.length, 2);
  assert.ok(client.renamed.every((name) => name.includes('legacy_auto_migrate_')));
  assert.equal(client.appliedSql.length, 1);
  assert.equal(client.appliedSql[0], migrationSql);
  assert.match(client.appliedSql[0], /'car-1'.*138000, 1850/);
  assert.match(client.appliedSql[0], /'car-2'.*545000, 7200/);
  assert.ok(client.columns.has('legacy_setup_cars'));
  assert.ok(client.queries.some((query) => query.includes('pg_advisory_xact_lock')));

  const second = await runAutoMigrationWithClient(client, migrationSql);
  assert.equal(second.status, 'already_current');
  assert.equal(second.renamedTables, 0);
  assert.equal(second.seededCars, false);
  assert.equal(client.renamed.length, 2);
  assert.equal(client.appliedSql.length, 1);
});

test('auto-migration does not re-seed cars when only a non-car table is missing', async () => {
  const migrationSql = await loadMigrationSql();
  const initial = Object.fromEntries(
    TARGET_TABLES.filter((table) => table !== 'notifications').map((table) => [table, { ...EXPECTED_SCHEMA[table] }]),
  );
  const client = new FakeMigrationClient(initial);
  const result = await runAutoMigrationWithClient(client, migrationSql);
  assert.equal(result.status, 'applied');
  assert.equal(result.renamedTables, 0);
  assert.equal(result.seededCars, false);
  assert.equal(client.appliedSql.length, 1);
  assert.doesNotMatch(client.appliedSql[0], /insert into cars/i);
});

test('admin dashboard uses the storefront style and shows a clear active state', async () => {
  const source = (
    await Promise.all(
      [
        '../src/admin/AdminApp.tsx',
        '../src/admin/labels.ts',
        '../src/admin/hooks/useAdminData.ts',
        '../src/admin/components/Brand.tsx',
      ].map((path) => readFile(new URL(path, import.meta.url), 'utf8')),
    )
  ).join('\n');
  assert.match(source, /SAQR للسيارات/);
  assert.match(source, /SAQR AUTOMOTIVE/);
  assert.match(source, /لوحة التحكم مفعّلة/);
  assert.match(source, /لا توجد طلبات حجز بعد/);
  assert.match(source, /bg-bg/);
  assert.match(source, /bg-surface/);
  assert.match(source, /border-border/);
  assert.match(source, /bg-accent/);
  assert.match(source, /Promise\.allSettled/);
  assert.doesNotMatch(source, /#0b1220|#c9a227|#f3d36b|rounded-3xl|shadow-2xl/);
  assert.match(source, /const saved = await adminApi\.saveCar[\s\S]*?setEditingCar\(null\);[\s\S]*?setMessage\(t\.saved\)/);
  assert.match(source, /await adminApi\.deleteCar\(id\);[\s\S]*?setEditingCar\(null\);[\s\S]*?setMessage\(t\.deleted\)/);
  assert.doesNotMatch(source, /setEditingCar\(saved\)/);
  assert.match(source, /carEditorRef\.current\?\.scrollIntoView/);
  assert.match(source, /querySelector<HTMLElement>\('input:not\(\[disabled\]\), select, textarea'\)/);
});

test('configured admin session can load every dashboard section', async () => {
  const repository = new FakeRepository();
  const password = 'configured-admin-password-123';
  repository.adminPasswordHash = await hashAdminPassword(password);
  const env = {
    ADMIN_USERNAME: 'saqr',
    ADMIN_SESSION_SECRET: 'test-session-secret-with-at-least-32-characters',
  };

  const status = await request(repository, env, '/api/admin/setup-status');
  assert.deepEqual((await json(status)).data, { adminConfigured: true, setupAvailable: false });

  const login = await request(repository, env, '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.50' },
    body: JSON.stringify({ username: 'saqr', password }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie);

  for (const path of [
    '/api/admin/me',
    '/api/admin/overview',
    '/api/admin/cars',
    '/api/admin/bookings',
    '/api/admin/services',
    '/api/admin/notifications',
  ]) {
    const response = await request(repository, env, path, { headers: { cookie } });
    assert.equal(response.status, 200, path);
    assert.equal((await json(response)).success, true, path);
  }

  const overview = await request(repository, env, '/api/admin/overview', { headers: { cookie } });
  const overviewPayload = await json(overview);
  assert.equal(overviewPayload.data.carsTotal, 8);
  assert.equal(overviewPayload.data.bookingsTotal, 0);
  assert.equal(overviewPayload.data.servicesTotal, 0);
});


test('site settings default publicly and update through the Dashboard API', async () => {
  const publicDefaults = await request(null, {}, '/api/settings');
  assert.equal(publicDefaults.status, 200);
  assert.deepEqual((await json(publicDefaults)).data, defaultSiteSettings);

  const repository = new FakeRepository();
  const password = 'settings-admin-password-123';
  const env = {
    ADMIN_USERNAME: 'saqr-admin',
    ADMIN_PASSWORD_HASH: await hashAdminPassword(password),
    ADMIN_SESSION_SECRET: 'test-session-secret-at-least-32-characters',
  };
  const updated: SiteSettings = {
    branches: [{ nameAr: 'غزة · الفرع الرئيسي', nameEn: 'Gaza · Main Branch' }],
    phoneNumbers: ['+972 599 000 111', '0599000222'],
    heroStatAr: '+25 سيارة جاهزة للتسليم الفوري',
    heroStatEn: '+25 Cars Ready for Immediate Delivery',
  };

  const unauthorized = await request(repository, env, '/api/admin/settings', {
    method: 'PUT',
    headers: { 'content-type': 'application/json', 'x-saqrcar-admin': '1' },
    body: JSON.stringify(updated),
  });
  assert.equal(unauthorized.status, 401);
  assert.deepEqual(repository.siteSettings, defaultSiteSettings);

  const login = await request(repository, env, '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.60' },
    body: JSON.stringify({ username: 'saqr-admin', password }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie);
  const authHeaders = { cookie, 'x-saqrcar-admin': '1', 'content-type': 'application/json' };

  const invalid = await request(repository, env, '/api/admin/settings', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ ...updated, branches: [] }),
  });
  assert.equal(invalid.status, 400);

  const saved = await request(repository, env, '/api/admin/settings', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify(updated),
  });
  assert.equal(saved.status, 200);
  assert.deepEqual((await json(saved)).data, updated);

  const publicUpdated = await request(repository, env, '/api/settings');
  assert.deepEqual((await json(publicUpdated)).data, updated);
  assert.ok(repository.audits.includes('settings.update'));
});

test('admin car image accepts a small uploaded data URL and rejects invalid uploads', async () => {
  const repository = new FakeRepository();
  const password = 'image-admin-password-123';
  const env = {
    ADMIN_USERNAME: 'saqr-admin',
    ADMIN_PASSWORD_HASH: await hashAdminPassword(password),
    ADMIN_SESSION_SECRET: 'test-session-secret-at-least-32-characters',
  };
  const login = await request(repository, env, '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.61' },
    body: JSON.stringify({ username: 'saqr-admin', password }),
  });
  const cookie = login.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie);
  const authHeaders = { cookie, 'x-saqrcar-admin': '1', 'content-type': 'application/json' };

  const uploaded = structuredClone(repository.cars[0]);
  uploaded.car.image = 'data:image/png;base64,iVBORw0KGgo=';
  const saved = await request(repository, env, '/api/admin/cars/car-1', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ car: uploaded.car, status: 'available', isPublished: true }),
  });
  assert.equal(saved.status, 200);
  assert.equal(repository.cars[0].car.image, uploaded.car.image);

  const publicCars = await request(repository, env, '/api/cars');
  assert.equal((await json(publicCars)).data[0].image, uploaded.car.image);

  const gif = structuredClone(repository.cars[0]);
  gif.car.image = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  const rejectedGif = await request(repository, env, '/api/admin/cars/car-1', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ car: gif.car, status: 'available', isPublished: true }),
  });
  assert.equal(rejectedGif.status, 400);

  const oversized = structuredClone(repository.cars[0]);
  oversized.car.image = `data:image/jpeg;base64,${'A'.repeat(Math.ceil((2 * 1024 * 1024 + 3) / 3) * 4)}`;
  const rejectedOversized = await request(repository, env, '/api/admin/cars/car-1', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ car: oversized.car, status: 'available', isPublished: true }),
  });
  assert.equal(rejectedOversized.status, 400);
  assert.equal(repository.cars[0].car.image, uploaded.car.image);
});

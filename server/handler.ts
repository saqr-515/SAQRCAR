import { randomBytes } from 'node:crypto';
import { cloneSiteSettings, defaultSiteSettings } from '../src/types/site-settings';
import {
  ADMIN_COOKIE_NAME,
  clearSessionCookie,
  createSessionToken,
  hashRateLimitBucket,
  hashSessionToken,
  isValidSessionToken,
  readCookie,
  safeEqual,
  sessionCookie,
  hashAdminPassword,
  verifyAdminPassword,
} from './auth';
import { autoMigrateEnabled, loadMigrationSql } from './migration';
import { deliverExternalNotification } from './notifications';
import { createRepository } from './repository';
import type { Repository } from './types';
import {
  adminCarSchema,
  adminLoginSchema,
  adminSetupSchema,
  bookingSchema,
  leadStatusSchema,
  leadUpdateSchema,
  phoneLoginSchema,
  serviceInquirySchema,
  siteSettingsSchema,
  validationErrors,
} from './validation';

const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;
const MAX_BODY_BYTES = 128 * 1024;
// Admin car saves may carry one uploaded image as a data URL (up to 2 MB
// decoded, about 2.8 MB encoded) plus the rest of the car fields.
const MAX_ADMIN_CAR_BODY_BYTES = 4 * 1024 * 1024;

export interface HandlerDependencies {
  repository?: Repository | null;
  env?: NodeJS.ProcessEnv;
  deliverNotification?: typeof deliverExternalNotification;
  loadMigrationSql?: () => Promise<string>;
}

function json(status: number, payload: Record<string, unknown>, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...headers,
    },
  });
}

function success(status: number, data: unknown, meta?: Record<string, unknown>, headers?: Record<string, string>): Response {
  return json(status, { success: true, data, ...(meta ? { meta } : {}) }, headers);
}

function failure(status: number, code: string, message: string, errors?: unknown): Response {
  return json(status, { success: false, code, message, ...(errors ? { errors } : {}) });
}

async function readJson(request: Request, maxBodyBytes: number = MAX_BODY_BYTES): Promise<unknown> {
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > maxBodyBytes) {
    const error = new Error('Request body is too large') as Error & { status?: number; code?: string };
    error.status = 413;
    error.code = 'BODY_TOO_LARGE';
    throw error;
  }
  if (!text.trim()) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    const error = new Error('Request body must be valid JSON') as Error & { status?: number; code?: string };
    error.status = 400;
    error.code = 'INVALID_JSON';
    throw error;
  }
}

function reference(prefix: 'B' | 'S'): string {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  return `SAQR-${prefix}-${date}-${randomBytes(3).toString('hex').toUpperCase()}`;
}

function clientBucket(request: Request, scope: string): string {
  const forwarded = request.headers.get('x-nf-client-connection-ip') || request.headers.get('x-forwarded-for') || 'unknown';
  const ip = forwarded.split(',')[0].trim();
  return hashRateLimitBucket(`${scope}:${ip}`);
}

function adminBaseConfig(env: NodeJS.ProcessEnv) {
  const username = env.ADMIN_USERNAME?.trim();
  const sessionSecret = env.ADMIN_SESSION_SECRET?.trim();
  if (!username || !sessionSecret || sessionSecret.length < 32) return null;
  return { username, sessionSecret };
}

function adminSetupEnabled(env: NodeJS.ProcessEnv): boolean {
  return env.SAQRCAR_ADMIN_SETUP?.trim().toLowerCase() === 'true';
}

function adminSetupToken(env: NodeJS.ProcessEnv): string | null {
  const token = env.SAQRCAR_ADMIN_SETUP_TOKEN?.trim();
  return token ? token : null;
}

async function resolveAdminConfig(env: NodeJS.ProcessEnv, repository: Repository | null) {
  const base = adminBaseConfig(env);
  if (!base) return null;
  const envPasswordHash = env.ADMIN_PASSWORD_HASH?.trim();
  if (envPasswordHash) return { ...base, passwordHash: envPasswordHash };
  if (!repository) return null;
  try {
    const passwordHash = await repository.getAdminPasswordHash();
    return passwordHash ? { ...base, passwordHash } : null;
  } catch {
    return null;
  }
}

async function requireAdmin(
  request: Request,
  repository: Repository,
  env: NodeJS.ProcessEnv,
): Promise<{ username: string; tokenHash: string } | Response> {
  const config = await resolveAdminConfig(env, repository);
  if (!config) return failure(503, 'ADMIN_NOT_CONFIGURED', 'Admin access is not configured yet');
  const token = readCookie(request, ADMIN_COOKIE_NAME);
  if (!token || !isValidSessionToken(token, config.sessionSecret)) {
    return failure(401, 'ADMIN_UNAUTHORIZED', 'Admin login required');
  }
  const tokenHash = hashSessionToken(token);
  const session = await repository.findAdminSession(tokenHash);
  if (!session) return failure(401, 'ADMIN_UNAUTHORIZED', 'Admin session expired');
  if (request.method !== 'GET' && request.headers.get('x-saqrcar-admin') !== '1') {
    return failure(403, 'ADMIN_CSRF_CHECK_FAILED', 'Missing admin request header');
  }
  return { username: session.username, tokenHash };
}

function databaseRequired(): Response {
  return failure(
    503,
    'DATABASE_NOT_CONFIGURED',
    'قاعدة البيانات غير مهيأة بعد، لذلك لم يتم حفظ الطلب. / Database is not configured yet, so the request was not saved.',
  );
}

export async function handleApiRequest(request: Request, dependencies: HandlerDependencies = {}): Promise<Response> {
  const env = dependencies.env ?? process.env;
  const repository = dependencies.repository === undefined ? createRepository(env) : dependencies.repository;
  const deliver = dependencies.deliverNotification ?? deliverExternalNotification;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  try {
    if (path === '/api/health' && method === 'GET') {
      let database: 'not_configured' | 'connected' | 'unreachable' = repository ? 'unreachable' : 'not_configured';
      let migration: 'disabled' | 'not_configured' | 'applied' | 'already_current' | 'failed' =
        autoMigrateEnabled(env) ? (repository ? 'failed' : 'not_configured') : 'disabled';

      if (repository && autoMigrateEnabled(env)) {
        try {
          const migrationSql = await (dependencies.loadMigrationSql ?? loadMigrationSql)();
          const result = await repository.runAutoMigration(migrationSql);
          migration = result.status;
        } catch {
          migration = 'failed';
        }
      }

      if (repository) {
        try {
          await repository.healthCheck();
          database = 'connected';
        } catch {
          database = 'unreachable';
        }
      }

      const migrationFailed = migration === 'failed';
      return success(migrationFailed ? 503 : 200, {
        status: migrationFailed ? 'degraded' : 'ok',
        service: 'SAQRCAR API',
        database,
        migration,
        adminConfigured: Boolean(await resolveAdminConfig(env, repository)),
        timestamp: new Date().toISOString(),
      });
    }

    if (path === '/api/settings' && method === 'GET') {
      if (repository) {
        try {
          return success(200, await repository.getSiteSettings(), { source: 'database' });
        } catch {
          // Label defaults below keep the header/footer readable; they never
          // stand in for car inventory.
        }
      }
      return success(200, cloneSiteSettings(defaultSiteSettings), { source: 'default' });
    }

    if (path === '/api/cars' && method === 'GET') {
      if (!repository) return databaseRequired();
      try {
        const cars = await repository.listPublicCars();
        return success(200, cars, { source: 'database' });
      } catch {
        return failure(
          503,
          'DATABASE_UNAVAILABLE',
          'تعذّر تحميل السيارات حالياً. حاول مرة أخرى بعد قليل. / Cars could not be loaded right now. Please try again shortly.',
        );
      }
    }

    const publicCarMatch = path.match(/^\/api\/cars\/([^/]+)$/);
    if (publicCarMatch && method === 'GET') {
      if (!repository) return databaseRequired();
      const id = decodeURIComponent(publicCarMatch[1]);
      try {
        const car = await repository.getPublicCar(id);
        return car
          ? success(200, car, { source: 'database' })
          : failure(404, 'CAR_NOT_FOUND', 'Car not found');
      } catch {
        return failure(
          503,
          'DATABASE_UNAVAILABLE',
          'تعذّر تحميل السيارة حالياً. حاول مرة أخرى بعد قليل. / The car could not be loaded right now. Please try again shortly.',
        );
      }
    }

    if (path === '/api/bookings' && method === 'POST') {
      if (!repository) return databaseRequired();
      const parsed = bookingSchema.safeParse(await readJson(request));
      if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
      const allowed = await repository.consumeRateLimit(clientBucket(request, 'booking'), 10, 15 * 60);
      if (!allowed) return failure(429, 'RATE_LIMITED', 'Too many requests. Please try again later.');
      const { website: _website, ...input } = parsed.data;
      const result = await repository.createBooking(input, reference('B'));
      await deliver(repository, result.notification, env).catch(() => undefined);
      return success(201, { reference: result.lead.reference, status: result.lead.status, lead: result.lead });
    }

    if (path === '/api/services/inquire' && method === 'POST') {
      if (!repository) return databaseRequired();
      const parsed = serviceInquirySchema.safeParse(await readJson(request));
      if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
      const allowed = await repository.consumeRateLimit(clientBucket(request, 'service'), 10, 15 * 60);
      if (!allowed) return failure(429, 'RATE_LIMITED', 'Too many requests. Please try again later.');
      const { website: _website, ...input } = parsed.data;
      const result = await repository.createService(input, reference('S'));
      await deliver(repository, result.notification, env).catch(() => undefined);
      return success(201, { reference: result.lead.reference, status: result.lead.status, lead: result.lead });
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const parsed = phoneLoginSchema.safeParse(await readJson(request));
      if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
      return failure(501, 'OTP_NOT_CONFIGURED', 'Phone login is not configured yet');
    }

    if (path === '/api/admin/setup-status' && method === 'GET') {
      const base = adminBaseConfig(env);
      const envPasswordHash = env.ADMIN_PASSWORD_HASH?.trim();
      let databasePasswordConfigured = false;
      if (repository && !envPasswordHash) {
        try {
          databasePasswordConfigured = Boolean(await repository.getAdminPasswordHash());
        } catch {
          databasePasswordConfigured = false;
        }
      }
      const adminConfigured = Boolean(base && (envPasswordHash || databasePasswordConfigured));
      return success(200, {
        adminConfigured,
        setupAvailable: Boolean(
          repository && base && adminSetupEnabled(env) && adminSetupToken(env) && !envPasswordHash && !databasePasswordConfigured,
        ),
      });
    }

    if (path === '/api/admin/setup' && method === 'POST') {
      if (!repository) return databaseRequired();
      if (request.headers.get('x-saqrcar-admin') !== '1') {
        return failure(403, 'ADMIN_CSRF_CHECK_FAILED', 'Missing admin request header');
      }
      if (!adminSetupEnabled(env)) {
        return failure(403, 'ADMIN_SETUP_DISABLED', 'Admin setup is not available');
      }
      const setupToken = adminSetupToken(env);
      if (!setupToken) {
        return failure(503, 'ADMIN_SETUP_TOKEN_NOT_CONFIGURED', 'Admin setup is not available');
      }
      const base = adminBaseConfig(env);
      if (!base) return failure(503, 'ADMIN_NOT_CONFIGURED', 'Admin access is not configured yet');
      if (env.ADMIN_PASSWORD_HASH?.trim()) {
        return failure(409, 'ADMIN_ALREADY_CONFIGURED', 'Admin access is already configured');
      }
      const allowed = await repository.consumeRateLimit(clientBucket(request, 'admin-setup'), 5, 15 * 60);
      if (!allowed) return failure(429, 'RATE_LIMITED', 'Too many setup attempts. Please try again later.');
      const parsed = adminSetupSchema.safeParse(await readJson(request));
      if (!parsed.success) {
        return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
      }
      if (!safeEqual(parsed.data.setupToken, setupToken)) {
        return failure(403, 'ADMIN_SETUP_TOKEN_INVALID', 'Admin setup token is not valid');
      }
      if (await repository.getAdminPasswordHash()) {
        return failure(409, 'ADMIN_ALREADY_CONFIGURED', 'Admin access is already configured');
      }
      const passwordHash = await hashAdminPassword(parsed.data.password);
      const created = await repository.createAdminPasswordHash(passwordHash);
      if (!created) {
        return failure(409, 'ADMIN_ALREADY_CONFIGURED', 'Admin access is already configured');
      }
      const { token, tokenHash } = createSessionToken(base.sessionSecret);
      const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
      await repository.createAdminSession(base.username, tokenHash, expiresAt);
      await repository.writeAudit(base.username, 'admin.setup').catch(() => undefined);
      return success(
        201,
        { username: base.username, expiresAt: expiresAt.toISOString(), adminConfigured: true },
        undefined,
        { 'set-cookie': sessionCookie(token, request, SESSION_MAX_AGE_SECONDS) },
      );
    }

    if (path === '/api/admin/login' && method === 'POST') {
      if (!repository) return databaseRequired();
      const config = await resolveAdminConfig(env, repository);
      if (!config) return failure(503, 'ADMIN_NOT_CONFIGURED', 'Admin access is not configured yet');
      const parsed = adminLoginSchema.safeParse(await readJson(request));
      if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
      const allowed = await repository.consumeRateLimit(clientBucket(request, 'admin-login'), 8, 15 * 60);
      if (!allowed) return failure(429, 'RATE_LIMITED', 'Too many login attempts. Please try again later.');
      const usernameMatches = safeEqual(parsed.data.username, config.username);
      const passwordMatches = await verifyAdminPassword(parsed.data.password, config.passwordHash);
      if (!usernameMatches || !passwordMatches) {
        return failure(401, 'ADMIN_INVALID_CREDENTIALS', 'Invalid admin username or password');
      }
      const { token, tokenHash } = createSessionToken(config.sessionSecret);
      const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
      await repository.createAdminSession(config.username, tokenHash, expiresAt);
      await repository.writeAudit(config.username, 'admin.login').catch(() => undefined);
      return success(
        200,
        { username: config.username, expiresAt: expiresAt.toISOString() },
        undefined,
        { 'set-cookie': sessionCookie(token, request, SESSION_MAX_AGE_SECONDS) },
      );
    }

    if (path.startsWith('/api/admin/')) {
      if (!repository) return databaseRequired();
      const admin = await requireAdmin(request, repository, env);
      if (admin instanceof Response) return admin;

      if (path === '/api/admin/logout' && method === 'POST') {
        await repository.revokeAdminSession(admin.tokenHash);
        await repository.writeAudit(admin.username, 'admin.logout').catch(() => undefined);
        return success(200, { loggedOut: true }, undefined, { 'set-cookie': clearSessionCookie(request) });
      }

      if (path === '/api/admin/me' && method === 'GET') {
        return success(200, { username: admin.username });
      }

      if (path === '/api/admin/overview' && method === 'GET') {
        return success(200, await repository.getOverview());
      }

      if (path === '/api/admin/settings' && method === 'GET') {
        return success(200, await repository.getSiteSettings());
      }

      if (path === '/api/admin/settings' && method === 'PUT') {
        const parsed = siteSettingsSchema.safeParse(await readJson(request));
        if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
        const saved = await repository.updateSiteSettings(parsed.data);
        await repository.writeAudit(admin.username, 'settings.update');
        return success(200, saved);
      }

      if (path === '/api/admin/cars' && method === 'GET') {
        return success(200, await repository.listAdminCars());
      }

      if (path === '/api/admin/cars' && method === 'POST') {
        const parsed = adminCarSchema.safeParse(await readJson(request, MAX_ADMIN_CAR_BODY_BYTES));
        if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
        const saved = await repository.upsertAdminCar(parsed.data.car, parsed.data.status, parsed.data.isPublished);
        await repository.writeAudit(admin.username, 'car.upsert', 'car', saved.car.id, { status: saved.status, isPublished: saved.isPublished });
        return success(201, saved);
      }

      const adminCarMatch = path.match(/^\/api\/admin\/cars\/([^/]+)$/);
      if (adminCarMatch && method === 'PUT') {
        const id = decodeURIComponent(adminCarMatch[1]);
        const parsed = adminCarSchema.safeParse(await readJson(request, MAX_ADMIN_CAR_BODY_BYTES));
        if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
        if (parsed.data.car.id !== id) return failure(400, 'CAR_ID_MISMATCH', 'Car ID in URL and body must match');
        const saved = await repository.upsertAdminCar(parsed.data.car, parsed.data.status, parsed.data.isPublished);
        await repository.writeAudit(admin.username, 'car.upsert', 'car', saved.car.id, { status: saved.status, isPublished: saved.isPublished });
        return success(200, saved);
      }

      if (adminCarMatch && method === 'DELETE') {
        const id = decodeURIComponent(adminCarMatch[1]);
        const deleted = await repository.deleteAdminCar(id);
        if (!deleted) return failure(404, 'CAR_NOT_FOUND', 'Car not found');
        await repository.writeAudit(admin.username, 'car.delete', 'car', id);
        return success(200, { deleted: true, id });
      }

      if (path === '/api/admin/bookings' && method === 'GET') {
        const rawStatus = url.searchParams.get('status');
        const parsedStatus = rawStatus ? leadStatusSchema.safeParse(rawStatus) : null;
        if (parsedStatus && !parsedStatus.success) return failure(400, 'VALIDATION_ERROR', 'Invalid lead status');
        return success(200, await repository.listBookings(parsedStatus?.data));
      }

      const bookingMatch = path.match(/^\/api\/admin\/bookings\/([^/]+)$/);
      if (bookingMatch && method === 'PATCH') {
        const parsed = leadUpdateSchema.safeParse(await readJson(request));
        if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
        const updated = await repository.updateBooking(decodeURIComponent(bookingMatch[1]), parsed.data.status, parsed.data.adminNotes);
        if (!updated) return failure(404, 'BOOKING_NOT_FOUND', 'Booking not found');
        await repository.writeAudit(admin.username, 'booking.update', 'booking', updated.id, { status: updated.status });
        return success(200, updated);
      }

      if (path === '/api/admin/services' && method === 'GET') {
        const rawStatus = url.searchParams.get('status');
        const parsedStatus = rawStatus ? leadStatusSchema.safeParse(rawStatus) : null;
        if (parsedStatus && !parsedStatus.success) return failure(400, 'VALIDATION_ERROR', 'Invalid lead status');
        return success(200, await repository.listServices(parsedStatus?.data));
      }

      const serviceMatch = path.match(/^\/api\/admin\/services\/([^/]+)$/);
      if (serviceMatch && method === 'PATCH') {
        const parsed = leadUpdateSchema.safeParse(await readJson(request));
        if (!parsed.success) return failure(400, 'VALIDATION_ERROR', 'Please check the submitted fields', validationErrors(parsed.error));
        const updated = await repository.updateService(decodeURIComponent(serviceMatch[1]), parsed.data.status, parsed.data.adminNotes);
        if (!updated) return failure(404, 'SERVICE_NOT_FOUND', 'Service request not found');
        await repository.writeAudit(admin.username, 'service.update', 'service_request', updated.id, { status: updated.status });
        return success(200, updated);
      }

      if (path === '/api/admin/notifications' && method === 'GET') {
        return success(200, await repository.listNotifications(url.searchParams.get('unread') === 'true'));
      }

      if (path === '/api/admin/notifications/read-all' && method === 'POST') {
        const updated = await repository.markAllNotificationsRead();
        return success(200, { updated });
      }

      const notificationMatch = path.match(/^\/api\/admin\/notifications\/([^/]+)\/read$/);
      if (notificationMatch && method === 'PATCH') {
        const updated = await repository.markNotificationRead(decodeURIComponent(notificationMatch[1]));
        if (!updated) return failure(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found');
        return success(200, { updated: true });
      }
    }

    return failure(404, 'NOT_FOUND', 'API route not found');
  } catch (error) {
    const known = error as Error & { status?: number; code?: string };
    if (known.status && known.code) return failure(known.status, known.code, known.message);
    console.error('SAQRCAR API error', error instanceof Error ? error.message : 'Unknown error');
    return failure(500, 'INTERNAL_ERROR', 'Something went wrong. Please try again later.');
  }
}

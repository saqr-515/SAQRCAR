import type { Car } from '../src/types/car';
import type { SiteSettings } from '../src/types/site-settings';

export type { SiteSettings };
import type { AutoMigrationResult } from './migration';

export type CarStatus = 'available' | 'reserved' | 'sold' | 'archived';
export type LeadStatus = 'new' | 'contacted' | 'confirmed' | 'completed' | 'cancelled';
export type ServiceActionType = 'test-drive' | 'quote' | 'showroom' | 'maintenance' | 'financing';
export type NotificationExternalStatus = 'pending' | 'sent' | 'failed' | 'skipped';

export interface AdminCar {
  car: Car;
  status: CarStatus;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookingLead {
  id: string;
  reference: string;
  carId: string | null;
  carNameAr: string;
  carNameEn: string;
  fullName: string;
  phone: string;
  email: string | null;
  startDate: string | null;
  endDate: string | null;
  pickupLocation: string;
  notes: string | null;
  status: LeadStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceLead {
  id: string;
  reference: string;
  fullName: string;
  phone: string;
  location: string;
  actionType: ServiceActionType;
  date: string | null;
  notes: string | null;
  status: LeadStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminNotification {
  id: string;
  type: 'booking' | 'service' | 'system';
  title: string;
  body: string;
  entityType: string | null;
  entityId: string | null;
  reference: string | null;
  isRead: boolean;
  externalStatus: NotificationExternalStatus;
  externalError: string | null;
  externalAttempts: number;
  createdAt: string;
  updatedAt: string;
}

export interface OverviewStats {
  carsTotal: number;
  carsPublished: number;
  carsAvailable: number;
  bookingsTotal: number;
  bookingsNew: number;
  servicesTotal: number;
  servicesNew: number;
  unreadNotifications: number;
  recentBookings: BookingLead[];
  recentServices: ServiceLead[];
}

export interface CreateBookingInput {
  carId: string;
  fullName: string;
  phone: string;
  email?: string;
  startDate?: string;
  endDate?: string;
  pickupLocation: string;
  notes?: string;
}

export interface CreateServiceInput {
  fullName: string;
  phone: string;
  location: string;
  actionType: ServiceActionType;
  date?: string;
  notes?: string;
}

export interface Repository {
  healthCheck(): Promise<void>;
  runAutoMigration(migrationSql: string): Promise<AutoMigrationResult>;
  getSiteSettings(): Promise<SiteSettings>;
  updateSiteSettings(settings: SiteSettings): Promise<SiteSettings>;
  listPublicCars(): Promise<Car[]>;
  getPublicCar(id: string): Promise<Car | null>;
  createBooking(input: CreateBookingInput, reference: string): Promise<{ lead: BookingLead; notification: AdminNotification }>;
  createService(input: CreateServiceInput, reference: string): Promise<{ lead: ServiceLead; notification: AdminNotification }>;
  updateNotificationDelivery(id: string, status: NotificationExternalStatus, error?: string | null): Promise<void>;
  consumeRateLimit(bucket: string, limit: number, windowSeconds: number): Promise<boolean>;
  getAdminPasswordHash(): Promise<string | null>;
  createAdminPasswordHash(passwordHash: string): Promise<boolean>;
  createAdminSession(username: string, tokenHash: string, expiresAt: Date): Promise<void>;
  findAdminSession(tokenHash: string): Promise<{ username: string; expiresAt: string } | null>;
  revokeAdminSession(tokenHash: string): Promise<void>;
  getOverview(): Promise<OverviewStats>;
  listAdminCars(): Promise<AdminCar[]>;
  upsertAdminCar(car: Car, status: CarStatus, isPublished: boolean): Promise<AdminCar>;
  deleteAdminCar(id: string): Promise<boolean>;
  listBookings(status?: LeadStatus): Promise<BookingLead[]>;
  updateBooking(id: string, status: LeadStatus, adminNotes?: string | null): Promise<BookingLead | null>;
  listServices(status?: LeadStatus): Promise<ServiceLead[]>;
  updateService(id: string, status: LeadStatus, adminNotes?: string | null): Promise<ServiceLead | null>;
  listNotifications(unreadOnly?: boolean): Promise<AdminNotification[]>;
  markNotificationRead(id: string): Promise<boolean>;
  markAllNotificationsRead(): Promise<number>;
  writeAudit(username: string, action: string, entityType?: string, entityId?: string, metadata?: Record<string, unknown>): Promise<void>;
}

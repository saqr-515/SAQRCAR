import type { Car } from '../types/car';

export type { SiteBranch, SiteSettings } from '../types/site-settings';

export type CarStatus = 'available' | 'reserved' | 'sold' | 'archived';
export type LeadStatus = 'new' | 'contacted' | 'confirmed' | 'completed' | 'cancelled';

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
  actionType: string;
  date: string | null;
  notes: string | null;
  status: LeadStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  entityType: string | null;
  entityId: string | null;
  reference: string | null;
  isRead: boolean;
  externalStatus: 'pending' | 'sent' | 'failed' | 'skipped';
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

import { apiRequest } from '../services/api';
import type { SiteSettings } from '../types/site-settings';
import type { AdminCar, AdminNotification, BookingLead, LeadStatus, OverviewStats, ServiceLead } from './types';

const adminHeaders = { 'x-saqrcar-admin': '1' };

export const adminApi = {
  me: () => apiRequest<{ username: string }>('/api/admin/me'),
  setupStatus: () => apiRequest<{ adminConfigured: boolean; setupAvailable: boolean }>('/api/admin/setup-status'),
  setup: (setupToken: string, password: string, passwordConfirmation: string) =>
    apiRequest<{ username: string; adminConfigured: boolean }>('/api/admin/setup', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ setupToken, password, passwordConfirmation }),
    }),
  login: (username: string, password: string) =>
    apiRequest<{ username: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () =>
    apiRequest<{ loggedOut: boolean }>('/api/admin/logout', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({}),
    }),
  overview: () => apiRequest<OverviewStats>('/api/admin/overview'),
  settings: () => apiRequest<SiteSettings>('/api/admin/settings'),
  saveSettings: (settings: SiteSettings) =>
    apiRequest<SiteSettings>('/api/admin/settings', {
      method: 'PUT',
      headers: adminHeaders,
      body: JSON.stringify(settings),
    }),
  cars: () => apiRequest<AdminCar[]>('/api/admin/cars'),
  saveCar: (item: AdminCar, isNew: boolean) =>
    apiRequest<AdminCar>(isNew ? '/api/admin/cars' : `/api/admin/cars/${encodeURIComponent(item.car.id)}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: adminHeaders,
      body: JSON.stringify({ car: item.car, status: item.status, isPublished: item.isPublished }),
    }),
  deleteCar: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/cars/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: adminHeaders,
    }),
  bookings: () => apiRequest<BookingLead[]>('/api/admin/bookings'),
  updateBooking: (id: string, status: LeadStatus, adminNotes: string | null) =>
    apiRequest<BookingLead>(`/api/admin/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ status, adminNotes }),
    }),
  services: () => apiRequest<ServiceLead[]>('/api/admin/services'),
  updateService: (id: string, status: LeadStatus, adminNotes: string | null) =>
    apiRequest<ServiceLead>(`/api/admin/services/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ status, adminNotes }),
    }),
  notifications: () => apiRequest<AdminNotification[]>('/api/admin/notifications'),
  markNotificationRead: (id: string) =>
    apiRequest<{ updated: boolean }>(`/api/admin/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({}),
    }),
  markAllNotificationsRead: () =>
    apiRequest<{ updated: number }>('/api/admin/notifications/read-all', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({}),
    }),
};

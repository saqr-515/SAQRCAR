import { BookingRequest, Car, ServiceInquiryRequest } from '../types/car';

const REQUEST_TIMEOUT_MS = 12000;

// Production uses the same Netlify origin (/api/* Function). VITE_API_URL is
// only an explicit local-development override.
export const API_BASE_URL = (import.meta.env.VITE_API_URL?.trim() || '').replace(/\/+$/, '');

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
  errors?: Array<{ field?: string; message?: string }>;
  meta?: Record<string, unknown>;
}

export interface LeadCreatedResponse {
  reference: string;
  status: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: 'same-origin',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    });

    const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;
    if (!response.ok || !payload?.success) {
      const validationMessage = payload?.errors?.find((error) => error.message)?.message;
      throw new ApiError(
        validationMessage || payload?.message || 'Request failed',
        response.status,
        payload?.code,
      );
    }

    return payload.data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('API unavailable', 0, 'API_UNAVAILABLE');
  } finally {
    window.clearTimeout(timeout);
  }
}

export function fetchCars(): Promise<Car[]> {
  return apiRequest<Car[]>('/api/cars');
}

export async function fetchCarsWithSource(): Promise<{ cars: Car[]; source: 'database' | 'fallback' }> {
  const response = await fetch(`${API_BASE_URL}/api/cars`, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  });
  const payload = (await response.json().catch(() => null)) as ApiResponse<Car[]> | null;
  if (!response.ok || !payload?.success || !Array.isArray(payload.data)) {
    throw new ApiError(payload?.message || 'Request failed', response.status, payload?.code);
  }
  return {
    cars: payload.data,
    source: payload.meta?.source === 'database' ? 'database' : 'fallback',
  };
}

export function createBooking(payload: BookingRequest): Promise<LeadCreatedResponse> {
  return apiRequest<LeadCreatedResponse>('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({ ...payload, website: '' }),
  });
}

export function createServiceInquiry(payload: ServiceInquiryRequest): Promise<LeadCreatedResponse> {
  return apiRequest<LeadCreatedResponse>('/api/services/inquire', {
    method: 'POST',
    body: JSON.stringify({ ...payload, website: '' }),
  });
}

/**
 * Customer phone login intentionally remains unavailable until a real OTP
 * provider is configured. The API returns 501 instead of pretending a code
 * was sent. This is separate from the protected /admin Dashboard login.
 */
export function requestPhoneLogin(phone: string): Promise<unknown> {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

import { BookingRequest, Car, ServiceInquiryRequest } from '../types/car';

const DEFAULT_API_URL = 'http://localhost:5000';
const REQUEST_TIMEOUT_MS = 8000;

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL?.trim() || DEFAULT_API_URL
).replace(/\/+$/, '');

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
  errors?: Array<{ message?: string }>;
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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers
      }
    });

    const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;
    if (!response.ok || !payload?.success) {
      const validationMessage = payload?.errors?.find((error) => error.message)?.message;
      throw new ApiError(
        validationMessage || payload?.message || 'Request failed',
        response.status,
        payload?.code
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
  return request<Car[]>('/api/cars');
}

export function createBooking(payload: BookingRequest): Promise<unknown> {
  return request('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function createServiceInquiry(payload: ServiceInquiryRequest): Promise<unknown> {
  return request('/api/services/inquire', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

/**
 * Phone login intentionally remains unavailable until a real OTP provider is
 * configured. The backend returns 501 instead of pretending a code was sent.
 */
export function requestPhoneLogin(phone: string): Promise<unknown> {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone })
  });
}

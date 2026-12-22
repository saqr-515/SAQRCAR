const DEFAULT_CORS_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

export interface AppConfig {
  port: number;
  corsOrigins: string[];
  otpProvider?: string;
}

function parsePort(value: string | undefined): number {
  if (!value) return 5000;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  return port;
}

function parseCorsOrigins(value: string | undefined): string[] {
  if (!value?.trim()) return DEFAULT_CORS_ORIGINS;

  const origins = value.split(',').map((origin) => origin.trim()).filter(Boolean);
  if (origins.includes('*')) {
    throw new Error(
      'CORS_ORIGIN must list explicit frontend origins; "*" is not allowed with credentials'
    );
  }

  for (const origin of origins) {
    try {
      const url = new URL(origin);
      if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) {
        throw new Error('invalid origin');
      }
    } catch {
      throw new Error(`CORS_ORIGIN contains an invalid origin: ${origin}`);
    }
  }

  return origins;
}

/**
 * Validates configuration that affects security. Phone/OTP login is not
 * implemented yet, so no JWT is issued and JWT_SECRET is not required today.
 * If an OTP provider is configured in the future, a strong JWT_SECRET becomes
 * mandatory and startup fails clearly without it. There is no fallback secret.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const otpProvider = env.OTP_PROVIDER?.trim() || undefined;
  const jwtSecret = env.JWT_SECRET?.trim();

  if (jwtSecret && jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }
  if (otpProvider && !jwtSecret) {
    throw new Error('JWT_SECRET is required when OTP_PROVIDER is configured');
  }

  return {
    port: parsePort(env.PORT),
    corsOrigins: parseCorsOrigins(env.CORS_ORIGIN),
    otpProvider
  };
}

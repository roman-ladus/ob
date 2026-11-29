import { z } from 'zod';
import { loadDotenvFile } from './dotenv';

const schema = z.object({
  SITE_URL: z.string().url().default('http://localhost:4321'),
  DOMAIN: z.string().default('localhost'),
  SESSION_SECRET: z.string().min(16).optional(),
  ADMIN_USERNAME: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  CONTACT_TO: z.string().email().optional(),
});

type AppEnv = z.infer<typeof schema>;

function envVar(key: string): string | undefined {
  const fromProcess = process.env[key];
  if (fromProcess) return fromProcess;
  const meta = import.meta.env as Record<string, string | undefined> | undefined;
  return meta?.[key];
}

export function loadEnv(): AppEnv {
  loadDotenvFile();
  return schema.parse({
    SITE_URL: envVar('SITE_URL'),
    DOMAIN: envVar('DOMAIN'),
    SESSION_SECRET: envVar('SESSION_SECRET'),
    ADMIN_USERNAME: envVar('ADMIN_USERNAME'),
    ADMIN_PASSWORD: envVar('ADMIN_PASSWORD'),
    SMTP_HOST: envVar('SMTP_HOST'),
    SMTP_PORT: envVar('SMTP_PORT'),
    SMTP_USER: envVar('SMTP_USER'),
    SMTP_PASS: envVar('SMTP_PASS'),
    SMTP_FROM: envVar('SMTP_FROM'),
    CONTACT_TO: envVar('CONTACT_TO'),
  });
}

export function requireSessionSecret(): string {
  const secret = envVar('SESSION_SECRET');
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_SECRET must be set (min 16 characters)');
  }
  return secret;
}

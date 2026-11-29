import { z } from 'zod';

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
  CONTACT_TO: z.string().email().optional(),
});

export type AppEnv = z.infer<typeof schema>;

export function loadEnv(): AppEnv {
  return schema.parse({
    SITE_URL: import.meta.env.SITE_URL ?? process.env.SITE_URL,
    DOMAIN: import.meta.env.DOMAIN ?? process.env.DOMAIN,
    SESSION_SECRET: import.meta.env.SESSION_SECRET ?? process.env.SESSION_SECRET,
    ADMIN_USERNAME: import.meta.env.ADMIN_USERNAME ?? process.env.ADMIN_USERNAME,
    ADMIN_PASSWORD: import.meta.env.ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD,
    SMTP_HOST: import.meta.env.SMTP_HOST ?? process.env.SMTP_HOST,
    SMTP_PORT: import.meta.env.SMTP_PORT ?? process.env.SMTP_PORT,
    SMTP_USER: import.meta.env.SMTP_USER ?? process.env.SMTP_USER,
    SMTP_PASS: import.meta.env.SMTP_PASS ?? process.env.SMTP_PASS,
    CONTACT_TO: import.meta.env.CONTACT_TO ?? process.env.CONTACT_TO,
  });
}

export function requireSessionSecret(): string {
  const secret = import.meta.env.SESSION_SECRET ?? process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_SECRET must be set (min 16 characters)');
  }
  return secret;
}
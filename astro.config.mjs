// @ts-check
import { defineConfig, envField } from 'astro/config';
import node from '@astrojs/node';

const site = process.env.SITE_URL ?? 'http://localhost:4321';

export default defineConfig({
  site,
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  // JSON admin APIs use assertOrigin when unauthenticated; multipart /upload uses session only.
  security: { checkOrigin: false },
  env: {
    schema: {
      SITE_URL: envField.string({
        context: 'server',
        access: 'public',
        default: 'http://localhost:4321',
      }),
      DOMAIN: envField.string({
        context: 'server',
        access: 'public',
        default: 'localhost',
      }),
      SESSION_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      ADMIN_USERNAME: envField.string({ context: 'server', access: 'secret', optional: true }),
      ADMIN_PASSWORD: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_HOST: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PORT: envField.number({ context: 'server', access: 'secret', optional: true }),
      SMTP_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PASS: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'ro',
    locales: ['ro', 'ru', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    ssr: {
      external: ['better-sqlite3', 'sharp'],
    },
  },
});

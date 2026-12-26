// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import { envField } from 'astro/config';

const demo = process.env.DEMO_STATIC === '1';
const site = process.env.SITE_URL ?? (demo ? 'https://roman-ladus.github.io' : 'http://localhost:4321');

function demoBase() {
  const raw = process.env.BASE_PATH ?? '/ob/';
  const withLead = raw.startsWith('/') ? raw : `/${raw}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

/** Drop admin, API, uploads, and health routes from the static demo build. */
function demoStaticIntegration() {
  return {
    name: 'demo-static',
    hooks: {
      'astro:route:setup': ({ route }) => {
        route.prerender = true;
      },
    },
  };
}

export default defineConfig({
  site,
  base: demo ? demoBase() : '/',
  output: demo ? 'static' : 'server',
  srcDir: demo ? './.demo-src' : './src',
  outDir: demo ? './dist-demo' : './dist',
  adapter: demo ? undefined : node({ mode: 'standalone' }),
  integrations: demo ? [demoStaticIntegration()] : [],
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

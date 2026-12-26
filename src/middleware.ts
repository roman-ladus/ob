import { defineMiddleware } from 'astro:middleware';
import { isNull, sql } from 'drizzle-orm';
import { ensureBootstrap } from './db/bootstrap';
import { getDb } from './db/client';
import { messages } from './db/schema';
import { SESSION_COOKIE, getUserFromSession, refreshSession } from './lib/auth';
import { isDemoStatic } from './lib/demo-mode';

const ADMIN_PREFIX = '/admin';
const PUBLIC_CACHE = 'public, max-age=60';

function isStaticAssetPath(pathname: string): boolean {
  return (
    pathname === '/_image' ||
    pathname.startsWith('/_image/') ||
    pathname.startsWith('/_astro/') ||
    pathname.startsWith('/uploads/') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/@') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/node_modules/') ||
    /\.(?:svg|png|jpe?g|webp|avif|gif|ico|css|js|mjs|map|woff2?|ttf|txt|xml|webmanifest)$/i.test(
      pathname,
    )
  );
}

export const onRequest = defineMiddleware(async (context, next) => {
  const url = new URL(context.request.url);

  if (url.pathname === '/healthz') {
    return new Response('ok', { status: 200, headers: { 'Content-Type': 'text/plain' } });
  }

  if (isStaticAssetPath(url.pathname)) {
    return next();
  }

  if (isDemoStatic()) {
    return next();
  }

  try {
    await ensureBootstrap();
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Database error';
    return new Response(message, { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }

  const token = context.cookies.get(SESSION_COOKIE)?.value;
  const user = await getUserFromSession(token);
  context.locals.user = user;

  let unreadMessagesCount = 0;
  if (user) {
    const db = getDb();
    const r = await db
      .select({ c: sql<number>`count(*)` })
      .from(messages)
      .where(isNull(messages.readAt));
    unreadMessagesCount = Number(r[0]?.c ?? 0);
  }
  context.locals.unreadMessagesCount = unreadMessagesCount;

  if (url.pathname.startsWith(ADMIN_PREFIX)) {
    const isLogin = url.pathname === '/admin/login/' || url.pathname === '/admin/login';
    const isApi = url.pathname.startsWith('/api/');
    if (user && isLogin) {
      return context.redirect('/admin/articles/');
    }
    if (!user && !isLogin && !isApi) {
      return context.redirect('/admin/login/');
    }
    if (user?.mustChangePassword && !url.pathname.startsWith('/admin/account') && !isApi) {
      if (!url.pathname.startsWith('/admin/change-password')) {
        return context.redirect('/admin/change-password/');
      }
    }
  }

  if (user && token) {
    await refreshSession(token, false);
  }

  const response = await next();

  if (url.pathname.startsWith('/uploads/')) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return response;
  }

  if (
    !url.pathname.startsWith(ADMIN_PREFIX) &&
    !url.pathname.startsWith('/api/') &&
    response.headers.get('content-type')?.includes('text/html')
  ) {
    response.headers.set('Cache-Control', PUBLIC_CACHE);
  }

  if (url.pathname.startsWith(ADMIN_PREFIX) || url.pathname.startsWith('/api/admin')) {
    response.headers.set('X-Robots-Tag', 'noindex');
  }

  return response;
});
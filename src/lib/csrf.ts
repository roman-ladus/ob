import type { APIContext } from 'astro';

function devLocalhostSamePort(allowed: URL, req: URL): boolean {
  if (import.meta.env.PROD) return false;
  const local = new Set(['localhost', '127.0.0.1', '[::1]']);
  if (!local.has(allowed.hostname) || !local.has(req.hostname)) return false;
  return allowed.port === req.port;
}

export function assertOrigin(context: APIContext, siteUrl: string) {
  const origin = context.request.headers.get('origin');
  const host = context.request.headers.get('host');
  if (!origin) {
    if (host && siteUrl.includes(host)) return;
    throw new Response('Cerere respinsă.', { status: 403 });
  }
  try {
    const allowed = new URL(siteUrl);
    const req = new URL(origin);
    if (req.host !== allowed.host) {
      if (devLocalhostSamePort(allowed, req)) return;
      throw new Response('Origine nepermisă.', { status: 403 });
    }
  } catch (e) {
    if (e instanceof Response) throw e;
    throw new Response('Origine nevalidă.', { status: 403 });
  }
}

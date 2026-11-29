import type { APIContext } from 'astro';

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
      throw new Response('Origine nepermisă.', { status: 403 });
    }
  } catch {
    throw new Response('Origine nevalidă.', { status: 403 });
  }
}
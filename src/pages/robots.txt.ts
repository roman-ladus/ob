import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const base = import.meta.env.BASE_URL.replace(/^\//, '').replace(/\/$/, '');
  const prefix = base ? `/${base}` : '';
  const body = `User-agent: *
Disallow: ${prefix}/admin/
Allow: ${prefix}/uploads/
Allow: /
`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

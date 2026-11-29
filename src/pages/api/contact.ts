import type { APIRoute } from 'astro';
import { z } from 'zod';
import { getDb } from '../../db/client';
import { messages } from '../../db/schema';
import { clientIp, guardOrigin, json, jsonError } from '../../lib/admin';
import { checkContactRateLimit, recordContactAttempt } from '../../lib/contact-rate';
import { loadEnv } from '../../lib/env';
import { sendContactNotification } from '../../lib/mail';

const bodySchema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().max(40).optional().default(''),
  email: z.string().email().max(160),
  area: z.string().max(120).optional().default(''),
  message: z.string().min(10).max(8000),
  consent: z.literal(true),
  company: z.string().optional().default(''),
  lang: z.enum(['ro', 'ru', 'en']),
});

export const POST: APIRoute = async (context) => {
  const blocked = guardOrigin(context, loadEnv().SITE_URL);
  if (blocked) return blocked;

  const ip = clientIp(context);
  if (await checkContactRateLimit(ip)) {
    return jsonError('Prea multe solicitări. Încercați mai târziu.', 429);
  }

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return jsonError('Cerere invalidă.', 400);
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    await recordContactAttempt(ip);
    return jsonError('Datele formularului sunt incomplete sau invalide.', 400);
  }

  if (parsed.data.company) {
    return json({ ok: true });
  }

  const { name, phone, email, area, message, lang } = parsed.data;
  const db = getDb();
  await db.insert(messages).values({
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim() || null,
    area: area.trim() || null,
    body: message.trim(),
    lang,
    createdAt: new Date(),
    readAt: null,
  });
  await recordContactAttempt(ip);

  void sendContactNotification({
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim() || null,
    area: area.trim() || null,
    body: message.trim(),
    lang,
  });

  return json({ ok: true, name: name.trim().split(/\s+/)[0] ?? name });
};

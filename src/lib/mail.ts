import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { loadEnv } from './env';

type ContactMailPayload = {
  name: string;
  email: string;
  phone: string | null;
  area: string | null;
  body: string;
  lang: 'ro' | 'ru' | 'en';
};

let transport: Transporter | null | undefined;

function smtpConfigured(): boolean {
  const env = loadEnv();
  return Boolean(env.SMTP_HOST && env.CONTACT_TO);
}

function getMailTransport(): Transporter | null {
  if (transport !== undefined) return transport;
  if (!smtpConfigured()) {
    transport = null;
    return null;
  }
  const env = loadEnv();
  transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: (env.SMTP_PORT ?? 587) === 465,
    auth: env.SMTP_USER && env.SMTP_PASS ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  });
  return transport;
}

/** Reset cached transport (tests). */
export function resetMailTransport(): void {
  transport = undefined;
}

/** Strip line breaks from visitor name (header injection / malformed subjects). */
export function sanitizeMailName(name: string): string {
  return name.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendContactNotification(payload: ContactMailPayload): Promise<void> {
  const env = loadEnv();
  const transporter = getMailTransport();
  if (!transporter || !env.CONTACT_TO) return;

  const phone = payload.phone?.trim() || '—';
  const area = payload.area?.trim() || '—';
  const text = [
    'Mesaj nou de pe site',
    '',
    `Nume: ${payload.name}`,
    `E-mail: ${payload.email}`,
    `Telefon: ${phone}`,
    `Domeniu: ${area}`,
    `Limbă formular: ${payload.lang}`,
    '',
    payload.body,
  ].join('\n');

  const html = `<!doctype html><meta charset="utf-8"><pre style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5">${escapeHtml(text)}</pre>`;

  try {
    const from = env.SMTP_FROM ?? env.CONTACT_TO ?? env.SMTP_USER;
    const safeName = sanitizeMailName(payload.name);
    await transporter.sendMail({
      from,
      to: env.CONTACT_TO,
      replyTo: payload.email,
      subject: `[Site] Contact: ${safeName}`,
      text,
      html,
    });
  } catch (err) {
    console.error('Contact notification email failed', err);
  }
}

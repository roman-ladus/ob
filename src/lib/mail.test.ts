import { afterEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn().mockResolvedValue({ messageId: '1' });
const createTransport = vi.fn(() => ({ sendMail }));

vi.mock('nodemailer', () => ({
  default: { createTransport },
}));

const env = {
  SMTP_HOST: 'smtp.test',
  SMTP_PORT: 587,
  SMTP_USER: 'notify@test',
  SMTP_PASS: 'secret',
  SMTP_FROM: 'Otilia Botnaru — site <site@botnaru.md>',
  CONTACT_TO: 'office@test',
  SITE_URL: 'http://localhost:4321',
  DOMAIN: 'localhost',
};

vi.mock('./env', () => ({
  loadEnv: () => env,
}));

describe('sendContactNotification', () => {
  afterEach(async () => {
    vi.clearAllMocks();
    const { resetMailTransport } = await import('./mail');
    resetMailTransport();
  });

  it('sends plain and HTML with Reply-To', async () => {
    const { sendContactNotification } = await import('./mail');
    await sendContactNotification({
      name: 'Ana Pop',
      email: 'ana@example.com',
      phone: '+373 69 000 000',
      area: 'Familie',
      body: 'Bună ziua, aș dori o consultație.',
      lang: 'ro',
    });

    expect(createTransport).toHaveBeenCalledOnce();
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'Otilia Botnaru — site <site@botnaru.md>',
        to: 'office@test',
        replyTo: 'ana@example.com',
        subject: expect.stringContaining('Ana Pop'),
        text: expect.stringContaining('Bună ziua'),
        html: expect.stringContaining('Ana Pop'),
      }),
    );
  });

  it('strips CR/LF from name in subject', async () => {
    const { sendContactNotification } = await import('./mail');
    await sendContactNotification({
      name: 'Bad\r\nSubject',
      email: 'x@test.com',
      phone: null,
      area: null,
      body: 'Hi',
      lang: 'ro',
    });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: '[Site] Contact: Bad Subject',
      }),
    );
  });
});

describe('sanitizeMailName', () => {
  it('removes line breaks', async () => {
    const { sanitizeMailName } = await import('./mail');
    expect(sanitizeMailName('a\r\nb')).toBe('a b');
  });
});

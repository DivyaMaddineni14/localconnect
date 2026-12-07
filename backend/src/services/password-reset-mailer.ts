import * as nodeTls from 'node:tls';
import { env } from '../env';

export async function sendPasswordResetCode(email: string, code: string): Promise<void> {
  if (!env.smtp) {
    throw new Error('Password reset email is not configured.');
  }

  const { SMTPClient } = await import('emailjs');
  const systemCa =
    typeof nodeTls.getCACertificates === 'function'
      ? [...nodeTls.rootCertificates, ...nodeTls.getCACertificates('system')]
      : undefined;
  const tlsOptions = systemCa?.length ? { ca: systemCa } : undefined;
  const client = new SMTPClient({
    host: env.smtp.host,
    port: env.smtp.port,
    ssl: env.smtp.secure ? (tlsOptions ?? true) : false,
    tls: env.smtp.secure ? false : (tlsOptions ?? true),
    user: env.smtp.user,
    password: env.smtp.password,
  });

  try {
    await client.sendAsync({
      from: env.smtp.from,
      to: email,
      subject: 'Your LocalConnect password reset code',
      text: `Your LocalConnect password reset code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
      attachment: [
        {
          data: `<p>Your LocalConnect password reset code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:8px">${code}</p><p>This code expires in 10 minutes. If you did not request this, you can ignore this email.</p>`,
          alternative: true,
          type: 'text/html',
        },
      ],
    });
  } finally {
    client.close();
  }
}

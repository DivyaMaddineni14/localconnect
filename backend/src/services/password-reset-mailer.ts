import * as nodeTls from 'node:tls';
import { env } from '../env';

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  if (!env.smtp) {
    throw new Error('Password reset email is not configured.');
  }

  const resetUrl = new URL(env.passwordResetUrl);
  resetUrl.searchParams.set('token', token);
  const resetLink = resetUrl.toString();
  const htmlResetLink = resetLink
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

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
      subject: 'Reset your LocalConnect password',
      text: `Use this link to reset your LocalConnect password. It expires in 1 hour:\n\n${resetLink}\n\nIf you did not request this, you can ignore this email.`,
      attachment: [
        {
          data: `<p>Use the link below to reset your LocalConnect password. It expires in 1 hour.</p><p><a href="${htmlResetLink}">Reset password</a></p><p>If the button does not work, copy this link into your browser or open it on a device with LocalConnect installed:</p><p>${htmlResetLink}</p><p>If you did not request this, you can ignore this email.</p>`,
          alternative: true,
          type: 'text/html',
        },
      ],
    });
  } finally {
    client.close();
  }
}

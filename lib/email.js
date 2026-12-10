// Email service. Uses nodemailer SMTP if configured, otherwise simulates sending.
import nodemailer from 'nodemailer';
import { logActivity } from './store.js';

const SMTP = {
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS,
  from: process.env.MAIL_FROM || process.env.SMTP_USER || 'nova@meetings.local',
};

const smtpReady = Boolean(SMTP.host && SMTP.user && SMTP.pass);
let transporter = null;
if (smtpReady) {
  transporter = nodemailer.createTransport({
    host: SMTP.host,
    port: SMTP.port,
    secure: SMTP.port === 465,
    auth: { user: SMTP.user, pass: SMTP.pass },
  });
}

export const emailMode = smtpReady ? 'smtp' : 'mock';

export async function sendEmail(to, subject, body) {
  if (!to.length) return { ok: false, error: 'no recipients' };
  if (smtpReady) {
    try {
      await transporter.sendMail({ from: SMTP.from, to: to.join(', '), subject, text: body });
      return { ok: true, mock: false };
    } catch (e) {
      logActivity('error', `Email send failed: ${e.message}`);
      return { ok: false, error: e.message };
    }
  }
  // Mock mode: simulate a realistic network delay and succeed.
  await new Promise((r) => setTimeout(r, 400 + Math.random() * 600));
  return { ok: true, mock: true };
}

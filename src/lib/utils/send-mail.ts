import nodemailer from "nodemailer";
import type { SendMailOptions } from "$lib/types/mail";
import { env } from '$env/dynamic/private';

export const MAIL_FROM_EMAIL = "nepasrepondre@tiakin.fr";
export const MAIL_FROM_NAME = "nexus";

function escapeHtml(value: string) {
  return value
    .replaceAll('&', "&amp;")
    .replaceAll('<', "&lt;")
    .replaceAll('>', "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendMail(options: SendMailOptions): Promise<void> {
  if (!env.MAIL_HOST || !env.MAIL_PORT) {
    throw new Error("Missing MAIL_HOST or MAIL_PORT configuration");
  }

  const transporter = nodemailer.createTransport({
    host: env.MAIL_HOST,
    port: Number(env.MAIL_PORT),
    secure: false,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    tls: {
      rejectUnauthorized: false
    }
});

  try {
    await transporter.sendMail({
      from: {
        name: MAIL_FROM_NAME,
        address: MAIL_FROM_EMAIL
      },
      to: options.toEmail,
      subject: options.subject,
      text: options.text,
      html: `<p>${escapeHtml(options.text)}</p>`
    });
  } catch (error) {
    throw new Error("Email send failed", { cause: error });
  }
}

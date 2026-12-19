import nodemailer from "nodemailer";
import type { ReportEmail } from "./report-email";

// Gmail needs no domain. Resend is supported but can only send to the
// account owner until a domain is verified, so Gmail is the default.
async function sendViaGmail(to: string, mail: ReportEmail): Promise<void> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) throw new Error("Gmail is not configured");

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 8_000,
    socketTimeout: 10_000,
  });
  await transporter.sendMail({ from: `TokenTrim <${user}>`, to, ...mail });
}

async function sendViaResend(to: string, mail: ReportEmail): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error("Resend is not configured");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ from, to, subject: mail.subject, html: mail.html, text: mail.text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

export async function sendEmail(to: string, mail: ReportEmail): Promise<void> {
  if (process.env.EMAIL_PROVIDER === "resend") return sendViaResend(to, mail);
  return sendViaGmail(to, mail);
}
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM = process.env.EMAIL_FROM || "Sourabh Labs <hello@sourabhlabs.dev>";

export async function sendContactNotification(msg: {
  name: string;
  email: string;
  subject: string;
  body: string;
}) {
  if (!resend || !process.env.ADMIN_NOTIFY_EMAIL) return;
  await resend.emails.send({
    from: FROM,
    to: process.env.ADMIN_NOTIFY_EMAIL,
    replyTo: msg.email,
    subject: `[Sourabh Labs] ${msg.subject}`,
    text: `From: ${msg.name} <${msg.email}>\n\n${msg.body}`,
  });
}

export async function sendAdminReply(params: {
  to: string;
  subject: string;
  replyText: string;
}) {
  if (!resend) throw new Error("RESEND_API_KEY is not configured.");
  await resend.emails.send({
    from: FROM,
    to: params.to,
    subject: `Re: ${params.subject}`,
    text: `${params.replyText}\n\n— Sourabh Samaddar, Sourabh Labs`,
  });
}

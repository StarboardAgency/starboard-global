// POST /api/contact: the "Start a conversation" form on starboardglobal.com.
import { sendEmail } from '../_lib/email.js';

export async function onRequestPost({ request, env }) {
  const form = await request.formData();
  if (form.get('website')) return new Response('ok'); // honeypot: bots fill this in
  const name = String(form.get('name') || '').slice(0, 200).trim();
  const email = String(form.get('email') || '').slice(0, 200).trim();
  const company = String(form.get('company') || '').slice(0, 200).trim();
  const message = String(form.get('message') || '').slice(0, 5000).trim();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !message) {
    return new Response('Please add your name, a valid email and a short note.', { status: 400 });
  }
  const sent = await sendEmail(env, {
    subject: `New inquiry from starboardglobal.com: ${name}${company ? `, ${company}` : ''}`,
    replyTo: email,
    text: `Name: ${name}\nEmail: ${email}\nCompany: ${company}\n\n${message}`,
  });
  // Never tell a visitor "thanks" if the email didn't actually go out.
  if (!sent.ok) return new Response('Email could not be sent', { status: 502 });
  return new Response('ok');
}

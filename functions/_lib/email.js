// Sends notification emails through Resend (https://resend.com).
// Needs RESEND_API_KEY, LEAD_TO (comma-separated) and LEAD_FROM set in Cloudflare.
// Without a key, the email is logged instead, so nothing breaks during setup.

export async function sendEmail(env, { subject, text, replyTo }) {
  // Tolerate stray commas, spaces or semicolons in LEAD_TO (e.g. "info@sag.xyz,").
  const to = String(env.LEAD_TO || '').split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
  if (!env.RESEND_API_KEY || !to.length) {
    console.log('[email not configured]', subject, '\n', text);
    return { ok: false, skipped: true };
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: String(env.LEAD_FROM || 'Starboard Global Website <website@stbd.ai>').trim().replace(/,+$/, ''),
      to,
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    console.log('[email failed]', res.status, detail);
    return { ok: false, status: res.status, detail };
  }
  return { ok: true };
}


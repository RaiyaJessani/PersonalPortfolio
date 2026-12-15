// Vercel serverless function: emails contact-form messages to you via Resend.
// Needs RESEND_API_KEY and CONTACT_TO_EMAIL set in Vercel project env vars.

const LIMITS = { name: 100, email: 200, subject: 200, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Best-effort per-IP limit; resets when the function instance is recycled.
const recent = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip) {
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "object" && req.body ? req.body : {};
  // Honeypot: real visitors never see or fill the "website" field.
  if (body.website) return res.status(200).json({ ok: true });

  const fields = {};
  for (const key of Object.keys(LIMITS)) {
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    if (value.length > LIMITS[key]) return res.status(400).json({ error: `${key} is too long` });
    fields[key] = value;
  }
  if (!fields.name || !fields.message) return res.status(400).json({ error: "Name and message are required" });
  if (!EMAIL_RE.test(fields.email)) return res.status(400).json({ error: "Please enter a valid email" });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return res.status(429).json({ error: "Too many messages, please try again later" });

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    console.error("contact: RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return res.status(500).json({ error: "Contact form is not configured yet" });
  }

  const subject = fields.subject || "New message from your portfolio";
  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
      to: [CONTACT_TO_EMAIL],
      reply_to: fields.email,
      subject: `[Portfolio] ${subject.replace(/[\r\n]+/g, " ")}`,
      text: `From: ${fields.name} <${fields.email}>\n\n${fields.message}`,
      html: `<p><strong>From:</strong> ${escapeHtml(fields.name)} &lt;${escapeHtml(fields.email)}&gt;</p><p style="white-space:pre-wrap">${escapeHtml(fields.message)}</p>`,
    }),
  });

  if (!resp.ok) {
    console.error("contact: Resend error", resp.status, await resp.text());
    return res.status(502).json({ error: "Couldn't send right now, please email me directly" });
  }
  return res.status(200).json({ ok: true });
}

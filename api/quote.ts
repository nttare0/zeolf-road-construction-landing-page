/**
 * POST /api/quote — receives the quote drawer, emails it via Resend.
 *
 * Runs as a Vercel Node function. Three things this deliberately does:
 *
 * 1. Never trusts the client. The panel only submits because the browser said
 *    the two required fields were filled in; a bot posts straight to the URL.
 *    Everything is re-checked here, with a length cap per field.
 * 2. Fails honestly. If RESEND_API_KEY is missing or Resend rejects the send,
 *    the caller gets a non-2xx and the drawer shows an error instead of a
 *    confirmation. A tender email that silently vanishes is worse than one
 *    that bounces.
 * 3. Stays quiet on success. No echo of the payload back to the client.
 */

const MAX = { service: 120, quantity: 120, name: 200, contact: 200 } as const;
const RESEND_ENDPOINT = "https://api.resend.com/emails";

type Payload = Record<string, unknown>;

/** Trim, drop control characters (newline injection), cap the length. */
const str = (v: unknown, cap: number) => {
  if (typeof v !== "string") return "";
  let out = "";
  for (const ch of v) {
    const code = ch.codePointAt(0) ?? 0;
    out += code < 0x20 || code === 0x7f ? " " : ch;
  }
  return out.trim().slice(0, cap);
};

/** One line, so a newline in the name cannot forge extra headers in the subject. */
const oneLine = (v: string) => v.replace(/\s+/g, " ");

const escape = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export default async function handler(req: any, res: any) {
  // The site is served from the apex domain and from preview URLs; both have to
  // be able to post. Anything else is refused before any work is done.
  const origin = req.headers.origin ?? "";
  const allowed = (process.env.ALLOWED_ORIGINS ?? "https://zeolf-test-road.vercel.app")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const originOk = allowed.includes(origin) || /^https:\/\/[\w.-]*zeolf-(test-)?road[\w.-]*\.vercel\.app$/.test(origin);
  if (origin && originOk) res.setHeader("Access-Control-Allow-Origin", origin);
  if (origin && !originOk) return res.status(403).json({ error: "Origin not allowed" });

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body: Payload = typeof req.body === "string" ? safeParse(req.body) : req.body ?? {};
  const service = str(body.service, MAX.service);
  const quantity = str(body.quantity, MAX.quantity);
  const name = str(body.name, MAX.name);
  const contact = str(body.contact, MAX.contact);

  const missing = [
    !service && "service",
    !name && "name",
    !contact && "contact",
  ].filter(Boolean);
  if (missing.length) {
    return res.status(422).json({ error: "Missing required fields", fields: missing });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.QUOTE_FROM_EMAIL;
  const to = (process.env.QUOTE_TO_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  // Misconfiguration is a 500, not a pretend success. The drawer will say so.
  if (!apiKey || !from || !to.length) {
    console.error("quote: missing RESEND_API_KEY, QUOTE_FROM_EMAIL or QUOTE_TO_EMAIL");
    return res.status(500).json({ error: "Email is not configured" });
  }

  const subject = oneLine(`Quote request · ${service} · ${name}`);

  const rows: Array<[string, string]> = [
    ["Service or product", service],
    ["Estimated quantity", quantity || "Not given"],
    ["Name / organisation", name],
    ["Email or phone", contact],
  ];

  const html = `<!doctype html><html><body style="margin:0;background:#f5f5f7;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:28px">
    <tr><td>
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#86868b">Zeolf Infrastructure · website</p>
      <h1 style="margin:0 0 20px;font-size:20px;line-height:1.3;color:#1d1d1f">New quote request</h1>
      <table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px;color:#1d1d1f">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:10px 0;border-top:1px solid #e6e6e8;color:#707070;width:42%">${escape(k)}</td><td style="padding:10px 0;border-top:1px solid #e6e6e8">${escape(v)}</td></tr>`,
          )
          .join("")}
      </table>
      <p style="margin:20px 0 0;font-size:12px;color:#86868b">Reply directly to this address to answer: ${escape(contact)}</p>
    </td></tr>
  </table>
</body></html>`;

  const text = ["New quote request", "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n");

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        subject,
        html,
        text,
        // If the enquirer gave an email address, let the team reply straight to
        // them. A phone number in this field is not an address, so it is left off.
        ...(/.+@.+\..+/.test(contact) ? { reply_to: contact } : {}),
      }),
    });

    const data: any = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("quote: resend rejected", response.status, data?.message ?? data);
      return res.status(502).json({ error: "Email provider rejected the message" });
    }
    return res.status(200).json({ ok: true, id: data?.id ?? null });
  } catch (error: any) {
    console.error("quote: resend call failed", error?.message ?? error);
    return res.status(502).json({ error: "Could not reach the email provider" });
  }
}

function safeParse(raw: string): Payload {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

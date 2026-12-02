# Quote form email (Resend)

`POST /api/quote` sends the quote drawer through Resend. It is deployed and
live; it returns a real error until these three environment variables exist on
the Vercel project (`zeolf-road`, production).

| Key | What it is | Example |
| --- | --- | --- |
| `RESEND_API_KEY` | API key from resend.com → API Keys. Starts `re_`. | `re_xxxxxxxx` |
| `QUOTE_FROM_EMAIL` | Sender. **Must be on a domain verified in Resend.** | `Zeolf Quotes <quotes@yourdomain.com>` |
| `QUOTE_TO_EMAIL` | Where enquiries land. Comma-separate for several inboxes. | `sales@yourdomain.com` |
| `ALLOWED_ORIGINS` | Optional. Defaults to `https://zeolf-test-road.vercel.app`; any `zeolf-road-*` or `zeolf-test-road-*` preview is always allowed. | `https://zeolf.com` |

Add them in Vercel → project `zeolf-road` → Settings → Environment Variables
(Production, and Preview if you want preview builds to send too), then redeploy.
Changing an env var does not rebuild by itself.

## Behaviour without a key

The endpoint returns `500` and the drawer shows "That did not send. Please try
again, or email us directly." It never shows the confirmation unless Resend
accepted the message.

## Verify

```bash
curl -i -X POST https://zeolf-test-road.vercel.app/api/quote \
  -H 'Content-Type: application/json' \
  -H 'Origin: https://zeolf-test-road.vercel.app' \
  -d '{"service":"Zeolf Hot-Mix Asphalt","quantity":"2,000 tons","name":"Test","contact":"you@example.com"}'
```

`200 {"ok":true,"id":"…"}` means Resend took it. `500` means a variable is
missing; `502` means Resend rejected the send (usually an unverified `from`
domain — the response body from Resend is in the function log).

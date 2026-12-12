# Donor pack email endpoint

The admin panel prepares a branded PDF in the browser, then posts it here as base64.
This handler sends it with Nodemailer over SMTP. Nothing is sent unless this endpoint is running
and the SMTP variables are set.

## Run locally

```bash
npm install            # nodemailer is already a dependency
export SMTP_HOST=smtp.yourprovider.com
export SMTP_PORT=587
export SMTP_USER=hello@yourdomain.org
export SMTP_PASS=your-app-password
export MAIL_FROM="Unconditional Love Foundation <hello@yourdomain.org>"
export ADMIN_TOKEN=choose-a-long-random-string
node server/send-donor-pack.mjs
```

Then open the admin panel, go to **Integrations**, paste:

- Endpoint: `http://localhost:8787/api/send-donor-pack`
- Admin token: the same `ADMIN_TOKEN`

Choose a donor, press **Email pack**, and check the inbox.

## Deploy

- **Vercel:** rename to `api/send-donor-pack.mjs` and set the variables in Project → Settings → Environment Variables.
- **Netlify:** wrap `handler` in `serverless-http` and export it as the function handler.
- **Any Node host:** run it directly and point a reverse proxy at the port.

## Which provider?

Any SMTP account works: a Google Workspace mailbox with an app password, Zoho, Fastmail, Postmark,
Mailgun, Brevo or Amazon SES. Use an app password, never the mailbox password, and keep the SMTP
credentials only in the host's environment variables.

## Before you rely on it

- The admin panel itself is a **client-side preview**. Its "gate" is not authentication. Wire Firebase
  Auth (the fields are in Integrations) before exposing the panel on a public URL.
- Firestore, not `localStorage`, should hold donors, images and settings once more than one person
  edits them. The stores in `src/lib/siteConfig.ts` and `src/lib/donors.ts` are shaped so a Firestore
  read/write can replace `localStorage` without touching the panels.
- A donor record is not a tax receipt. The PDF says so.

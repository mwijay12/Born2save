# Running the content studio

Open `https://your-domain/#/admin` (or `/#/admin` locally). Choose **Open the studio**.

> **Before you share this link:** the studio is not authenticated yet. It saves to the browser it is
> used in, and anyone with the link can edit. Connect Firebase Auth first. Until then, use it on your
> own device.

## Site photos

1. Go to **Site photos**.
2. Find the slot (hero, statement pills, about, our work, belief, favicon, social card).
3. **Upload** a photo. It is resized and compressed before it is stored, so keep the original
   somewhere safe.
4. Set **alt text** describing the photo for someone who cannot see it, and a **focal point** if faces
   are being cropped.
5. Preview the change in another tab in the same browser profile. The social card is a studio preview only.

**To publish:** Add the file under `public/images/`, update its default in `src/lib/siteConfig.ts`, then rebuild and deploy. WhatsApp and Google cannot see browser storage. See the README for the publishing checklist.

Photo guidance:

- Hero: landscape, at least 2000px wide. Keep faces in the right two thirds; the headline sits left.
- Statement pills: any small image, read at about 30px high; avoid busy compositions.
- About portrait: vertical 4:5, one clear face.
- Work panels: square compositions that survive a 1:1.35 crop.
- Favicon: a bold square, legible at 16px.
- Social card: 1200 × 630.

**Export** saves a JSON file of everything (images and organisation details) so you can move it to
another browser. It can be imported on the new machine. Uploaded images are embedded in that file;
treat it as sensitive.

## Moments gallery

Replace each of the five frames, then edit the title, the caption and the alt text. The title is large
and sits over the photograph bottom left; keep it under three words. Add or remove frames as needed.

## Organisation

Name, tagline, phone, email, location, registration, website and giving details. These fill the
header, contact section, footer and every PDF. Empty optional fields are simply not printed. Press
**Save** after editing. Changing the currency only sets the default for new donor records.

## Donors and PDFs

A record can be an individual or an organisation.

- **Prospect:** someone you have spoken to but who has not given. Add no amount.
- **Pledged:** they have promised a gift.
- **Received:** the gift has arrived.
- **Thanked:** a pack has been sent.

**Add a record**, then use the three icons on the row:

- pencil: edit;
- page: open the branded PDF (preview, download, email);
- bin: delete (asks first).

A prospect with no amount receives the **partnership pack**; a gift receives a **donor record**. The PDF
is one A4 page: header, amount, details, the three areas of work, a quote and a signature line. It does
not invent a registration number or bank details, and it states that it is not a tax receipt.

**Emailing:** open a record → *Email this pack*. If no endpoint is configured, download the PDF and use
your own mail. With an endpoint, Nodemailer attaches the PDF automatically and the record is marked
*thanked* after a successful send. The setup is in `server/README.md`; on Vercel, set the SMTP variables
and paste `https://your-domain/api/send-donor-pack` into Integrations.

**CSV** exports every record for your accountant. **Blank partnership pack** produces the same PDF
without a recipient name, for printing.

## Integrations

- **Endpoint and admin token:** see `server/README.md`. Use a long random token and set the same value
  as `ADMIN_TOKEN` on the server.
- **Firebase project:** paste the web config. Nothing is connected until the SDK is added to the code;
  the fields are ready so the next step is straightforward.

## Backups

Do this weekly until Firebase is live:

1. Studio footer → **Export everything** (site and images).
2. Donors → **CSV**.
3. Keep both files somewhere the foundation controls.

## The email server

`server/send-donor-pack.mjs` exposes `POST /api/send-donor-pack`. On Vercel, `api/send-donor-pack.mjs`
re-exports it. It requires:

```
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...            # an app password, not the mailbox password
MAIL_FROM="Unconditional Love Foundation <...>"
ADMIN_TOKEN=...          # recommended
ALLOWED_ORIGIN=https://your-domain
```

Test with **Check connection**, then send a pack to your own address. If it fails, the toast shows the
server's message: a wrong token (401), an unconfigured SMTP (502), or a rejected recipient (400).

## When something looks wrong

- **A photo is not changing:** check the slot says *Custom*; a large upload may exceed browser storage.
  Use a hosted image URL instead.
- **The favicon is stale:** browsers cache it; hard-refresh. The studio updates the tab when it can.
- **The site opens on the studio:** the address ends in `#/admin`; go to the root URL.
- **The intro animation repeats:** it is shown once per browser session; a new tab shows it again.
- **An email says "no endpoint":** the Integrations tab is empty. Configure it or download the PDF.

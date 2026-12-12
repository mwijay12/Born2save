# Unconditional Love Foundation — website and content studio

The public site for **Unconditional Love Foundation** (*Born2SaveLife*), plus a private content
studio for changing every photograph, keeping donor records, and producing branded PDFs.

- Public site: one page, written for phones first, with a WhatsApp-first contact flow.
- Studio: `/#/admin` — images (hero to favicon), the moments gallery, donors and PDFs, organisation
  details, and the mail/Firebase settings.
- Server: one endpoint, `server/send-donor-pack.mjs`, which emails a PDF with Nodemailer.

Read the reasoning before changing colours or copy: [`docs/DESIGN-RATIONALE.md`](docs/DESIGN-RATIONALE.md),
also published at `/DESIGN-RATIONALE.md`. The same explanation is inside the studio, under **Why this way**.
Day-to-day use of the studio and donor records: [`docs/OPERATIONS.md`](docs/OPERATIONS.md), published at `/OPERATIONS.md`.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/index.html, the single-file public page
npm run preview    # serve the built page
```

Requirements: Node 18 or newer.

The mail endpoint is separate:

```bash
node server/send-donor-pack.mjs   # http://localhost:8787/api/send-donor-pack
```

See [`server/README.md`](server/README.md) for SMTP providers and variables.

---

## Push to GitHub

The project is already a git repository with an initial commit on branch `main`. To publish it you
need **one GitHub repository and a way to authenticate**. Nothing else.

1. Create an empty repository at <https://github.com/new> (private is fine). Suggested name:
   `unconditional-love-foundation`. Do **not** add a README, `.gitignore` or licence on GitHub.
2. Copy the repository URL, for example `https://github.com/YOUR-ACCOUNT/unconditional-love-foundation.git`.
3. From the project folder:

```bash
git remote add origin https://github.com/YOUR-ACCOUNT/unconditional-love-foundation.git
git branch -M main
git push -u origin main
```

Authentication options:

- **GitHub CLI (easiest):** `gh auth login`, then `gh repo create --source=. --private --push`.
- **HTTPS:** GitHub no longer accepts an account password. Create a fine-grained personal access
  token with *Contents: read and write* on that repository and paste it when git asks for a password.
- **SSH:** add your public key under GitHub → Settings → SSH and GPG keys, then use the `git@github.com:...` URL.

What to send me if you want me to do the push: **the repository URL**, and either a token with write
access to that one repository or confirmation that the GitHub CLI is authenticated on the machine
where the push will run. Never paste a token into the website itself; use it only in the terminal.

What is **not** committed: `node_modules/`, `dist/`, `.env` files, `.vercel/`. Secrets do not belong
in git.

---

## Deploy to Vercel

Vercel builds this project without any special configuration; `vercel.json` is included.

### 1. Import the repository

- <https://vercel.com/new> → **Import Git Repository** → choose the repo.
- Framework preset: **Vite** (detected automatically).
- Build command: `npm run build`. Output directory: `dist`.
- Root directory: the repository root.

### 2. Add environment variables

Project → **Settings** → **Environment Variables** (Production and Preview):

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `SMTP_HOST` | yes | `smtp.zoho.com` | Mail server |
| `SMTP_PORT` | yes | `587` | 587 (TLS) or 465 (SSL) |
| `SMTP_SECURE` | no | `false` | `true` only for port 465 |
| `SMTP_USER` | yes | `hello@yourdomain.org` | SMTP login |
| `SMTP_PASS` | yes | app password | Never the mailbox password |
| `MAIL_FROM` | yes | `Unconditional Love Foundation <hello@yourdomain.org>` | Visible sender |
| `REPLY_TO` | no | `hello@yourdomain.org` | Replies land here |
| `ADMIN_TOKEN` | strongly recommended | long random string | Stops strangers using the mail endpoint |
| `ALLOWED_ORIGIN` | recommended | `https://your-project.vercel.app` | Restricts CORS |

The endpoint will be live at:

```
https://your-project.vercel.app/api/send-donor-pack
```

### 3. Connect the studio to it

Open `/#/admin` → **Integrations** → paste that endpoint and the same `ADMIN_TOKEN` → **Save**, then
**Check connection**. Send a test pack from **Donors & PDFs**. The donor is marked *thanked* only
after a successful send.

### 4. Domain

Vercel → Project → **Settings** → **Domains** → add the domain the foundation owns and follow the DNS
instructions (an `A` record for the apex, `CNAME` for `www`). Update `ALLOWED_ORIGIN`, the canonical URL
and the `og:image` in `index.html` once the final domain is known.

### Notes

- The whole public page is a single `dist/index.html`; the studio and the PDF writer load only when
  `/#/admin` is opened.
- `/api/*` is a Node function, not part of the static build.
- A deploy preview is a real address. Treat it as public: do not publish a link with real donor data
  until Firebase Auth is in place.

---

## Project layout

```
index.html               SEO metadata, JSON-LD, fonts, first-paint theme script
src/App.tsx              Public page, section order, curved transitions, studio routing
src/sections/            Hero, Statement, Marquee, About, Focus, Moments, Belief, Contact, Footer
src/components/          Lens (WebGL), cursor, side scrollbar, wave, logo, buttons, text effects
src/lib/siteConfig.ts    Every editable image, organisation field and integration setting
src/lib/donors.ts        Donor records and totals
src/lib/pdfEngine.ts     A small PDF writer (no large library on the public page)
src/lib/pdf.ts           The one-page donor record / partnership pack design
src/admin/               Content studio: images, gallery, donors, settings, integrations, guide
server/                  Nodemailer endpoint, deployable as-is
api/                     Vercel entry point for that endpoint
docs/                    Design rationale and operations guide
```

## What is stored where

- **Public site:** static HTML/CSS/JS. Photographs that are not replaced in the studio come from Pexels.
- **Studio edits:** `localStorage` in the browser (`ulf.site.v2`, `ulf.donors.v1`). Export the JSON from
  the studio footer before changing devices.
- **Outgoing mail:** the browser sends the PDF to your endpoint; the endpoint sends it with your SMTP
  account. No third-party image or analytics service is loaded.

## Before going live — the honest list

- [ ] Replace the Pexels stand-ins with the foundation's own photographs (Studio → Site photos).
- [ ] Add the real email, address, registration number and bank/paybill if they should appear.
- [ ] Connect Firebase Auth before sharing the studio link; the current gate is a notice, not security.
- [ ] Move donors and images to Firestore so the team shares one source of truth.
- [ ] Set `ADMIN_TOKEN` and `ALLOWED_ORIGIN` on Vercel.
- [ ] Add the real domain, canonical URL and social image.
- [ ] Add a privacy note once a form or analytics is added. The contact form opens WhatsApp, so nothing
      is stored on a server today.
- [ ] Confirm the "English, Swahili" claim in the JSON-LD contact point is accurate.

## Licence and credits

Built and engineered by **Altraware Technology Ltd** (**David Erick Mwijage & Clemence W. N'gunda** — <https://altra.tanzaniareach.com/>) for **Unconditional Love Foundation** (*Born2SaveLife*).

Photography currently comes from Pexels and is credited in the footer until the foundation supplies its own. The PDF writer is original code in this repository.

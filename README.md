<p align="center">
  <a href="https://unconditional-love-foundation.vercel.app/">
    <img src="public/images/born2savelife.jpg" width="820" alt="Unconditional Love Foundation · Born2SaveLife Tanzania · Love without conditions." />
  </a>
</p>

<p align="center">
  <a href="https://unconditional-love-foundation.vercel.app/"><strong>Visit the foundation</strong></a> &nbsp; · &nbsp;
  <a href="docs/DESIGN-RATIONALE.md">Design story</a> &nbsp; · &nbsp;
  <a href="docs/OPERATIONS.md">Studio guide</a> &nbsp; · &nbsp;
  <a href="server/README.md">Email setup</a>
</p>

# Unconditional Love Foundation

**Born2SaveLife** is the home of a Tanzanian foundation supporting orphans, widows, elders and young people. The site introduces its work in community care, education and health, then lets visitors start a conversation on WhatsApp.

| Experience | What's inside |
| :--- | :--- |
| **Public site** · `/` | A photographic story with a WebGL lens, swipeable gallery, light and dark themes, and a reduced-motion mode. |
| **Content studio** · `/#/admin` | Preview photos, manage local donor records and prepare branded PDF packs. Loaded separately from the public page. |
| **Donor mail** · `/api/send-donor-pack` | Optional Node.js function that sends a PDF using Nodemailer and your SMTP provider. |

> [!IMPORTANT]
> The studio is **not authenticated**. Its notice is not a login. Edits and donor records live in the current browser, not a shared database. Use sample records until authentication and appropriate data protection are in place. Keep exports private.

## Run locally

Use Node.js **22.12+** and npm. No credentials are needed to view the site.

```sh
npm ci
npm run dev          # http://localhost:5173
```

```sh
npx tsc --noEmit     # check TypeScript
npm run build        # generate dist/ including robots.txt and sitemap.xml
npm run check:seo    # verify the built page, card, image links and structured data
npm run preview      # serve the production build locally
```

The Vite server does not run the mail function. For local email testing, follow the [SMTP setup](server/README.md) and run `node server/send-donor-pack.mjs` separately.

## Publish a photograph

1. Confirm permission to publish, especially for children. Remove location metadata and use a descriptive filename such as `school-supplies.webp`.
2. Preview the crop in **Studio → Site photos**. To publish, put the optimised file in `public/images/` and set the corresponding `defaultSrc` in [`IMAGE_SLOTS`](src/lib/siteConfig.ts) to `/images/school-supplies.webp`. For a gallery slide, edit `DEFAULT_GALLERY` instead.
3. Write alt text describing the visible scene. Update the focal point and caption where relevant. Rebuild and deploy. Check the result in a fresh browser profile.

The current Pexels photos are illustrative, not a record of the foundation's events. First-party photos give the team control over availability, permissions and image URLs. The build generates the image sitemap and no-JavaScript gallery from the same public defaults. Studio uploads alone **do not** change Google results or social previews.

## Search & sharing

| Resource | Purpose |
| :--- | :--- |
| [`index.html`](index.html) | Page title, description, canonical link, NGO structured data, Open Graph and X metadata. |
| [`seo.ts`](seo.ts) | Builds absolute URLs, the hero preload, a no-script photo gallery, crawl rules and image sitemap. |
| [Sharing card](public/images/born2savelife.jpg) | 1200 × 630 JPEG with the official badge, designed for WhatsApp, Facebook, LinkedIn and X. |
| [Logo](public/images/ulf-logo.jpg) · [Favicon](public/favicon.png) | Public brand assets with stable URLs. |

### Launch checklist

- [ ] **Deploy** the complete `dist/` directory. Vercel uses `npm run build` and serves the mail function separately. Preview builds use `noindex` when `VERCEL_ENV=preview`.
- [ ] **Confirm the domain.** The default is `https://unconditional-love-foundation.vercel.app`. For a custom domain, set `SITE_URL` to its HTTPS origin, redirect alternate hosts, update `ALLOWED_ORIGIN` and rebuild.
- [ ] **Check public access.** Open `/robots.txt`, `/sitemap.xml` and `/images/born2savelife.jpg` without signing in. Confirm the image URLs work on a phone.
- [ ] **Google:** verify the production property in [Search Console](https://search.google.com/search-console), submit `sitemap.xml`, then inspect `/` and request indexing. Monitor **Performance → Search type → Image**. A sitemap helps discovery; Google decides what to index.
- [ ] **WhatsApp and social:** paste the production URL into a new chat. Check the title and image before sending. Use the [Sharing Debugger](https://developers.facebook.com/tools/debug/) and [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) to inspect cached links. When replacing the card, use a new filename and update the `social` slot and this README.
- [ ] **Performance:** run [PageSpeed Insights](https://pagespeed.web.dev/) on mobile and desktop. Aim for LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 at the 75th percentile. These are targets, not measured scores.

### Performance notes

The homepage preloads its lead photo, serves local variable fonts and waits until the gallery approaches the viewport before loading its WebGL textures. Touch and reduced-motion visitors skip the opening curtain. The admin and PDF code load only when someone opens the studio.

## Configuration & maintenance

Copy only the settings you need from [`.env.example`](.env.example). Keep secrets out of Git and never prefix SMTP credentials with `VITE_`.

| Setting | Where to use it |
| :--- | :--- |
| `SITE_URL` | Build environment. Optional override for the canonical origin. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Server only. Use an app password where required. |
| `MAIL_FROM`, `REPLY_TO` | Verified sender and optional reply address. |
| `ADMIN_TOKEN`, `ALLOWED_ORIGIN` | Protect the mail endpoint before enabling it. Configure the matching token in **Studio → Integrations** on a trusted device. CORS is not authentication. |

- **Page and animation:** [`src/App.tsx`](src/App.tsx) · [`sections`](src/sections) · [`components`](src/components) · [`theme`](src/index.css)
- **Public content:** [`siteConfig.ts`](src/lib/siteConfig.ts) · [`content.ts`](src/lib/content.ts) · [`metadata`](index.html)
- **Studio:** [`admin`](src/admin) · [`donors.ts`](src/lib/donors.ts) · [`PDF design`](src/lib/pdf.ts) · [`PDF writer`](src/lib/pdfEngine.ts)
- **Email:** [`Vercel handler`](api/send-donor-pack.mjs) · [`Node server`](server/send-donor-pack.mjs)

---

<p align="center">
  Built for <strong>Unconditional Love Foundation</strong> by <a href="https://altra.tanzaniareach.com/">Altraware Technology Ltd</a><br />
  David Erick Mwijage &amp; Clemence W. N'gunda
</p>

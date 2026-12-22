# Ariyan Jahangir — Portfolio

A single-page Next.js portfolio, styled as a boarding pass / departure board
(fitting, given the airline-API work). Statically rendered portfolio with a small server-side visit counter, optimized images and SEO metadata.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
```

## Adding / editing content

Every section reads from a JSON file in `/data`. You never need to touch
component code to update content — just edit the JSON and the page reflects
it automatically.

| File | Powers |
|---|---|
| `data/profile.json` | Name, title, summary, contact info, social links, resume file path |
| `data/experience.json` | The "Career Log" departure-board list. Add a new job by adding a new object (same shape) to the array — newest first. Set `"end": null` and `"status": "current"` for your active role. |
| `data/skills.json` | Skill chips, grouped by category. Add a category by adding `{ "category": "...", "items": [...] }`. |
| `data/education.json` | Degrees. |
| `data/awards.json` | Awards / honors. |
| `data/publications.json` | Papers. Add `"url"` to make the title a link. |
| `data/references.json` | Reference names/titles. Contact details are intentionally **not** published on the public site (see note below) — shown as "available on request" instead. |

No build step is needed to see JSON changes — `npm run dev` hot-reloads them.

## Adding your photo

Replace `public/images/profile.jpg` with a portrait-oriented image. Next.js serves
appropriately sized WebP variants on supported browsers. If the portrait dimensions
change, update the Open Graph dimensions in `app/layout.js`.

## Things to double-check before you publish

- **Domain**: the current canonical domain is `https://www.ariyan.app`.
  Update the metadata, sitemap and robots configuration if it changes.
- **Social links**: verify the links in `data/profile.json` before publishing.
- **References' contact info**: your resume lists your references' personal
  emails/phones. I left those off the public site by default — publishing a
  third party's personal contact info on an indexed, public web page isn't
  something they necessarily consented to. If you'd rather include it, add
  `"email"` / `"phone"` fields to `data/references.json` and render them in
  `components/Contact.js`.
- **Resume PDF**: your uploaded PDF was copied to
  `public/Ariyan_Jahangir_Resume.pdf` and is wired to the "Download resume"
  button. Swap the file (keep the same name, or update `resumeFile` in
  `data/profile.json`) whenever you update your resume.

## Build & deploy

The main page is prerendered at build time, but the Next.js server is required
for the `/api/visit` endpoint and image optimization. Deploy as a Next.js
application (for example on Vercel), not as an exported `/out` directory.

```bash
npm ci
npm run build
npm start
```

The visit counter is optional and uses the existing `KV_REST_API_URL`,
`KV_REST_API_TOKEN`, and `VISIT_HASH_SECRET` environment variables.
Set a strong server-only secret in production. If the counter is unavailable,
the UI shows a dash rather than reporting a false zero.

`NEXT_PUBLIC_MEDIA_BASE_URL` optionally directs images to a CDN; failed image
requests fall back to the bundled files. Resume downloads use the local
same-origin PDF to guarantee download behavior without background CDN probes.

## Responsive regression tests

With the production server running:

```bash
npx playwright install chromium firefox webkit
npm run test:responsive
BROWSER=firefox npm run test:responsive
BROWSER=webkit npm run test:responsive
```

The tests cover 27 widths from 240px to 3840px, mobile/landscape layouts,
menu accessibility, project tabs, image loading, reduced motion and resume
download. Set `PORTFOLIO_URL` to test another running instance.

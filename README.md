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

The tests cover 29 widths from 240px to 3840px, mobile/landscape layouts,
menu accessibility, project tabs, image loading, reduced motion and resume
download. Set `PORTFOLIO_URL` to test another running instance.

## Blog, playlist and private admin

- Public pages: `/blog` and `/playlist`. Posts and playlists are published from `/admin`.
- The existing portfolio still uses the JSON files in `data/`; new editorial content and admin sessions use a separate Cloudflare D1 database. No content is written to the deployment filesystem.
- Blog entries support Markdown (headings, lists, code, tables and links), drafts, previews, categories, tags, search and stable article links. Music entries support Spotify, YouTube/YouTube Music and Apple Music links; external players load only on request.

### One-time production setup

1. In Cloudflare, create a D1 database named `portfolio-content`. Execute the SQL in [migrations/001-content.sql](migrations/001-content.sql) in the D1 console.
2. Create a Cloudflare API token with **Account → D1 → Edit (Write)** restricted to your account. Copy the account ID and database ID from the D1 dashboard. Never commit the token or paste it into chat.
3. On your own computer, generate a password hash without placing the password in the command line:

   ```bash
   read -rs -p 'New admin password: ' password; echo
   printf '%s' "$password" | node scripts/hash-admin-password.mjs
   unset password
   ```

   Use a unique password of at least 16 characters. The command is for Bash; on macOS run `bash` first if using zsh.
4. Add these **server-only** environment variables in your hosting dashboard (Production, and any preview you specifically want enabled):

   | Name | Value |
   |---|---|
   | `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare account ID |
   | `CLOUDFLARE_D1_DATABASE_ID` | The new D1 database UUID |
   | `CLOUDFLARE_D1_API_TOKEN` | Restricted D1 API token |
   | `ADMIN_PASSWORD_HASH` | Entire generated scrypt hash, starting with `scrypt$` |
   | `ADMIN_ORIGIN` | `https://www.ariyan.app` (exact origin, no trailing slash) |

5. Redeploy. Open `https://www.ariyan.app/admin` and sign in. No default password or public account registration exists. The admin refuses requests without the required environment variables, rejects cross-origin mutations, limits login attempts to 15 per 15-minute window, hashes session tokens in D1, uses secure HttpOnly cookies and expires sessions after 8 hours. To revoke all sessions, execute `DELETE FROM admin_sessions;` in D1.

### Integration testing

The content integration test uses a disposable SQLite fixture (Node 22+) that emulates the D1 query response; it does not contact Cloudflare or use production credentials. Run the build, then start a test server:

```bash
npm run build
ADMIN_PASSWORD_HASH="$(printf '%s' 'test-only-password-1234' | node scripts/hash-admin-password.mjs)" \
ADMIN_ORIGIN=http://127.0.0.1:3105 CLOUDFLARE_ACCOUNT_ID=test-account \
CLOUDFLARE_D1_DATABASE_ID=test-db CLOUDFLARE_D1_API_TOKEN=test-only \
NODE_OPTIONS="--import=$(pwd)/tests/mock-d1.mjs" npm start -- --hostname 127.0.0.1 --port 3105
```

In a different terminal run `npm run test:content`. Never use the fixture or test password in production. Actual Cloudflare integration requires the production configuration above.

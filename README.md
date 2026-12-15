# Polley Wealth Management website

One Cloudflare Worker serves **polleywealth.com** and its admin panel, **admin.polleywealth.com**. Pages are rendered on each request from the page modules in `src/pages/` plus everything changed in the admin panel, which is stored in a Cloudflare D1 database.

## The admin panel

Open https://admin.polleywealth.com and sign in with the username **Sean** and the password. To give Sean a new starting password, run `node scripts/temp-password.mjs --remote`: it prints a temporary password that works once, and after signing in with it the panel asks him to choose his own (nothing else opens until he does). **Forgot password?** on the sign-in page emails a reset link (single use, 1 hour) to the password reset email, set under **Site settings → Security** (default sean.polley@polleywealth.com).

- **Dashboard**: articles, unread messages, text changes, media, redirect visits, recent activity.
- **Pages**: click any text on any page to change it, right on the page (headings, paragraphs, lists, buttons, menu and footer). Text in the header, menu, footer and announcement bar changes on every page. Each change can be reverted. Each page also has its own search title and description.
- **Inside Wealth**: write, edit, publish and unpublish articles with a rich text editor (or HTML), cover images, topics, a summary and a search listing. Every save keeps an earlier version that can be restored. Renaming a published article's address adds a redirect from the old one. A published article has a **Share on social media** box: one click sends the post to the social posting webhook (Zapier, Make or Buffer, connected to LinkedIn, Facebook, X, Instagram and Google Business Profile), and there are LinkedIn, Facebook and X share buttons, plus step-by-step guides for Google Business Profile and Instagram (copy the text, download the cover as a JPG, copy the link, open the site), which have no share link.
- **Inbox**: every message sent from the website's forms, with read, star, delete, reply and CSV export. Each new message is also emailed to the alert address (**Site settings → Integrations**, default sean.polley@polleywealth.com); replying to that email answers the visitor. **Reply in Gmail** opens a Gmail draft in Sean's account (mailto links do nothing without a mail app); **Mail app** and **Copy address** are there too.
- **Media**: upload images and PDFs (up to 20 MB) and MP4, MOV or WebM videos (up to 300 MB) for articles, cover images and documents. The **Video** button in the article editor adds an uploaded video as a player. On the fixed pages, **Pages → Edit → Videos on this page** places an uploaded video, with an optional heading and caption, in its own section after any section of the page (stored in the `page_videos` setting and inserted by `insertPageVideos` in `src/cms/video.mjs`).
- **Site settings**: firm name, email, phone, booking link, address, hours, social links, footer text and disclosure, the Disclosure page's documents, the announcement bar, Google Analytics, the email address for new-message alerts, a webhook for new messages (Zapier, Make or Slack), and the social posting webhook.
- **Redirects**: send old or short addresses to a page; each shows its visit count.
- **Activity**: the latest 300 changes, sign-ins and messages.

Security: the password is stored as a PBKDF2 hash. The session cookie is signed, HttpOnly and SameSite=Strict, and lasts 12 hours. After 5 wrong passwords, sign-in from that connection pauses for 15 minutes; after 30 failures in an hour, all sign-in pauses. Reset requests are limited to 3 an hour per connection and 10 in total; only a hash of each reset link is stored. Changing or resetting the password, or **Sign out everywhere**, ends every session. Every change is checked on the server: page text and article HTML are filtered to a safe list of tags, and links must be http(s), mailto, tel or site paths.

## Layout

- `src/worker.mjs`: the entry point. `admin.*` goes to the admin panel, `/api/forms` to the inbox, `/media/*` to uploaded files, files in `public/` are served as they are, and everything else is rendered.
- `src/cms/render.mjs`: renders a page or article with the saved settings, search text and text changes; `/sitemap.xml`, `/robots.txt` and the article feed `/feed.xml` (RSS, the latest 20 articles with cover images, for feed-based social tools). If the database cannot be reached, the site still renders with built-in content.
- `src/cms/admin.mjs`: the admin panel's JSON API and preview. `src/cms/auth.mjs`: username and password, reset emails, sessions, rate limits. `src/cms/forms.mjs`: form messages (honeypot, timing and rate checks). `src/cms/html.mjs`: the HTML filter and the click-to-edit markers. `src/cms/db.mjs`: database access.
- `src/admin-ui/`: the admin panel itself (one HTML page, its script and styles, and the in-page editor), bundled into the Worker as text.
- `src/pages/*.mjs`, `src/ui.mjs`, `src/layout.mjs`, `src/site.mjs`, `src/blog.mjs`: the page modules, building blocks, shared layout, built-in settings and navigation, and article helpers.
- `src/data/posts.json`: the original 52 articles. They seed the database and are the fallback content.
- `migrations/`: the database schema. `scripts/seed.mjs`: loads the articles and old-site redirects. `scripts/check.mjs`: renders every page and article and tests the HTML filter and text changes.
- `public/`: styles, scripts, images and PDFs. After changing `styles.css` or `app.js`, bump `V` in `src/layout.mjs`.

## Commands

```bash
npm run check        # render every page and article, test the filter and editor markers
npm run dev          # local server with a local database (needs .dev.vars, see below)
npm run deploy       # check, then deploy to Cloudflare
npm run db:migrate   # apply new migrations to the live database
npm run deploy:www   # deploy the www redirect Worker
```

Local development: create `.dev.vars` (ignored by git) with `ADMIN_PASSCODE`, `SESSION_SECRET` and `DEV_ORIGINS="http://localhost:8788,http://localhost:8789"`, then run `npm run db:migrate:local` and `npm run db:seed:local`. Wrangler dev rewrites the hostname, so run the admin panel as a second instance: `npx wrangler dev --port 8789 --local-upstream admin.polleywealth.com`. The two instances share one local database file; run one at a time if it reports "database is locked".

## Hosting

Everything runs in Sean Polley's Cloudflare account:

- Worker `polley-wealth-homepage`: `polleywealth.com/*` through a route (the zone's DNS records are unchanged) and `admin.polleywealth.com` as a Custom Domain.
- D1 database `polley-cms` (binding `DB`) and a Workers KV namespace for uploads (binding `MEDIA`).
- Secrets `ADMIN_PASSCODE` (the password only until one is set in the panel) and `SESSION_SECRET` (`npx wrangler secret put <name>`).
- Cloudflare Email Sending on `mail.polleywealth.com` (binding `EMAIL`, sender `no-reply@mail.polleywealth.com`) for password reset emails and new-message alerts. Its DNS records are all under the `mail` subdomain; the Google Workspace mail records for polleywealth.com are not touched.
- `www.polleywealth.com` is served by a second, tiny Worker in `www-redirect/` that sends every request to the same path on `polleywealth.com` (301).

## Not yet done

- Uploads are stored in Workers KV because R2 is not enabled on the account. KV keeps at most 25 MB per value, so videos are stored in 8 MB pieces (`src/cms/video.mjs`) and `/media/<file>` joins them, answering Range requests one piece at a time so players can seek. The free KV plan holds about 1 GB in total; for many or long videos, enable R2 or Cloudflare Stream.

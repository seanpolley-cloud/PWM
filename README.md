# Polley Wealth Management website

One Cloudflare Worker serves **polleywealth.com** and its admin panel, **admin.polleywealth.com**. Pages are rendered on each request from the page modules in `src/pages/` plus everything changed in the admin panel, which is stored in a Cloudflare D1 database.

## The admin panel

Open https://admin.polleywealth.com and enter the passcode. The first passcode is the `ADMIN_PASSCODE` secret; change it under **Site settings → Security**.

- **Dashboard**: articles, unread messages, text changes, media, redirect visits, recent activity.
- **Pages**: click any text on any page to change it, right on the page (headings, paragraphs, lists, buttons, menu and footer). Text in the header, menu, footer and announcement bar changes on every page. Each change can be reverted. Each page also has its own search title and description.
- **Inside Wealth**: write, edit, publish and unpublish articles with a rich text editor (or HTML), cover images, topics, a summary and a search listing. Every save keeps an earlier version that can be restored. Renaming a published article's address adds a redirect from the old one.
- **Inbox**: every message sent from the website's forms, with read, star, delete, reply by email and CSV export.
- **Media**: upload images and PDFs (up to 20 MB) for articles, cover images and documents.
- **Site settings**: firm name, email, phone, booking link, address, hours, social links, footer text and disclosure, the Disclosure page's documents, the announcement bar, Google Analytics, and a webhook for new-message alerts (Zapier, Make or Slack).
- **Redirects**: send old or short addresses to a page; each shows its visit count.
- **Activity**: the latest 300 changes, sign-ins and messages.

Security: the session cookie is signed, HttpOnly and SameSite=Strict, and lasts 12 hours. After 5 wrong passcodes, sign-in from that connection pauses for 15 minutes; after 30 failures in an hour, all sign-in pauses. Changing the passcode or **Sign out everywhere** ends every session. Every change is checked on the server: page text and article HTML are filtered to a safe list of tags, and links must be http(s), mailto, tel or site paths.

## Layout

- `src/worker.mjs`: the entry point. `admin.*` goes to the admin panel, `/api/forms` to the inbox, `/media/*` to uploaded files, files in `public/` are served as they are, and everything else is rendered.
- `src/cms/render.mjs`: renders a page or article with the saved settings, search text and text changes; `/sitemap.xml` and `/robots.txt`. If the database cannot be reached, the site still renders with built-in content.
- `src/cms/admin.mjs`: the admin panel's JSON API and preview. `src/cms/auth.mjs`: passcode, sessions, rate limits. `src/cms/forms.mjs`: form messages (honeypot, timing and rate checks). `src/cms/html.mjs`: the HTML filter and the click-to-edit markers. `src/cms/db.mjs`: database access.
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
- Secrets `ADMIN_PASSCODE` and `SESSION_SECRET` (`npx wrangler secret put <name>`).
- `www.polleywealth.com` is served by a second, tiny Worker in `www-redirect/` that sends every request to the same path on `polleywealth.com` (301).

## Not yet done

- Email alerts for new messages: the site has no email-sending service. Use the webhook setting with Zapier or Make to send an email, or add an email provider later.
- Uploads are stored in Workers KV because R2 is not enabled on the account. KV is fine for images and PDFs up to 20 MB.

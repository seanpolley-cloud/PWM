# Polley Wealth Management website

A static site served by a Cloudflare Worker (assets only). Pages are written as small JavaScript modules and built into plain HTML.

## Layout

- `src/pages/*.mjs`: one file per page (slug, title, description, body).
- `src/ui.mjs`: the building blocks pages use (hero, section, ledger, grid, tiles, faq, steps, form and so on).
- `src/layout.mjs`: the shared head, header with menus, footer and closing invitation.
- `src/site.mjs`: phone, address, booking link, social links and the navigation.
- `src/blog.mjs` and `src/data/posts.json`: the Inside Wealth articles, moved from the old GoDaddy site. `src/pages/blog-posts.mjs` builds one page per article at `/blog/f/<slug>`, the same addresses the old site used. Article images are in `public/img/blog/`; GoDaddy's licensed stock photos were not carried over.
- `public/`: what gets deployed. The `.html` files in it are generated; edit `src/` instead.
- `public/styles.css`, `public/app.js`: styles and behaviour for every page.
- `public/docs/`: the privacy policy and Form ADV PDFs.

## Commands

```bash
npm run build    # write public/*.html, sitemap.xml, robots.txt and _redirects from src/
npm run dev      # build, then serve locally with wrangler
npm run deploy   # build, then deploy to Cloudflare
```

After changing `styles.css` or `app.js`, bump `V` in `src/layout.mjs` so browsers fetch the new files.

## Hosting

The Worker runs in Sean Polley's Cloudflare account and serves `polleywealth.com` through a route (see `wrangler.jsonc`), so the zone's DNS records are unchanged.

`www.polleywealth.com` is served by a second, tiny Worker in `www-redirect/` that sends every request to the same path on `polleywealth.com` (301). Deploy it with `npm run deploy:www`; it rarely needs to change. Nothing on the site depends on the old GoDaddy host any more.

## Not yet done

- The forms have no inbox. On submit they open the visitor's email app with the message addressed to info@polleywealth.com.

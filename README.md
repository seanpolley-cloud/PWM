# Polley Wealth Management website

A static site served by a Cloudflare Worker (assets only). Pages are written as small JavaScript modules and built into plain HTML.

## Layout

- `src/pages/*.mjs`: one file per page (slug, title, description, body).
- `src/ui.mjs`: the building blocks pages use (hero, section, ledger, grid, tiles, faq, steps, form and so on).
- `src/layout.mjs`: the shared head, header with menus, footer and closing invitation.
- `src/site.mjs`: phone, address, booking link, social links and the navigation.
- `public/`: what gets deployed. The `.html` files in it are generated; edit `src/` instead.
- `public/styles.css`, `public/app.js`: styles and behaviour for every page.
- `public/docs/`: the privacy policy and Form ADV PDFs.

## Commands

```bash
npm run build    # write public/*.html from src/pages
npm run dev      # build, then serve locally with wrangler
npm run deploy   # build, then deploy to Cloudflare
```

After changing `styles.css` or `app.js`, bump `V` in `src/layout.mjs` so browsers fetch the new files.

## Not yet done

- The enquiry forms are not connected to an inbox. They show a note asking people to call or book online.
- Pages are marked `noindex` while the site is a preview. Remove the robots tag in `src/layout.mjs` at launch.

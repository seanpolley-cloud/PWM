// Polley Wealth: one Worker serves the public website, the form inbox, uploaded media and admin.polleywealth.com.
import { renderSite } from './cms/render.mjs';
import { handleForm } from './cms/forms.mjs';
import { handleAdmin } from './cms/admin.mjs';
import { serveVideo } from './cms/video.mjs';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const isAdmin = url.hostname.startsWith('admin.');

    if (url.pathname.startsWith('/media/')) return media(request, env, url, ctx);
    if (isAdmin) return handleAdmin(request, env, ctx);
    if (url.pathname === '/api/forms') return handleForm(request, env, ctx);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });

    // Files in public/ (styles, scripts, images, PDFs) first; every page is rendered.
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && url.pathname !== '/sitemap.xml' && url.pathname !== '/robots.txt') {
      const r = await env.ASSETS.fetch(request);
      if (r.status !== 404) return r;
    }
    return renderSite(request, env, ctx);
  },
};

/* Files uploaded in the admin panel, kept in Workers KV. */
async function media(request, env, url, ctx) {
  const key = 'm/' + decodeURIComponent(url.pathname.slice('/media/'.length));
  const etag = '"' + key + '"';
  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304 });
  const { value, metadata } = await env.MEDIA.getWithMetadata(key, { type: 'stream', cacheTtl: 3600 });
  if (value === null) return new Response('Not found', { status: 404 });
  const base = {
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
    // No scripts; the browser's own image and video viewers may load the file itself.
    'content-security-policy': "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'",
    etag,
  };
  // A video is stored in pieces; its library entry only describes them.
  if (metadata && metadata.chunks) { value.cancel().catch(() => {}); return serveVideo(request, env, ctx, key.slice(2), metadata, base); }
  return new Response(value, { headers: { ...base, 'content-type': (metadata && metadata.type) || 'application/octet-stream' } });
}

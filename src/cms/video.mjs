// Videos uploaded in the admin panel. Workers KV holds at most 25 MB per value, so a video is uploaded in 8 MB
// pieces (c/<id>/<n>) and described by a small entry in the media library (m/<id>) whose metadata lists the pieces.
// /media/<id> joins them back together and answers Range requests one piece at a time, so the browser can seek.
// A still frame taken in the browser is stored as m/<id>.poster.jpg and used as the player's poster.

export const CHUNK = 8 * 1024 * 1024;
export const MAX_VIDEO = 300 * 1024 * 1024;
export const VIDEO_TYPES = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };
const ID = /^[a-z0-9]+-[a-z0-9-]{1,80}\.(mp4|mov|webm)$/;
const chunkKey = (id, n) => `c/${id}/${n}`;

/* Admin API: media/video/<action>/<id>/<n>. Returns a [status, body] pair. */
export async function videoApi(env, req, parts, { slugify, log }) {
  const [, , action, id, n] = parts;
  const M = req.method;
  const bad = (error, status = 400) => [status, { error }];

  if (action === 'start' && M === 'POST') {
    const b = await req.json().catch(() => ({}));
    const type = String(b.type || '');
    if (!VIDEO_TYPES[type]) return bad('Upload an MP4, MOV or WebM video. MP4 plays on every device.');
    const size = Number(b.size);
    if (!(size > 0)) return bad('That video is empty.');
    if (size > MAX_VIDEO) return bad(`Videos can be up to ${MAX_VIDEO / 1048576} MB. Shorten or compress it first (for example with HandBrake, or by exporting at 1080p).`);
    const base = slugify(String(b.name || '').replace(/\.[a-z0-9]+$/i, '')).slice(0, 60) || 'video';
    const vid = `${Date.now().toString(36)}-${base}.${VIDEO_TYPES[type]}`;
    return [200, { id: vid, chunkSize: CHUNK, chunks: Math.ceil(size / CHUNK) }];
  }

  if (!ID.test(String(id || ''))) return bad('Unknown video.');

  if (action === 'chunk' && M === 'PUT') {
    const i = Number(n);
    if (!Number.isInteger(i) || i < 0 || i >= Math.ceil(MAX_VIDEO / CHUNK)) return bad('Bad piece number.');
    if ((await env.MEDIA.get('m/' + id)) !== null) return bad('That video is already uploaded.');
    const buf = await req.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > CHUNK) return bad('Bad piece size.');
    await env.MEDIA.put(chunkKey(id, i), buf, { metadata: { n: buf.byteLength } });
    return [200, { ok: true }];
  }

  if (action === 'poster' && M === 'PUT') {
    const buf = await req.arrayBuffer();
    const u = new Uint8Array(buf, 0, Math.min(3, buf.byteLength));
    if (buf.byteLength > 3 * 1024 * 1024 || u[0] !== 0xff || u[1] !== 0xd8) return bad('The preview image must be a JPG under 3 MB.');
    await env.MEDIA.put(`m/${id}.poster.jpg`, buf, { metadata: { type: 'image/jpeg', size: buf.byteLength, hidden: true, at: new Date().toISOString() } });
    return [200, { ok: true, url: `/media/${id}.poster.jpg` }];
  }

  if (action === 'finish' && M === 'POST') {
    const b = await req.json().catch(() => ({}));
    const type = String(b.type || '');
    const size = Number(b.size);
    if (!VIDEO_TYPES[type] || !(size > 0) || size > MAX_VIDEO || !id.endsWith('.' + VIDEO_TYPES[type])) return bad('Bad video details.');
    const num = (v, max) => { const x = Math.round(Number(v) || 0); return x > 0 && x <= max ? x : 0; };
    const meta = {
      name: String(b.name || id).slice(0, 100), type, size, at: new Date().toISOString(),
      chunks: Math.ceil(size / CHUNK), chunkSize: CHUNK,
      w: num(b.w, 8192), h: num(b.h, 8192), dur: num(b.duration, 86400),
      ...(b.poster ? { poster: `/media/${id}.poster.jpg` } : {}),
    };
    await env.MEDIA.put('m/' + id, '', { metadata: meta });
    await log(env, 'media', `Uploaded the video ${meta.name}`);
    return [200, { ok: true, key: 'm/' + id, url: '/media/' + id, video: true, ...meta }];
  }

  if (action === 'abort' && M === 'POST') {
    await deleteVideoParts(env, id, Math.ceil(MAX_VIDEO / CHUNK));
    return [200, { ok: true }];
  }

  return bad('Not found', 404);
}

/* Remove a video's pieces and poster (the library entry is removed by the caller). */
export async function deleteVideoParts(env, id, chunks) {
  const keys = [`m/${id}.poster.jpg`];
  for (let i = 0; i < chunks; i++) keys.push(chunkKey(id, i));
  for (let i = 0; i < keys.length; i += 20) await Promise.all(keys.slice(i, i + 20).map((k) => env.MEDIA.delete(k)));
}

/* Serve a video, honouring Range requests. A range never spans more than one piece: browsers ask for the rest. */
export async function serveVideo(request, env, ctx, id, meta, baseHeaders) {
  const total = meta.size, cs = meta.chunkSize || CHUNK;
  const headers = { ...baseHeaders, 'content-type': meta.type === 'video/quicktime' ? 'video/mp4' : meta.type, 'accept-ranges': 'bytes' };
  const range = request.headers.get('range');
  const head = request.method === 'HEAD';

  if (!range) {
    headers['content-length'] = String(total);
    if (head) return new Response(null, { headers });
    const { readable, writable } = new FixedLengthStream(total);
    ctx.waitUntil((async () => {
      try {
        for (let i = 0; i < meta.chunks; i++) {
          const s = await env.MEDIA.get(chunkKey(id, i), { type: 'stream', cacheTtl: 3600 });
          if (!s) throw new Error('missing piece ' + i);
          await s.pipeTo(writable, { preventClose: true });
        }
        await writable.close();
      } catch (e) { await writable.abort(e).catch(() => {}); }
    })());
    return new Response(readable, { headers });
  }

  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let start, end;
  if (m && m[1] === '' && m[2] !== '') { start = Math.max(0, total - Number(m[2])); end = total - 1; }
  else if (m && m[1] !== '') { start = Number(m[1]); end = m[2] === '' ? total - 1 : Math.min(Number(m[2]), total - 1); }
  if (!m || start === undefined || start >= total || start > end) {
    return new Response(null, { status: 416, headers: { ...headers, 'content-range': `bytes */${total}` } });
  }
  const i = Math.floor(start / cs);
  end = Math.min(end, (i + 1) * cs - 1, total - 1);
  const offset = start - i * cs, len = end - start + 1;
  headers['content-range'] = `bytes ${start}-${end}/${total}`;
  headers['content-length'] = String(len);
  if (head) return new Response(null, { status: 206, headers });
  const pieceLen = Math.min(cs, total - i * cs);
  if (offset === 0 && len === pieceLen) {
    const s = await env.MEDIA.get(chunkKey(id, i), { type: 'stream', cacheTtl: 3600 });
    if (!s) return new Response('Not found', { status: 404 });
    return new Response(s, { status: 206, headers });
  }
  const buf = await env.MEDIA.get(chunkKey(id, i), { type: 'arrayBuffer', cacheTtl: 3600 });
  if (!buf) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(buf, offset, len), { status: 206, headers });
}

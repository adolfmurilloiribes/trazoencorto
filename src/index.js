// 1) www -> dominio principal: Paddle solo tiene aprobado trazoencorto.com
// 2) vídeo por partes (Range): Safari y iPhone no reproducen sin esto
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === 'www.trazoencorto.com') {
      u.hostname = 'trazoencorto.com';
      return Response.redirect(u.toString(), 301);
    }
    if (!u.pathname.endsWith('.mp4') || (req.method !== 'GET' && req.method !== 'HEAD')) return env.ASSETS.fetch(req);
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
    const partes = req.method === 'GET' && m && (m[1] || m[2]);
    const h0 = new Headers(req.headers);
    h0.delete('range');
    if (partes) { h0.delete('if-none-match'); h0.delete('if-modified-since'); }
    const r = await env.ASSETS.fetch(new Request(req.url, { method: req.method, headers: h0 }));
    const h = new Headers(r.headers);
    h.set('accept-ranges', 'bytes');
    if (!partes || r.status !== 200) return new Response(r.body, { status: r.status, headers: h });
    const b = await r.arrayBuffer(), n = b.byteLength;
    let a = m[1] ? +m[1] : Math.max(0, n - +m[2]);
    let z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    if (a >= n || a > z) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
    h.set('content-range', `bytes ${a}-${z}/${n}`);
    h.set('content-length', String(z - a + 1));
    return new Response(b.slice(a, z + 1), { status: 206, headers: h });
  }
};

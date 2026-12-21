// Same-origin API proxy: /api/*  ->  BACKEND/api/*
// The backend (database + auth + admin API) stays where it already runs.
// Change it any time with the UPSTREAM env var in Vercel, e.g.
//   UPSTREAM=https://your-own-server.com

const UPSTREAM = (process.env.UPSTREAM || 'https://sovexpro-k4m9.web.zaka.live').replace(/\/+$/, '');

const HOP_BY_HOP = new Set([
  'host',
  'connection',
  'keep-alive',
  'transfer-encoding',
  'content-length',
  'accept-encoding',
  'upgrade',
  'proxy-authorization',
  'te',
  'trailer',
]);

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  try {
    const raw = req.query && req.query.path;
    const segments = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const incoming = new URL(req.url || '/api', 'http://internal');
    const qs = incoming.search || '';
    const tail = segments.map((s) => encodeURIComponent(s)).join('/');
    const target = `${UPSTREAM}/api/${tail}${qs}`;

    const outHeaders = {};
    for (const [key, value] of Object.entries(req.headers || {})) {
      if (HOP_BY_HOP.has(key.toLowerCase())) continue;
      if (value === undefined) continue;
      outHeaders[key] = Array.isArray(value) ? value.join(', ') : value;
    }

    const method = (req.method || 'GET').toUpperCase();
    const init = { method, headers: outHeaders, redirect: 'follow' };
    if (method !== 'GET' && method !== 'HEAD') {
      const body = await readBody(req);
      if (body.length) init.body = body;
    }

    const upstream = await fetch(target, init);
    res.statusCode = upstream.status;

    upstream.headers.forEach((value, key) => {
      if (HOP_BY_HOP.has(key.toLowerCase())) return;
      if (key.toLowerCase() === 'content-encoding') return;
      res.setHeader(key, value);
    });

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('content-length', String(buffer.length));
    res.setHeader('cache-control', 'no-store');
    res.end(buffer);
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ message: 'Backend temporarily unavailable' }));
  }
};

module.exports.config = { api: { bodyParser: false } };

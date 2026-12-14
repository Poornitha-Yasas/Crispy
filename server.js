'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { orders: [], reservations: [], newsletter: [] };
    }
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : [],
      newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : []
    };
  } catch (_) {
    return { orders: [], reservations: [], newsletter: [] };
  }
}

function writeStore(store) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 256 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (_) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function handleApi(req, res, pathname) {
  const store = readStore();

  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'crispy' });
  }

  if (req.method === 'GET' && pathname === '/api/orders') {
    return sendJson(res, 200, { orders: store.orders });
  }

  if (req.method === 'POST' && pathname === '/api/orders') {
    const body = await parseJsonBody(req);
    if (!body || !body.customerName || !Array.isArray(body.items) || body.items.length === 0) {
      return sendJson(res, 400, { error: 'Invalid order payload' });
    }
    const order = {
      ...body,
      id: body.id || `CRP-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: body.createdAt || new Date().toISOString()
    };
    if (!store.orders.some((o) => o.id === order.id)) {
      store.orders.unshift(order);
      writeStore(store);
    }
    return sendJson(res, 201, { ok: true, order });
  }

  if (req.method === 'GET' && pathname === '/api/reservations') {
    return sendJson(res, 200, { reservations: store.reservations });
  }

  if (req.method === 'POST' && pathname === '/api/reservations') {
    const body = await parseJsonBody(req);
    if (!body || !body.guestName || !body.date || !body.time) {
      return sendJson(res, 400, { error: 'Invalid reservation payload' });
    }
    const reservation = {
      ...body,
      id: body.id || `RES-${Math.floor(1000 + Math.random() * 9000)}`,
      status: body.status || 'confirmed',
      createdAt: body.createdAt || new Date().toISOString()
    };
    if (!store.reservations.some((r) => r.id === reservation.id)) {
      store.reservations.unshift(reservation);
      writeStore(store);
    }
    return sendJson(res, 201, { ok: true, reservation });
  }

  if (req.method === 'DELETE' && pathname.startsWith('/api/reservations/')) {
    const id = decodeURIComponent(pathname.slice('/api/reservations/'.length));
    store.reservations = store.reservations.map((r) =>
      r.id === id ? { ...r, status: 'cancelled' } : r
    );
    writeStore(store);
    return sendJson(res, 200, { ok: true, id });
  }

  if (req.method === 'GET' && pathname === '/api/newsletter') {
    return sendJson(res, 200, { subscribers: store.newsletter });
  }

  if (req.method === 'POST' && pathname === '/api/newsletter') {
    const body = await parseJsonBody(req);
    const email = String(body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Invalid email address' });
    }
    if (!store.newsletter.some((entry) => entry.email === email)) {
      store.newsletter.push({
        email,
        subscribedAt: body.subscribedAt || new Date().toISOString()
      });
      writeStore(store);
    }
    return sendJson(res, 201, { ok: true, email });
  }

  return sendJson(res, 404, { error: 'API route not found' });
}

function serveStatic(req, res, pathname) {
  const cleanPath = pathname === '/' ? '/index.html' : pathname;
  let decoded;
  try {
    decoded = decodeURIComponent(cleanPath);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }
  const resolved = path.resolve(ROOT_DIR, '.' + decoded);

  const relative = path.relative(ROOT_DIR, resolved);
  const blocked =
    relative.startsWith('..') ||
    path.isAbsolute(relative) ||
    relative.startsWith('.git') ||
    relative.startsWith('data') ||
    relative === 'server.js' ||
    relative === 'package.json';

  if (blocked || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  if (relative === 'index.html') {
    const html = fs
      .readFileSync(resolved, 'utf8')
      .replace('</head>', '  <meta name="crispy-api" content="enabled">\n</head>');
    res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : html);
    return;
  }

  res.writeHead(200, { 'Content-Type': contentType });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(resolved).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (urlObj.pathname.startsWith('/api/')) {
      await handleApi(req, res, urlObj.pathname);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }
    serveStatic(req, res, urlObj.pathname);
  } catch (err) {
    sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Crispy web app running at http://localhost:${PORT}`);
});

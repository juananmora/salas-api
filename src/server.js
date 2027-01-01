import { createServer } from 'node:http';
import { findItem, items } from './items.js';

const send = (res, status, body) => {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(body));
};

export const createApp = ({ version = '0.0.0', environment = 'local' } = {}) =>
  createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (req.method !== 'GET') return send(res, 405, { error: 'method not allowed' });
    if (pathname === '/health') return send(res, 200, { status: 'ok' });
    if (pathname === '/version') return send(res, 200, { version, environment });
    if (pathname === '/api/rooms') return send(res, 200, { 'rooms': items });
    const match = /^\/api\/rooms\/([a-z0-9-]+)$/.exec(pathname);
    const item = match ? findItem(match[1]) : null;
    if (item) return send(res, 200, item);
    return send(res, 404, { error: 'not found' });
  });

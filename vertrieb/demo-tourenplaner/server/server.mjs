// Demo-Tourenplaner – kleiner Server ohne Zusatzpakete.
// Liefert die Seite aus und speichert die gemeinsame Kundenliste (nur Kunden-ID, PLZ, Dringlichkeit, Notiz).
// Zugriff auf die Liste nur mit PIN (Umgebungsvariable TOUREN_PIN).
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = Number(process.env.PORT || 8080);
const DATA_DIR = process.env.DATA_DIR || '/data';
const FILE = path.join(DATA_DIR, 'kunden.json');
const PIN = String(process.env.TOUREN_PIN || '');
if (PIN.length < 6) { console.error('TOUREN_PIN fehlt oder ist kürzer als 6 Zeichen'); process.exit(1); }

const PAGE = await fs.readFile(new URL('./index.html', import.meta.url));
const ETAG = '"' + crypto.createHash('sha1').update(PAGE).digest('hex').slice(0, 16) + '"';
const COLS = ['id', 'kid', 'plz', 'ort', 'bl', 'lat', 'lon', 'art', 'notiz', 'erstellt'];

let state = { items: [], settings: null };
try { state = JSON.parse(await fs.readFile(FILE, 'utf8')); } catch { /* noch keine Daten */ }
let queue = Promise.resolve();
const persist = () => (queue = queue.then(async () => {
  const tmp = FILE + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(state));
  await fs.rename(tmp, FILE);
}));

const clean = it => Object.fromEntries(COLS.map(c => [c, String(it?.[c] ?? '').slice(0, c === 'notiz' ? 500 : 100)]));
const num = (v, lo, hi, d) => (Number.isFinite(+v) && +v >= lo && +v <= hi ? +v : d);
const cleanSettings = s => ({
  basis: /^\d{5}$/.test(String(s?.basis)) ? String(s.basis) : '57482',
  v: num(s?.v, 50, 130, 90), demo: num(s?.demo, 0.5, 6, 1.5), tag: num(s?.tag, 6, 14, 10),
  link: num(s?.link, 20, 180, 60), ziel: num(s?.ziel, 0.5, 4, 1.5),
});
const pinOk = p => {
  const a = crypto.createHash('sha256').update(String(p ?? '')).digest();
  const b = crypto.createHash('sha256').update(PIN).digest();
  return crypto.timingSafeEqual(a, b);
};

const fails = new Map(); // IP -> Zeitpunkte falscher PINs
const blocked = ip => {
  const now = Date.now(), f = (fails.get(ip) || []).filter(t => now - t < 15 * 60e3);
  if (f.length) fails.set(ip, f); else fails.delete(ip);
  return f.length >= 10;
};

const HEAD = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' };
const json = (res, code, o) => { res.writeHead(code, { ...HEAD, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };

async function api(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (blocked(ip)) return json(res, 429, { ok: false, err: 'gesperrt' });
  let body = '';
  for await (const c of req) { body += c; if (body.length > 100e3) return json(res, 413, { ok: false, err: 'gross' }); }
  let p = {};
  try { p = JSON.parse(body); } catch { /* leer */ }
  if (!pinOk(p.pin)) {
    fails.set(ip, [...(fails.get(ip) || []), Date.now()]);
    await new Promise(r => setTimeout(r, 1000));
    return json(res, 200, { ok: false, err: 'pin' });
  }
  if (p.action === 'save' && p.item) {
    const it = clean(p.item);
    if (it.id && it.kid && /^\d{5}$/.test(it.plz)) {
      state.items = state.items.filter(x => x.id !== it.id);
      if (state.items.length >= 5000) return json(res, 507, { ok: false, err: 'voll' });
      state.items.push(it);
      await persist();
    }
  } else if (p.action === 'delete' && p.id) {
    state.items = state.items.filter(x => x.id !== String(p.id));
    await persist();
  } else if (p.action === 'settings' && p.settings) {
    state.settings = cleanSettings(p.settings);
    await persist();
  }
  json(res, 200, { ok: true, items: state.items, settings: state.settings });
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api' && req.method === 'POST') return api(req, res).catch(e => { console.error(e); json(res, 500, { ok: false, err: 'fehler' }); });
  if (url.pathname === '/health') return json(res, 200, { ok: true });
  if ((url.pathname === '/' || url.pathname === '/index.html') && (req.method === 'GET' || req.method === 'HEAD')) {
    if (req.headers['if-none-match'] === ETAG) { res.writeHead(304, { ...HEAD, ETag: ETAG }); return res.end(); }
    res.writeHead(200, { ...HEAD, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ETag: ETAG });
    return res.end(req.method === 'HEAD' ? undefined : PAGE);
  }
  json(res, 404, { ok: false, err: 'nicht gefunden' });
}).listen(PORT, () => console.log(`Tourenplaner läuft auf Port ${PORT}, ${state.items.length} Kunden geladen`));

// Downloads the public catalogue and its photos from Google before a build. Any failure stops the build, so the last good site stays up.
import fs from 'node:fs'; import path from 'node:path';
import config from '../admin/config.js';
import { safeImage, thumb } from '../admin/shared.js';
const url = process.env.DATABASE_URL || config.database, out = '.content';
if (!url) { console.log('No Google database set. Using data/ from the repository.'); process.exit(); }
async function get(query = '') {
  for (let n = 1; ; n++) try { const r = await fetch(url + query, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`Google returned ${r.status}`); const j = await r.json(); if (j.error) throw new Error(j.error); return j; } catch (e) { if (n >= 4) throw e; await new Promise((s) => setTimeout(s, n * 2000)); }
}
const { rev, data } = await get();
if (!data?.categories?.length || !data.settings?.businessName) throw new Error('The catalogue came back empty, so the website was left as it is.');
fs.mkdirSync(`${out}/data`, { recursive: true }); fs.mkdirSync(`${out}/images`, { recursive: true });
for (const [k, v] of Object.entries({ ...data, version: { rev } })) fs.writeFileSync(`${out}/data/${k}.json`, JSON.stringify(v));
const need = new Set([...data.products.flatMap((p) => p.images), ...data.services.map((s) => s.image), ...(data.settings.banners || []).map((b) => b.image)].map(safeImage).filter(Boolean).flatMap((p) => [p, thumb(p)]));
for (const f of fs.readdirSync(`${out}/images`, { recursive: true })) { const p = `images/${f.split(path.sep).join('/')}`; if (/\.\w+$/.test(p) && !need.has(p)) fs.rmSync(`${out}/${p}`); }
const todo = [...need].filter((p) => !fs.existsSync(`${out}/${p}`)), total = todo.length;
await Promise.all(Array.from({ length: 5 }, async () => { for (let p; (p = todo.pop()); ) try { const { base64 } = await get(`?image=${encodeURIComponent(p)}`); fs.mkdirSync(path.dirname(`${out}/${p}`), { recursive: true }); fs.writeFileSync(`${out}/${p}`, Buffer.from(base64, 'base64')); } catch (e) { console.warn(`::warning::Photo ${p}: ${e.message}`); } }));
console.log(`Catalogue loaded: ${data.products.length} products, ${total} new photos.`);

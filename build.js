// Turns data/ and images/ into the finished website in _site/. No dependencies.
import fs from 'node:fs'; import path from 'node:path';
import { createSite } from './lib/render.js';
import { cleanProduct, cleanService, cleanCategory, cleanSettings, thumb } from './admin/shared.js';

const src = process.env.CONTENT_DIR || (fs.existsSync('.content/data') ? '.content' : '.'), out = process.env.OUT_DIR || '_site';
const read = (f) => JSON.parse(fs.readFileSync(path.join(src, 'data', f), 'utf8'));
// A bad entry is left out with a warning, so one mistake can't take the whole site down.
const clean = (list, fn, label) => { const seen = new Set(); return list.flatMap((x) => { const { value, errors } = fn(x); if (seen.has(value.id)) errors.push('Duplicate id.'); if (errors.length) { console.warn(`::warning::Skipped ${label} "${x?.name}": ${errors.join(' ')}`); return []; } seen.add(value.id); return [value]; }); };

const allCats = clean(read('categories.json'), cleanCategory, 'category');
const categories = allCats.filter((c) => c.visible), shown = (x) => x.visible && categories.some((c) => c.id === x.category);
const products = clean(read('products.json'), (p) => cleanProduct(p, allCats), 'product').filter(shown);
const services = clean(read('services.json'), (s) => cleanService(s, allCats), 'service').filter(shown);
const s = cleanSettings(read('settings.json'));
if (s.errors.length) console.warn(`::warning::Shop details: ${s.errors.join(' ')}`);

const art = new Set(fs.readdirSync('assets/art').map((f) => path.parse(f).name));
const site = createSite({ demo: !!process.env.DEMO, art, products, services, categories, settings: s.value, base: (process.env.BASE_PATH || '').replace(/\/$/, ''), origin: (process.env.SITE_ORIGIN || 'http://localhost:4173').replace(/\/$/, '') });
fs.rmSync(out, { recursive: true, force: true });
const write = (f, t) => { f = path.join(out, f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
for (const [p, html] of Object.entries(site.pages)) write(p + 'index.html', html);
write('404.html', site.notFound); write('sitemap.xml', site.sitemap); write('robots.txt', site.robots); write('.nojekyll', '');
fs.cpSync('assets', path.join(out, 'assets'), { recursive: true }); if (!process.env.DEMO) fs.cpSync('admin', path.join(out, 'admin'), { recursive: true });
fs.copyFileSync('admin/shared.js', path.join(out, 'assets/shared.js'));
// Only publish photos referenced by visible catalogue entries.
const publicPhotos = new Set([...products.flatMap(p=>p.images), ...services.map(v=>v.image), ...s.value.banners.filter(b=>b.active).map(b=>b.image)].filter(Boolean));
for (const photo of publicPhotos) for (const file of [photo, thumb(photo)]) {
  const source=path.join(src,file), target=path.join(out,file);
  if(fs.existsSync(source)){fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);}
}
write('assets/icon.svg', site.icon); if (fs.existsSync(path.join(src, 'data/version.json'))) write('data/version.json', fs.readFileSync(path.join(src, 'data/version.json')));
write('data/index.json', JSON.stringify(site.index));
console.log(`Built ${Object.keys(site.pages).length} pages, ${products.length} products, ${services.length} services.`);
if (!process.env.DEMO) {
 fs.mkdirSync(path.join(out,'lib'),{recursive:true});fs.copyFileSync('lib/render.js',path.join(out,'lib/render.js'));
 const revision=fs.existsSync(`${src}/data/version.json`)?read('version.json').rev:'';
 write('assets/live-config.js',`export const revision=${JSON.stringify(revision)},art=new Set(${JSON.stringify([...art])});`);
}

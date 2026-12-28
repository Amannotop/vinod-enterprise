import config from './config.js';
import { Database } from './database.js';
import { prepare } from './images.js';
import { esc, icon, money, hasSale, finalPrice, uniqueId, phoneDigits, COLOURS, CATEGORY_ICONS, cleanProduct, cleanService, cleanCategory, cleanSettings } from './shared.js';

const app = document.getElementById('app'), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let repo, D, dirty = false, previews = new Map(), statusText = '', statusRun = 0;

// Web keys live in memory only. Native storage is opt-in.
try { sessionStorage.removeItem('ve-key'); } catch {}
const vault = window.desktop ?? { get:async()=>null, clear:async()=>{}, set:async()=>{} };
if(window.top!==window.self)throw Error('Open the manager directly');
let timer;
function toast(m, bad) { const t = $('#toast'); t.textContent = m; t.className = bad ? 'on bad' : 'on'; clearTimeout(timer); timer = setTimeout(() => (t.className = ''), bad ? 7000 : 3500); }
const siteUrl = () => config.site;
const img = (path) => previews.get(path) || repo.imageUrl(path);
const catName = (id) => D.categories.find((c) => c.id === id)?.name || 'No category';

/* Saving */
async function save(_what, edit, uploads, after) {
  const main=$('main'); if(main.inert)return false;
  main.inert=true; $('.side').inert=true; toast('Saving to Google…');
  try { const r=await repo.save(edit,uploads); D=r.data; dirty=false; synced('Saved'); toast('Saved to Google. Refresh the shop to see changes.'); if(after && location.hash!==after) location.hash=after; else route(); return true; }
  catch(e){if(e.denied){await vault.clear();login(e.message);return false}main.inert=false;$('.side').inert=false;toast(e.message,true);return false}
}
/* Sign in */
function login(error = '') {
  for(const url of previews.values())URL.revokeObjectURL(url);previews.clear();dirty=false;repo = null; D = null; statusRun++;
  app.innerHTML = `<div class="login"><div class="brand"><img src="icon.svg" alt="">Vinod Enterprise</div><h1>Shop manager</h1><p>Sign in to manage products, services and shop details.</p>
<form class="f"><input type="text" name="username" value="Vinod Enterprise" autocomplete="username" hidden><div><label for="key">Shop key</label><input id="key" type="password" autocomplete="current-password" required spellcheck="false"></div>${window.desktop?'<label class="chk"><input type="checkbox" id="remember">Remember on this private device</label>':''}<div class="err" role="alert" ${error ? '' : 'hidden'}>${esc(error)}</div><button class="btn main">Sign in</button></form>
<details><summary>Lost your shop key?</summary><p>Open your Google Apps Script project, choose createShopKey and press Run. The new key appears in the execution log and the old one stops working.</p></details></div>`;
  $('form').onsubmit = async (e) => { e.preventDefault(); const b = $('.main'); b.disabled = true; b.textContent = 'Signing in…'; const key = $('#key').value.trim(); const remember=$("#remember")?.checked; try { await start(key); if(remember)await vault.set(key);else await vault.clear(); } catch (x) { login(x.message); } };
}
async function start(key) { const r = new Database({ ...config, key }), d = await r.load(); repo = r; D = d; synced('Loaded'); route(); }

/* Layout */
const NAV = [['home', 'Home', 'home'], ['products', 'Products', 'bag'], ['services', 'Services', 'file'], ['categories', 'Categories', 'grid'], ['banners', 'Banners', 'image'], ['shop', 'Shop', 'gear']];
function synced(action){statusText=action+' · '+new Date().toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'});}
function connection(){const el=$('#network');if(el)el.textContent=(navigator.onLine?'Online':'Offline · changes not sent')+' · '+statusText}
addEventListener('online',connection);addEventListener('offline',connection);
function view(tab, html) {
  app.innerHTML = `<div class="shell"><nav class="side" aria-label="Manager"><div class="brand"><img src="icon.svg" alt="">Vinod Enterprise</div>${NAV.map(([k, n, i]) => `<a href="#${k}"${k === tab ? ' aria-current="page"' : ''}>${icon(i)}<span>${n}</span></a>`).join('')}<div class="status end" role="status">${esc(statusText)}</div><a href="${siteUrl()}" target="_blank" rel="noopener">${icon('arrow')}View website</a><button type="button" class="out">${icon('close')}Sign out</button></nav><main tabindex="-1"><div class="mast"><strong>Vinod Enterprise <small>Manager</small></strong><button type="button" id="sync">Refresh</button></div><p id="network" role="status"></p>${html}</main></div>`;
  connection();
  $('#sync').onclick=async e=>{if(!leave())return;const btn=e.currentTarget;btn.disabled=true;btn.textContent='Loading…';const current=repo;try{const data=await current.load();if(current===repo&&btn.isConnected&&(!dirty||confirm('Replace unsaved edits with the latest catalogue?'))){D=data;synced('Refreshed');route();toast('Latest catalogue loaded')}}catch(err){toast(err.message,true)}finally{btn.disabled=false;btn.textContent='Refresh'}};
  $$('.out').forEach((b) => (b.onclick = async () => { if (leave()) { await vault.clear(); location.hash = ''; login(); } }));
  scrollTo(0, 0);
}
const leave = () => !dirty || confirm('You have changes that are not saved. Leave without saving?');
const errors = (list) => { const b = $('.err'); b.innerHTML = `<ul>${list.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>`; b.hidden = false; b.scrollIntoView({ block: 'center' }); };
const field = (n, label, v, { type = 'text', hint = '', attrs = '', rows } = {}) => `<div><label for="i-${n}">${label}</label>${hint ? `<p class="hint">${hint}</p>` : ''}${rows ? `<textarea id="i-${n}" name="${n}" rows="${rows}" ${attrs}>${esc(v)}</textarea>` : `<input id="i-${n}" name="${n}" type="${type}" value="${esc(v)}" ${attrs}>`}</div>`;
const check = (n, label, on) => `<label class="chk"><input type="checkbox" name="${n}"${on ? ' checked' : ''}>${label}</label>`;
const options = (l, v) => l.map((c) => `<option value="${esc(c.id)}"${c.id === v ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
const vals = (f) => Object.fromEntries(new FormData(f));
const priceText = (p) => (finalPrice(p) == null ? 'No price' : `${money(finalPrice(p))}${hasSale(p) ? ` <s>${money(p.price)}</s>` : ''}`);
const form = (f, submit) => { f.addEventListener('input', () => { dirty = true; $('.err', f).hidden = true; }); f.onsubmit = (e) => { e.preventDefault(); submit(vals(f)); }; };
/** Id for a new entry. If a dropped connection makes a save repeat, the entry already saved is found and reused, not added twice. */
const same = (a, b) => JSON.stringify({ ...a, id: '' }) === JSON.stringify({ ...b, id: '' });
const newId = (list, v, clean) => list.find((x) => same(clean(x), clean({ ...v, id: 'new' })))?.id || uniqueId(v.name, list.map((x) => x.id));
const withId = (list, v, old, clean) => ({ ...v, id: old?.id || newId(list, v, clean) });
const upsert = (list, v) => { const i = list.findIndex((x) => x.id === v.id); if (i < 0) list.push(v); else list[i] = v; };

/* Overview */
function home() {
  const P = D.products, S = D.settings, todo = [!phoneDigits(S.whatsapp) && 'your WhatsApp number', !S.address && 'your shop address', !phoneDigits(S.phone) && 'your phone number'].filter(Boolean);
  const stat = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`;
  view('home', `<div class="head"><h1>Overview</h1><a class="btn main" href="#product/new">${icon('plus')}Add a product</a></div>
${todo.length ? `<div class="note">Your website still needs ${todo.join(', ').replace(/, ([^,]*)$/, ' and $1')}. <a href="#shop">Add shop details</a></div>` : ''}
<dl class="stats">${stat('Products', P.length)}${stat('Available', P.filter((p) => p.available).length)}${stat('Out of stock', P.filter((p) => !p.available).length)}${stat('On discount', P.filter(hasSale).length)}${stat('No price', P.filter((p) => p.price == null).length)}${stat('Services', D.services.filter((s) => s.visible).length)}</dl>
<section class="sec"><h2>Website visitors</h2>${S.goatcounter ? `<dl class="stats" id="gc">${stat('Views this week', '…')}${stat('Views this month', '…')}${stat('WhatsApp clicks this month', '…')}</dl><a class="btn" href="https://${esc(S.goatcounter)}.goatcounter.com" target="_blank" rel="noopener">Open full report</a>` : '<p>Visitor counting is off. You can turn it on with a free GoatCounter account.</p><a class="btn" href="#shop">Set it up in Shop details</a>'}</section>
<section class="sec"><h2>Latest products</h2>${P.length ? `<ul class="list">${[...P].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 5).map(productRow).join('')}</ul>` : '<p>No products yet. Add your first one to start your catalogue.</p>'}</section>
<div class="acts phone"><a class="btn" href="${siteUrl()}" target="_blank" rel="noopener">View website</a><button type="button" class="btn out">Sign out</button></div>`);
  rowEvents();
  if (S.goatcounter) { const get = (p, s) => fetch(`https://${S.goatcounter}.goatcounter.com/counter/${p}.json?start=${s}`).then((r) => (r.status === 404 ? { count: '0' } : r.ok ? r.json() : Promise.reject())).then((j) => j.count).catch(() => 'n/a');
    Promise.all([get('TOTAL', 'week'), get('TOTAL', 'month'), get('whatsapp-click', 'month')]).then((v) => $$('#gc dd').forEach((d, i) => (d.textContent = v[i]))); }
}

/* Products */
const productRow = (p) => `<li>${p.images[0] ? `<img class="th" src="${esc(img(p.images[0]))}" alt="" loading="lazy">` : `<span class="th">${icon('image')}</span>`}<div class="grow"><strong><a href="#product/${p.id}">${esc(p.name)}</a></strong><small>${esc(catName(p.category))}${p.visible ? '' : ', hidden'}${p.featured ? ', featured' : ''}</small></div><span class="pr">${priceText(p)}</span><label class="chk"><input type="checkbox" data-stock="${p.id}"${p.available ? ' checked' : ''}>Available<span class="sr"> ${esc(p.name)}</span></label></li>`;
function rowEvents() { $$('[data-stock]').forEach((c) => (c.onchange = async () => { const id = c.dataset.stock, on = c.checked, name = D.products.find((p) => p.id === id).name; if (!(await save(`${name}: ${on ? 'available' : 'out of stock'}`, (d) => { const p = d.products.find((x) => x.id === id); if (p) p.available = on; }))) c.checked = !on; })); }
let find = '', inCat = '';
function products() {
  view('products', `<div class="head"><h1>Products</h1><a class="btn main" href="#product/new">${icon('plus')}Add a product</a></div><div class="tools"><div><label class="sr" for="find">Search products</label><input id="find" type="search" placeholder="Search your products" value="${esc(find)}"></div><div><label class="sr" for="inCat">Category</label><select id="inCat"><option value="">All categories</option>${options(D.categories.filter((c) => c.kind === 'product'), inCat)}</select></div></div><div id="rows"></div>`);
  const draw = () => { const l = D.products.filter((p) => p.name.toLowerCase().includes(find.toLowerCase()) && (!inCat || p.category === inCat)).reverse(); $('#rows').innerHTML = l.length ? `<ul class="list">${l.map(productRow).join('')}</ul>` : `<p>${D.products.length ? 'No products match.' : 'No products yet. Add your first one to start your catalogue.'}</p>`; rowEvents(); };
  $('#find').oninput = (e) => { find = e.target.value; draw(); }; $('#inCat').onchange = (e) => { inCat = e.target.value; draw(); }; draw();
}

/** Holds the Save button while a photo is being prepared, so nothing can be saved without it. */
async function whilePreparing(area, work) {
  const save = $('.bar .main'), label = save.textContent, drop = $('.drop', area);
  save.disabled = true; save.textContent = 'Preparing photo…'; if (drop) { drop.lastChild.textContent = 'Preparing photo…'; $('input', drop).disabled = true; }
  try { await work(); } finally { save.disabled = false; save.textContent = label; }
}
/** Photo picker used by products, services and banners. */
function photos(box, folder, name, list, max) {
  let uploads = [];
  const draw = () => { box.innerHTML = `${list.length ? `<ul class="photos">${list.map((p, i) => `<li><img src="${esc(img(p))}" alt="Photo ${i + 1}"><div>${i ? `<button type="button" data-first="${i}">Make main</button>` : ''}<button type="button" class="rm" data-rm="${i}">Remove</button></div></li>`).join('')}</ul>` : ''}${list.length < max ? `<label class="drop"><input type="file" accept="image/*" ${max > 1 ? 'multiple' : ''}>Choose ${max > 1 ? 'photos' : 'a photo'}, or drop ${max > 1 ? 'them' : 'it'} here</label>` : ''}`;
    $$('[data-rm]', box).forEach((b) => (b.onclick = () => { const [p] = list.splice(+b.dataset.rm, 1); uploads = uploads.filter((u) => u.path !== p); dirty = true; draw(); }));
    $$('[data-first]', box).forEach((b) => (b.onclick = () => { list.unshift(...list.splice(+b.dataset.first, 1)); dirty = true; draw(); }));
    const d = $('.drop', box); if (d) { $('input', d).onchange = (e) => add(e.target.files); d.ondragover = (e) => { e.preventDefault(); d.classList.add('on'); }; d.ondragleave = () => d.classList.remove('on'); d.ondrop = (e) => { e.preventDefault(); add(e.dataTransfer.files); }; } };
  async function add(files) { const chosen = [...files].slice(0, max - list.length); if (!chosen.length) return; await whilePreparing(box, async () => { for (const f of chosen) try { const u = await prepare(f, folder, name()); previews.set(u.path, u.preview); list.push(u.path); uploads.push(u); dirty = true; } catch (e) { toast(e.message, true); } }); draw(); }
  draw(); return { list, files: () => uploads.flatMap((u) => u.files) };
}
const slugName = (f) => () => uniqueId(f.elements.name.value, []).slice(0, 40);

function product(id) {
  const old = D.products.find((p) => p.id === id); if (id !== 'new' && !old) return (location.hash = '#products');
  const cats = D.categories.filter((c) => c.kind === 'product'), p = structuredClone(old || { name: '', category: inCat || cats[0]?.id, sub: '', price: null, salePrice: null, available: true, featured: false, popular: false, visible: true, images: [], description: '', specs: [] });
  view('products', `<div class="head"><h1>${old ? 'Edit product' : 'Add a product'}</h1></div><form class="f" novalidate>
${field('name', 'Product name', p.name, { attrs: 'maxlength="120"' })}<div><span class="lab">Photos</span><p class="hint">Up to 6. The first photo is the main one. Square photos look best.</p><div id="ph"></div></div>
<div class="two"><div><label for="cat">Category</label><select id="cat" name="category">${options(cats, p.category)}</select></div><div><label for="sub">Type</label><select id="sub" name="sub"></select></div></div>
<div class="two">${field('price', 'Price (₹)', p.price, { type: 'number', attrs: 'min="0" step="any" inputmode="decimal"', hint: 'Leave empty to show “Ask for price”.' })}${field('salePrice', 'Discounted price (₹)', p.salePrice, { type: 'number', attrs: 'min="0" step="any" inputmode="decimal"', hint: 'Leave empty if there is no discount.' })}</div>
${field('description', 'Description', p.description, { rows: 5, attrs: 'maxlength="4000"' })}
<fieldset><legend>Specifications</legend><ul class="rowed" id="specs"></ul><button type="button" class="btn" id="addspec">${icon('plus')}Add a specification</button></fieldset>
<fieldset><legend>Where it shows</legend><div>${check('available', 'Available to order', p.available)}${check('featured', 'Show in Featured products on the homepage', p.featured)}${check('popular', 'Mark as popular', p.popular)}${check('visible', 'Show on the website', p.visible)}</div></fieldset>
<div class="err" role="alert" hidden></div><div class="bar"><button class="btn main">Save product</button><a class="btn" href="#products">Cancel</a>${old ? '<button type="button" class="btn del">Delete</button>' : ''}</div></form>`);
  const f = $('form'), ph = photos($('#ph'), 'products', slugName(f), p.images, 6);
  const subs = () => { const c = cats.find((x) => x.id === $('#cat').value); $('#sub').innerHTML = `<option value="">Not set</option>${options(c?.subs || [], p.sub)}`; }; $('#cat').onchange = subs; subs();
  const spec = (s = { k: '', v: '' }) => { const li = document.createElement('li'); li.innerHTML = `<input aria-label="Specification name" placeholder="Colour" maxlength="60" value="${esc(s.k)}"><input aria-label="Specification value" placeholder="Black" maxlength="200" value="${esc(s.v)}"><button type="button" class="btn del" aria-label="Remove specification">${icon('close')}</button>`; $('button', li).onclick = () => { li.remove(); dirty = true; }; $('#specs').append(li); return li; };
  p.specs.forEach(spec); $('#addspec').onclick = () => $('input', spec()).focus();
  form(f, (v) => {
    const createdAt = old?.createdAt || new Date().toISOString(), clean = (x) => cleanProduct(x, D.categories).value;
    const build = (list) => withId(list, { ...v, createdAt, images: ph.list, specs: $$('#specs li').map((li) => { const [k, w] = $$('input', li); return { k: k.value, v: w.value }; }), available: !!v.available, featured: !!v.featured, popular: !!v.popular, visible: !!v.visible }, old, clean);
    const r = cleanProduct(build(D.products), D.categories); if (r.errors.length) return errors(r.errors);
    save(`${old ? 'Update' : 'Add'} ${r.value.name}`, (d) => upsert(d.products, cleanProduct(build(d.products), d.categories).value), ph.files(), '#products');
  });
  const del = $('.bar .del'); if (del) del.onclick = () => confirm(`Delete “${old.name}” from your website? This cannot be undone here.`) && save(`Delete ${old.name}`, (d) => { d.products = d.products.filter((x) => x.id !== old.id); }, [], '#products');
}

/* Services */
function services() { view('services', `<div class="head"><h1>Services</h1><a class="btn main" href="#service/new">${icon('plus')}Add a service</a></div>${D.services.length ? `<ul class="list">${D.services.map((s) => `<li><div class="grow"><strong><a href="#service/${s.id}">${esc(s.name)}</a></strong><small>${esc(catName(s.category))}${s.visible ? '' : ', hidden from website'}${s.available ? '' : ', not available'}</small></div><span class="pr">${s.price == null ? 'No charge shown' : money(s.price)}</span></li>`).join('')}</ul>` : '<p>No services yet.</p>'}`); }
function service(id) {
  const old = D.services.find((s) => s.id === id); if (id !== 'new' && !old) return (location.hash = '#services');
  const cats = D.categories.filter((c) => c.kind === 'service'), s = structuredClone(old || { name: '', category: cats[0]?.id, description: '', price: null, image: null, available: true, visible: true });
  view('services', `<div class="head"><h1>${old ? 'Edit service' : 'Add a service'}</h1></div><form class="f" novalidate>${field('name', 'Service name', s.name, { attrs: 'maxlength="120"' })}<div class="two"><div><label for="cat">Category</label><select id="cat" name="category">${options(cats, s.category)}</select></div>${field('price', 'Charge (₹), optional', s.price, { type: 'number', attrs: 'min="0" step="any"' })}</div>${field('description', 'Description', s.description, { rows: 5 })}<div><span class="lab">Photo, optional</span><div id="ph"></div></div><div>${check('available', 'Available now', s.available)}${check('visible', 'Show on the website', s.visible)}</div>
<div class="err" role="alert" hidden></div><div class="bar"><button class="btn main">Save service</button><a class="btn" href="#services">Cancel</a>${old ? '<button type="button" class="btn del">Delete</button>' : ''}</div></form>`);
  const f = $('form'), ph = photos($('#ph'), 'services', slugName(f), [s.image].filter(Boolean), 1);
  form(f, (v) => { const build = (l) => withId(l, { ...v, image: ph.list[0] || null, available: !!v.available, visible: !!v.visible }, old, (x) => cleanService(x, D.categories).value), r = cleanService(build(D.services), D.categories); if (r.errors.length) return errors(r.errors); save(`${old ? 'Update' : 'Add'} service ${r.value.name}`, (d) => upsert(d.services, cleanService(build(d.services), d.categories).value), ph.files(), '#services'); });
  const del = $('.bar .del'); if (del) del.onclick = () => confirm(`Delete “${old.name}”?`) && save(`Delete service ${old.name}`, (d) => { d.services = d.services.filter((x) => x.id !== old.id); }, [], '#services');
}

/* Categories */
const usedBy = (d, id) => [...d.products, ...d.services].filter((x) => x.category === id).length;
function categories() {
  view('categories', `<div class="head"><h1>Categories</h1><a class="btn main" href="#category/new">${icon('plus')}Add a category</a></div><ul class="list">${D.categories.map((c, i) => `<li><span class="th c-${c.colour}">${icon(c.icon)}</span><div class="grow"><strong><a href="#category/${c.id}">${esc(c.name)}</a></strong><small>${usedBy(D, c.id)} ${c.kind === 'service' ? 'services' : 'products'}${c.visible ? '' : ', hidden from website'}</small></div>${i ? `<button class="btn" data-up="${c.id}">Move up<span class="sr"> ${esc(c.name)}</span></button>` : ''}</li>`).join('')}</ul>`);
  $$('[data-up]').forEach((b) => (b.onclick = () => save('Reorder categories', (d) => { const i = d.categories.findIndex((c) => c.id === b.dataset.up); if (i > 0) d.categories.splice(i - 1, 0, ...d.categories.splice(i, 1)); })));
}
function category(id) {
  const old = D.categories.find((c) => c.id === id); if (id !== 'new' && !old) return (location.hash = '#categories');
  const c = structuredClone(old || { name: '', kind: 'product', icon: 'box', colour: 'slate', blurb: '', visible: true, subs: [] }), used = old ? usedBy(D, old.id) : 0;
  view('categories', `<div class="head"><h1>${old ? 'Edit category' : 'Add a category'}</h1></div><form class="f" novalidate>${field('name', 'Category name', c.name, { attrs: 'maxlength="60"' })}${field('blurb', 'Short description', c.blurb, { attrs: 'maxlength="200"' })}
<div><label for="kind">What goes in it?</label><select id="kind" ${used ? 'disabled' : 'name="kind"'}><option value="product">Products</option><option value="service"${c.kind === 'service' ? ' selected' : ''}>Services</option></select></div>
<div><span class="lab">Icon</span><div class="picks">${CATEGORY_ICONS.map((i) => `<label><input type="radio" name="icon" value="${i}" aria-label="${i}"${i === c.icon ? ' checked' : ''}><span>${icon(i)}</span></label>`).join('')}</div></div><div><span class="lab">Colour</span><div class="picks">${COLOURS.map((i) => `<label><input type="radio" name="colour" value="${i}" aria-label="${i}"${i === c.colour ? ' checked' : ''}><span class="c-${i}">Aa</span></label>`).join('')}</div></div>
<fieldset id="types"><legend>Types in this category</legend><p class="hint">For example “Power banks”. Types without products still appear, with a button to ask about them.</p><ul class="rowed one" id="subs"></ul><button type="button" class="btn" id="addsub">${icon('plus')}Add a type</button></fieldset>
${check('visible', 'Show on the website', c.visible)}<div class="err" role="alert" hidden></div><div class="bar"><button class="btn main">Save category</button><a class="btn" href="#categories">Cancel</a>${old ? '<button type="button" class="btn del">Delete</button>' : ''}</div></form>`);
  const row = (s = { id: '', name: '' }) => { const li = document.createElement('li'); li.dataset.id = s.id; li.innerHTML = `<input aria-label="Type name" maxlength="80" value="${esc(s.name)}"><button type="button" class="btn del" aria-label="Remove type">${icon('close')}</button>`; $('button', li).onclick = () => { li.remove(); dirty = true; }; $('#subs').append(li); return li; };
  c.subs.forEach(row); $('#addsub').onclick = () => $('input', row()).focus(); const k = $('#kind'); k.onchange = () => ($('#types').hidden = k.value === 'service'); k.onchange();
  form($('form'), (v) => { const build = (l) => withId(l, { ...v, kind: k.value, visible: !!v.visible, subs: $$('#subs li').map((li) => ({ id: li.dataset.id, name: $('input', li).value })) }, old, (x) => cleanCategory(x).value), r = cleanCategory(build(D.categories)); if (r.errors.length) return errors(r.errors); save(`${old ? 'Update' : 'Add'} category ${r.value.name}`, (d) => upsert(d.categories, cleanCategory(build(d.categories)).value), [], '#categories'); });
  const del = $('.bar .del'); if (del) del.onclick = () => { if (used) return errors([`Move or delete the ${used} item${used === 1 ? '' : 's'} in this category first. You can also hide the category instead.`]); if (confirm(`Delete “${old.name}”?`)) save(`Delete category ${old.name}`, (d) => { if (usedBy(d, old.id)) throw new Error('Something was just added to this category from another device.'); d.categories = d.categories.filter((x) => x.id !== old.id); }, [], '#categories'); };
}

/* Banners */
function banners() {
  const list = structuredClone(D.settings.banners || []), picked = [];
  view('banners', `<div class="head"><h1>Homepage banners</h1></div><p class="hint">Use wide photos, about three times wider than tall. They show below the main heading.</p><form class="f" novalidate><div id="bans"></div><div id="add"></div><div class="err" role="alert" hidden></div><div class="bar"><button class="btn main">Save banners</button></div></form>`);
  const read = () => $$('.ban').forEach((b, i) => { list[i].title = $('[name=t]', b).value; list[i].text = $('[name=x]', b).value; list[i].link = $('[name=l]', b).value; list[i].active = $('[name=a]', b).checked; });
  const draw = () => {
    $('#bans').innerHTML = list.map((b, i) => `<div class="ban"><img src="${esc(img(b.image))}" alt="">${[['t', 'Heading, optional', b.title], ['x', 'Text, optional', b.text], ['l', 'Link when clicked, optional', b.link]].map(([n, l, v]) => `<div><label for="${n}${i}">${l}</label><input id="${n}${i}" name="${n}" value="${esc(v)}"></div>`).join('')}<div class="acts"><label class="chk"><input type="checkbox" name="a"${b.active ? ' checked' : ''}>Show on the website</label>${i ? `<button type="button" class="btn" data-u="${i}">Move up</button>` : ''}<button type="button" class="btn del" data-d="${i}">Remove</button></div></div>`).join('');
    $$('[data-u]').forEach((b) => (b.onclick = () => { read(); const i = +b.dataset.u; list.splice(i - 1, 0, ...list.splice(i, 1)); dirty = true; draw(); })); $$('[data-d]').forEach((b) => (b.onclick = () => { read(); list.splice(+b.dataset.d, 1); dirty = true; draw(); }));
    const add = $('#add'); add.innerHTML = list.length < 10 ? '<label class="drop"><input type="file" accept="image/*">Choose a banner photo</label>' : ''; const inp = $('input', add); if (inp) inp.onchange = () => whilePreparing(add, async () => { try { const u = await prepare(inp.files[0], 'banners', 'banner'); previews.set(u.path, u.preview); picked.push(u); read(); list.push({ image: u.path, title: '', text: '', link: '', active: true }); dirty = true; } catch (e) { toast(e.message, true); } read(); draw(); });
  };
  draw(); form($('form'), () => { read(); const r = cleanSettings({ ...D.settings, banners: list }); if (r.errors.length) return errors(r.errors); save('Update banners', (d) => { d.settings.banners = r.value.banners; }, picked.filter((u) => list.some((b) => b.image === u.path)).flatMap((u) => u.files)); });
}

/* Shop details */
function shop() {
  const s = D.settings, so = s.social || {};
  view('shop', `<div class="head"><h1>Shop details</h1></div><form class="f" novalidate>
<fieldset class="f"><legend>Contact</legend><div class="two">${field('whatsapp', 'WhatsApp number', s.whatsapp, { type: 'tel', hint: 'Orders are sent here.' })}${field('phone', 'Phone number', s.phone, { type: 'tel', hint: 'Used for the Call button.' })}</div>${field('email', 'Email, optional', s.email, { type: 'email' })}${field('address', 'Shop address', s.address, { rows: 3, hint: 'Also used to place the map.' })}${field('mapLink', 'Google Maps link, optional', s.mapLink, { type: 'url', hint: 'Opens when customers tap Get directions.' })}${field('hours', 'Opening hours', s.hours, { rows: 3 })}</fieldset>
<fieldset class="f"><legend>Business information</legend>${field('businessName', 'Business name', s.businessName)}${field('headline', 'Homepage heading', s.headline, { attrs: 'maxlength="140"' })}${field('intro', 'Homepage introduction', s.intro, { rows: 2 })}</fieldset>
<fieldset><legend>Why choose us</legend><ul class="rowed" id="why"></ul><button type="button" class="btn" id="addwhy">${icon('plus')}Add a reason</button></fieldset>
<fieldset class="f"><legend>Social media</legend>${['facebook', 'instagram', 'youtube'].map((k) => field(k, { facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube' }[k] + ' link', so[k], { type: 'url' })).join('')}</fieldset>
<fieldset class="f"><legend>Visitor counting</legend>${field('goatcounter', 'GoatCounter code', s.goatcounter, { hint: 'Create a free account at <a href="https://www.goatcounter.com/signup" target="_blank" rel="noopener">goatcounter.com</a>. If your address is myshop.goatcounter.com, the code is myshop. To see numbers here, turn on “Allow adding visitor counts on your website” in its settings.' })}</fieldset>
<div class="err" role="alert" hidden></div><div class="bar"><button class="btn main">Save shop details</button></div></form>`);
  const row = (w = { title: '', text: '' }) => { const li = document.createElement('li'); li.innerHTML = `<input aria-label="Reason" value="${esc(w.title)}" maxlength="80"><textarea aria-label="Explanation" rows="2" maxlength="300">${esc(w.text)}</textarea><button type="button" class="btn del" aria-label="Remove reason">${icon('close')}</button>`; $('button', li).onclick = () => { li.remove(); dirty = true; }; $('#why').append(li); return li; };
  (s.why || []).forEach(row); $('#addwhy').onclick = () => $('input', row()).focus();
  form($('form'), (v) => { const { facebook, instagram, youtube, ...rest } = v, r = cleanSettings({ ...rest, social: { facebook, instagram, youtube }, why: $$('#why li').map((li) => ({ title: $('input', li).value, text: $('textarea', li).value })), banners: s.banners }); if (r.errors.length) return errors(r.errors); save('Update shop details', (d) => { d.settings = { ...r.value, banners: d.settings.banners }; }); });
}

/* Routing */
const PAGES = { home, products, product, services, service, categories, category, banners, shop };
let here = '';
function route() { if (!repo) return; const [p, id] = location.hash.slice(1).split('/'); dirty = false; here = location.hash; (PAGES[p] || home)(id); }
addEventListener('hashchange', () => { if (location.hash === here) return; if (!leave()) return history.replaceState(null, '', here || '#home'); route(); $('main')?.focus({ preventScroll: true }); });
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

const saved = await vault.get();
if (saved) start(saved).catch((e) => { if (e.denied) vault.clear(); login(e.message); }); else login();

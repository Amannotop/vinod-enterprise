import { waLink, orderMessage, money, esc } from './shared.js';
const root = document.documentElement.dataset, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const track = () => window.goatcounter?.count?.({ path: 'whatsapp-click', title: 'WhatsApp button', event: true });
const goWhatsApp = (text) => { const l = waLink(root.wa, text); if (l) { track(); window.open(l, '_blank', 'noopener'); } else location.href = `${root.base}/contact/`; };
let timer;
const toast = (m) => { const t = $('.toast'); t.textContent = m; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 3000); };
const qtyOf = (v) => Math.min(999, Math.max(1, Math.floor(Number(v)) || 1));

const menu = $('.menu');
const setMenu = (open) => { $('#nav').classList.toggle('open', open); menu.setAttribute('aria-expanded', open); $('span', menu).textContent = open ? 'Close' : 'Menu'; };
menu.onclick = () => setMenu(!$('#nav').classList.contains('open'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#nav').classList.contains('open')) { setMenu(false); menu.focus(); } });
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setMenu(false); });
document.addEventListener('click', (e) => { if (e.target.closest('[data-track]')) track(); });

/* The floating chat button steps aside whenever it could cover search, ordering or another WhatsApp button. */
const float = $('.float'), busy = new Set();
const watcher = new IntersectionObserver((list) => { for (const e of list) busy[e.isIntersecting ? 'add' : 'delete'](e.target); float.classList.toggle('away', busy.size > 0); });
$$('.hero .search, .buy, .enq, .form, .controls' + (matchMedia('(max-width:600px)').matches ? ', .cards, .ranges' : '')).forEach((e) => watcher.observe(e));

/* Order list. Only ids and quantities are saved, so names, prices and stock are always current. */
const KEY = `ve-list:${root.base}`;
const load = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l.filter((x) => typeof x?.id === 'string').map((x) => ({ id: x.id, qty: qtyOf(x.qty) })) : []; } catch { return []; } };
const save = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { toast('Your browser is blocking saved lists.'); } count(); };
function count() { const n = load().reduce((s, x) => s + x.qty, 0), b = $('[data-open-list]'); $('[data-count]').textContent = n; b.hidden = !n; b.setAttribute('aria-label', `Order list, ${n} item${n === 1 ? '' : 's'}`); }
count(); addEventListener('storage', count);

let index;
const catalogue = () => window.shopIndex || (index ??= fetch(`${root.base}/data/index.json`).then((r) => { if (!r.ok) throw new Error('unavailable'); return r.json(); }).catch((e) => { index = null; throw e; }));
const dlg = $('#list'), box = $('[data-list]');
let send = () => {};
async function draw() {
  let all;
  try { all = await catalogue(); } catch { box.innerHTML = '<p>Your list could not be loaded. Check your internet connection.</p><button class="btn line" data-retry>Try again</button>'; return; }
  const list = load(), rows = list.map((x) => ({ ...x, p: all.find((p) => p.id === x.id) })).filter((x) => x.p);
  if (rows.length !== list.length) save(rows.map(({ id, qty }) => ({ id, qty })));
  if (!rows.length) { box.innerHTML = '<p>Your list is empty. Add products to it to order several things in one message.</p>'; return; }
  const ok = rows.filter((x) => x.p.available), known = ok.every((x) => x.p.price != null);
  const row = ({ p, qty }) => `<div class="li" data-id="${esc(p.id)}">${p.image ? `<img src="${esc(p.image)}" alt="">` : '<span class="ph"></span>'}<a href="${esc(p.url)}">${esc(p.name)}</a><b>${p.price == null ? 'Ask' : money(p.price * qty)}</b><div class="ctl">${p.available ? `<div class="qty"><div><button data-q="-1" aria-label="One less">−</button><input type="number" min="1" max="999" value="${qty}" aria-label="Quantity of ${esc(p.name)}"><button data-q="1" aria-label="One more">+</button></div></div>` : '<span class="no">Out of stock</span>'}<button class="rm">Remove</button></div></div>`;
  const total = known ? `<div class="tot"><span>Total</span><span>${money(ok.reduce((s, x) => s + x.p.price * x.qty, 0))}</span></div>` : '<p>The shop will confirm the prices marked “Ask”.</p>';
  box.innerHTML = rows.map(row).join('') + (ok.length ? `${total}<button class="btn wa" data-send>Order on WhatsApp</button>` : '') + '<button class="btn line" data-clear>Empty the list</button>';
  send = () => goWhatsApp(orderMessage(root.shop, ok.map((x) => ({ name: x.p.name, price: x.p.price, qty: x.qty, url: x.p.url }))));
}
$('[data-open-list]').onclick = () => { box.innerHTML = '<p>Loading…</p>'; dlg.showModal(); draw(); };
dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
const change = (id, fn) => { save(load().map((x) => (x.id === id ? fn(x) : x)).filter(Boolean)); draw(); };
box.addEventListener('click', (e) => {
  const t = e.target, id = t.closest('.li')?.dataset.id;
  if (t.dataset.q) change(id, (x) => ({ ...x, qty: qtyOf(x.qty + Number(t.dataset.q)) }));
  else if (t.matches('.rm')) change(id, () => null);
  else if (t.matches('[data-send]')) send();
  else if (t.matches('[data-clear]')) { save([]); draw(); }
  else if (t.matches('[data-retry]')) draw();
});
box.addEventListener('change', (e) => change(e.target.closest('.li').dataset.id, (x) => ({ ...x, qty: qtyOf(e.target.value) })));
$$('[data-add]').forEach((b) => (b.onclick = () => {
  const id = b.dataset.add, n = b.closest('[data-buy]') ? qtyOf($('#qty').value) : 1, l = load(), had = l.find((x) => x.id === id);
  if (had) had.qty = qtyOf(had.qty + n); else l.push({ id, qty: n });
  save(l); toast('Added to your order list');
}));

/* Product page */
const buy = $('[data-buy]'), qty = $('#qty');
if (buy && qty) {
  const p = JSON.parse(buy.dataset.buy), a = $('[data-order]');
  const sync = () => { const l = waLink(root.wa, orderMessage(root.shop, [{ ...p, qty: qtyOf(qty.value) }])); if (l && a) a.href = l; };
  qty.oninput = sync; qty.onblur = () => { qty.value = qtyOf(qty.value); sync(); };
  $$('[data-step]', buy).forEach((b) => (b.onclick = () => { qty.value = qtyOf(qtyOf(qty.value) + Number(b.dataset.step)); sync(); }));
  sync();
}
$$('[data-img]').forEach((b) => (b.onclick = () => { $('[data-main] img').src = b.dataset.img; $$('[data-img]').forEach((x) => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true'); }));
const share = $('[data-share]');
if (share) share.onclick = async () => {
  const d = { title: document.title, url: location.href.split('#')[0] };
  try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.url); toast('Link copied'); } }
  catch (e) { if (e.name !== 'AbortError') toast('Copy the link from the address bar to share it.'); }
};

/* Search, filter, sort */
const grid = $('[data-grid]'), form = $('[data-controls]'), extra = $('[data-extra]'), params = new URLSearchParams(location.search);
if (grid || extra) {
  const q = extra ? (params.get('q') || '').trim().slice(0, 80) : '';
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)), hit = (el) => words.every((w) => match(el.dataset.name,w));
  let extras = 0;
  if (q) {
    $('#hs').value = q; $('[data-h1]').textContent = `Results for “${q}”`; $('[data-empty]')?.remove();
    $$('[data-group]', extra).forEach((g) => { let n = 0; $$('li', g).forEach((li) => { li.hidden = !hit(li); if (!li.hidden) n++; }); g.hidden = !n; extras += n; });
    extra.hidden = !extras;
  }
  if (form) for (const s of $$('select', form)) if ([...s.options].some((o) => o.value === params.get(s.name))) s.value = params.get(s.name);
  const cards = grid ? $$(':scope > li', grid) : [], price = (c, none) => (c.dataset.price === '' ? none : Number(c.dataset.price));
  const sorts = { new: (a, b) => b.dataset.new.localeCompare(a.dataset.new), low: (a, b) => price(a, 1e9) - price(b, 1e9), high: (a, b) => price(b, -1) - price(a, -1), name: (a, b) => a.dataset.name.localeCompare(b.dataset.name) };
  const pager=document.createElement('nav');pager.className='pager';pager.setAttribute('aria-label','Product pages');grid?.after(pager);
  const run = (page=1) => {
    if(!Number.isInteger(page))page=1;
    const f = form ? Object.fromEntries(new FormData(form)) : {}; let n = 0;
    for (const c of cards) { c.hidden = !(hit(c) && (!f.brand||c.dataset.brand===f.brand)&&(!f.colour||c.dataset.colour===f.colour)&&(!f.min||price(c,-1)>=+f.min)&&(!f.max||price(c,Infinity)<=+f.max)&& (!f.cat || c.dataset.cat === f.cat) && (!f.sub || c.dataset.sub === f.sub) && (!f.stock || c.dataset.stock === f.stock)); if (!c.hidden) n++; }
    cards.sort(sorts[f.sort] || sorts.new); if(grid&&cards.some((c,i)=>grid.children[i]!==c))grid.append(...cards);
    const matches=cards.filter(c=>!c.hidden),size=12,pages=Math.ceil(n/size);
    matches.forEach((c,i)=>c.hidden=Math.floor(i/size)!==page-1);
    pager.hidden=pages<2;
    pager.innerHTML=`<button type="button" class="btn line" ${page===1?'disabled':''}>Previous</button><span aria-live="polite">${page} / ${pages}</span><button type="button" class="btn line" ${page>=pages?'disabled':''}>Next</button>`;
    pager.firstChild.onclick=()=>turn(page-1);pager.lastChild.onclick=()=>turn(page+1);
    function turn(i){run(i);grid.scrollIntoView({block:'start'});grid.querySelector('li:not([hidden]) h3 a')?.focus({preventScroll:true})}
    if (form) { $('[data-found]').textContent = `${n} product${n === 1 ? '' : 's'}`; form.hidden = !!q && !cards.some(hit); }
    const none = $('[data-none]'); if (none) none.hidden = !!(n || extras || (!q && !cards.length));
  };
  if (form) { form.onchange = run; form.onsubmit = (e) => e.preventDefault(); }
  run();
}

const enq = $('[data-enquiry]');
if (enq) enq.onsubmit = (e) => {
  e.preventDefault(); const f = Object.fromEntries(new FormData(enq));
  if (!f.name.trim() || !f.message.trim()) return toast('Please add your name and a message.');
  goWhatsApp(`Hello ${root.shop},\n\nMy name is ${f.name.trim()}.\nAbout: ${f.topic}\n\n${f.message.trim()}\n\nThank you!`);
};
const mode = $('#viewmode');
if(mode && grid) mode.onclick=()=>{mode.textContent=grid.classList.toggle('listing')?'Grid view':'List view'};
if(!import.meta.url.includes('?updated')&&!$('.demo'))import('./live.js').then(m=>m.refresh()).catch(()=>{});
const phoneView=matchMedia('(max-width:600px)');
if(form&&grid){
 const toggle=document.createElement('button');toggle.type='button';toggle.className='filter-toggle btn line';toggle.textContent='Filters & sort';toggle.setAttribute('aria-expanded','false');form.prepend(toggle);
 toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(form.classList.toggle('expanded')));
 form.addEventListener('change',()=>{const n=[...form.querySelectorAll('select')].filter(s=>s.selectedIndex>0).length;toggle.textContent='Filters & sort'+(n?` (${n})`:'')});
 const layout=()=>{grid.classList.toggle('listing',!phoneView.matches);mode.textContent=phoneView.matches?'List view':'Grid view'};layout();phoneView.addEventListener('change',layout);
}
if(phoneView.matches){const input=document.querySelector('.subsearch input');if(input)input.placeholder='Search the shop'}

import {enhance,match} from './shop.js';
enhance({$,$$,root,catalogue,toast,grid,form,dlg,draw});

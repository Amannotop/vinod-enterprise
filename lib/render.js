import { esc, icon, money, hasSale, finalPrice, waLink, phoneDigits, orderMessage, askMessage, safeUrl, thumb, serviceIcon } from '../admin/shared.js';

export function createSite({ products, services, categories, settings: S, base, origin, art, demo, only }) {
  const u = (p) => `${base}/${p}`, abs = (p) => `${origin}${base}/${p}`;
  const catUrl = (c) => `category/${c.id}/`, prodUrl = (p) => `product/${p.id}/`, servUrl = (s) => `service/${s.id}/`;
  const catOf = (x) => categories.find((c) => c.id === x.category);
  const productCats = categories.filter((c) => c.kind === 'product'), serviceCats = categories.filter((c) => c.kind === 'service');
  const newest = [...products].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const tel = phoneDigits(S.phone);
  const paras = (t) => esc(t).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  const short = (t, n = 155) => { t = t.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : t; };

  // Without a WhatsApp number, every WhatsApp button leads to the contact page instead of a broken chat.
  const wa = (text, label, cls = 'btn wa', attrs = '') => {
    const href = waLink(S.whatsapp, text);
    return href ? `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener" data-track ${attrs}>${icon('wa')}<span>${label}</span></a>`
      : `<a class="${cls}" href="${u('contact/')}">${icon('wa')}<span>${label}</span></a>`;
  };
  /** Rendered scene for a category, when one exists. New categories fall back to their icon. */
  const scene = (c, lazy = true) => art.has(c.id) ? `<img class="art" src="${u(`assets/art/${c.id}.webp`)}" srcset="${u(`assets/art/${c.id}-s.webp`)} 600w, ${u(`assets/art/${c.id}.webp`)} 1200w" sizes="(max-width:600px) 50vw, 500px" alt="" width="1200" height="900"${lazy ? ' loading="lazy"' : ''}>` : `<span class="art">${icon(c.icon)}</span>`;
  const general = `Hello ${S.businessName},\n\nI have a question about your products and services.\n\nThank you!`;
  const item = (p) => ({ name: p.name, price: finalPrice(p), qty: 1, url: abs(prodUrl(p)) });

  const logo = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#27348b"/><path d="M5 10h5l5 14 5-14h5l-8 21h-5z" fill="#fff"/><path d="M27 10h8v4h-9zm-3 8h10v4H23zm-3 9h14v4H20z" fill="#ffb81c"/></svg>`;
  const brand = `<a class="brand" href="${u('')}">${logo}<span>${esc(S.businessName)}</span></a>`;
  const searchForm = (id, cls = '') => `<form class="search ${cls}" action="${u('products/')}" role="search"><label class="sr" for="${id}">Search products and services</label>${icon('search')}<input id="${id}" name="q" type="search" placeholder="Search products &amp; services" autocomplete="off" maxlength="80"><button>Search</button></form>`;

  function page({ path, title, description, body, ld, image, noindex }) {
    const full = path === '' ? `${S.businessName} | ${title}` : `${title} | ${S.businessName}`;
    const gc = false ? `<script data-goatcounter="https://${S.goatcounter}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>` : '';
    const socials = Object.entries(S.social).filter(([, v]) => safeUrl(v)).map(([k, v]) => `<li><a href="${esc(safeUrl(v))}" target="_blank" rel="noopener">${{ facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube' }[k]}</a></li>`).join('');
    const nav = [['products/', 'Products'], ...productCats.map((c) => [catUrl(c), c.name]), ...(services.length ? [['services/', 'Services']] : []), ['contact/', 'Contact']];
    const navHtml = `<nav id="nav" aria-label="Main">${nav.map(([p, n]) => `<a href="${u(p)}"${p === path ? ' aria-current="page"' : ''}>${esc(n)}</a>`).join('')}</nav>`;
    return `<!doctype html>
<html lang="en-IN" data-base="${base}" data-shop="${esc(S.businessName)}" data-wa="${phoneDigits(S.whatsapp)}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: https://*.goatcounter.com; script-src 'self' https://gc.zgo.at; style-src 'self'; frame-src https://www.google.com https://maps.google.com; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://*.goatcounter.com; base-uri 'none'; form-action 'self'; object-src 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(full)}</title><meta name="description" content="${esc(short(description))}">
${noindex || demo ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(abs(path))}">`}
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(S.businessName)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(short(description))}"><meta property="og:url" content="${esc(abs(path))}">${image ? `<meta property="og:image" content="${esc(abs(image))}">` : ''}
<meta name="theme-color" content="#1d2768"><link rel="icon" href="${u('assets/icon.svg')}" type="image/svg+xml">
<link rel="preload" href="${u('assets/fonts/anek-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u('assets/site.css')}"><script type="module" src="${u('assets/site.js')}"></script>${gc}
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body${path === '' ? ' class="home"' : ''}>
<a class="skip" href="#main">Skip to content</a>
${demo ? `<p class="demo">Demo shop. Products, prices, address and hours are examples. <a href="${base.replace(/\/demo$/, '')}/">Go to the real shop</a></p>` : ''}
<header class="top"><div class="wrap bar">${brand}${navHtml}
<button class="tool" type="button" data-open-list hidden>${icon('list')}<span>Order list</span><b data-count>0</b></button>
<button class="tool menu" type="button" aria-expanded="false" aria-controls="nav">${icon('menu')}<span>Menu</span></button></div></header>${path === '' ? '' : `<div class="wrap subsearch">${searchForm('hs','small')}</div>`}
<main id="main">${body}</main>
<footer><div class="wrap foot"><div>${brand}<p>${esc(S.intro)}</p></div>
<div><h2>Shop</h2><ul><li><a href="${u('products/')}">All products</a></li><li><a href="${u('services/')}">All services</a></li>${categories.map((c) => `<li><a href="${u(catUrl(c))}">${esc(c.name)}</a></li>`).join('')}</ul></div>
<div><h2>Help</h2><ul><li><a href="${u('contact/')}">Contact and location</a></li>${tel ? `<li><a href="tel:+${tel}">Call ${esc(S.phone)}</a></li>` : ''}<li><a href="${u('downloads/')}">Shop manager apps</a></li><li><a href="${u('privacy/')}">Privacy policy</a></li><li><a href="${u('terms/')}">Terms of service</a></li></ul></div>
${socials ? `<div><h2>Follow us</h2><ul>${socials}</ul></div>` : ''}</div>
<p class="wrap legal">© ${new Date().getFullYear()} ${esc(S.businessName)}</p></footer>
${wa(general, 'Chat with us', 'float')}
<dialog id="list" aria-labelledby="list-h"><div class="dh"><h2 id="list-h">Your order list</h2><button type="button" class="x" data-close aria-label="Close order list">${icon('close')}</button></div><div data-list></div></dialog>
<div class="toast" role="status" aria-live="polite"></div>
</body></html>`;
  }

  const picture = (p, c, big, early=false) => p.images[0]
    ? `<img src="${u(big ? p.images[0] : thumb(p.images[0]))}" alt="${esc(p.name)}" ${big || early ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="600" height="600">`
    : `<span class="noimg">${icon(c.icon)}</span>`;
  const priceHtml = (p) => { const f = finalPrice(p); return f == null ? '<p class="price tbd">Ask for price</p>' : `<p class="price">${hasSale(p) ? '<span class="sr">Now </span>' : ''}${money(f)}${hasSale(p) ? ` <s><span class="sr">was </span>${money(p.price)}</s> <em>${Math.round((1-f/p.price)*100)}% off</em>` : ''}</p>`; };
  const orderBtn = (p, attrs = '') => p.available ? wa(orderMessage(S.businessName, [item(p)]), 'Order<span class="on"> on WhatsApp</span>', 'btn wa', attrs) : wa(askMessage(S.businessName, `${p.name} (shown as out of stock). When will it be back?`, abs(prodUrl(p))), 'Ask when it’s back', 'btn line');
  const spec=(p,k)=>p.specs.find(s=>s.k.toLowerCase()===k)?.v||'';
  const sales=products.filter(p=>Number(spec(p,'units sold'))>0).sort((a,b)=>Number(spec(b,'units sold'))-Number(spec(a,'units sold')));
  const card = (p,listing=false,early=false) => { const c = catOf(p), sub = c.subs.find((s) => s.id === p.sub);
    return `<li data-product="${p.id}" data-brand="${esc(spec(p,'brand'))}" data-colour="${esc(spec(p,'colour')||spec(p,'color'))}" class="card tint-${c.colour}" data-name="${esc(`${p.name} ${c.name} ${sub?.name || ''}`.toLowerCase())}" data-cat="${c.id}" data-sub="${p.sub}" data-price="${finalPrice(p) ?? ''}" data-stock="${p.available ? 1 : 0}" data-new="${esc(p.createdAt)}">
<a class="pic" href="${u(prodUrl(p))}" tabindex="-1" aria-hidden="true">${picture(p, c, false, early)}${p.available ? '' : '<span class="tag">Out of stock</span>'}</a>
${listing ? `<div class="summary"><small>${esc(sub?.name || c.name)}</small><h3><a href="${u(prodUrl(p))}">${esc(p.name)}</a></h3><p>${esc(short(p.description,125))}</p><a href="${u(prodUrl(p))}">View details</a></div><div class="cost">${priceHtml(p)}${hasSale(p)?`<strong>${Math.round(100*(1-finalPrice(p)/p.price))}% off</strong>`:''}<span class="${p.available?'yes':'no'}">${p.available?'Available':'Out of stock'}</span></div>` : `<h3><a href="${u(prodUrl(p))}">${esc(p.name)}</a></h3>${priceHtml(p)}`}
<div class="acts">${orderBtn(p)}${p.available ? `<button type="button" class="add" data-add="${p.id}" aria-label="Add ${esc(p.name)} to order list">${icon('plus')}<span>Add to list</span></button>` : ''}</div></li>`; };
  const grid = (list, attrs = '') => `<ul class="cards ${attrs?'listing':''}" ${attrs}>${list.map((p,i)=>card(p,!!attrs,i<2 && (attrs || p===newest[0]))).join('')}</ul>`;
  const rangeRows = (c, subs) => subs.map((s) => `<li data-name="${esc(`${s.name} ${c.name}`.toLowerCase())}">${wa(askMessage(S.businessName, s.name), `<span class="sr">Ask on WhatsApp about </span>${esc(s.name)}`, 'pill')}</li>`).join('');
  const ranges = (c, subs) => `<ul class="ranges">${rangeRows(c, subs)}</ul>`;
  const serviceRow = (s) => `<li data-name="${esc(`${s.name} ${catOf(s).name} ${s.description}`.toLowerCase())}" class="tint-${catOf(s).colour}"><span class="ic">${icon(serviceIcon(s, catOf(s)))}</span><a href="${u(servUrl(s))}"><strong>${esc(s.name)}</strong><span>${esc(short(s.description, 170))}</span></a>${s.available ? '' : '<em>Not available now</em>'}${icon('arrow')}</li>`;
  const catTiles = () => `<ul class="cats" id="categories">${categories.map((c) => `<li class="tint-${c.colour}"><a href="${u(catUrl(c))}"><div><strong>${esc(c.name)}</strong><span>${esc(c.blurb)}</span></div>${scene(c)}</a></li>`).join('')}</ul>`;
  /** Category panels in two columns of similar height; on phones the columns stack. */
  const servicePanels = (Tag = 'h3') => {
    const cols = [{ size: 0, html: '' }, { size: 0, html: '' }];
    for (const c of serviceCats) {
      const l = services.filter((s) => s.category === c.id); if (!l.length) continue;
      const col = cols[0].size <= cols[1].size ? cols[0] : cols[1]; col.size += l.length + 1;
      col.html += `<section class="tint-${c.colour}"><${Tag}><a href="${u(catUrl(c))}">${esc(c.name)}</a></${Tag}><ul class="rows">${l.map(serviceRow).join('')}</ul></section>`;
    }
    return `<div class="servs">${cols.filter((c) => c.html).map((c) => `<div>${c.html}</div>`).join('')}</div>`;
  };
  const head = (h, link, label) => `<div class="head"><h2>${h}</h2>${link ? `<a class="more" href="${u(link)}">${label} ${icon('arrow')}</a>` : ''}</div>`;
  const crumbs = (...t) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="${u('')}">Home</a>${t.map(([n, p]) => (p ? `<a href="${u(p)}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`)).join('')}</nav>`;
  const mapQ = S.address ? `${S.businessName}, ${S.address.replace(/\n/g, ', ')}` : '';
  const directions = safeUrl(S.mapLink) || (mapQ ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQ)}` : '');

  function location() {
    const rows = [S.address && ['Address', paras(S.address)], S.hours && ['Opening hours', paras(S.hours)], tel && ['Phone', `<p><a href="tel:+${tel}">${esc(S.phone)}</a></p>`], S.email && ['Email', `<p><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></p>`]].filter(Boolean);
    return `<div class="loc${mapQ && !demo ? '' : ' nomap'}"><div>${rows.length ? `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : '<p>The shop’s address and phone number will be added here soon.</p>'}
<div class="btns">${tel ? `<a class="btn line" href="tel:+${tel}">${icon('call')}<span>Call the shop</span></a>` : ''}${directions && !demo ? `<a class="btn line" href="${esc(directions)}" target="_blank" rel="noopener"><span>Get directions</span></a>` : ''}</div></div>
${mapQ && !demo ? `<iframe title="Map showing ${esc(S.businessName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(mapQ)}&amp;output=embed"></iframe>` : ''}</div>`;
  }

  function home() {
    const banners = S.banners.filter((b) => b.active);
    const featured = products.filter((p) => p.featured).slice(0, 8);
    const withProducts = productCats.filter((c) => products.some((p) => p.category === c.id));
    const askOnly = productCats.filter((c) => !withProducts.includes(c) && c.subs.length);
    const catSection = (c) => {
      const own = newest.filter((p) => p.category === c.id), popular = own.filter((p) => p.popular);
      return `<section class="wrap">${head(popular.length ? `Popular in ${esc(c.name)}` : esc(c.name), catUrl(c), 'See all')}${grid([...popular, ...own.filter((p) => !p.popular)].slice(0, 4))}</section>`;
    };
    const bannerHtml = (b) => {
      const inner = `<img src="${u(b.image)}" alt="${esc(b.title)}" loading="lazy">${b.title || b.text ? `<div>${b.title ? `<h2>${esc(b.title)}</h2>` : ''}${b.text ? `<p>${esc(b.text)}</p>` : ''}</div>` : ''}`;
      return `<li>${safeUrl(b.link) ? `<a href="${esc(safeUrl(b.link))}">${inner}</a>` : inner}</li>`;
    };
    const body = `<section class="hero"><div class="wrap"><div class="say"><div class="eyebrow">${esc(S.businessName)}</div><h1>${S.headline === 'Phone accessories, photo frames, stationery and PAN card help, all at one shop.' ? 'Everyday essentials.<br><em>Local services.</em>' : esc(S.headline)}</h1><p>${S.intro === 'Look through what we have, then send us your order on WhatsApp.' ? 'Find phone accessories, photo frames and stationery, or get help with money transfers and PAN cards.' : esc(S.intro)}</p>${searchForm('q')}<div class="quick"><a href="${u('services/')}">Explore services ${icon('arrow')}</a>${wa(general,'Ask on WhatsApp','direct')}</div></div><img src="${u('assets/art/hero.webp')}" srcset="${u('assets/art/hero-s.webp')} 900w, ${u('assets/art/hero.webp')} 1800w" sizes="(max-width:860px) 100vw, 60vw" alt="" width="1800" height="1200" fetchpriority="high"></div></section>
${banners.length ? `<section class="wrap banners" aria-label="Offers and news"><ul tabindex="0">${banners.map(bannerHtml).join('')}</ul></section>` : ''}
${newest.length ? `<section class="wrap">${head('New arrivals', 'products/?sort=new', 'All products')}${grid(newest.slice(0, 4))}</section>` : ''}
<section class="wrap">${head('Shop by category', 'products/', 'All products')}${catTiles()}</section>
${featured.length ? `<section class="wrap">${head('Featured products')}${grid(featured)}</section>` : ''}
${sales.length?`<section class="wrap">${head('Best sellers')}${grid(sales.slice(0,4))}</section>`:''}
${withProducts.map(catSection).join('')}
${askOnly.length ? `<section class="wrap">${head('Check prices and stock on WhatsApp')}<div class="asks">${askOnly.map((c) => `<div class="tint-${c.colour}"><h3>${esc(c.name)}</h3>${ranges(c, c.subs)}</div>`).join('')}</div></section>` : ''}
${services.length ? `<section class="wrap">${head('Services at our shop', 'services/', 'All services')}${servicePanels()}</section>` : ''}

${S.why.length ? `<section class="wrap">${head(`Why choose ${esc(S.businessName)}?`)}<ul class="why">${S.why.map((w) => `<li><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></li>`).join('')}</ul></section>` : ''}
<section class="wrap"><div class="enq"><div><h2>Can’t find it? Send us a message.</h2><p>Tell us what you need, or send a photo of it. We will reply on WhatsApp.</p></div>${wa(general, 'Message us on WhatsApp')}</div></section>
<section class="wrap" ${S.address || tel || S.hours || S.email || S.mapLink ? '' : 'hidden'}>${head('Visit the shop')}${location()}</section>`;
    const same = Object.values(S.social).filter(safeUrl);
    const ld = { '@context': 'https://schema.org', '@type': 'Store', name: S.businessName, url: abs(''), ...(tel && { telephone: '+' + tel }), ...(S.email && { email: S.email }), ...(S.address && { address: S.address }), ...(same.length && { sameAs: same }) };
    return page({ path: '', title: 'Mobile accessories, photo frames, stationery and PAN card help', description: `${S.headline} ${S.intro}`, body, ld });
  }

  const select = (id, name, label, options) => `<div><label for="${id}">${label}</label><select id="${id}" name="${name}">${options.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></div>`;
  const controls = (subs, all) => `<form class="controls" data-controls>${all ? select('f-cat', 'cat', 'Category', [['', 'All categories'], ...productCats.map((c) => [c.id, c.name])]) : subs.length ? select('f-sub', 'sub', 'Type', [['', 'All types'], ...subs.map((s) => [s.id, s.name])]) : ''}${select('f-stock', 'stock', 'Availability', [['', 'All products'], ['1', 'Available'], ['0', 'Out of stock']])}${select('f-sort', 'sort', 'Sort by', [['new', 'Newest first'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['name', 'Name']])}<button class="btn line" type="button" id="viewmode">Grid view</button><p data-found role="status"></p></form>`;

  function category(c) {
    const own = newest.filter((p) => p.category === c.id), servs = services.filter((s) => s.category === c.id);
    const empty = c.subs.filter((s) => !own.some((p) => p.sub === s.id));
    const body = `<div class="wrap page">${crumbs([c.name])}<div class="title tint-${c.colour}"><div><h1>${esc(c.name)}</h1><p>${esc(c.blurb)}</p></div>${scene(c, false)}</div>
${own.length ? controls(c.subs.filter((s) => own.some((p) => p.sub === s.id))) + grid(own, 'data-grid') + '<p class="none" data-none hidden>No products match those choices.</p>' : ''}
${servs.length ? `<ul class="rows big">${servs.map(serviceRow).join('')}</ul>` : ''}
${empty.length ? `<section class="sec"><h2>${own.length ? 'More in this section' : 'Ask us about'}</h2><p>Send a message and we will tell you what is in stock and the price.</p>${ranges(c, empty)}</section>` : ''}
${!own.length && !servs.length && !empty.length ? `<div class="none"><p>Nothing is listed here yet. Send us a message and we will help.</p>${wa(askMessage(S.businessName, c.name), 'Ask on WhatsApp')}</div>` : ''}</div>`;
    return page({ path: catUrl(c), title: c.name, description: `${c.blurb} Order or enquire on WhatsApp with ${S.businessName}.`, body });
  }

  function allServices() {
    const body = `<div class="wrap page">${crumbs(['Services'])}<div class="lead"><h1>Services</h1><p>Choose a service to see the details, then ask us on WhatsApp about the price and what to bring.</p></div>${services.length ? servicePanels('h2') : `<div class="none"><p>No services are listed yet. Send us a message and we will help.</p>${wa(general, 'Ask on WhatsApp')}</div>`}</div>`;
    return page({ path: 'services/', title: 'Services', description: `Services at ${S.businessName}: ${services.map((s) => s.name).join(', ')}.`, body });
  }

  function allProducts() {
    const rows = productCats.map((c) => rangeRows(c, c.subs.filter((s) => !products.some((p) => p.sub === s.id && p.category === c.id)))).join('');
    const body = `<div class="wrap page">${crumbs(['All products'])}<h1 data-h1>All products</h1>${products.length ? controls([], true) + grid(newest, 'data-grid') : ''}
<div data-extra hidden><section class="sec" data-group><h2>Services</h2><ul class="rows">${services.map(serviceRow).join('')}</ul></section><section class="sec" data-group><h2>Ask us about</h2><p>These are not listed with a price yet. Send a message to check stock.</p><ul class="ranges">${rows}</ul></section></div>
<div class="none" data-none hidden><p>Nothing matches that. Try a shorter word, or ask us directly.</p>${wa(general, 'Ask on WhatsApp')}</div>
${products.length ? '' : `<div data-empty><p class="none">Products are being added. Choose a section to see what you can ask for.</p>${catTiles()}</div>`}</div>`;
    return page({ path: 'products/', title: 'All products', description: `Every product listed by ${S.businessName}. Search, filter by category and order on WhatsApp.`, body });
  }

  function product(p) {
    const c = catOf(p), sub = c.subs.find((s) => s.id === p.sub), f = finalPrice(p);
    const related = newest.filter((x) => x.category === c.id && x.id !== p.id).sort((a, b) => (b.sub === p.sub) - (a.sub === p.sub)).slice(0, 4);
    const body = `<div class="wrap page">${crumbs([c.name, catUrl(c)], [p.name])}<div class="detail tint-${c.colour}"><div class="gal"><div class="pic" data-main>${picture(p, c, true)}</div>${p.images.length > 1 ? `<ul>${p.images.map((im, i) => `<li><button type="button" data-img="${u(im)}" aria-label="Show photo ${i + 1}"${i ? '' : ' aria-current="true"'}><img src="${u(thumb(im))}" alt="" width="68" height="68"></button></li>`).join('')}</ul>` : ''}</div>
<div class="info" data-product="${p.id}" data-stock="${+p.available}"><h1>${esc(p.name)}</h1>${priceHtml(p)}<p class="stock ${p.available ? 'yes' : 'no'}">${p.available ? 'Available' : 'Out of stock'}</p>
${spec(p,'variant group')?`<div class="variants">${products.filter(x=>spec(x,'variant group')===spec(p,'variant group')).map(x=>`<a class="btn line" href="${u(prodUrl(x))}">${esc(spec(x,'option')||x.name)} · ${finalPrice(x)==null?'Ask':money(finalPrice(x))}</a>`).join('')}</div>`:''}<div class="buy" data-buy="${esc(JSON.stringify(item(p)))}">${p.available ? `<div class="qty"><label for="qty">Quantity</label><div><button type="button" data-step="-1" aria-label="One less">−</button><input id="qty" type="number" inputmode="numeric" min="1" max="999" value="1"><button type="button" data-step="1" aria-label="One more">+</button></div></div>` : ''}
<div class="btns">${orderBtn(p, 'data-order')}${p.available ? `<button type="button" class="btn line" data-add="${p.id}">Add to order list</button>` : ''}</div></div>
${p.description ? `<div class="desc">${paras(p.description)}</div>` : ''}
${p.specs.length ? `<h2>Specifications</h2><table><tbody>${p.specs.map((s) => `<tr><th scope="row">${esc(s.k)}</th><td>${esc(s.v)}</td></tr>`).join('')}</tbody></table>` : ''}
<p class="meta">In <a href="${u(catUrl(c))}">${esc(c.name)}</a>${sub ? `, ${esc(sub.name)}` : ''}</p><button type="button" class="share" data-share>${icon('share')} Share this product</button></div></div>
${related.length ? `<section class="sec">${head(`More in ${esc(c.name)}`, catUrl(c), 'See all')}${grid(related)}</section>` : ''}</div>`;
    const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, ...(p.description && { description: p.description }), ...(p.images.length && { image: p.images.map(abs) }), category: c.name, ...(f != null && { offers: { '@type': 'Offer', price: f, priceCurrency: 'INR', availability: `https://schema.org/${p.available ? 'InStock' : 'OutOfStock'}`, url: abs(prodUrl(p)) } }) };
    return page({ path: prodUrl(p), title: p.name, description: p.description || `${p.name} at ${S.businessName}. Order on WhatsApp.`, body, ld, image: p.images[0] });
  }

  function service(s) {
    const c = catOf(s), others = services.filter((x) => x.category === c.id && x.id !== s.id);
    const body = `<div class="wrap page">${crumbs([c.name, catUrl(c)], [s.name])}<div class="serv">${s.image ? `<img src="${u(s.image)}" alt="${esc(s.name)}">` : ''}<span class="ic big-ic tint-${c.colour}">${icon(serviceIcon(s, c))}</span><h1>${esc(s.name)}</h1>${s.price != null ? `<p class="price">${money(s.price)}</p>` : ''}${s.available ? '' : '<p class="stock no">Not available at the moment</p>'}<div class="desc">${paras(s.description)}</div><div class="btns">${wa(askMessage(S.businessName, s.name, abs(servUrl(s))), 'Enquire on WhatsApp')}${tel ? `<a class="btn line" href="tel:+${tel}">${icon('call')}<span>Call the shop</span></a>` : ''}</div>
<p class="note">Please don’t send Aadhaar, PAN or bank details in your first message. We will tell you what is needed.</p></div>
${others.length ? `<section class="sec"><h2>Also in ${esc(c.name)}</h2><ul class="rows big">${others.map(serviceRow).join('')}</ul></section>` : ''}</div>`;
    return page({ path: servUrl(s), title: s.name, description: `${s.description} ${S.businessName}.`, body, image: s.image });
  }

  function contact() {
    const body = `<div class="wrap page">${crumbs(['Contact'])}<h1>Contact and location</h1><div class="sec first">${location()}</div>
<section class="sec"><h2>Send an enquiry</h2>${phoneDigits(S.whatsapp) ? `<p>Fill this in and WhatsApp will open with your message ready to send.</p><form class="form" data-enquiry><div><label for="e-name">Your name</label><input id="e-name" name="name" required maxlength="80" autocomplete="name"></div>${select('e-topic', 'topic', 'What is it about?', [...categories.map((c) => c.name), 'Something else'].map((n) => [esc(n), n]))}<div><label for="e-msg">Your message</label><textarea id="e-msg" name="message" rows="5" required maxlength="1000"></textarea></div><button class="btn wa">${icon('wa')}<span>Continue in WhatsApp</span></button></form>` : '<p>WhatsApp ordering will open here once the shop’s number has been added.</p>'}</section></div>`;
    return page({ path: 'contact/', title: 'Contact and location', description: `Contact ${S.businessName} on WhatsApp or by phone, and find the shop.`, body });
  }

  const text = (path, title, html) => page({ path, title, description: `${title} for ${S.businessName}.`, body: `<div class="wrap page"><div class="prose">${crumbs([title])}<h1>${title}</h1>${html}</div></div>` });
  const N = esc(S.businessName);
  const privacy = () => text('privacy/', 'Privacy policy', `<p>This website lets you look at what ${N} offers and contact the shop. You do not need an account, and no payment is taken here.</p>
<h2>What stays on your device</h2><p>Your wishlist, comparisons, recent products, stock watches, display preferences and order list are saved in your own browser so it is still there when you come back. It is not sent to us until you choose to send it on WhatsApp. You can empty it at any time.</p>
<h2>When you message us</h2><p>Order and enquiry buttons open WhatsApp with a message ready to send. Nothing is sent until you press send. After that, WhatsApp’s own privacy policy applies, and we use your message to answer you and deal with your order.</p>
<h2>Services that need documents</h2><p>For PAN card and money transfer help, please do not send identity or bank details until we ask for them. We ask only for what the service needs.</p>
<h2>Visitor counts</h2><p>${false ? 'We use GoatCounter to count page visits and WhatsApp button clicks. It does not use cookies or identify you.' : 'We do not run visitor tracking on this website.'}</p>
<h2>Other companies</h2><p>The public catalogue and photos load from Google Apps Script, Sheets and Drive. The website is hosted by GitHub, which may record technical details such as IP addresses to keep its service secure. ${S.address ? 'The shop map comes from Google Maps, which has its own privacy policy.' : ''}</p>
<h2>Questions</h2><p>Use the <a href="${u('contact/')}">contact page</a> to ask about your information.</p>`);
  const terms = () => text('terms/', 'Terms of service', `<h2>Orders</h2><p>This website is a catalogue. Sending a WhatsApp message is an enquiry, not a confirmed order. An order is confirmed only when the shop replies and agrees the item, price and quantity with you.</p>
<h2>Prices and stock</h2><p>We try to keep prices and availability up to date, but they can change. The price the shop confirms to you is the one that applies. Colours can look slightly different on screen.</p>
<h2>Personalised items</h2><p>For photo frames, prints and gifts, please check names, dates, sizes and photos before you confirm. Send only photos you have the right to use.</p>
<h2>Money transfer and PAN card help</h2><p>We help with applications and transfers. Approval, timing and official charges are decided by the bank, payment provider or government authority concerned. ${N} is not a government office.</p>
<h2>Payment, returns and exchanges</h2><p>These are agreed directly with the shop. Ask before you confirm your order. Nothing here limits your rights under Indian consumer law.</p>`);
  const notFound = () => page({ path: '404.html', title: 'Page not found', description: 'Page not found', noindex: true, body: `<div class="wrap page none"><h1>We can’t find that page</h1><p>The product may have been removed, or the link may be wrong. Try searching for it.</p>${searchForm('q')}<p><a href="${u('')}">Go to the homepage</a></p></div>` });

  const downloads='https://github.com/Amannotop/vinod-enterprise/releases/download/v1.4.1/Vinod-Enterprise-Manager-';
  const routes = { 'downloads/':()=>text('downloads/','Shop manager apps',`<p>For Vinod Enterprise staff. Sign in with your private shop key to update the catalogue. Customers can shop without an app.</p><h2>Android · 1.4.1</h2><p>Android 8 or newer · APK</p><a class="btn line" href="${downloads}android.apk">Download for Android</a><h2>Windows · 1.4.1</h2><p>64-bit Windows · Unsigned installer, 116 MB</p><a class="btn line" href="${downloads}win.exe">Download for Windows</a><h2>Use your browser</h2><a href="${origin}/vinod-enterprise/admin/">Open web manager</a>`), '': home, 'products/': allProducts, 'services/': allServices, 'contact/': contact, 'privacy/': privacy, 'terms/': terms };
  categories.forEach((c) => (routes[catUrl(c)] = ()=>category(c)));
  products.forEach((p) => (routes[prodUrl(p)] = ()=>product(p)));
  services.forEach((s) => (routes[servUrl(s)] = ()=>service(s)));
  const pages=Object.fromEntries(Object.entries(routes).filter(([path])=>only===undefined||path===only).map(([path,render])=>[path,render()]));
  const index = products.map((p) => ({ id: p.id, specs:p.specs.filter(s=>s.k.toLowerCase()!=='units sold'), name: p.name, price: finalPrice(p), available: p.available, url: abs(prodUrl(p)), image: p.images[0] ? u(thumb(p.images[0])) : '' }));
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(pages).map((p) => `<url><loc>${esc(abs(p))}</loc></url>`).join('')}</urlset>`;
  return { pages, notFound: notFound(), index, sitemap, robots: `User-agent: *\nDisallow: ${base}/admin/\nSitemap: ${abs('sitemap.xml')}\n`, icon: logo.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ') };
}

// Rules shared by the website build (Node) and the admin (browser and desktop app).
export const COLOURS = ['blue', 'coral', 'gold', 'green', 'violet', 'slate'];

const P = {
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10.5 18.5h3"/>',
  frame: '<rect x="3" y="3" width="18" height="18" rx="1.5"/><rect x="6.5" y="6.5" width="11" height="11"/><path d="m6.5 15 3.5-3.5 3 3 1.5-1.5 3 3"/>',
  notebook: '<path d="M6 3h12a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 18 21H6z"/><path d="M9.5 3v18M4 7.5h3M4 12h3M4 16.5h3"/>',
  rupee: '<path d="M7 4h10M7 8.5h10M7 13h2.5a4.5 4.5 0 0 0 0-9M7 13l7 7.5"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.6-1.6 5.4-1.6 6 0M14 10h4.5M14 14h4.5"/>',
  box: '<path d="M4 8 12 4l8 4v8l-8 4-8-4z"/><path d="m4 8 8 4 8-4M12 12v8"/>',
  print: '<path d="M7 9V3h10v6M7 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17"/><path d="M7 14h10v7H7z"/>',
  gift: '<rect x="4" y="11" width="16" height="10" rx="1"/><path d="M3 7.5h18V11H3zM12 7.5V21M12 7.5C10 3 5.5 4 7.5 7.5M12 7.5c2-4.5 6.5-3.5 4.5 0"/>',
  bag: '<path d="M5 8h14l1 13H4z"/><path d="M8.5 11V7a3.5 3.5 0 0 1 7 0v4"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 1 5-3l-2.5 3 1.5 1.5 3-2.5a4 4 0 0 1-5 5L8 19a2.1 2.1 0 0 1-3-3z"/>',
  file: '<path d="M6 2.5h8l4.5 4.5v14.5H6z"/><path d="M14 2.5V7h4.5M9 12h6M9 16h6"/>',
  star: '<path d="m12 3 2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>'
};
Object.assign(P, {
  copy: '<rect x="8" y="8" width="12" height="13" rx="1.5"/><path d="M16 8V4.500A1.5 1.5 0 0 0 14.5 3h-9A1.5 1.5 0 0 0 4 4.500v10A1.5 1.5 0 0 0 5.5 16H8M11.5 12.500h5M11.5 16.500h5"/>',
  person: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><circle cx="12" cy="10" r="3"/><path d="M6.5 21c.5-6 10.5-6 11 0"/>',
  spiral: '<path d="M7 3h12v18H7z"/><path d="M4.5 6h4M4.5 10h4M4.5 14h4M4.5 18h4M12 8h4M12 12h4"/>',
  laminate: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 7h10v10H7zM10 10.500h4M10 13.500h4"/>',
  cake: '<path d="M4 12.500A1.5 1.5 0 0 1 5.5 11h13a1.5 1.5 0 0 1 1.5 1.500V20H4z"/><path d="M4 15.500c2.7 2.2 5.3 2.2 8 0 2.7 2.2 5.3 2.2 8 0M12 11V7.500M12 4.800v.1"/><path d="M12 3c1.5 1.7 1.5 3 0 3s-1.5-1.3 0-3z"/>',
  vote: '<path d="M4 12h16v9H4zM8 12V3h8v9M2.5 12h19"/><path d="m10 7.5 1.5 1.500L14.5 6"/>',
  sim: '<path d="M6 3h8l4.5 4.500V21H6z"/><path d="M9 12h6.500v6H9zM12.2 12v6M9 15h6.5"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="1.5"/><circle cx="12" cy="12" r="3"/><path d="M6 9.500v5M18 9.500v5"/>',
  send: '<path d="M4 9h15M15 5l4 4-4 4M20 16H5M9 12.5 5 16l4 3.5"/>',
  edit: '<path d="M4 20l1-4.500L16 4.5 19.5 8 8.5 19zM13.5 7 17 10.5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.500c0-3.5 5-3.3 5-.3 0 2-2.5 2.2-2.5 4.300M12 16.800v.1"/>'
});
/** A service gets its icon from its name, so new services look right without choosing one. */
const SERVICE_ICONS = [[/xerox|photocop/i, 'copy'], [/passport|photo/i, 'person'], [/pvc|smart card|aadhaar/i, 'card'], [/bind/i, 'spiral'], [/laminat/i, 'laminate'], [/birthday|invitation|greeting/i, 'cake'], [/voter|election/i, 'vote'], [/\bsim\b|recharge/i, 'sim'], [/cash|atm|withdraw/i, 'cash'], [/correct|update|change/i, 'edit'], [/help|assist|other/i, 'help'], [/transfer|remit/i, 'send'], [/print/i, 'print'], [/pan card|card/i, 'card'], [/form|application/i, 'file']];
export const serviceIcon = (s, category) => (SERVICE_ICONS.find(([re]) => re.test(s.name)) || [0, category?.icon || 'file'])[1];
const CATEGORY_CHOICES = ['phone', 'frame', 'notebook', 'rupee', 'card', 'box', 'print', 'gift', 'bag', 'tool', 'file', 'star', 'sim', 'cake', 'person'];
export const CATEGORY_ICONS = CATEGORY_CHOICES;
const UI = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5.5 5.5"/>',
  list: '<path d="M4 4h2l2 11h10l2-8H7"/><circle cx="9.5" cy="19.5" r="1.2"/><circle cx="16.5" cy="19.5" r="1.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>',
  call: '<path d="M5 3.5h4l1.5 4.5-2.2 1.6a12 12 0 0 0 6 6L16 13.5l4.5 1.5v4a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/>',
  share: '<path d="M12 15V3.5M8 7l4-3.5L16 7M6 11H4.5v9.5h15V11H18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  home: '<path d="M4 11 12 4l8 7v9.5H4z"/><path d="M10 20.5V14h4v6.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3 16 5-5 4 4 3-3 6 5"/>',
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'
};
export function icon(name, cls = '') {
  if (name === 'wa') return `<svg class="i ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.2.3-.9.9-.9 2.2s1 2.5 1.1 2.7c.1.2 1.9 2.9 4.6 4 1.7.8 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z"/></svg>`;
  return `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI[name] || P[name] || P.box}</svg>`;
}

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const slugify = (t) => String(t).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '');
export function uniqueId(name, taken) {
  const base = slugify(name) || 'item'; let id = base, n = 2;
  while (taken.includes(id)) id = `${base}-${n++}`;
  return id;
}
export const money = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const hasSale = (p) => p.price != null && p.salePrice != null && p.salePrice < p.price;
export const finalPrice = (p) => (hasSale(p) ? p.salePrice : p.price ?? null);

/** Digits with country code. A bare 10-digit number is treated as Indian. '' if unusable. */
export function phoneDigits(v) {
  let d = String(v ?? '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length === 10) d = '91' + d;
  return d.length >= 11 && d.length <= 15 ? d : '';
}
export const waLink = (number, text) => { const d = phoneDigits(number); return d ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : ''; };

export function orderMessage(shop, items) {
  const one = items.length === 1;
  const block = (i, n) => [`${one ? '' : n + 1 + '. '}Product: ${i.name}`, `Price: ${i.price == null ? 'please confirm' : money(i.price)}`, `Quantity: ${i.qty}`, `Product Link: ${i.url}`].join('\n');
  const priced = items.every((i) => i.price != null);
  const total = !one && priced ? `\n\nTotal: ${money(items.reduce((s, i) => s + i.price * i.qty, 0))}` : '';
  return `Hello ${shop},\n\nI would like to enquire about the following product${one ? '' : 's'}:\n\n${items.map(block).join('\n\n')}${total}\n\nPlease confirm availability and provide further details.\n\nThank you!`;
}
export const askMessage = (shop, topic, url) => `Hello ${shop},\n\nI would like to know more about: ${topic}${url ? `\n${url}` : ''}\n\nPlease share the price and details.\n\nThank you!`;

const str = (v, max) => String(v ?? '').trim().slice(0, max);
const num = (v) => (v === '' || v == null ? null : Number(v));
const badNum = (n) => n != null && (!Number.isFinite(n) || n < 0 || n > 1e7);
export const safeUrl = (v) => { try { const u = new URL(String(v)); return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : ''; } catch { return ''; } };
export const safeImage = (v) => (/^images\/[\w-]+\/[\w.-]+\.(webp|jpe?g|png)$/i.test(v || '') && !v.includes('..') ? v : null);
export const thumb = (v) => v.replace(/(\.\w+)$/, '-s$1');
const safeId = (v) => /^[a-z0-9][a-z0-9-]*$/.test(v || '');

/** Each cleaner returns { value, errors }. Unknown fields are dropped. */
export function cleanProduct(p, categories) {
  const errors = [], cat = categories.find((c) => c.id === p.category && c.kind === 'product');
  const v = {
    id: p.id, name: str(p.name, 120), category: p.category, sub: cat?.subs.some((s) => s.id === p.sub) ? p.sub : '',
    price: num(p.price), salePrice: num(p.salePrice), available: p.available !== false, featured: !!p.featured, popular: !!p.popular, visible: p.visible !== false,
    images: (p.images || []).map(safeImage).filter(Boolean).slice(0, 6), description: str(p.description, 4000),
    specs: (p.specs || []).map((s) => ({ k: str(s.k, 60), v: str(s.v, 200) })).filter((s) => s.k && s.v).slice(0, 30), createdAt: str(p.createdAt, 30)
  };
  if (!safeId(v.id)) errors.push('Product has no valid id.');
  if (!v.name) errors.push('Enter a product name.');
  if (!cat) errors.push('Choose a category.');
  if (badNum(v.price)) errors.push('Price must be a number, 0 or more.');
  if (badNum(v.salePrice)) errors.push('Discounted price must be a number, 0 or more.');
  if (v.salePrice != null && v.price == null) errors.push('Enter the normal price as well as the discounted price.');
  else if (v.salePrice != null && v.salePrice >= v.price) errors.push('Discounted price must be lower than the normal price.');
  return { value: v, errors };
}
export function cleanService(s, categories) {
  const errors = [], v = { id: s.id, name: str(s.name, 120), category: s.category, description: str(s.description, 4000), price: num(s.price), image: safeImage(s.image), available: s.available !== false, visible: s.visible !== false };
  if (!safeId(v.id)) errors.push('Service has no valid id.');
  if (!v.name) errors.push('Enter a service name.');
  if (!categories.some((c) => c.id === v.category && c.kind === 'service')) errors.push('Choose a service category.');
  if (badNum(v.price)) errors.push('Charge must be a number, 0 or more.');
  return { value: v, errors };
}
export function cleanCategory(c) {
  const errors = [], seen = [];
  const v = { id: c.id, name: str(c.name, 60), kind: c.kind === 'service' ? 'service' : 'product', icon: CATEGORY_ICONS.includes(c.icon) ? c.icon : 'box', colour: COLOURS.includes(c.colour) ? c.colour : 'slate', blurb: str(c.blurb, 200), visible: c.visible !== false, subs: [] };
  for (const s of c.subs || []) { const name = str(s.name, 80); if (!name) continue; const id = safeId(s.id) && !seen.includes(s.id) ? s.id : uniqueId(name, seen); seen.push(id); v.subs.push({ id, name }); }
  if (!safeId(v.id)) errors.push('Category has no valid id.');
  if (!v.name) errors.push('Enter a category name.');
  return { value: v, errors };
}
export function cleanSettings(s) {
  const errors = [], so = s.social || {};
  const v = {
    businessName: str(s.businessName, 80), headline: str(s.headline, 140), intro: str(s.intro, 300), whatsapp: str(s.whatsapp, 25), phone: str(s.phone, 25), email: str(s.email, 120), address: str(s.address, 400), hours: str(s.hours, 400), mapLink: str(s.mapLink, 600),
    social: { facebook: str(so.facebook, 300), instagram: str(so.instagram, 300), youtube: str(so.youtube, 300) }, goatcounter: str(s.goatcounter, 60).toLowerCase(),
    why: (s.why || []).map((w) => ({ title: str(w.title, 80), text: str(w.text, 300) })).filter((w) => w.title).slice(0, 8),
    banners: (s.banners || []).map((b) => ({ image: safeImage(b.image), title: str(b.title, 100), text: str(b.text, 200), link: str(b.link, 400), active: b.active !== false })).filter((b) => b.image).slice(0, 10)
  };
  if (!v.businessName) errors.push('Enter the business name.');
  if (v.whatsapp && !phoneDigits(v.whatsapp)) errors.push('WhatsApp number does not look right. Enter the 10-digit number, or include the country code.');
  if (v.phone && !phoneDigits(v.phone)) errors.push('Phone number does not look right.');
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.push('Email address does not look right.');
  for (const [k, u] of [['Google Maps link', v.mapLink], ['Facebook link', v.social.facebook], ['Instagram link', v.social.instagram], ['YouTube link', v.social.youtube], ...v.banners.map((b, i) => [`Banner ${i + 1} link`, b.link])]) if (u && !safeUrl(u)) errors.push(`${k} must be a full web address starting with https://`);
  if (v.goatcounter && !/^[a-z0-9-]+$/.test(v.goatcounter)) errors.push('Visitor counter code can only contain letters, numbers and hyphens.');
  return { value: v, errors };
}

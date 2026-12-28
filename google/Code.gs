/* Vinod Enterprise database. Runs in the shop owner's Google account; the sheet and photo folder stay private. */
const TABS = {
  products: 'id name category sub price salePrice available featured popular visible images description specs createdAt',
  categories: 'id name kind icon colour blurb visible subs',
  services: 'id name category description price image available visible',
  settings: 'businessName headline intro whatsapp phone email address hours mapLink social goatcounter why banners'
};
const JSON_COLS = ['images', 'specs', 'subs', 'social', 'why', 'banners'], BOOL_COLS = ['available', 'featured', 'popular', 'visible'], NUM_COLS = ['price', 'salePrice'];
const IMAGE = /^images\/(products|services|banners)\/[\w-]+\.(webp|jpg|png)$/;
const props_ = () => PropertiesService.getScriptProperties();

/** Run this once from the editor after pasting the code. */
function finishSetup() {
  const settings = readAll_().settings;
  if (!settings.businessName) throw new Error('The catalogue is missing. Run setupShop from the first script before this one.');
  if (!settings.whatsapp) { settings.whatsapp = '+918837040369'; writeTab_('settings', settings); }
  console.log('WhatsApp number: ' + readAll_().settings.whatsapp);
  createShopKey();
}

/** Makes a new sign-in key and shows it in the execution log. Running it again replaces the old key. */
function createShopKey() {
  const key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40);
  props_().setProperty('keyHash', hash_(key));
  console.log('Your shop key (save it somewhere private): ' + key);
}

/**
 * Run once from the editor: adds the services that are missing and shows the hidden cash withdrawal service.
 * Anything already in the catalogue is left exactly as it is, so running it twice adds nothing twice.
 */
function addServices() {
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    const all = readAll_(), added = [], same = (a, b) => a.id === b.id || a.name.trim().toLowerCase() === b.name.trim().toLowerCase();
    NEW_CATEGORIES.forEach((c) => { if (!all.categories.some((x) => same(x, c))) { const at = all.categories.findIndex((x) => x.kind === 'service'); if (c.id === 'printing-and-documents' && at >= 0) all.categories.splice(at, 0, c); else all.categories.push(c); added.push(c.name + ' (category)'); } });
    NEW_SERVICES.forEach((s) => { if (!all.services.some((x) => same(x, s))) { all.services.push(s); added.push(s.name); } });
    const cash = all.services.find((s) => s.id === 'cash-withdrawal');
    if (cash && !cash.visible) { cash.visible = true; cash.name = 'ATM cash withdrawal'; cash.description = 'Withdraw cash from your bank account at the shop. Message us first to check that it is available.'; added.push(cash.name + ' (now visible)'); }
    if (added.length) { writeTab_('categories', all.categories); writeTab_('services', all.services); SpreadsheetApp.flush(); }
    console.log(added.length ? 'Added: ' + added.join(', ') : 'Nothing to add. All services are already there.');
  } finally { lock.releaseLock(); }
}
const NEW_CATEGORIES = [
  {
    "id": "printing-and-documents",
    "name": "Printing and Documents",
    "kind": "service",
    "icon": "print",
    "colour": "blue",
    "blurb": "Xerox, printing, passport photos, binding, lamination and cards.",
    "visible": true,
    "subs": []
  },
  {
    "id": "voter-id-and-sim",
    "name": "Voter ID and SIM Cards",
    "kind": "service",
    "icon": "card",
    "colour": "coral",
    "blurb": "Help with Voter ID and new Airtel or Jio SIM cards.",
    "visible": true,
    "subs": []
  }
];
const NEW_SERVICES = [
  {
    "id": "xerox-and-photocopy",
    "name": "Xerox and photocopy",
    "category": "printing-and-documents",
    "description": "Photocopies of documents, notes and forms. Tell us how many pages you have.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  },
  {
    "id": "general-printing",
    "name": "General printing",
    "category": "printing-and-documents",
    "description": "Print documents, forms and assignments. Ask us how to send your file.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  },
  {
    "id": "passport-size-photos",
    "name": "Passport-size photos",
    "category": "printing-and-documents",
    "description": "Have your photo taken and printed in passport size for forms and ID applications.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  },
  {
    "id": "pvc-card-printing",
    "name": "PVC card printing",
    "category": "printing-and-documents",
    "description": "Get a card printed on strong, wallet-size plastic. Ask us which cards we can print.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  },
  {
    "id": "spiral-binding",
    "name": "Spiral binding",
    "category": "printing-and-documents",
    "description": "Bind projects, reports and notes into a neat book that opens flat.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  },
  {
    "id": "document-lamination",
    "name": "Document lamination",
    "category": "printing-and-documents",
    "description": "Protect certificates, cards and papers from water and tearing.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  },
  {
    "id": "birthday-card-design",
    "name": "Birthday card design and printing",
    "category": "printing-and-documents",
    "description": "Birthday cards designed with your photo, name and message, then printed.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  },
  {
    "id": "voter-id-application-and-printing",
    "name": "Voter ID application and printing",
    "category": "voter-id-and-sim",
    "description": "Help with applying for a Voter ID and printing it. Ask us which documents to bring.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  },
  {
    "id": "new-sim-card",
    "name": "New SIM card, Airtel and Jio",
    "category": "voter-id-and-sim",
    "description": "Apply for a new Airtel or Jio SIM. Bring your original ID proof with you.",
    "price": null,
    "image": null,
    "available": true,
    "visible": true
  }
];

function hash_(text) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8)); }
function reply_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet_(name) { const book = SpreadsheetApp.openById(props_().getProperty('sheet')); return book.getSheetByName(name) || book.insertSheet(name); }

function fromCell_(col, v) {
  if (JSON_COLS.includes(col)) return v === '' ? (col === 'social' ? {} : []) : JSON.parse(v);
  if (BOOL_COLS.includes(col)) return String(v).toLowerCase() === 'true';
  if (NUM_COLS.includes(col)) return v === '' ? null : Number(v);
  if (col === 'image') return v === '' ? null : String(v);
  return v instanceof Date ? v.toISOString() : String(v);
}
function readTab_(name) {
  const sheet = sheet_(name); if (!sheet.getLastRow()) return [];
  const [head, ...rows] = sheet.getDataRange().getValues();
  return rows.filter((r) => r.some((c) => c !== '')).map((r, n) => Object.fromEntries(TABS[name].split(' ').map((col) => {
    const i = head.indexOf(col);
    try { return [col, fromCell_(col, i < 0 ? '' : r[i])]; } catch (e) { throw new Error('Sheet "' + name + '", row ' + (n + 2) + ', column "' + col + '" could not be read.'); }
  })));
}
function readAll_() { const d = {}; Object.keys(TABS).forEach((n) => (d[n] = readTab_(n))); d.settings = d.settings[0] || {}; return d; }
function writeTab_(name, data) {
  const cols = TABS[name].split(' '), list = name === 'settings' ? [data] : data, sheet = sheet_(name), old = sheet.getLastRow();
  const values = [cols, ...list.map((r) => cols.map((c) => (r[c] == null ? '' : typeof r[c] === 'object' ? JSON.stringify(r[c]) : String(r[c]))))];
  if (values.some((r) => r.some((c) => c.length > 49000))) throw new Error('One of the entries is too long to save.');
  // Plain-text cells, so Google Sheets cannot turn a phone number, date or "=" into something else.
  sheet.getRange(1, 1, values.length, cols.length).setNumberFormat('@').setValues(values);
  if (old > values.length) sheet.getRange(values.length + 1, 1, old - values.length, cols.length).clearContent();
}
function imagesIn_(d) { return [...d.products.flatMap((p) => p.images), ...d.services.map((s) => s.image), ...(d.settings.banners || []).map((b) => b.image)].filter(Boolean); }
function folder_() { return DriveApp.getFolderById(props_().getProperty('folder')); }
const fileName_ = (path) => path.replace('images/', '').replace('/', '__');

function published_(all) {
 const categories=all.categories.filter(c=>c.visible===true);
 const ids=new Set(categories.map(c=>c.id));
 const show=x=>x.visible===true&&ids.has(x.category);
 return {categories,products:all.products.filter(show),services:all.services.filter(show),settings:{...all.settings,banners:(all.settings.banners||[]).filter(b=>b.active!==false)}};
}
function photos_(data){return new Set(imagesIn_(data).flatMap(p=>[p,p.replace(/(\.\w+)$/, '-s$1')]));}
function doGet(e){
 try{
  const path=e&&e.parameter&&e.parameter.image;
  const all=readAll_(),data=published_(all);
  if(!path)return reply_({rev:hash_(JSON.stringify(all)),data});
  if(!IMAGE.test(path)||!photos_(data).has(path))return reply_({error:'Photo not found.'});
  const files=folder_().getFilesByName(fileName_(path));
  return reply_(files.hasNext()?{base64:Utilities.base64Encode(files.next().getBlob().getBytes())}:{error:'Photo not found.'});
 }catch(err){return reply_({error:'Catalogue temporarily unavailable.'});}
}
function validShop_(d,uploads){
 const id=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,120}$/.test(x);
 for(const list of [d.categories,d.products,d.services]){
  if(!Array.isArray(list)||new Set(list.map(x=>x.id)).size!==list.length)return false;
  if(list.some(x=>!id(x.id)||typeof x.name!=='string'||!x.name.trim()||typeof x.visible!=='boolean'))return false;
 }
 if(d.categories.some(c=>!['product','service'].includes(c.kind)||!Array.isArray(c.subs)||c.subs.some(s=>!id(s.id))))return false;
 for(const x of [...d.products,...d.services]){
  if(!d.categories.some(c=>c.id===x.category)||typeof x.available!=='boolean')return false;
  if(x.price!=null&&(!Number.isFinite(x.price)||x.price<0))return false;
  if(x.salePrice!=null&&(!Number.isFinite(x.salePrice)||x.salePrice<0||x.salePrice>=x.price))return false;
 }
 if(d.products.some(p=>!Array.isArray(p.images)||p.images.length>6||!Array.isArray(p.specs)))return false;
 if(!d.settings.businessName||!Array.isArray(d.settings.banners)||!Array.isArray(d.settings.why)||!Array.isArray(uploads)||uploads.length>40)return false;
 for(const name of Object.keys(TABS))for(const row of name==='settings'?[d.settings]:d[name])for(const col of TABS[name].split(' ')){
  const v=row[col];if(typeof v==='string'&&/^\s*=/.test(v))return false;
  if(v!=null&&JSON.stringify(v).length>49000)return false;
 }
 const allowed=photos_(d);
 return [...allowed].every(p=>IMAGE.test(p))&&uploads.every(u=>allowed.has(u.path)&&typeof u.base64==='string'&&u.base64.length<=7000000);
}

/** Private: every request must carry the shop key. */
function doPost(e) {
  let q; try { q = JSON.parse(e.postData.contents); } catch (err) { return reply_({ error: 'Bad request.' }); }
  if (!q || typeof q!=='object') return reply_({error:'Invalid request.'});
  const saved = props_().getProperty('keyHash');
  if (!saved || typeof q.key !== 'string' || hash_(q.key) !== saved) return reply_({ error: 'That shop key is not correct.', denied: true });
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const before = readAll_(), rev = hash_(JSON.stringify(before));
    if (q.action === 'load') return reply_({ rev, data: before });
    if (q.action !== 'save') return reply_({ error: 'Unknown action.' });
    if (q.rev !== rev) return reply_({ conflict: true });
    const names = Object.keys(q.changes || {});
    if (names.some((n) => !Object.prototype.hasOwnProperty.call(TABS,n) || (n === 'settings' ? Array.isArray(q.changes[n]) : !Array.isArray(q.changes[n])))) return reply_({ error: 'Bad request.' });
    if(!validShop_({...before,...q.changes},q.uploads||[]))return reply_({error:'Check catalogue fields, prices and photo sizes.'});
    const folder = folder_();
    (q.uploads || []).forEach((u) => {
      if (!IMAGE.test(u.path)) throw new Error('That photo type cannot be saved.');
      if (!folder.getFilesByName(fileName_(u.path)).hasNext()) folder.createFile(Utilities.newBlob(Utilities.base64Decode(u.base64), 'image/' + u.path.split('.').pop().replace('jpg', 'jpeg'), fileName_(u.path)));
    });
    names.forEach((n) => writeTab_(n, q.changes[n]));
    SpreadsheetApp.flush();
    const after = readAll_(), keep = imagesIn_(after);
    imagesIn_(before).filter((p) => !keep.includes(p)).forEach((p) => [p, p.replace(/(\.\w+)$/, '-s$1')].forEach((x) => { const f = folder.getFilesByName(fileName_(x)); while (f.hasNext()) f.next().setTrashed(true); }));
    return reply_({ rev: hash_(JSON.stringify(after)), data: after, started: publish_() });
  } catch (err) { return reply_({ error: "Could not complete the request. Refresh and check the catalogue." }); } finally { lock.releaseLock(); }
}

/** Optional: with a GITHUB_TOKEN script property, saving updates the website straight away instead of at the next scheduled check. */
function publish_() {
  const token = props_().getProperty('GITHUB_TOKEN'); if (!token) return false;
  try { return UrlFetchApp.fetch('https://api.github.com/repos/Amannotop/vinod-enterprise/actions/workflows/deploy.yml/dispatches', { method: 'post', contentType: 'application/json', payload: '{"ref":"main"}', headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true }).getResponseCode() === 204; } catch (e) { return false; }
}

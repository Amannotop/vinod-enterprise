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

/** Public: only what the website shows. */
function doGet(e) {
  try {
    const path = e && e.parameter && e.parameter.image;
    if (path) {
      if (!IMAGE.test(path)) return reply_({ error: 'Unknown photo.' });
      const files = folder_().getFilesByName(fileName_(path));
      return reply_(files.hasNext() ? { base64: Utilities.base64Encode(files.next().getBlob().getBytes()) } : { error: 'Photo not found.' });
    }
    const all = readAll_(), rev = hash_(JSON.stringify(all)), shown = (x) => x.visible;
    return reply_({ rev, data: { products: all.products.filter(shown), categories: all.categories.filter(shown), services: all.services.filter(shown), settings: all.settings } });
  } catch (err) { return reply_({ error: String(err.message || err) }); }
}

/** Private: every request must carry the shop key. */
function doPost(e) {
  let q; try { q = JSON.parse(e.postData.contents); } catch (err) { return reply_({ error: 'Bad request.' }); }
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
    if (names.some((n) => !TABS[n] || (n === 'settings' ? Array.isArray(q.changes[n]) : !Array.isArray(q.changes[n])))) return reply_({ error: 'Bad request.' });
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
  } catch (err) { return reply_({ error: String(err.message || err) }); } finally { lock.releaseLock(); }
}

/** Optional: with a GITHUB_TOKEN script property, saving updates the website straight away instead of at the next scheduled check. */
function publish_() {
  const token = props_().getProperty('GITHUB_TOKEN'); if (!token) return false;
  try { return UrlFetchApp.fetch('https://api.github.com/repos/Amannotop/vinod-enterprise/actions/workflows/deploy.yml/dispatches', { method: 'post', contentType: 'application/json', payload: '{"ref":"main"}', headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true }).getResponseCode() === 204; } catch (e) { return false; }
}

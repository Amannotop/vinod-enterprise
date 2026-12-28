// Reads and saves the shop's data in Google Sheets and Drive, through the shop's own Apps Script.
const FILES = ['products', 'categories', 'services', 'settings'];
export class SaveError extends Error {}
export class Database {
  constructor({ database, site, key }) { Object.assign(this, { url: database, site }); this.key = key; }
  async call(body) {
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(this.url)) throw new SaveError('The Google database has not been connected yet.');
    let r;
    // Safe to repeat: a save that already went through comes back as a conflict, and the edit is applied again to the same entry.
    for (let n = 1; !r; n++) {
      try { const res = await fetch(this.url, { method: 'POST', credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store', body: JSON.stringify({ ...body, key: this.key }), signal: AbortSignal.timeout(body.action==='load'?18000:90000) }); if (!res.ok) throw new Error(); r = await res.json(); }
      catch { if (n >= 2) throw new SaveError('Google could not be reached. Check your internet connection and try again.'); await new Promise((s) => setTimeout(s, n * 1000)); }
    }
    if (r.error) throw Object.assign(new SaveError(r.error), { denied: !!r.denied });
    if(r.data){
      for(const rows of [r.data.products,r.data.services,r.data.categories])for(const x of rows){
        if(!/^[a-z0-9][a-z0-9-]*$/.test(x.id))throw new SaveError('Invalid catalogue identifier.');
      }
      for(const c of r.data.categories)if(!/^[a-z]+$/.test(c.colour))throw new SaveError('Invalid category colour.');
      if(r.data.settings.goatcounter&&!/^[a-z0-9-]+$/.test(r.data.settings.goatcounter))throw new SaveError('Invalid analytics configuration.');
    }
    return r;
  }
  async load() { const r = await this.call({ action: 'load' }); this.last = r; return structuredClone(r.data); }
  /** Use the loaded revision; refuse stale edits until refreshed. */
  async save(edit, uploads = []) {
    {
      if(!this.last)await this.load();
      const before=this.last, data=structuredClone(before.data);
      edit(data);
      const changes = Object.fromEntries(FILES.filter((f) => JSON.stringify(data[f]) !== JSON.stringify(before.data[f])).map((f) => [f, data[f]]));
      if (!Object.keys(changes).length) return before;
      const r = await this.call({ action: 'save', rev: before.rev, changes, uploads });
      if (!r.conflict) {this.last=structuredClone(r);return r;}
      throw new SaveError('Catalogue changed on another device. Refresh before editing again.');

    }
  }
  /** True once the website has been rebuilt from this exact version of the data. */
  async isLive(rev) { try { return (await (await fetch(`${this.site}data/version.json?t=${Date.now()}`, { cache: 'no-store' })).json()).rev === rev; } catch { return false; } }
  imageUrl(path) { return this.site + path; }
}

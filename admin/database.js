// Reads and saves the shop's data in Google Sheets and Drive, through the shop's own Apps Script.
const FILES = ['products', 'categories', 'services', 'settings'];
export class SaveError extends Error {}
export class Database {
  constructor({ database, site, key }) { Object.assign(this, { url: database, site }); this.key = key; }
  async call(body) {
    if (!this.url) throw new SaveError('The Google database has not been connected yet.');
    let r;
    // Safe to repeat: a save that already went through comes back as a conflict, and the edit is applied again to the same entry.
    for (let n = 1; !r; n++) {
      try { const res = await fetch(this.url, { method: 'POST', body: JSON.stringify({ ...body, key: this.key }), signal: AbortSignal.timeout(90000) }); if (!res.ok) throw new Error(); r = await res.json(); }
      catch { if (n >= 4) throw new SaveError('Google could not be reached. Check your internet connection and try again.'); await new Promise((s) => setTimeout(s, n * 1000)); }
    }
    if (r.error) throw Object.assign(new SaveError(r.error), { denied: !!r.denied });
    return r;
  }
  async load() { const r = await this.call({ action: 'load' }); this.last = r; return structuredClone(r.data); }
  /** Applies `edit` to the newest data. Starts again if another device saved first. */
  async save(edit, uploads = []) {
    for (let attempt = 1; ; attempt++) {
      const data = await this.load(), before = this.last;
      edit(data);
      const changes = Object.fromEntries(FILES.filter((f) => JSON.stringify(data[f]) !== JSON.stringify(before.data[f])).map((f) => [f, data[f]]));
      if (!Object.keys(changes).length) return before;
      const r = await this.call({ action: 'save', rev: before.rev, changes, uploads });
      if (!r.conflict) return r;
      if (attempt >= 4) throw new SaveError('Someone else is saving at the same time. Try again in a moment.');
    }
  }
  /** True once the website has been rebuilt from this exact version of the data. */
  async isLive(rev) { try { return (await (await fetch(`${this.site}data/version.json?t=${Date.now()}`, { cache: 'no-store' })).json()).rev === rev; } catch { return false; } }
  imageUrl(path) { return this.site + path; }
}

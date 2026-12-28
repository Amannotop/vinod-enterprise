// Reads and saves the shop's data in its GitHub repository.
const FILES = ['products', 'categories', 'services', 'settings'];
const API = 'https://api.github.com';
export class SaveError extends Error {}

const imagesIn = (d) => new Set([...d.products.flatMap((p) => p.images || []), ...d.services.map((s) => s.image), ...(d.settings.banners || []).map((b) => b.image)].filter(Boolean));
export const thumbOf = (p) => p.replace(/(\.\w+)$/, '-s$1');

export class Repo {
  constructor({ owner, repo, branch, token }) { Object.assign(this, { owner, repo, branch }); this.token = token; }

  async api(path, { method = 'GET', body, raw } = {}) {
    const options = { method, cache: 'no-store', body: body && JSON.stringify(body), headers: { Authorization: `Bearer ${this.token}`, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } };
    // Every call here is safe to repeat, so a dropped connection is retried before giving up.
    let res;
    for (let n = 1; !res; n++) {
      try { res = await fetch(`${API}/repos/${this.owner}/${this.repo}${path}`, { ...options, signal: AbortSignal.timeout(body ? 60000 : 12000) }); }
      catch { if (n >= 7) throw new SaveError('GitHub could not be reached. Check your internet connection and try again.'); await new Promise((r) => setTimeout(r, 700)); }
    }
    if (res.ok) return res.json();
    const info = await res.json().catch(() => ({}));
    const say = { 401: 'GitHub did not accept this access key. It may have expired. Sign in again with a new one.', 403: 'This access key is not allowed to do that. It needs “Contents: Read and write”.', 404: 'The website’s repository was not found, or this access key cannot open it.' }[res.status];
    const err = new SaveError(res.status === 403 && /rate limit/i.test(info.message || '') ? 'GitHub is busy. Wait a few minutes and try again.' : say || `GitHub returned an error (${res.status}). Try again.`);
    err.status = res.status; throw err;
  }

  async signIn() {
    const r = await this.api('');
    if (!r.permissions?.push) throw new SaveError('This access key can read the website but cannot change it. It needs “Contents: Read and write”.');
  }
  async head() { return (await this.api(`/git/ref/heads/${this.branch}`)).object.sha; }
  async load(ref) {
    ref ||= await this.head();
    const parts = await Promise.all(FILES.map((f) => this.api(`/contents/data/${f}.json?ref=${ref}`, { raw: true })));
    return Object.fromEntries(FILES.map((f, i) => [f, parts[i]]));
  }

  /** Applies `edit` to the newest data and saves everything as one commit. Runs again if another device saved first. */
  async save(message, edit, uploads = []) {
    const blobs = await Promise.all(uploads.map(async (f) => ({ path: f.path, mode: '100644', type: 'blob', sha: (await this.api('/git/blobs', { method: 'POST', body: { content: f.base64, encoding: 'base64' } })).sha })));
    for (let attempt = 1; ; attempt++) {
      const parent = await this.head(), data = await this.load(parent);
      const before = Object.fromEntries(FILES.map((f) => [f, JSON.stringify(data[f])])), had = imagesIn(data);
      edit(data);
      const tree = [...blobs, ...FILES.filter((f) => JSON.stringify(data[f]) !== before[f]).map((f) => ({ path: `data/${f}.json`, mode: '100644', type: 'blob', content: JSON.stringify(data[f], null, 2) + '\n' }))];
      if (!tree.length) return { data, sha: parent };
      const base = (await this.api(`/git/commits/${parent}`)).tree.sha, keep = imagesIn(data), gone = [...had].filter((p) => !keep.has(p)).flatMap((p) => [p, thumbOf(p)]);
      if (gone.length) { const all = new Set((await this.api(`/git/trees/${base}?recursive=1`)).tree.map((t) => t.path)); tree.push(...gone.filter((p) => all.has(p)).map((path) => ({ path, mode: '100644', type: 'blob', sha: null }))); }
      const next = await this.api('/git/trees', { method: 'POST', body: { base_tree: base, tree } });
      const commit = await this.api('/git/commits', { method: 'POST', body: { message, tree: next.sha, parents: [parent] } });
      try { await this.api(`/git/refs/heads/${this.branch}`, { method: 'PATCH', body: { sha: commit.sha } }); return { data, sha: commit.sha }; }
      catch (e) { if (![409, 422].includes(e.status) || attempt >= 4) throw e; }
    }
  }

  /** 'live' | 'failed' | 'waiting' | 'unknown' */
  async published(sha) {
    try { const { workflow_runs: [run] } = await this.api(`/actions/runs?head_sha=${sha}`); return run?.status !== 'completed' ? 'waiting' : run.conclusion === 'success' ? 'live' : run.conclusion === 'cancelled' ? 'unknown' : 'failed'; }
    catch { return 'unknown'; }
  }
  imageUrl(path) { return `https://raw.githubusercontent.com/${this.owner}/${this.repo}/${this.branch}/${path}`; }
}

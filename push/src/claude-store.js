// Speicher für die Claude Verbindung: eine Kopie der Trainingsdaten und die Planvorschläge.
// Es gibt genau einen Speicher. Der erste Schlüssel belegt ihn, alle anderen werden abgewiesen.

import { DurableObject } from 'cloudflare:workers';

const MAX_OPEN = 5;
const KEEP = 20;

export async function hashKey(key) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Schlüssel der App: tr_ und 43 Zeichen (32 zufällige Bytes)
export function bearer(req) {
  const m = /^Bearer (tr_[A-Za-z0-9_-]{43})$/.exec(req.headers.get('Authorization') ?? '');
  return m?.[1] ?? null;
}

export class ClaudeStore extends DurableObject {
  async allowed(hash) {
    return (await this.ctx.storage.get('owner')) === hash;
  }

  // Daten ablegen und offene Vorschläge zurückgeben. null: falscher Schlüssel, gone: Speicher ist leer.
  // Nur eine ausdrückliche Kopplung (claim) belegt den leeren Speicher, kein verspäteter Abgleich.
  async sync(hash, snapshot, claim = false) {
    const owner = await this.ctx.storage.get('owner');
    if (!owner && !claim) return { gone: true };
    if (owner && owner !== hash) return null;
    await this.ctx.storage.put({ owner: hash, ...(snapshot ? { snapshot: JSON.stringify(snapshot), syncedAt: Date.now() } : {}) });
    return { proposals: (await this.proposals()).filter((p) => p.status === 'offen'), hasData: !!(await this.ctx.storage.get('syncedAt')) };
  }

  async read(hash) {
    if (!(await this.allowed(hash))) return null;
    const raw = await this.ctx.storage.get('snapshot');
    return { snapshot: raw ? JSON.parse(raw) : null, syncedAt: (await this.ctx.storage.get('syncedAt')) ?? null, proposals: await this.proposals() };
  }

  async proposals() {
    return (await this.ctx.storage.get('proposals')) ?? [];
  }

  async propose(hash, plan) {
    if (!(await this.allowed(hash))) return null;
    const list = await this.proposals();
    if (list.filter((p) => p.status === 'offen').length >= MAX_OPEN) return { full: true };
    const p = { id: crypto.randomUUID(), createdAt: Date.now(), status: 'offen', plan };
    // Erledigte Vorschläge zuerst entfernen, offene nie
    const done = list.filter((x) => x.status !== 'offen').slice(-(KEEP - MAX_OPEN));
    await this.ctx.storage.put('proposals', [...done, ...list.filter((x) => x.status === 'offen'), p]);
    return { id: p.id };
  }

  async answer(hash, id, status) {
    const owner = await this.ctx.storage.get('owner');
    if (!owner) return { gone: true };
    if (owner !== hash) return null;
    const list = await this.proposals();
    const p = list.find((x) => x.id === id);
    if (p?.status === 'offen') {
      p.status = status;
      await this.ctx.storage.put('proposals', list);
    }
    return { ok: true };
  }

  async remove(hash) {
    const owner = await this.ctx.storage.get('owner');
    if (owner && owner !== hash) return false;
    await this.ctx.storage.deleteAll();
    return true;
  }
}

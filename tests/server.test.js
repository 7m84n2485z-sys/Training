// Prüft den ganzen Server im lokalen Cloudflare Betrieb (wrangler dev), so wie Claude und die App ihn ansprechen.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 8791;
const BASE = `http://127.0.0.1:${PORT}`;
const KEY = 'tr_' + 'a'.repeat(43);
const OTHER = 'tr_' + 'b'.repeat(43);
const dir = mkdtempSync(join(tmpdir(), 'training-test-'));
let proc;

before(async () => {
  proc = spawn('npx', ['wrangler', 'dev', '--port', String(PORT), '--ip', '127.0.0.1', '--persist-to', dir], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 120; i++) {
    try { if ((await fetch(BASE + '/index.html')).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Server startet nicht');
});
after(() => {
  try { process.kill(-proc.pid); } catch {}
  rmSync(dir, { recursive: true, force: true });
});

const api = (path, body, key = KEY, origin = BASE) =>
  fetch(`${BASE}/api/claude/${path}`, { method: 'POST', headers: { Origin: origin, ...(key ? { Authorization: `Bearer ${key}` } : {}) }, body: JSON.stringify(body) });

let id = 0;
async function rpc(method, params = {}, { key = KEY, headers = {} } = {}) {
  const res = await fetch(BASE + '/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...(key ? { Authorization: `Bearer ${key}` } : {}), ...headers },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
  });
  const text = await res.text();
  const line = text.split('\n').find((l) => l.startsWith('data: {'));
  let body = null;
  try { body = JSON.parse(line ? line.slice(6) : text); } catch {}
  return { status: res.status, body };
}
const call = async (name, args = {}) => {
  const r = (await rpc('tools/call', { name, arguments: args }, { headers: { 'MCP-Protocol-Version': '2025-06-18' } })).body;
  return r.result ?? r;
};
const data = {
  exercises: [{ id: 'beinpresse', name: 'Beinpresse', muscle: 'beine', secondary: [], step: 2.5 }],
  plans: [{ id: 'p', name: 'Alt', days: [] }],
  activePlanId: 'p',
  workouts: [{ title: 'A', startedAt: Date.now(), entries: [{ exerciseId: 'beinpresse', sets: [{ weight: 97.5, reps: 10, done: true }] }] }],
};
const plan = (uebungId = 'beinpresse') => ({ name: 'Neu', tage: [{ name: 'A', proWoche: 2, uebungen: [{ uebungId, saetze: 3, wdhVon: 8, wdhBis: 12 }] }] });

test('vor der Kopplung ist alles gesperrt', async () => {
  assert.equal((await rpc('tools/list')).status, 401);
  assert.equal((await rpc('tools/list', {}, { key: null })).status, 401);
});
test('App koppelt sich, fremde Schlüssel und Seiten werden abgewiesen', async () => {
  assert.equal((await api('sync', { data }, null)).status, 401);
  assert.equal((await api('sync', { data }, KEY, 'https://boese.example')).status, 403);
  assert.equal((await api('sync', { data: { workouts: 1 } })).status, 400);
  assert.equal((await api('sync', { data })).status, 410);
  assert.deepEqual(await (await api('sync', { data, claim: true })).json(), { proposals: [], hasData: true });
  assert.equal((await api('sync', { data, claim: true })).status, 200);
  assert.equal((await api('sync', { data, claim: true }, OTHER)).status, 403);
  assert.equal((await api('remove', {}, OTHER)).status, 403);
  assert.equal((await rpc('tools/list', {}, { key: OTHER })).status, 401);
  assert.equal((await rpc('tools/list', {}, { headers: { Origin: 'https://boese.example' } })).status, 403);
  assert.equal((await api('sync', { x: 'x'.repeat(2_000_000) })).status, 413);
});
test('Claude verbindet sich mit altem und neuem Protokoll', async () => {
  const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.equal(init.body.result.serverInfo.name, 'training');
  const v = '2026-07-28';
  const _meta = { 'io.modelcontextprotocol/protocolVersion': v, 'io.modelcontextprotocol/clientInfo': { name: 't', version: '1' }, 'io.modelcontextprotocol/clientCapabilities': {} };
  const neu = await rpc('tools/list', { _meta }, { headers: { 'MCP-Protocol-Version': v, 'Mcp-Method': 'tools/list' } });
  assert.deepEqual(neu.body.result.tools.map((t) => t.name).sort(), ['plan_vorschlagen', 'trainings_lesen', 'trainingsstand_lesen', 'uebungen_lesen']);
  assert.ok(neu.body.result.tools.every((t) => t.annotations.destructiveHint === false));
});
test('Claude liest den Fortschritt', async () => {
  const o = JSON.parse((await call('trainingsstand_lesen')).content[0].text);
  assert.equal(o.uebungen[0].letztesGewichtKg, 97.5);
  assert.equal(JSON.parse((await call('trainings_lesen')).content[0].text).trainings.length, 1);
  assert.equal(JSON.parse((await call('uebungen_lesen')).content[0].text)[0].uebungId, 'beinpresse');
});
test('Planvorschlag: unbekannte Übung abgelehnt, gültiger kommt genau einmal an', async () => {
  const bad = await call('plan_vorschlagen', plan('quatsch'));
  assert.equal(bad.isError, true);
  assert.match(bad.content[0].text, /quatsch/);
  const broken = await call('plan_vorschlagen', { name: 'x', tage: [] });
  assert.ok(broken.isError || broken.error);
  assert.ok(!(await call('plan_vorschlagen', plan())).isError);
  const open = (await (await api('sync', {})).json()).proposals;
  assert.equal(open.length, 1);
  assert.equal(open[0].plan.days[0].items[0].weight, null);
  assert.equal((await api('answer', { id: open[0].id, status: 'angenommen' })).status, 200);
  assert.equal((await (await api('sync', {})).json()).proposals.length, 0);
  assert.equal(JSON.parse((await call('trainingsstand_lesen')).content[0].text).planvorschlaege[0].status, 'angenommen');
});
test('höchstens 5 offene Vorschläge', async () => {
  for (let i = 0; i < 5; i++) assert.ok(!(await call('plan_vorschlagen', plan())).isError);
  assert.equal((await call('plan_vorschlagen', plan())).isError, true);
});
test('Ausschalten löscht alles', async () => {
  assert.equal((await api('remove', {})).status, 200);
  assert.equal((await rpc('tools/list')).status, 401);
  // Ein verspäteter Abgleich darf den leeren Speicher nicht wieder belegen
  assert.equal((await api('sync', { data })).status, 410);
  assert.equal((await api('answer', { id: 'x', status: 'angenommen' })).status, 410);
  assert.equal((await api('sync', { data, claim: true }, OTHER)).status, 200);
});
test('Quelltext und Tests werden nicht ausgeliefert', async () => {
  for (const p of ['/push/src/index.js', '/tests/server.test.js', '/package.json', '/node_modules/zod/package.json', '/wrangler.toml']) assert.equal((await fetch(BASE + p)).status, 404, p);
  assert.equal((await fetch(BASE + '/api/schedule', { method: 'POST', headers: { Origin: BASE }, body: '{}' })).status, 400);
});

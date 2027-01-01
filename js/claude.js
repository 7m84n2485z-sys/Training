// Verbindung zu Claude: überträgt eine Kopie der Trainingsdaten an den eigenen Server
// und holt Planvorschläge ab. Ohne Internet passiert nichts, der nächste Abgleich holt alles nach.

import { state, flush, uid, exercise, onFlush } from './store.js';
import { history } from './logic.js';
import { isOldHome } from './reminder.js';

export const claudeSupported = !isOldHome && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
export const MCP_URL = `${location.origin}/mcp`;

// settings.claude: { key, lastSync, sent, proposals: [], answers: [] }
const conn = () => state.settings?.claude ?? null;
export const claudeEnabled = () => !!conn();
export const claudeInfo = () => conn();

let onChange = () => {};
export const onClaudeChange = (fn) => (onChange = fn);

function newKey() {
  const b = crypto.getRandomValues(new Uint8Array(32));
  return 'tr_' + btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function post(path, body, key = conn()?.key) {
  const text = JSON.stringify(body);
  // keepalive überlebt das Schließen der App, erlaubt aber höchstens 64 KB
  return fetch(`/api/claude/${path}`, { method: 'POST', keepalive: text.length < 50000, headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'text/plain;charset=UTF-8' }, body: text });
}

const snapshot = () => ({ exercises: state.exercises, plans: state.plans, activePlanId: state.activePlanId, workouts: state.workouts });

// Kurzer Fingerabdruck, damit nur Änderungen übertragen werden
function print(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${text.length}-${h}`;
}

let running = null;
let again = false;
let closing = false;

// Immer nur ein Abgleich gleichzeitig, Antworten gehen vor dem Abholen raus
export function syncClaude() {
  if (!conn() || closing) return Promise.resolve(false);
  if (running) {
    again = true;
    return running;
  }
  running = run()
    .catch((e) => {
      console.warn('Claude Abgleich', e);
      return false;
    })
    .finally(() => {
      running = null;
      if (again) {
        again = false;
        syncClaude();
      }
    });
  return running;
}

// Der Server hat keine Kopie mehr (Ausschalten kam an, die Antwort ging verloren)
function forget() {
  state.settings.claude = null;
  flush();
  onChange(0);
  return false;
}

async function run(retry = true) {
  const c = conn();
  for (const a of [...c.answers]) {
    const res = await post('answer', a);
    if (res.status === 410) return forget();
    if (!res.ok) throw new Error(`Antwort ${res.status}`);
    c.answers = c.answers.filter((x) => x !== a);
  }
  const data = snapshot();
  const sent = print(JSON.stringify(data));
  const res = await post('sync', sent === c.sent ? {} : { data });
  if (res.status === 410) return forget();
  if (!res.ok) throw new Error(`Server antwortet ${res.status}`);
  const out = await res.json();
  if (conn() !== c) return false;
  if (!out.hasData && retry) {
    c.sent = null;
    return run(false);
  }
  c.sent = sent;
  c.lastSync = Date.now();
  // Während der Abfrage beantwortete Vorschläge nicht wieder anzeigen
  const open = out.proposals.filter((p) => !c.answers.some((a) => a.id === p.id));
  const fresh = open.filter((p) => !c.proposals.some((x) => x.id === p.id)).length;
  c.proposals = open;
  flush();
  onChange(fresh);
  return true;
}

export async function enableClaude() {
  // Schlüssel vor der Anfrage sichern: geht die Antwort verloren, nutzt der nächste Versuch denselben
  const key = (state.settings.claudePending ??= newKey());
  flush();
  const data = snapshot();
  const res = await post('sync', { data, claim: true }, key).catch(() => null);
  if (!res) throw new Error('Keine Antwort vom Server. Bitte noch einmal versuchen.');
  if (res.status === 403) throw new Error('Der Server ist schon mit einem anderen Gerät verbunden.');
  if (!res.ok) throw new Error('Der Server hat nicht geantwortet.');
  state.settings.claude = { key, lastSync: Date.now(), sent: print(JSON.stringify(data)), proposals: [], answers: [] };
  state.settings.claudePending = null;
  flush();
}

// Erst die Kopie löschen, dann den Schlüssel vergessen. Sonst bliebe die Kopie unerreichbar liegen.
export async function disableClaude() {
  // Während des Ausschaltens startet kein neuer Abgleich
  closing = true;
  again = false;
  clearTimeout(timer);
  try {
    await running;
    if (conn()) await removeCopy();
  } finally {
    closing = false;
  }
}

async function removeCopy() {
  const res = await post('remove', {}).catch(() => null);
  // 403: der Speicher gehört inzwischen einem anderen Gerät, hier gibt es nichts mehr zu löschen
  if (!res?.ok && res?.status !== 403) throw new Error('Die Kopie konnte nicht gelöscht werden. Bitte mit Internet noch einmal versuchen.');
  state.settings.claude = null;
  flush();
  onChange(0);
}

export const proposals = () => conn()?.proposals ?? [];

function answer(id, status) {
  const c = conn();
  c.proposals = c.proposals.filter((p) => p.id !== id);
  c.answers.push({ id, status });
  flush();
  onChange(0);
  syncClaude();
}

// Legt einen zusätzlichen Plan an, bestehende Pläne bleiben unverändert
export function acceptProposal(id) {
  const p = proposals().find((x) => x.id === id);
  if (!p) return null;
  const plan = {
    id: 'p_' + uid(),
    name: p.plan.name,
    days: p.plan.days.map((d) => ({
      id: 'd_' + uid(),
      name: d.name,
      perWeek: d.perWeek,
      items: d.items.filter((i) => exercise(i.exerciseId)).map((i) => ({
        id: uid(),
        exerciseId: i.exerciseId,
        sets: i.sets,
        repMin: i.repMin,
        repMax: i.repMax,
        weight: i.weight ?? history(i.exerciseId).at(-1)?.stats.topWeight ?? 0,
        // Nur ein ausdrücklich genanntes Gewicht geht im Training vor der Empfehlung
        updatedAt: i.weight == null ? 0 : Date.now(),
      })),
    })),
  };
  state.plans.push(plan);
  if (!state.plans.some((x) => x.id === state.activePlanId)) state.activePlanId = plan.id;
  answer(id, 'angenommen');
  return plan;
}

export const rejectProposal = (id) => answer(id, 'abgelehnt');

let timer = null;
export function startClaude() {
  onFlush(() => {
    if (!conn()) return;
    clearTimeout(timer);
    // Während des Trainings ändert sich an den übertragenen Daten nichts
    timer = setTimeout(() => print(JSON.stringify(snapshot())) !== conn()?.sent && syncClaude(), 1500);
  });
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && syncClaude());
  addEventListener('online', () => syncClaude());
  syncClaude();
}

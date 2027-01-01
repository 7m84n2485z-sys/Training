// Datenhaltung: alles liegt als JSON im localStorage des iPhones.

const KEY = 'training.v1';
const VERSION = 1;

export const MUSCLES = [
  { id: 'brust', name: 'Brust', min: 10, max: 20 },
  { id: 'ruecken', name: 'Rücken', min: 10, max: 20 },
  { id: 'schultern', name: 'Schultern', min: 8, max: 20 },
  { id: 'beine', name: 'Beine', min: 10, max: 20 },
  { id: 'bizeps', name: 'Bizeps', min: 6, max: 16 },
  { id: 'trizeps', name: 'Trizeps', min: 6, max: 16 },
  { id: 'bauch', name: 'Bauch', min: 4, max: 16, optional: true },
  { id: 'unterer_ruecken', name: 'Unterer Rücken', min: 4, max: 12, optional: true },
  { id: 'waden', name: 'Waden', min: 4, max: 16, optional: true },
];

export const muscleName = (id) => MUSCLES.find((m) => m.id === id)?.name ?? 'Sonstige';

// [id, Name, Muskelgruppe, Nebenmuskeln]
const DEFAULT_EXERCISES = [
  ['brustpresse', 'Brustpresse', 'brust', ['trizeps', 'schultern']],
  ['butterfly', 'Butterfly', 'brust', []],
  ['bankdruecken', 'Bankdrücken', 'brust', ['trizeps', 'schultern']],
  ['schraegbank_kh', 'Schrägbankdrücken Kurzhantel', 'brust', ['schultern', 'trizeps']],
  ['kabel_crossover', 'Kabelzug Crossover', 'brust', []],
  ['latzug', 'Latzug', 'ruecken', ['bizeps']],
  ['rudern_maschine', 'Rudern Maschine', 'ruecken', ['bizeps']],
  ['rudern_kabel', 'Rudern Kabelzug sitzend', 'ruecken', ['bizeps']],
  ['klimmzuege', 'Klimmzüge', 'ruecken', ['bizeps']],
  ['kh_rudern', 'Kurzhantelrudern einarmig', 'ruecken', ['bizeps']],
  ['pullover', 'Pullover Maschine', 'ruecken', []],
  ['schulterpresse', 'Schulterpresse', 'schultern', ['trizeps']],
  ['seitheben_kh', 'Seitheben Kurzhantel', 'schultern', []],
  ['seitheben_maschine', 'Seitheben Maschine', 'schultern', []],
  ['reverse_butterfly', 'Reverse Butterfly', 'schultern', ['ruecken']],
  ['face_pulls', 'Face Pulls', 'schultern', ['ruecken']],
  ['beinpresse', 'Beinpresse', 'beine', []],
  ['beinstrecker', 'Beinstrecker', 'beine', []],
  ['beinbeuger', 'Beinbeuger', 'beine', []],
  ['kniebeuge', 'Kniebeuge', 'beine', ['unterer_ruecken']],
  ['ausfallschritte', 'Ausfallschritte', 'beine', []],
  ['hip_thrust', 'Hip Thrust', 'beine', []],
  ['abduktor', 'Abduktorenmaschine', 'beine', []],
  ['adduktor', 'Adduktorenmaschine', 'beine', []],
  ['rum_kreuzheben', 'Rumänisches Kreuzheben', 'beine', ['unterer_ruecken']],
  ['wadenheben', 'Wadenheben', 'waden', []],
  ['bizepscurl_maschine', 'Bizepscurl Maschine', 'bizeps', []],
  ['bizepscurl_kh', 'Bizepscurl Kurzhantel', 'bizeps', []],
  ['hammercurl', 'Hammercurl', 'bizeps', []],
  ['bizepscurl_kabel', 'Bizepscurl Kabel', 'bizeps', []],
  ['dips', 'Dips', 'trizeps', ['brust', 'schultern']],
  ['trizeps_maschine', 'Trizepsdrücken Maschine', 'trizeps', []],
  ['trizeps_kabel', 'Trizepsdrücken Kabel', 'trizeps', []],
  ['french_press', 'French Press', 'trizeps', []],
  ['crunches', 'Crunches', 'bauch', []],
  ['bauchmaschine', 'Bauchmaschine', 'bauch', []],
  ['beinheben', 'Beinheben hängend', 'bauch', []],
  ['kabelcrunch', 'Kabelcrunch', 'bauch', []],
  ['hyperextension', 'Hyperextension', 'unterer_ruecken', ['beine']],
  ['rueckenstrecker', 'Rückenstrecker Maschine', 'unterer_ruecken', []],
  ['schraegbrustpresse', 'Schrägbrustpresse Maschine', 'brust', ['schultern', 'trizeps']],
  ['latzug_eng', 'Latzug enger Griff', 'ruecken', ['bizeps']],
  ['schulterdruecken_kh', 'Schulterdrücken Kurzhantel', 'schultern', ['trizeps']],
  ['seitheben_kabel', 'Seitheben Kabel', 'schultern', []],
  ['hackenschmidt', 'Hackenschmidt Kniebeuge', 'beine', []],
  ['multipresse_kniebeuge', 'Multipresse Kniebeuge', 'beine', []],
  ['beinbeuger_liegend', 'Beinbeuger liegend', 'beine', []],
  ['gesaessmaschine', 'Gesäßmaschine', 'beine', []],
  ['wadenheben_sitzend', 'Wadenheben sitzend', 'waden', []],
  ['rumpfrotation', 'Rumpfrotation Maschine', 'bauch', []],
];

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const toExercise = ([id, name, muscle, secondary]) => ({ id, name, muscle, secondary, step: 2.5, custom: false });

export const defaultExercises = DEFAULT_EXERCISES.map(toExercise);

// Neue Übungen der App in vorhandene Daten nachtragen. Gleichnamige eigene Übungen bleiben allein stehen.
function addMissing(data) {
  if (!Array.isArray(data.exercises)) data.exercises = [];
  const ids = new Set(data.exercises.map((e) => e.id));
  const names = new Set(data.exercises.map((e) => String(e.name).trim().toLowerCase()));
  for (const e of defaultExercises) {
    if (!ids.has(e.id) && !names.has(e.name.toLowerCase())) data.exercises.push({ ...e, secondary: [...e.secondary] });
  }
}

// Eigene Übungen, die es auch vorgefertigt gibt: [alte Kennung, ursprünglicher Name, neue Kennung]
const DUPLICATES = [
  ['u_pulldown', 'pulldown', 'latzug'],
  ['u_fly', 'fly', 'butterfly'],
  ['u_rudern', 'rudern', 'rudern_maschine'],
  ['u_abdominal', 'abdominal', 'bauchmaschine'],
  ['u_hyper', 'hyper extension', 'hyperextension'],
  ['u_bizeps', 'bizeps', 'bizepscurl_maschine'],
  ['u_trizeps', 'trizeps', 'trizeps_maschine'],
];

const clash = (list, to) => list.some((x) => x.exerciseId === to);

// Einträge umhängen. Stehen danach zwei Einträge derselben Übung in einer Liste, führt join sie zusammen.
function rename(list, from, to, join) {
  if (!Array.isArray(list)) return list;
  const both = clash(list, from) && clash(list, to);
  for (const x of list) if (x.exerciseId === from) x.exerciseId = to;
  if (!both) return list;
  const first = list.find((x) => x.exerciseId === to);
  return list.filter((x) => {
    if (x === first || x.exerciseId !== to) return true;
    join(first, x);
    return false;
  });
}

const joinSets = (a, b) => (a.sets = [...(a.sets ?? []), ...(b.sets ?? [])]);
const plain = (name) => String(name).trim().toLowerCase();
function joinItems(a, b) {
  const { id, sets } = a;
  if ((b.updatedAt ?? 0) > (a.updatedAt ?? 0)) Object.assign(a, b, { id });
  a.sets = (Number(sets) || 0) + (Number(b.sets) || 0) || 3;
}

// Doppelte eigene Übungen mit der vorgefertigten zusammenlegen: Verlauf, Pläne, laufendes Training, Gewichtsschritt.
// Ist eine der beiden umbenannt, bleiben beide stehen, sie können ein anderes Gerät meinen. Liefert die Zahl der Zusammenlegungen.
export function mergeDuplicates(data) {
  let n = 0;
  const moved = new Map();
  for (const [from, name, to] of DUPLICATES) {
    const old = data.exercises?.find((e) => e.id === from);
    const d = defaultExercises.find((e) => e.id === to);
    let target = data.exercises?.find((e) => e.id === to);
    if (!old || plain(old.name) !== name || (target && plain(target.name) !== plain(d.name))) continue;
    if (!target) {
      target = { ...d, secondary: [...d.secondary] };
      data.exercises.push(target);
    }
    if (old.step > 0 && (old.step !== 2.5 || !(target.step > 0))) target.step = old.step;
    for (const p of data.plans ?? []) for (const t of p.days ?? []) {
      t.items = rename(t.items, from, to, (a, b) => {
        moved.set(b.id, a.id);
        joinItems(a, b);
      });
    }
    for (const w of data.workouts ?? []) w.entries = rename(w.entries, from, to, joinSets);
    if (data.active) data.active.entries = rename(data.active.entries, from, to, joinSets);
    data.exercises = data.exercises.filter((e) => e !== old);
    n++;
  }
  // Das laufende Training zeigt sonst auf einen weggefallenen Planeintrag
  for (const en of data.active?.entries ?? []) if (moved.has(en.itemId)) en.itemId = moved.get(en.itemId);
  return n;
}

// Stand vor der Zusammenlegung, in den Einstellungen als Datei abrufbar
const BEFORE = 'training.v1.vorher';
export const beforeMerge = () => localStorage.getItem(BEFORE);

let merged = false;

// Erst sichern, dann umstellen. Ohne Sicherung bleibt alles, wie es ist.
function mergeSafely(data, raw) {
  try {
    const copy = JSON.parse(raw);
    if (!mergeDuplicates(copy)) return data;
    if (!beforeMerge()) localStorage.setItem(BEFORE, raw);
    merged = true;
    return copy;
  } catch (e) {
    console.error('Zusammenlegen fehlgeschlagen', e);
    return data;
  }
}

// Erster Start: Übungsliste und ein leerer Plan. Eigene Daten kommen per Sicherungsdatei.
function seed() {
  const plan = { id: 'p_start', name: 'Mein Plan', days: [{ id: 'd_start', name: 'Ganzkörper', perWeek: 2, items: [] }] };
  return {
    version: VERSION,
    exercises: DEFAULT_EXERCISES.map(toExercise),
    plans: [plan],
    activePlanId: plan.id,
    workouts: [],
    active: null,
    settings: { lastBackup: null },
  };
}

function load() {
  const raw = localStorage.getItem(KEY);
  try {
    if (raw) {
      let data = JSON.parse(raw);
      if (data && data.version === VERSION) {
        data = mergeSafely(data, raw);
        data.settings ??= { lastBackup: null };
        addMissing(data);
        return data;
      }
    }
  } catch (e) {
    console.error('Laden fehlgeschlagen', e);
  }
  // Unlesbare Daten aufheben, bevor der leere Startstand sie überschreibt
  try {
    if (raw) localStorage.setItem('training.v1.unlesbar', raw);
  } catch (e) {
    console.error('Aufheben fehlgeschlagen', e);
  }
  return seed();
}

export const state = load();

// Wird nach jedem Speichern aufgerufen (Abgleich mit Claude)
let flushed = () => {};
export const onFlush = (fn) => (flushed = fn);

let timer = null;
export function save() {
  clearTimeout(timer);
  timer = setTimeout(flush, 250);
}
export function flush() {
  clearTimeout(timer);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Speichern fehlgeschlagen', e);
  }
  flushed();
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());

// Beim ersten Start sofort sichern, damit Startdaten erhalten bleiben
// und eine Zusammenlegung nicht bei jedem Start neu läuft
if (!localStorage.getItem(KEY) || merged) flush();

// Daten dauerhaft halten, soweit der Browser das erlaubt
navigator.storage?.persist?.().catch(() => {});

export function replaceAll(data) {
  if (!data || data.version !== VERSION || !Array.isArray(data.workouts) || !Array.isArray(data.plans)) {
    throw new Error('Die Datei ist keine gültige Sicherung dieser App.');
  }
  // Erst vollständig vorbereiten: ist die Datei beschädigt, bleibt der aktuelle Stand unangetastet
  const next = structuredClone(data);
  next.settings ??= { lastBackup: null };
  mergeDuplicates(next);
  addMissing(next);
  // Eine bestehende Claude Verbindung überlebt das Einspielen, eine aus der Datei wird nie eingeschaltet
  const { claude, claudePending } = state.settings;
  Object.assign(next.settings, { claude, claudePending });
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, next);
  flush();
}

export const exercise = (id) => state.exercises.find((e) => e.id === id);
export const plan = (id) => state.plans.find((p) => p.id === id);
export const activePlan = () => plan(state.activePlanId) ?? state.plans[0];
export const sortedWorkouts = () => [...state.workouts].sort((a, b) => a.startedAt - b.startedAt);

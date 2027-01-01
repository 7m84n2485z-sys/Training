import test from 'node:test';
import assert from 'node:assert/strict';

const key = 'training.v1';
const old = { version: 1, exercises: [{ id: 'beinpresse', name: 'Meine Presse', muscle: 'beine', secondary: [], step: 5 }, { id: 'x_1', name: 'seitheben kabel', muscle: 'schultern', secondary: [], step: 1, custom: true }], plans: [], activePlanId: null, workouts: [], active: null };
const mem = { 'training.v1': JSON.stringify(old) };
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => mem[k] ?? null, setItem: (k, v) => (mem[k] = v) } });
globalThis.addEventListener = () => {};
globalThis.document = { addEventListener() {} };
const S = await import('../js/store.js');

test('neue Übungen kommen in vorhandene Daten, bestehende bleiben unverändert', () => {
  const ids = S.state.exercises.map((e) => e.id);
  assert.ok(ids.includes('hackenschmidt'));
  assert.equal(ids.length, new Set(ids).size);
  assert.deepEqual(S.exercise('beinpresse'), old.exercises[0]);
  assert.ok(!ids.includes('seitheben_kabel'), 'gleichnamige eigene Übung nicht verdoppeln');
});
test('auch eine alte Sicherung bekommt die neuen Übungen', () => {
  S.replaceAll(structuredClone(old));
  assert.ok(S.exercise('rumpfrotation'));
  assert.equal(S.exercise('beinpresse').step, 5);
});

const set = (weight, reps) => ({ weight, reps, done: true });
const doubled = () => ({
  version: 1, activePlanId: 'p', settings: { lastBackup: 5 },
  exercises: [
    { id: 'u_pulldown', name: 'Pulldown', muscle: 'ruecken', secondary: [], step: 5, custom: true },
    { id: 'latzug', name: 'Latzug', muscle: 'ruecken', secondary: ['bizeps'], step: 2.5, custom: false },
    { id: 'u_fly', name: 'Fly', muscle: 'brust', secondary: [], step: 2.5, custom: true },
    { id: 'butterfly', name: 'Butterfly', muscle: 'brust', secondary: [], step: 1.25, custom: false },
    { id: 'u_bizeps', name: 'Bizeps Kabel', muscle: 'bizeps', secondary: [], step: 1, custom: true },
    { id: 'u_brustpresse_weiss', name: 'Brustpresse weiß', muscle: 'brust', secondary: [], step: 5, custom: true },
  ],
  plans: [{ id: 'p', name: 'A', days: [{ id: 'd', items: [
    { id: 'i1', exerciseId: 'u_pulldown', sets: 3, repMin: 8, repMax: 12, weight: 50, updatedAt: 1 },
    { id: 'i2', exerciseId: 'u_bizeps', sets: 2, repMin: 8, repMax: 12, weight: 20, updatedAt: 1 },
    { id: 'i3', exerciseId: 'latzug', sets: 2, repMin: 6, repMax: 10, weight: 55, updatedAt: 9 },
  ] }] }],
  workouts: [
    { id: 'w1', startedAt: 1, entries: [{ exerciseId: 'u_pulldown', sets: [set(50, 10)] }, { exerciseId: 'u_bizeps', sets: [set(20, 9)] }, { exerciseId: 'latzug', sets: [set(55, 8)] }] },
    { id: 'w2', startedAt: 2, entries: [{ exerciseId: 'u_fly', sets: [set(30, 12)] }] },
  ],
  active: { entries: [{ exerciseId: 'u_fly', itemId: null, sets: [{ weight: 30, reps: 10, done: false }] }] },
});

test('doppelte Übungen werden ohne Verlust zusammengelegt', () => {
  const d = doubled();
  assert.equal(S.mergeDuplicates(d), 2);
  const ids = d.exercises.map((e) => e.id);
  assert.ok(!ids.includes('u_pulldown') && !ids.includes('u_fly'));
  assert.ok(ids.includes('u_bizeps'), 'umbenannte Übung bleibt');
  assert.ok(ids.includes('u_brustpresse_weiss'));
  assert.equal(d.exercises.find((e) => e.id === 'latzug').step, 5);
  assert.equal(d.exercises.find((e) => e.id === 'butterfly').step, 1.25);
  const sum = (x) => x.workouts.flatMap((w) => w.entries.flatMap((e) => e.sets)).reduce((a, s) => a + s.weight * s.reps, 0);
  assert.equal(sum(d), sum(doubled()));
  assert.deepEqual(d.workouts[0].entries.map((e) => [e.exerciseId, e.sets.length]), [['latzug', 2], ['u_bizeps', 1]]);
  assert.deepEqual(d.plans[0].days[0].items.map((i) => [i.id, i.exerciseId, i.sets, i.weight]), [['i1', 'latzug', 5, 55], ['i2', 'u_bizeps', 2, 20]]);
  assert.equal(d.active.entries[0].exerciseId, 'butterfly');
  assert.equal(S.mergeDuplicates(d), 0, 'zweiter Lauf ändert nichts');
});
test('beim Start: erst Sicherung, dann Zusammenlegung, und ohne Sicherung keine Änderung', async () => {
  const raw = JSON.stringify(doubled());
  mem[key] = raw;
  const A = await import('../js/store.js?a');
  assert.equal(mem['training.v1.vorher'], raw);
  assert.ok(A.exercise('latzug') && !A.exercise('u_pulldown'));
  assert.ok(!JSON.parse(mem[key]).exercises.some((e) => e.id === 'u_pulldown'));
  delete mem['training.v1.vorher'];
  mem[key] = raw;
  const put = localStorage.setItem;
  const log = console.error;
  console.error = () => {};
  localStorage.setItem = (k, v) => { if (k !== key) throw new Error('voll'); put(k, v); };
  const B = await import('../js/store.js?b');
  localStorage.setItem = put;
  console.error = log;
  assert.ok(B.exercise('u_pulldown'));
});
test('beschädigte Sicherung lässt den aktuellen Stand unangetastet', () => {
  S.replaceAll(doubled());
  const before = JSON.stringify(S.state);
  const saved = mem[key];
  const bad = doubled();
  bad.exercises.unshift(null);
  assert.throws(() => S.replaceAll(bad));
  assert.equal(JSON.stringify(S.state), before);
  assert.equal(mem[key], saved);
});
test('umbenannte vorgefertigte Übung wird nicht vermischt', () => {
  const d = doubled();
  d.exercises[1].name = 'Latzug Gerät 7';
  S.mergeDuplicates(d);
  assert.ok(d.exercises.some((e) => e.id === 'u_pulldown'));
});
test('laufendes Training folgt dem zusammengelegten Planeintrag', () => {
  const d = doubled();
  d.active.entries = [{ exerciseId: 'latzug', itemId: 'i3', sets: [] }];
  S.mergeDuplicates(d);
  assert.equal(d.active.entries[0].itemId, 'i1');
});
test('unlesbare Daten werden aufgehoben', async () => {
  mem[key] = '{"version":1,"work';
  const log = console.error;
  console.error = () => {};
  await import('../js/store.js?c');
  console.error = log;
  assert.equal(mem['training.v1.unlesbar'], '{"version":1,"work');
});

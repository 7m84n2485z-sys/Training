import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSnapshot, overview, listWorkouts, checkPlan } from '../push/src/training-data.js';

const T = Date.parse('2027-01-05T17:00:00Z');
const DAY = 86400000;
const snap = () => ({
  exercises: [
    { id: 'beinpresse', name: 'Beinpresse', muscle: 'beine', secondary: [], step: 2.5 },
    { id: 'u_pulldown', name: 'Pulldown', muscle: 'ruecken', secondary: ['bizeps'], step: 2.5 },
  ],
  plans: [{ id: 'p1', name: 'Ganzkörper', days: [{ id: 'd1', name: 'A', perWeek: 2, items: [{ id: 'i1', exerciseId: 'beinpresse', sets: 3, repMin: 8, repMax: 12, weight: 100 }] }] }],
  activePlanId: 'p1',
  workouts: [
    { id: 'w2', title: 'A', startedAt: T, durationMin: 60, rpe: 7, entries: [{ exerciseId: 'beinpresse', sets: [{ weight: 100, reps: 10 }, { weight: 100, reps: 9 }] }] },
    { id: 'w1', title: 'A', startedAt: T - 7 * DAY, durationMin: 55, rpe: null, entries: [{ exerciseId: 'beinpresse', sets: [{ weight: 95, reps: 10 }] }, { exerciseId: 'u_pulldown', sets: [{ weight: 70, reps: 8 }] }] },
  ],
});
const plan = (over = {}) => ({ name: 'Neu', tage: [{ name: 'A', proWoche: 1, uebungen: [{ uebungId: 'beinpresse', saetze: 3, wdhVon: 8, wdhBis: 12, ...over }] }] });

test('cleanSnapshot behält nur Trainingsdaten', () => {
  const c = cleanSnapshot({ ...snap(), settings: { push: { endpoint: 'geheim' } }, active: { id: 'x' } });
  assert.deepEqual(Object.keys(c).sort(), ['activePlanId', 'exercises', 'plans', 'workouts']);
});
test('cleanSnapshot lehnt Unfug ab', () => {
  for (const bad of [null, {}, { workouts: {} }, { ...snap(), plans: 'x' }, { ...snap(), plans: [{ id: 'p' }] }, { ...snap(), workouts: [{ startedAt: 'x', entries: [] }] }, { ...snap(), workouts: [{ startedAt: T, entries: [{}] }] }]) assert.throws(() => cleanSnapshot(bad));
});
test('overview zeigt Plan, Entwicklung und Sätze', () => {
  const o = overview(snap(), T + DAY);
  assert.equal(o.trainingsGesamt, 2);
  assert.equal(o.plaene[0].aktiv, true);
  assert.equal(o.plaene[0].tage[0].uebungen[0].uebung, 'Beinpresse');
  const b = o.uebungen.find((u) => u.uebungId === 'beinpresse');
  assert.equal(b.letztesGewichtKg, 100);
  assert.deepEqual(b.letzteWiederholungen, [10, 9]);
  assert.equal(b.einheiten, 2);
  assert.equal(o.saetzeProWoche.beine, 0.8);
});
test('overview ohne Trainings', () => {
  const o = overview({ ...snap(), workouts: [] }, T);
  assert.equal(o.trainingsGesamt, 0);
  assert.deepEqual(o.uebungen, []);
});
test('listWorkouts neueste zuerst, mit Filter', () => {
  assert.deepEqual(listWorkouts(snap(), {}).trainings.map((w) => w.datum), ['2027-01-05', '2026-12-29']);
  assert.equal(listWorkouts(snap(), { anzahl: 1 }).trainings.length, 1);
  assert.equal(listWorkouts(snap(), { anzahl: 1 }).weitere, 1);
  assert.equal(listWorkouts(snap(), { uebungId: 'u_pulldown' }).trainings.length, 1);
  assert.equal(listWorkouts(snap(), { seit: '2027-01-01' }).trainings.length, 1);
});
test('checkPlan nimmt einen gültigen Plan an', () => {
  const p = checkPlan(plan({ gewichtKg: 102.5 }), snap().exercises);
  assert.deepEqual(p.days[0].items[0], { exerciseId: 'beinpresse', sets: 3, repMin: 8, repMax: 12, weight: 102.5 });
  assert.equal(checkPlan(plan(), snap().exercises).days[0].items[0].weight, null);
});
test('checkPlan nennt unbekannte Übungen und falsche Bereiche', () => {
  assert.throws(() => checkPlan(plan({ uebungId: 'gibtsnicht' }), snap().exercises), /gibtsnicht/);
  assert.throws(() => checkPlan(plan({ wdhVon: 12, wdhBis: 8 }), snap().exercises), /Wiederholungen/);
});

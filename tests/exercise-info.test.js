import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { infoKey, exerciseInfo } from '../js/exercise-info.js';

import { machineSvg, hasDrawing } from '../js/machines.js';

const src = readFileSync(new URL('../js/store.js', import.meta.url), 'utf8');
const defaults = [...src.matchAll(/^  \['(\w+)', '([^']+)', '\w+', \[/gm)].map(([, id, name]) => ({ id, name }));
const own = { u_brustpresse_weiss: 'Brustpresse weiß', u_brustpresse_schwarz: 'Brustpresse schwarz', u_pulldown: 'Pulldown', u_fly: 'Fly', u_rudern: 'Rudern', u_abdominal: 'Abdominal', u_hyper: 'Hyper Extension', u_bizeps: 'Bizeps', u_trizeps: 'Trizeps' };

test('jede vorgefertigte und jede eigene Übung hat eine vollständige Anleitung', () => {
  assert.equal(defaults.length, 50);
  for (const ex of [...defaults, ...Object.entries(own).map(([id, name]) => ({ id, name }))]) {
    const i = exerciseInfo(infoKey(ex, defaults));
    assert.ok(i, ex.id);
    assert.ok(i.look.length > 20 && i.setup.length >= 2 && i.steps.length >= 3 && i.errors.length >= 2, ex.id);
    assert.doesNotMatch(JSON.stringify(i), /[–—]/, ex.id);
  }
});
test('Zuordnung bleibt beim Umbenennen und greift bei neu angelegten Übungen über den Namen', () => {
  assert.equal(infoKey({ id: 'u_fly', name: 'Brustmaschine 3' }, defaults), 'butterfly');
  assert.equal(infoKey({ id: 'x_1', name: ' beinstrecker ' }, defaults), 'beinstrecker');
  assert.equal(infoKey({ id: 'x_2', name: 'Leg Press' }, defaults), 'beinpresse');
  assert.equal(infoKey({ id: 'x_3', name: 'Seilspringen' }, defaults), null);
  assert.equal(infoKey(undefined, defaults), null);
});
test('alle Programmdateien stehen in der Offline Liste', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['claude', 'info', 'exercise-info', 'machines']) assert.ok(sw.includes(`'js/${f}.js'`), f);
});
test('jede Übung hat eine gültige Zeichnung', () => {
  for (const ex of [...defaults, ...Object.entries(own).map(([id, name]) => ({ id, name }))]) {
    const key = infoKey(ex, defaults);
    assert.ok(hasDrawing(key), ex.id);
    assert.doesNotMatch(machineSvg(key, ex.id, ex.name), /NaN|undefined/, ex.id);
  }
});

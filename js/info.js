// Infoblatt zu einer Übung: Gerät erkennen, einstellen, richtig ausführen

import { exercise, muscleName, defaultExercises } from './store.js';
import { sheet, esc, icon } from './ui.js';
import { infoKey, exerciseInfo } from './exercise-info.js';
import { machineSvg } from './machines.js';

const keyOf = (id) => infoKey(exercise(id), defaultExercises);

// Ohne passende Anleitung gibt es auch keinen Knopf
export const infoButton = (id) =>
  keyOf(id) ? `<button class="icon-btn" data-act="exerciseInfo" data-ex="${esc(id)}" aria-label="Info zu ${esc(exercise(id).name)}">${icon.info}</button>` : '';

const list = (items, tag = 'ul') => `<${tag} class="info-list">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</${tag}>`;

export function openInfo(id) {
  const ex = exercise(id);
  const key = keyOf(id);
  const info = exerciseInfo(key);
  if (!info) return;
  const svg = machineSvg(key, id, esc(ex.name));
  const muscles = [muscleName(ex.muscle), ...(ex.secondary ?? []).map(muscleName)].join(', ');
  sheet(
    `<div class="sheet-head"><span class="sheet-head-gap"></span><h3>${esc(ex.name)}</h3><button class="btn-text strong" data-close>Fertig</button></div>
     ${svg ? `<div class="card machine-card">${svg}</div>` : ''}
     <div class="card"><div class="row-title">Daran erkennst du es</div><p class="info-text">${esc(info.look)}</p><p class="info-text muted">Trainiert: ${esc(muscles)}</p></div>
     <div class="card"><div class="row-title">Einstellen</div>${list(info.setup)}</div>
     <div class="card"><div class="row-title">Ausführung</div>${list(info.steps, 'ol')}</div>
     <div class="card"><div class="row-title">Häufige Fehler</div>${list(info.errors)}</div>
     <p class="footnote">Modelle unterscheiden sich je nach Hersteller. Bei Schmerzen abbrechen und die Einstellung im Studio zeigen lassen.</p>`,
    { tall: true },
  );
}

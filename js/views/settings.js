// Einstellungen: Sicherung, Wiederherstellung, Hinweise

import { state, flush, replaceAll, beforeMerge } from '../store.js';
import { sheet, esc, icon, fmtDateLong, confirmSheet, toast } from '../ui.js';
import { render } from '../app.js';
import { claudeSupported, claudeEnabled, claudeInfo, enableClaude, disableClaude, syncClaude, MCP_URL } from '../claude.js';
import { pushSupported, pushEnabled, isStandalone, enablePush, disablePush, sendTest, REMIND_MIN } from '../reminder.js';

const APP_VERSION = '1.2';

function reminderHtml() {
  if (!pushSupported()) return '<div class="card"><p class="muted">Erinnerungen sind auf diesem Gerät nicht verfügbar.</p></div>';
  if (!isStandalone()) return '<div class="card"><p class="muted">Erinnerungen funktionieren nur, wenn du Training vom Homescreen startest.</p></div>';
  return pushEnabled()
    ? `<div class="group">
        <div class="row static">${icon.check}<div class="row-main"><div>Erinnerung ist aktiv</div><div class="row-sub">Nach ${REMIND_MIN} Minuten ohne Eingabe</div></div></div>
        <button class="row" data-push-test>${icon.info}<div class="row-main"><div>Testnachricht senden</div><div class="row-sub">Kommt in wenigen Sekunden</div></div></button>
        <button class="row" data-push-off>${icon.close}<div class="row-main"><div>Erinnerung ausschalten</div></div></button>
      </div>`
    : `<div class="group">
        <button class="row" data-push-on>${icon.clock}<div class="row-main"><div>Erinnerung einschalten</div><div class="row-sub">Das iPhone fragt einmal nach der Erlaubnis für Mitteilungen</div></div></button>
      </div>`;
}

const syncText = () => {
  const t = claudeInfo()?.lastSync;
  return t ? `Zuletzt übertragen am ${new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}` : 'Noch nicht übertragen';
};

function claudeHtml() {
  if (!claudeSupported) return '<div class="card"><p class="muted">Die Verbindung ist auf dieser Adresse nicht verfügbar.</p></div>';
  return claudeEnabled()
    ? `<div class="group">
        <button class="row" data-claude-sync>${icon.check}<div class="row-main"><div>Verbindung ist aktiv</div><div class="row-sub">${esc(syncText())}</div></div></button>
        <button class="row" data-claude-url>${icon.copy}<div class="row-main"><div>Adresse kopieren</div><div class="row-sub">${esc(MCP_URL)}</div></div></button>
        <button class="row" data-claude-key>${icon.copy}<div class="row-main"><div>Schlüssel kopieren</div><div class="row-sub">Nur in Claude einfügen, niemandem schicken</div></div></button>
        <button class="row" data-claude-off>${icon.close}<div class="row-main"><div>Verbindung ausschalten</div><div class="row-sub">Löscht die Kopie auf dem Server, auch vor einem iPhone Wechsel nötig</div></div></button>
      </div>`
    : `<div class="group">
        <button class="row" data-claude-on>${icon.spark}<div class="row-main"><div>Mit Claude verbinden</div><div class="row-sub">Claude liest deinen Fortschritt und schlägt Pläne vor</div></div></button>
      </div>`;
}

async function claudeClick(e, box) {
  const b = e.target.closest('button');
  if (!b) return;
  try {
    if (b.matches('[data-claude-on]')) {
      const ok = await confirmSheet({ title: 'Mit Claude verbinden?', message: 'Eine Kopie deiner Pläne, Übungen und Trainings liegt dann auf deinem eigenen Server bei Cloudflare. Claude kann sie lesen und dir Pläne vorschlagen, aber nichts ändern.', confirm: 'Verbinden', destructive: false });
      if (!ok) return;
      await enableClaude();
      toast('Verbindung ist eingeschaltet');
    }
    if (b.matches('[data-claude-sync]')) toast((await syncClaude()) ? 'Daten sind aktuell' : 'Abgleich hat nicht geklappt');
    if (b.matches('[data-claude-url]')) { await navigator.clipboard.writeText(MCP_URL); toast('Adresse kopiert'); }
    if (b.matches('[data-claude-key]')) { await navigator.clipboard.writeText(claudeInfo().key); toast('Schlüssel kopiert'); }
    if (b.matches('[data-claude-off]')) {
      const ok = await confirmSheet({ title: 'Verbindung ausschalten?', message: 'Die Kopie auf dem Server wird gelöscht und der Schlüssel ungültig. Die Daten auf dem iPhone bleiben.', confirm: 'Ausschalten' });
      if (!ok) return;
      await disableClaude();
      toast('Verbindung ist ausgeschaltet');
    }
  } catch (err) {
    toast(err.message || 'Das hat nicht geklappt');
  }
  box.innerHTML = claudeHtml();
}

// Datei teilen oder laden. Der Claude Schlüssel bleibt auf dem Gerät und gehört nicht in die Datei.
async function shareData(data, name) {
  const { claude, claudePending, ...settings } = data.settings ?? {};
  const blob = new Blob([JSON.stringify({ ...data, settings }, null, 1)], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Training Sicherung' });
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }
    return true;
  } catch (e) {
    if (e.name !== 'AbortError') toast('Sicherung fehlgeschlagen');
    return false;
  }
}

export async function exportData() {
  flush();
  if (!(await shareData(state, `training-sicherung-${new Date().toISOString().slice(0, 10)}.json`))) return false;
  state.settings.lastBackup = Date.now();
  flush();
  return true;
}

function importData(file, close) {
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = JSON.parse(reader.result);
      const n = Array.isArray(data.workouts) ? data.workouts.length : 0;
      const ok = await confirmSheet({
        title: 'Sicherung wiederherstellen?',
        message: `Die Sicherung enthält ${n} Trainings. Alle aktuellen Daten auf diesem iPhone werden dadurch ersetzt.`,
        confirm: 'Ersetzen',
      });
      if (!ok) return;
      replaceAll(data);
      close();
      render();
      toast(`${n} ${n === 1 ? 'Training' : 'Trainings'} übernommen`);
    } catch (e) {
      toast(e.message || 'Datei konnte nicht gelesen werden');
    }
  };
  reader.readAsText(file);
}

function openSettings() {
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const last = state.settings?.lastBackup;
  const size = new Blob([localStorage.getItem('training.v1') || '']).size;
  sheet(
    `<div class="sheet-head"><span class="sheet-head-gap"></span><h3>Einstellungen</h3><button class="btn-text strong" data-close>Fertig</button></div>
     <h4 class="sheet-label">Erinnerung</h4>
     <div data-reminder>${reminderHtml()}</div>
     <p class="footnote">Hast du ${REMIND_MIN} Minuten nichts eingetragen, schickt die App eine Mitteilung. Reagierst du nicht, wird das Training 5 Minuten später automatisch gespeichert, mit der Dauer bis zu deiner letzten Eingabe.</p>
     <h4 class="sheet-label">Claude</h4>
     <div data-claude>${claudeHtml()}</div>
     <p class="footnote">So richtest du Claude ein: am Computer claude.ai/customize/connectors öffnen, einen eigenen Connector hinzufügen, Adresse und Schlüssel einfügen (Anmeldung per API Key als „Authorization: Bearer“). Danach im Projekt im Chat über das Plus einschalten.</p>
     <h4 class="sheet-label">Datensicherung</h4>
     <div class="group">
       <button class="row" data-export>${icon.share}<div class="row-main"><div>Daten sichern</div><div class="row-sub">${last ? 'Zuletzt am ' + esc(fmtDateLong(last)) : 'Noch nie gesichert'}</div></div></button>
       <label class="row">${icon.download}<div class="row-main"><div>Sicherung wiederherstellen</div><div class="row-sub">Datei auswählen</div></div><input type="file" accept="application/json,.json" data-import hidden></label>
       ${beforeMerge() ? `<button class="row" data-before>${icon.share}<div class="row-main"><div>Stand vor der Zusammenlegung</div><div class="row-sub">Datei von vor dem Zusammenlegen doppelter Übungen</div></div></button>` : ''}
     </div>
     <p class="footnote">Deine Daten liegen auf diesem iPhone${claudeEnabled() ? ', die Kopie für Claude ersetzt keine Sicherung' : ' und sonst nirgends'}. Sichere sie regelmäßig, am besten mit „In Dateien sichern“ in iCloud Drive. Wenn du die App vom Homescreen löschst, sind die Daten sonst weg.</p>
     ${standalone ? '' : `<h4 class="sheet-label">Auf den Homescreen</h4>
     <div class="card"><p>In Safari unten auf ${icon.share} „Teilen“ tippen, dann „Zum Home-Bildschirm“. Danach startet Training wie eine App im Vollbild und funktioniert auch ohne Internet.</p></div>`}
     <h4 class="sheet-label">Info</h4>
     <div class="group">
       <div class="row static"><div class="row-main">Trainings</div><span class="muted">${state.workouts.length}</span></div>
       <div class="row static"><div class="row-main">Pläne</div><span class="muted">${state.plans.length}</span></div>
       <div class="row static"><div class="row-main">Speicher</div><span class="muted">${Math.max(1, Math.round(size / 1024))} KB</span></div>
       <div class="row static"><div class="row-main">Version</div><span class="muted">${APP_VERSION}</span></div>
     </div>`,
    {
      tall: true,
      onMount: (el, close) => {
        el.querySelector('[data-export]').addEventListener('click', async () => {
          if (await exportData()) {
            el.querySelector('[data-export] .row-sub').textContent = 'Zuletzt am ' + fmtDateLong(Date.now());
          }
        });
        el.querySelector('[data-before]')?.addEventListener('click', () => shareData(JSON.parse(beforeMerge()), 'training-vor-zusammenlegung.json'));
        const cbox = el.querySelector('[data-claude]');
        cbox.addEventListener('click', (e) => claudeClick(e, cbox));
        const box = el.querySelector('[data-reminder]');
        box.addEventListener('click', async (e) => {
          const b = e.target.closest('[data-push-on],[data-push-off],[data-push-test]');
          if (!b) return;
          try {
            if (b.matches('[data-push-on]')) { await enablePush(); toast('Erinnerung ist eingeschaltet'); }
            if (b.matches('[data-push-off]')) { await disablePush(); toast('Erinnerung ist ausgeschaltet'); }
            if (b.matches('[data-push-test]')) { await sendTest(); toast('Testnachricht ist unterwegs'); }
          } catch (err) {
            toast(err.message || 'Das hat nicht geklappt');
          }
          box.innerHTML = reminderHtml();
        });
        el.querySelector('[data-import]').addEventListener('change', (e) => {
          const f = e.target.files[0];
          if (f) importData(f, close);
          e.target.value = '';
        });
      },
    },
  );
}

export const actions = { openSettings };

// Trainingsdaten prüfen und für Claude aufbereiten. Reine Funktionen, ohne Speicher und Netz.

const DAY = 86400000;
const dateFmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' });
const day = (t) => dateFmt.format(new Date(t));
const r1 = (v) => Math.round(v * 10) / 10;
const e1rm = (w, r) => (w > 0 && r > 0 ? w * (1 + Math.min(r, 15) / 30) : 0);

// Nur diese Felder kommen auf den Server. Push Adresse und laufendes Training bleiben auf dem Gerät.
export function cleanSnapshot(d) {
  const list = (v) => {
    if (!Array.isArray(v)) throw new Error('Ungültige Daten');
    return v;
  };
  const num = (v) => {
    if (!Number.isFinite(v)) throw new Error('Ungültige Daten');
    return v;
  };
  const text = (v) => {
    if (typeof v !== 'string') throw new Error('Ungültige Daten');
    return v.slice(0, 200);
  };
  return {
    exercises: list(d?.exercises).map((e) => ({ id: text(e.id), name: text(e.name), muscle: text(e.muscle), secondary: list(e.secondary ?? []), step: num(e.step ?? 2.5) })),
    plans: list(d.plans).map((p) => ({
      id: text(p.id),
      name: text(p.name),
      days: list(p.days).map((x) => ({
        name: text(x.name),
        perWeek: num(x.perWeek ?? 1),
        items: list(x.items).map((i) => ({ exerciseId: text(i.exerciseId), sets: num(i.sets), repMin: num(i.repMin), repMax: num(i.repMax), weight: num(i.weight ?? 0) })),
      })),
    })),
    activePlanId: d.activePlanId ?? null,
    workouts: list(d.workouts).map((w) => ({
      title: text(w.title ?? 'Training'),
      startedAt: num(w.startedAt),
      durationMin: w.durationMin ?? null,
      rpe: w.rpe ?? null,
      imported: !!w.imported,
      entries: list(w.entries).map((en) => ({
        exerciseId: text(en.exerciseId),
        sets: list(en.sets).filter((s) => s.done !== false && s.reps > 0).map((s) => ({ weight: num(s.weight ?? 0), reps: num(s.reps) })),
      })),
    })),
  };
}

const nameOf = (snap, id) => snap.exercises.find((e) => e.id === id)?.name ?? id;
const newestFirst = (snap) => [...snap.workouts].sort((a, b) => b.startedAt - a.startedAt);

export function overview(snap, now = Date.now()) {
  const workouts = newestFirst(snap);
  const byEx = new Map();
  for (const w of workouts) {
    for (const en of w.entries) {
      if (!en.sets.length) continue;
      if (!byEx.has(en.exerciseId)) byEx.set(en.exerciseId, []);
      byEx.get(en.exerciseId).push({
        datum: day(w.startedAt),
        gewichtKg: Math.max(...en.sets.map((s) => s.weight)),
        wiederholungen: en.sets.map((s) => s.reps),
        geschaetzteMaximalkraftKg: r1(Math.max(...en.sets.map((s) => e1rm(s.weight, s.reps)))),
      });
    }
  }

  const weeks = 4;
  const sets = {};
  for (const w of workouts) {
    if (w.startedAt < now - weeks * 7 * DAY) continue;
    for (const en of w.entries) {
      const ex = snap.exercises.find((e) => e.id === en.exerciseId);
      if (!ex) continue;
      sets[ex.muscle] = (sets[ex.muscle] || 0) + en.sets.length / weeks;
      for (const m of ex.secondary) sets[m] = (sets[m] || 0) + en.sets.length / weeks / 2;
    }
  }
  for (const k in sets) sets[k] = r1(sets[k]);

  return {
    trainingsGesamt: workouts.length,
    letztesTraining: workouts[0] ? day(workouts[0].startedAt) : null,
    trainingsLetzte4Wochen: workouts.filter((w) => w.startedAt >= now - weeks * 7 * DAY).length,
    plaene: snap.plans.map((p) => ({
      name: p.name,
      aktiv: p.id === snap.activePlanId,
      tage: p.days.map((d) => ({
        name: d.name,
        proWoche: d.perWeek,
        uebungen: d.items.map((i) => ({ uebungId: i.exerciseId, uebung: nameOf(snap, i.exerciseId), saetze: i.sets, wdhVon: i.repMin, wdhBis: i.repMax, gewichtKg: i.weight })),
      })),
    })),
    // Durchschnitt der letzten 4 Wochen, Nebenmuskeln zählen halb
    saetzeProWoche: sets,
    uebungen: [...byEx].map(([id, h]) => ({
      uebungId: id,
      uebung: nameOf(snap, id),
      einheiten: h.length,
      zuletzt: h[0].datum,
      letztesGewichtKg: h[0].gewichtKg,
      letzteWiederholungen: h[0].wiederholungen,
      hoechstesGewichtKg: Math.max(...h.map((x) => x.gewichtKg)),
      verlauf: h.slice(0, 6).map(({ datum, gewichtKg, geschaetzteMaximalkraftKg }) => ({ datum, gewichtKg, geschaetzteMaximalkraftKg })),
    })),
  };
}

export function listWorkouts(snap, { anzahl = 10, seit, uebungId } = {}) {
  const hits = newestFirst(snap)
    .filter((w) => !seit || day(w.startedAt) >= seit)
    .filter((w) => !uebungId || w.entries.some((e) => e.exerciseId === uebungId));
  return {
    trainings: hits.slice(0, anzahl).map((w) => ({
      datum: day(w.startedAt),
      titel: w.title,
      dauerMin: w.durationMin,
      anstrengung1bis10: w.rpe,
      ...(w.imported ? { hinweis: 'Aus Notion übernommen, Wiederholungen geschätzt' } : {}),
      uebungen: w.entries
        .filter((e) => !uebungId || e.exerciseId === uebungId)
        .map((e) => ({ uebung: nameOf(snap, e.exerciseId), saetze: e.sets.map((s) => `${s.weight} kg × ${s.reps}`) })),
    })),
    weitere: Math.max(0, hits.length - anzahl),
  };
}

// Planvorschlag von Claude in das Format der App bringen. Gewicht null: die App nimmt das zuletzt genutzte.
export function checkPlan(input, exercises) {
  const known = new Set(exercises.map((e) => e.id));
  const all = input.tage.flatMap((t) => t.uebungen);
  const unknown = [...new Set(all.map((u) => u.uebungId).filter((id) => !known.has(id)))];
  if (unknown.length) throw new Error(`Unbekannte Übungen: ${unknown.join(', ')}. Nutze nur uebungId Werte aus uebungen_lesen.`);
  const wrong = all.find((u) => u.wdhVon > u.wdhBis);
  if (wrong) throw new Error(`Wiederholungen bei ${wrong.uebungId}: wdhVon darf nicht größer als wdhBis sein.`);
  return {
    name: input.name.trim(),
    note: input.begruendung?.trim() || '',
    days: input.tage.map((t) => ({
      name: t.name.trim(),
      perWeek: t.proWoche,
      items: t.uebungen.map((u) => ({ exerciseId: u.uebungId, sets: u.saetze, repMin: u.wdhVon, repMax: u.wdhBis, weight: u.gewichtKg ?? null })),
    })),
  };
}

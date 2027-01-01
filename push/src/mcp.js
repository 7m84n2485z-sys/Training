// Werkzeuge für Claude (Model Context Protocol unter /mcp).
// Claude liest die Kopie der Trainingsdaten und legt Planvorschläge ab. Ändern oder löschen geht nicht.

import { McpServer, createMcpHandler } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { bearer, hashKey } from './claude-store.js';
import { overview, listWorkouts, checkPlan } from './training-data.js';

const json = (v) => ({ content: [{ type: 'text', text: JSON.stringify(v) }] });
const fail = (text) => ({ isError: true, content: [{ type: 'text', text }] });
const READ = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const berlin = (t) => new Date(t).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' });

const PLAN = z.object({
  name: z.string().trim().min(1).max(60).describe('Name des Plans, z. B. Ganzkörper A/B'),
  begruendung: z.string().max(600).optional().describe('Kurze Begründung, erscheint in der App beim Vorschlag'),
  tage: z.array(z.object({
    name: z.string().trim().min(1).max(40).describe('z. B. Ganzkörper A'),
    proWoche: z.number().int().min(1).max(7).describe('Wie oft dieser Tag pro Woche trainiert wird'),
    uebungen: z.array(z.object({
      uebungId: z.string().describe('uebungId aus uebungen_lesen'),
      saetze: z.number().int().min(1).max(10),
      wdhVon: z.number().int().min(1).max(50),
      wdhBis: z.number().int().min(1).max(50),
      gewichtKg: z.number().min(0).max(500).optional().describe('Weglassen, damit die App das zuletzt genutzte Gewicht übernimmt'),
    })).min(1).max(20),
  })).min(1).max(7),
});

function createServer(store, hash) {
  const server = new McpServer(
    { name: 'training', version: '1.0.0' },
    { instructions: 'Trainings App für Krafttraining. Lies zuerst trainingsstand_lesen. Vor plan_vorschlagen immer uebungen_lesen aufrufen und nur die dort genannten uebungId Werte verwenden. Ein Vorschlag wird erst aktiv, wenn er in der App angenommen wurde.' },
  );
  const withData = (fn) => async (args) => {
    const data = await store.read(hash);
    if (!data?.snapshot) return fail('Die App hat noch keine Daten übertragen. Bitte die Trainings App einmal öffnen.');
    return fn(data, args);
  };

  server.registerTool('trainingsstand_lesen', {
    title: 'Trainingsstand lesen',
    description: 'Überblick: Pläne, Fortschritt je Übung, Sätze pro Muskelgruppe und Woche, Status der Planvorschläge. Der beste Einstieg.',
    inputSchema: z.object({}),
    annotations: READ,
  }, withData(({ snapshot, syncedAt, proposals }) => json({
    datenStand: berlin(syncedAt),
    ...overview(snapshot),
    planvorschlaege: proposals.map((p) => ({ name: p.plan.name, erstellt: berlin(p.createdAt), status: p.status })),
  })));

  server.registerTool('trainings_lesen', {
    title: 'Einzelne Trainings lesen',
    description: 'Aufgezeichnete Trainings mit allen Sätzen, neueste zuerst.',
    inputSchema: z.object({
      anzahl: z.number().int().min(1).max(50).default(10),
      seit: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe('Nur Trainings ab diesem Datum, JJJJ-MM-TT'),
      uebungId: z.string().optional().describe('Nur diese Übung'),
    }),
    annotations: READ,
  }, withData(({ snapshot }, args) => json(listWorkouts(snapshot, args))));

  server.registerTool('uebungen_lesen', {
    title: 'Übungen lesen',
    description: 'Alle Übungen der App mit uebungId, Muskelgruppe und kleinstem Gewichtsschritt. Nötig vor plan_vorschlagen.',
    inputSchema: z.object({}),
    annotations: READ,
  }, withData(({ snapshot }) => {
    const used = new Set(snapshot.workouts.flatMap((w) => w.entries.map((e) => e.exerciseId)));
    return json(snapshot.exercises.map((e) => ({ uebungId: e.id, name: e.name, muskel: e.muscle, nebenmuskeln: e.secondary, gewichtsschrittKg: e.step, schonTrainiert: used.has(e.id) })));
  }));

  server.registerTool('plan_vorschlagen', {
    title: 'Trainingsplan vorschlagen',
    description: 'Schickt einen Trainingsplan als Vorschlag in die App. Bestehende Pläne bleiben unverändert, der Vorschlag muss in der App angenommen werden.',
    inputSchema: PLAN,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  }, withData(async ({ snapshot }, args) => {
    let plan;
    try {
      plan = checkPlan(args, snapshot.exercises);
    } catch (e) {
      return fail(e.message);
    }
    const res = await store.propose(hash, plan);
    if (!res || res.full) return fail('Es warten schon 5 Vorschläge in der App. Bitte dort erst annehmen oder ablehnen.');
    return json({ ok: true, hinweis: 'Der Vorschlag wartet in der App unter Pläne und muss dort angenommen werden.' });
  }));
  return server;
}

export async function handleMcp(req, env) {
  // Browser anderer Seiten abweisen, Claude fragt vom Server aus an
  const origin = req.headers.get('Origin');
  if (origin && origin !== 'https://claude.ai') return new Response('Nicht erlaubt', { status: 403 });
  const key = bearer(req);
  const store = env.CLAUDE.get(env.CLAUDE.idFromName('main'));
  const hash = key && (await hashKey(key));
  if (!hash || !(await store.allowed(hash))) return new Response('Schlüssel fehlt oder ist falsch', { status: 401 });
  return createMcpHandler(() => createServer(store, hash)).fetch(req);
}

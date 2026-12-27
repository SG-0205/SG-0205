import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bilan, fusionner, recents, parSemaine, type Jour } from './activite.ts';

const socle: Jour[] = JSON.parse(readFileSync(new URL('../data/socle.json', import.meta.url), 'utf8'));

test('bilan du socle : les chiffres du site', () => {
  const b = bilan(socle);
  assert.equal(b.jours, 297);
  assert.equal(b.commits, 1104);
  assert.deepEqual(b.parProjet.moteur, { jours: 226, commits: 494 });
  assert.deepEqual(b.parProjet.scoring, { jours: 26, commits: 398 });
  assert.deepEqual(b.parProjet.lootely, { jours: 19, commits: 34 });
  assert.deepEqual(b.parProjet.hypertracker, { jours: 4, commits: 47 });
  assert.deepEqual(b.parProjet.outils, { jours: 3, commits: 37 });
  assert.deepEqual(b.parProjet['42'], { jours: 41, commits: 94 });
  assert.deepEqual(b.record, { date: '2026-12-17', commits: 122 });
});

test('bilan sans aucun jour', () => {
  const b = bilan([]);
  assert.equal(b.jours, 0);
  assert.equal(b.commits, 0);
  assert.deepEqual(b.parProjet.outils, { jours: 0, commits: 0 });
});

test('fusionner : le socle fait foi jusqu’au 22 décembre, les relevés ensuite', () => {
  const f = fusionner(
    [{ date: '2026-12-22', scoring: 3 }],
    [{ date: '2026-12-22', outils: 99 }, { date: '2026-12-24', outils: 5 }],
    [{ date: '2026-12-24', moteur: 2 }, { date: '2026-12-23', moteur: 1 }],
  );
  assert.deepEqual(f, [
    { date: '2026-12-22', scoring: 3 },
    { date: '2026-12-23', moteur: 1 },
    { date: '2026-12-24', outils: 5, moteur: 2 },
  ]);
});

test('recents : fenêtre de 30 jours finissant au jour donné, projets par commits décroissants', () => {
  const r = recents(
    [{ date: '2026-11-28', scoring: 9 }, { date: '2026-11-29', outils: 1 }, { date: '2026-12-28', scoring: 2, outils: 4 }],
    '2026-12-28',
  );
  assert.deepEqual(r, { jours: 2, projets: ['outils', 'scoring'] });
  assert.deepEqual(recents([], '2026-12-28'), { jours: 0, projets: [] });
});

test('parSemaine regroupe sous le lundi', () => {
  assert.deepEqual(
    parSemaine([{ date: '2026-12-26', outils: 1 }, { date: '2026-12-27', outils: 2, scoring: 1 }, { date: '2026-12-28', outils: 4 }]),
    [{ date: '2026-12-21', outils: 3, scoring: 1 }, { date: '2026-12-28', outils: 4 }],
  );
});

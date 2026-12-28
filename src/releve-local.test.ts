import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compterParJour } from './releve-local.ts';

test('compterParJour compte les dates, les trie et laisse au socle ce qui lui appartient', () => {
  assert.deepEqual(compterParJour('2026-12-24\n2026-12-23\n2026-12-24\n2026-12-22\n\n', 'moteur'), [
    { date: '2026-12-23', moteur: 1 },
    { date: '2026-12-24', moteur: 2 },
  ]);
});

test('compterParJour : aucune sortie, aucun jour', () => {
  assert.deepEqual(compterParJour('', 'moteur'), []);
});

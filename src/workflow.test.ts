/*
  Garde-fous sur l'Action nocturne : quand elle tourne, ce qu'elle reçoit, sous quel nom elle commite.
*/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const y = readFileSync(new URL('../.github/workflows/releve.yml', import.meta.url), 'utf8');

test('tourne chaque nuit et à la demande, jamais sur une demande de fusion ni sur un push', () => {
  assert.ok(y.includes("cron: '17 3 * * *'") && y.includes('workflow_dispatch'));
  assert.ok(!/pull_request|push:/.test(y));
});

test('reçoit le jeton et la table par les secrets', () => {
  assert.ok(y.includes('JETON_RELEVE: ${{ secrets.JETON_RELEVE }}'));
  assert.ok(y.includes('TABLE_PROJETS: ${{ secrets.TABLE_PROJETS }}'));
});

test('les tests passent avant le relevé', () => {
  assert.ok(y.indexOf('npm test') > 0 && y.indexOf('npm test') < y.indexOf('src/generer.ts --github'));
});

test('ne commite que s’il y a un changement, sous l’identité du robot', () => {
  assert.ok(y.includes('git status --porcelain'));
  assert.ok(y.includes('github-actions[bot]') && y.includes('41898282+github-actions[bot]@users.noreply.github.com'));
});

test('n’a que le droit d’écrire le contenu du dépôt', () => {
  assert.match(y, /permissions:\n  contents: write\n\n/);
});

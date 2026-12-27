import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jourDeParis, ajouterJours, ecartEnJours, jourDeSemaine, enFrancais, nombre } from './dates.ts';

test('jourDeParis : un instant appartient au jour qu’il est à Paris, en hiver', () => {
  assert.equal(jourDeParis('2026-12-22T22:59:59Z'), '2026-12-22');
  assert.equal(jourDeParis('2026-12-22T23:30:00Z'), '2026-12-23');
});

test('jourDeParis : l’heure d’été déplace la limite', () => {
  assert.equal(jourDeParis('2026-07-01T21:59:59Z'), '2026-07-01');
  assert.equal(jourDeParis('2026-07-01T22:00:00Z'), '2026-07-02');
});

test('ajouterJours passe les fins de mois et d’année', () => {
  assert.equal(ajouterJours('2026-12-31', 1), '2027-01-01');
  assert.equal(ajouterJours('2026-03-01', -1), '2026-02-28');
});

test('enFrancais écrit la date en toutes lettres, « 1er » compris', () => {
  assert.equal(enFrancais('2026-12-01'), '1er décembre 2026');
  assert.equal(enFrancais('2026-12-28'), '28 décembre 2026');
});

test('nombre sépare les milliers par une espace fine insécable', () => {
  assert.equal(nombre(1104), '1\u202f104');
  assert.equal(nombre(297), '297');
});

test('ecartEnJours compte les jours entre deux dates, changement d’heure compris', () => {
  assert.equal(ecartEnJours('2026-12-22', '2026-12-22'), 0);
  assert.equal(ecartEnJours('2024-09-02', '2026-12-22'), 841);
  assert.equal(ecartEnJours('2026-03-28', '2026-03-30'), 2);
});

test('jourDeSemaine : lundi vaut 0, dimanche 6', () => {
  assert.equal(jourDeSemaine('2026-12-28'), 0);
  assert.equal(jourDeSemaine('2026-12-27'), 6);
});

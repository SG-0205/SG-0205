import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dessinerNotes42, type Projet42 } from './svg-notes42.ts';

const projets42: Projet42[] = JSON.parse(readFileSync(new URL('../data/projets42.json', import.meta.url), 'utf8'));
const svg = dessinerNotes42(projets42, 'clair');

test('une barre par projet ou examen validé', () => {
  assert.equal(svg.match(/<g class="p[ "]/g)?.length, 31);
});

test('neuf notes dépassent 100 : leur surplus est marqué', () => {
  assert.equal(svg.match(/class="plus"/g)?.length, 9);
});

test('les cinq examens sont dessinés à part', () => {
  assert.equal(svg.match(/<g class="p examen"/g)?.length, 5);
});

test('les années sont écrites, ainsi que les graduations 75, 100 et 125', () => {
  for (const texte of ['2023', '2024', '2025', '2026', '75', '100', '125']) assert.ok(svg.includes(`>${texte}<`), texte);
});

test('cadre, rôle et titre', () => {
  assert.ok(svg.startsWith('<svg') && svg.includes('viewBox="0 0 1200 260"') && svg.includes('role="img"'));
  assert.ok(svg.includes('<title>Notes des projets et examens validés à 42</title>'));
});

test('rien d’externe, rien d’exécutable, aucune animation', () => {
  for (const interdit of ['<script', 'href', '@import', 'url(http', '@keyframes', '<animate']) assert.ok(!svg.includes(interdit), interdit);
});

test('sortie déterministe, deux décimales au plus', () => {
  assert.equal(svg, dessinerNotes42(projets42, 'clair'));
  assert.ok(!/\d\.\d{3,}/.test(svg));
});

test('thème sombre, et projets donnés dans le désordre remis dans l’ordre des dates', () => {
  const s = dessinerNotes42(
    [
      { nom: 'B', note: 80, date: '2027-03-01', examen: false },
      { nom: 'A', note: 125, date: '2027-01-01', examen: true },
    ],
    'sombre',
  );
  assert.ok(s.includes('#0B101C'));
  assert.ok(s.indexOf('<g class="p examen"') < s.indexOf('<g class="p"'));
});

test('une note de 100 remplit la barre jusqu’à la ligne des 100, une note de 125 jusqu’en haut', () => {
  const s = dessinerNotes42(
    [
      { nom: 'A', note: 100, date: '2027-01-01', examen: false },
      { nom: 'B', note: 125, date: '2027-02-01', examen: false },
    ],
    'clair',
  );
  const barres = [...s.matchAll(/<g class="p">(.*?)<\/g>/g)].map((m) =>
    [...m[1].matchAll(/height="([\d.]+)"/g)].reduce((somme, h) => somme + Number(h[1]), 0),
  );
  assert.deepEqual(barres, [144, 180]);
});

test('aucune entrée : le cadre reste', () => {
  assert.ok(dessinerNotes42([], 'clair').endsWith('</svg>\n'));
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Jour } from './activite.ts';
import { NOMS } from './palette.ts';
import { dessinerTrace } from './svg-trace.ts';

const socle: Jour[] = JSON.parse(readFileSync(new URL('../data/socle.json', import.meta.url), 'utf8'));
const bornes = { debut: '2024-09-02', fin: '2026-12-22' };
const svg = dessinerTrace(socle, { theme: 'clair', ...bornes });

test('un groupe par jour codé, et un par semaine codée pour les petits écrans', () => {
  assert.equal(svg.match(/<g class="j"/g)?.length, 297);
  const semaines = svg.match(/<g class="s"/g)?.length ?? 0;
  assert.ok(semaines > 50 && semaines < 125, `semaines : ${semaines}`);
});

test('cadre, rôle et titre', () => {
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.includes('viewBox="0 0 1200 300"'));
  assert.ok(svg.includes('role="img"'));
  assert.ok(svg.includes('<title>Tracé d’activité : un trait par jour de code</title>'));
});

test('rien d’externe, rien d’exécutable', () => {
  for (const interdit of ['<script', 'href', '@import', 'url(http']) assert.ok(!svg.includes(interdit), interdit);
});

test('la légende nomme les six projets', () => {
  for (const nom of Object.values(NOMS)) assert.ok(svg.includes(`>${nom}<`), nom);
});

test('axe : les années et la date de fin', () => {
  assert.ok(svg.includes('>2025<') && svg.includes('>2026<'));
  assert.ok(svg.includes('>22 déc. 2026<'));
});

test('regroupement sous 600 px et respect du mouvement réduit', () => {
  assert.ok(svg.includes('max-width: 600px'));
  assert.ok(svg.includes('prefers-reduced-motion'));
});

test('deux thèmes, deux papiers', () => {
  assert.ok(svg.includes('#F7F9FC') && !svg.includes('#0B101C'));
  const sombre = dessinerTrace(socle, { theme: 'sombre', ...bornes });
  assert.ok(sombre.includes('#0B101C') && !sombre.includes('#F7F9FC'));
});

test('sortie déterministe, deux décimales au plus', () => {
  assert.equal(svg, dessinerTrace(socle, { theme: 'clair', ...bornes }));
  assert.ok(!/\d\.\d{3,}/.test(svg));
});

test('un jour hors des bornes n’est pas dessiné', () => {
  const s = dessinerTrace([{ date: '2024-08-01', outils: 3 }, { date: '2024-09-10', outils: 1 }, { date: '2024-10-05', outils: 2 }], {
    theme: 'clair',
    debut: '2024-09-02',
    fin: '2024-09-30',
  });
  assert.equal(s.match(/<g class="j"/g)?.length, 1);
});

test('aucun jour : le cadre et la légende restent', () => {
  const vide = dessinerTrace([], { theme: 'clair', debut: '2024-09-02', fin: '2024-09-30' });
  assert.equal(vide.match(/<g class="j"/g), null);
  assert.ok(vide.includes(`>${NOMS.outils}<`) && vide.endsWith('</svg>\n'));
});

test('hauteur logarithmique : le jour le plus chargé atteint 180, un jour d’un commit garde une hauteur lisible', () => {
  const s = dessinerTrace([{ date: '2024-09-10', outils: 4 }, { date: '2024-09-11', outils: 1 }], {
    theme: 'clair',
    debut: '2024-09-02',
    fin: '2024-09-30',
  });
  const hauteurs = [...s.matchAll(/<g class="j">(.*?)<\/g>/g)].map((m) => Number(/height="([\d.]+)"/.exec(m[1])![1]));
  // 180 × ln(1 + 1) / ln(1 + 4)
  assert.deepEqual(hauteurs, [180, 77.52]);
});

test('image figée au chargement : le tracé est entier (l’animation part après un court délai, sans état de départ imposé)', () => {
  const regle = /\.plume\{[^}]*\}/.exec(svg)![0];
  assert.match(regle, /animation:plume 1\.6s [^;}]* \.02s[;}]/);
  assert.ok(!/both|backwards/.test(regle), regle);
});

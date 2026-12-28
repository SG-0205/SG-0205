/*
  Règles que le README écrit à la main doit tenir. Elles portent sur le fichier réel.
*/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { remplacerZone } from './readme.ts';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

test('les cinq zones produites sont présentes, une fois chacune', () => {
  for (const nom of ['trace', 'chiffres', 'moment', 'bilan42', 'notes42']) assert.doesNotThrow(() => remplacerZone(readme, nom, ''));
});

test('ni emoji, ni tiret cadratin', () => {
  assert.ok(!/\p{Extended_Pictographic}/u.test(readme));
  assert.ok(!readme.includes('—'));
});

test('aucun service tiers, aucun style, aucun script', () => {
  for (const hote of ['shields.io', 'vercel.app', 'herokuapp.com', 'githubusercontent.com']) assert.ok(!readme.includes(hote), hote);
  assert.ok(!/<script|style=|<style/.test(readme));
});

test('les seules images sont les quatre graphiques du dépôt, en clair et en sombre', () => {
  const images = [...readme.matchAll(/(?:src|srcset)="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(images)].sort(), [
    'assets/notes42-clair.svg',
    'assets/notes42-sombre.svg',
    'assets/trace-clair.svg',
    'assets/trace-sombre.svg',
  ]);
  assert.ok(!/!\[[^\]]*\]\(/.test(readme));
});

test('chaque image a un texte de remplacement', () => {
  for (const img of readme.match(/<img[^>]*>/g) ?? []) assert.match(img, /alt="[^"]{20,}"/);
});

test('les quatre entrées du sélecteur mènent à un titre qui existe', () => {
  for (const ancre of ['#applications-métier', '#c-et-performance', '#intégration-ia', '#parcours-42']) {
    assert.ok(readme.includes(`](${ancre})`), ancre);
  }
  for (const titre of ['## Applications métier', '## C++ et performance', '## Intégration IA', '## Parcours 42']) {
    assert.ok(readme.includes(`\n${titre}\n`), titre);
  }
});

test('aucun nom de dépôt privé', { skip: !existsSync(new URL('../table-projets.local.json', import.meta.url)) }, () => {
  const table = JSON.parse(readFileSync(new URL('../table-projets.local.json', import.meta.url), 'utf8'));
  // « Lootely » est aussi le nom public du produit et de son site.
  const publics = new Set(['lootely']);
  const suivis = execFileSync('git', ['ls-files'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }).split('\n').filter(Boolean);
  for (const depot of Object.keys(table)) {
    if (publics.has(depot)) continue;
    // Le nom entier, pas un morceau de mot : un nom court ne doit pas accuser un mot qui le contient.
    const nomEntier = new RegExp(`(?<![\\p{L}\\p{N}_-])${depot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_-])`, 'u');
    assert.ok(!nomEntier.test(readme), 'un nom de dépôt privé apparaît dans le README');
    // Ni dans aucun autre fichier suivi par git : le dépôt de profil est public.
    for (const fichier of suivis) {
      const contenu = readFileSync(new URL(`../${fichier}`, import.meta.url), 'utf8');
      assert.ok(!nomEntier.test(contenu), `un nom de dépôt privé apparaît dans ${fichier}`);
    }
  }
  assert.ok(!/SG-0205\/lootely/i.test(readme));
});

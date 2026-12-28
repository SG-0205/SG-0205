import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bilan, type Jour } from './activite.ts';
import { legendeTrace, phraseDuMoment, phraseNotes42, remplacerZone, tableauChiffres, tableauNotes42 } from './readme.ts';
import type { Projet42 } from './svg-notes42.ts';

const lire = (chemin: string) => JSON.parse(readFileSync(new URL(chemin, import.meta.url), 'utf8'));
const socle: Jour[] = lire('../data/socle.json');
const projets42: Projet42[] = lire('../data/projets42.json');

const texte = 'a\n<!-- releve:x -->\nvieux\n<!-- /releve:x -->\nb';

test('remplacerZone remplace ce qui est entre les repères et garde le reste', () => {
  assert.equal(remplacerZone(texte, 'x', 'neuf'), 'a\n<!-- releve:x -->\nneuf\n<!-- /releve:x -->\nb');
});

test('remplacerZone appliqué deux fois donne le même texte', () => {
  const une = remplacerZone(texte, 'x', 'neuf');
  assert.equal(remplacerZone(une, 'x', 'neuf'), une);
});

test('remplacerZone garde tel quel un contenu qui porte des signes de remplacement', () => {
  assert.ok(remplacerZone(texte, 'x', 'prix : $1 et $&').includes('\nprix : $1 et $&\n'));
});

test('remplacerZone refuse un repère absent, doublé ou à l’envers', () => {
  assert.throws(() => remplacerZone('rien', 'x', 'n'), /Repère releve:x absent ou en double/);
  assert.throws(() => remplacerZone(texte + texte, 'x', 'n'), /Repère releve:x absent ou en double/);
  assert.throws(() => remplacerZone('<!-- /releve:x -->\n<!-- releve:x -->', 'x', 'n'), /Repère releve:x absent ou en double/);
});

test('legendeTrace : les chiffres et la date du relevé', () => {
  assert.equal(
    legendeTrace(bilan(socle), { github: '2026-12-22', moteur: '2026-12-22' }),
    '297 jours de code depuis septembre 2024, 1\u202f104 commits. Relevé du 22 décembre 2026.',
  );
});

test('legendeTrace dit quand le relevé du moteur est plus ancien', () => {
  assert.ok(
    legendeTrace(bilan(socle), { github: '2026-12-28', moteur: '2026-12-22' }).endsWith(
      'Relevé du 28 décembre 2026. Moteur de marché : relevé du 22 décembre 2026.',
    ),
  );
  assert.ok(legendeTrace(bilan(socle), { github: '2026-12-22', moteur: '2026-12-28' }).endsWith('Relevé du 28 décembre 2026.'));
});

test('phraseDuMoment : zéro, un et plusieurs jours', () => {
  assert.equal(phraseDuMoment({ jours: 0, projets: [] }), 'Aucun jour de code sur les 30 derniers.');
  assert.equal(phraseDuMoment({ jours: 1, projets: ['outils'] }), '1 jour de code sur les 30 derniers. Projet : Outils.');
  assert.equal(
    phraseDuMoment({ jours: 12, projets: ['outils', 'scoring', '42'] }),
    '12 jours de code sur les 30 derniers. Projets les plus actifs : Outils, Scoring de crédit.',
  );
  assert.equal(phraseDuMoment({ jours: 3, projets: ['moteur'] }), '3 jours de code sur les 30 derniers. Projet : Moteur de marché.');
});

test('tableauChiffres : projets par commits décroissants, record et règle de comptage', () => {
  const lignes = tableauChiffres(bilan(socle)).split('\n');
  assert.equal(lignes[0], '| Projet | Jours | Commits |');
  assert.equal(lignes[2], '| Moteur de marché | 226 | 494 |');
  assert.equal(lignes[7], '| Lootely | 19 | 34 |');
  const fin = lignes.slice(8).join('\n');
  assert.ok(fin.includes('Journée la plus chargée : 17 décembre 2026, 122 commits.'));
  assert.ok(fin.includes('Depuis le 23 décembre 2026, le relevé compte les commits de la branche principale de chaque dépôt, hors commits de fusion.'));
  assert.ok(fin.includes('La hauteur d’un trait suit le logarithme du nombre de commits du jour.'));
});

test('tableauNotes42 : une ligne par entrée, lien quand le dépôt est public', () => {
  const lignes = tableauNotes42(projets42).split('\n');
  assert.equal(lignes.length, 33);
  assert.equal(lignes[0], '| Date | Projet | Note sur 125 |');
  assert.equal(lignes[2], '| 20 mai 2023 | [Libft](https://github.com/SG-0205/libft) | 125 |');
  assert.ok(lignes.includes('| 15 avril 2026 | ft_transcendence | 115 |'));
  assert.ok(lignes.includes('| 1er mai 2025 | [CPP Module 00](https://github.com/SG-0205/CPP-42) | 100 |'));
  assert.ok(lignes.includes('| 4 avril 2024 | Exam Rank 02 | 100 |'));
});

test('phraseNotes42 compte les entrées validées et celles au-dessus de 100', () => {
  assert.equal(phraseNotes42(projets42), '31 projets et examens validés, dont 9 au-dessus de 100.');
  assert.equal(phraseNotes42([{ nom: 'A', note: 100, date: '2027-01-01', examen: false }]), '1 projet ou examen validé.');
});

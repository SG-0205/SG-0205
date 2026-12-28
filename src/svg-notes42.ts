/*
  Les notes des projets et examens validés à 42 : une barre par entrée, dans l'ordre des dates.
  La ligne des 100 est la note de validation complète ; ce qui la dépasse (les bonus) est marqué.
*/
import { PALETTE, type Theme } from './palette.ts';
import { POLICE, papierMillimetre, r } from './svg-outils.ts';

export type Projet42 = { nom: string; note: number; date: string; examen: boolean };

const LARGEUR = 1200;
const HAUTEUR = 260;
const GAUCHE = 72;
const ETENDUE = 1104; // de x = 72 à x = 1176, soit 138 carreaux de 8
const BASE = 212;
const HAUT_MAX = 180; // hauteur d'une note de 125
const NOTE_MAX = 125;
const HAUT_TRAME = 28;

const y = (note: number) => BASE - (HAUT_MAX * note) / NOTE_MAX;

export function dessinerNotes42(projets: Projet42[], theme: Theme): string {
  const c = PALETTE[theme];
  const tries = [...projets].sort((a, b) => a.date.localeCompare(b.date));
  const pas = tries.length ? ETENDUE / tries.length : ETENDUE;
  const largeur = Math.min(pas * 0.62, 40);

  const annees: string[] = [];
  let anneeCourante = '';
  const barres = tries
    .map((p, i) => {
      const x = GAUCHE + i * pas + (pas - largeur) / 2;
      const annee = p.date.slice(0, 4);
      if (annee !== anneeCourante) {
        anneeCourante = annee;
        annees.push(`<text x="${r(x)}" y="${BASE + 8}" dominant-baseline="hanging">${annee}</text>`);
      }
      const note = Math.min(p.note, NOTE_MAX);
      const jusquA100 = Math.min(note, 100);
      const surplus =
        note > 100 ? `<rect class="plus" x="${r(x)}" y="${r(y(note))}" width="${r(largeur)}" height="${r(y(100) - y(note))}"/>` : '';
      if (p.examen) {
        // Contour seul, tracé à l'intérieur de la barre.
        const corps = `<rect class="contour" x="${r(x + 0.75)}" y="${r(y(jusquA100) + 0.75)}" width="${r(largeur - 1.5)}" height="${r(BASE - y(jusquA100) - 0.75)}"/>`;
        return `<g class="p examen">${corps}${surplus}</g>`;
      }
      const corps = `<rect class="plein" x="${r(x)}" y="${r(y(jusquA100))}" width="${r(largeur)}" height="${r(BASE - y(jusquA100))}"/>`;
      return `<g class="p">${corps}${surplus}</g>`;
    })
    .join('\n');

  const graduations = [75, 100, 125]
    .map((note) => `<text x="${GAUCHE - 8}" y="${r(y(note))}" text-anchor="end" dominant-baseline="middle">${note}</text>`)
    .join('\n');

  const legende = [
    `<rect class="plein" x="${GAUCHE + 320}" y="239" width="12" height="12"/><text x="${GAUCHE + 338}" y="250">Projet</text>`,
    `<rect class="contour" x="${GAUCHE + 420.75}" y="239.75" width="10.5" height="10.5"/><text x="${GAUCHE + 438}" y="250">Examen</text>`,
    `<rect class="plus echantillon" x="${GAUCHE + 530}" y="239" width="12" height="12"/><text x="${GAUCHE + 548}" y="250">Au-dessus de 100</text>`,
  ].join('\n');

  const style = [
    `text{font-size:16px;fill:${c.encre2}}`,
    `.plein{fill:${c.encre}}`,
    `.contour{fill:none;stroke:${c.encre};stroke-width:1.5}`,
    `.plus{fill:${c.trait}}`,
    '@media (max-width: 600px){#legende{display:none}text{font-size:30px}}',
  ].join('\n');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGEUR} ${HAUTEUR}" role="img" font-family="${POLICE}">`,
    '<title>Notes des projets et examens validés à 42</title>',
    `<style>\n${style}\n</style>`,
    papierMillimetre(c, { largeur: LARGEUR, hauteur: HAUTEUR }, { x: GAUCHE, y: HAUT_TRAME, largeur: ETENDUE, hauteur: BASE - HAUT_TRAME }),
    `<path d="M${GAUCHE} ${r(y(100))}h${ETENDUE}" stroke="${c.encre2}" stroke-dasharray="4 4"/>`,
    barres,
    `<path d="M${GAUCHE} ${BASE}h${ETENDUE}" stroke="${c.encre}" stroke-width="1.5"/>`,
    graduations,
    annees.join('\n'),
    `<g id="legende">\n${legende}\n</g>`,
    '</svg>',
    '',
  ].join('\n');
}

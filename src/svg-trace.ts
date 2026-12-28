/*
  Le tracé d'activité : un trait par jour de code, empilé par projet, hauteur en logarithme
  du nombre de commits. Sous 600 px de large, les jours laissent place aux semaines.
*/
import { ETIQUETTES, parSemaine, total, type Jour } from './activite.ts';
import { ajouterJours, ecartEnJours } from './dates.ts';
import { NOMS, PALETTE, type Theme } from './palette.ts';
import { POLICE, echapper, papierMillimetre, r } from './svg-outils.ts';

const LARGEUR = 1200;
const HAUTEUR = 300;
const GAUCHE = 24;
const ETENDUE = 1152; // de x = 24 à x = 1176, soit 144 carreaux de 8
const BASE = 232; // ligne de base
const HAUT_MAX = 180;
const HAUT_TRAME = 40;

const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

function dateCourte(date: string): string {
  const [annee, mois, jour] = date.split('-').map(Number);
  return `${jour === 1 ? '1er' : jour} ${MOIS_COURTS[mois - 1]} ${annee}`;
}

/** Les traits d'une série (jours ou semaines) : un groupe par entrée, segments empilés par projet. */
function traits(entrees: Jour[], classe: string, x: (date: string) => number, largeur: number): string {
  const maximum = Math.max(0, ...entrees.map(total));
  return entrees
    .map((entree) => {
      const n = total(entree);
      // Échelle logarithmique : une journée de 300 commits n'écrase pas deux ans de journées à 3.
      const hauteur = (HAUT_MAX * Math.log1p(n)) / Math.log1p(maximum);
      let y = BASE;
      const segments = ETIQUETTES.map((e, i) => {
        const part = entree[e] ?? 0;
        if (part === 0) return '';
        const h = (hauteur * part) / n;
        y -= h;
        return `<rect class="c${i}" x="${r(x(entree.date))}" y="${r(y)}" width="${r(largeur)}" height="${r(h)}"/>`;
      }).join('');
      return `<g class="${classe}">${segments}</g>`;
    })
    .join('\n');
}

export function dessinerTrace(jours: Jour[], o: { theme: Theme; debut: string; fin: string }): string {
  const c = PALETTE[o.theme];
  const nbJours = ecartEnJours(o.debut, o.fin) + 1;
  const pas = ETENDUE / nbJours;
  const x = (date: string) => GAUCHE + ecartEnJours(o.debut, date) * pas;

  const dansLesBornes = jours.filter((j) => j.date >= o.debut && j.date <= o.fin && total(j) > 0);
  // Une semaine commencée avant « debut » est ramenée au premier jour du tracé.
  const semaines = parSemaine(dansLesBornes).map((s) => (s.date < o.debut ? { ...s, date: o.debut } : s));

  // Axe : un repère à chaque début de mois, l'année écrite au 1er janvier, la date de fin à droite.
  const reperes: string[] = [];
  const annees: string[] = [];
  for (let date = o.debut; date <= o.fin; date = ajouterJours(date, 1)) {
    if (!date.endsWith('-01')) continue;
    const janvier = date.endsWith('-01-01');
    reperes.push(`M${r(x(date))} ${BASE}v${janvier ? 12 : 5}`);
    // Trop près du bord droit, l'année chevaucherait la date de fin.
    if (janvier && x(date) < GAUCHE + ETENDUE - 140) {
      annees.push(`<text x="${r(x(date) + 5)}" y="${BASE + 24}">${date.slice(0, 4)}</text>`);
    }
  }

  let xLegende = GAUCHE;
  const legende = ETIQUETTES.map((e, i) => {
    const element =
      `<rect class="c${i}" x="${r(xLegende)}" y="272" width="12" height="12"/>` +
      `<text x="${r(xLegende + 18)}" y="283">${echapper(NOMS[e])}</text>`;
    xLegende += 18 + NOMS[e].length * 8.8 + 28;
    return element;
  }).join('\n');

  const style = [
    `text{font-size:16px;fill:${c.encre2}}`,
    ...ETIQUETTES.map((e, i) => `.c${i}{fill:${c.projets[e]}}`),
    '#semaines{display:none}',
    // Départ après 20 ms et sans état imposé avant : une image figée au chargement (capture, impression) montre le tracé entier.
    '.plume{transform-box:fill-box;transform-origin:0 0;animation:plume 1.6s cubic-bezier(.3,0,.2,1) .02s}',
    '@keyframes plume{from{transform:scaleX(0)}to{transform:scaleX(1)}}',
    // Petit écran : les semaines remplacent les jours, le texte grossit, la légende passe au README.
    '@media (max-width: 600px){#jours,#legende,.fin{display:none}#semaines{display:inline}text{font-size:30px}}',
    '@media (prefers-reduced-motion: reduce){.plume{animation:none}}',
  ].join('\n');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGEUR} ${HAUTEUR}" role="img" font-family="${POLICE}">`,
    '<title>Tracé d’activité : un trait par jour de code</title>',
    `<style>\n${style}\n</style>`,
    papierMillimetre(c, { largeur: LARGEUR, hauteur: HAUTEUR }, { x: GAUCHE, y: HAUT_TRAME, largeur: ETENDUE, hauteur: BASE - HAUT_TRAME }),
    `<clipPath id="plume"><rect class="plume" x="${GAUCHE}" y="0" width="${ETENDUE}" height="${BASE}"/></clipPath>`,
    '<g clip-path="url(#plume)">',
    `<g id="jours">\n${traits(dansLesBornes, 'j', x, Math.max(1, pas * 0.85))}\n</g>`,
    `<g id="semaines">\n${traits(semaines, 's', x, Math.max(1, pas * 7 * 0.85))}\n</g>`,
    '</g>',
    `<path d="M${GAUCHE} ${BASE}h${ETENDUE}" stroke="${c.encre}" stroke-width="1.5"/>`,
    `<path d="${reperes.join('')}" stroke="${c.encre}" fill="none"/>`,
    annees.join('\n'),
    `<text class="fin" x="${GAUCHE + ETENDUE}" y="${BASE + 24}" text-anchor="end">${dateCourte(o.fin)}</text>`,
    `<g id="legende">\n${legende}\n</g>`,
    '</svg>',
    '',
  ].join('\n');
}

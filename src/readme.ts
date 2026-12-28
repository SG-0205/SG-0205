/*
  Les passages du README que le relevé réécrit. Chacun vit entre deux repères en commentaire ;
  tout le reste du fichier s'écrit à la main et n'est jamais touché.
*/
import { ETIQUETTES, type Bilan, type Etiquette } from './activite.ts';
import { enFrancais, nombre } from './dates.ts';
import { NOMS } from './palette.ts';
import type { Projet42 } from './svg-notes42.ts';

/** Dates des derniers relevés : GitHub (par l'Action) et moteur de marché (depuis la machine de Samuel). */
export type Releve = { github: string; moteur: string };

/** Remplace ce qui se trouve entre « <!-- releve:NOM --> » et « <!-- /releve:NOM --> ». */
export function remplacerZone(texte: string, nom: string, contenu: string): string {
  const debut = `<!-- releve:${nom} -->`;
  const fin = `<!-- /releve:${nom} -->`;
  const unique = (repere: string) => texte.split(repere).length === 2;
  const iDebut = texte.indexOf(debut);
  const iFin = texte.indexOf(fin);
  if (!unique(debut) || !unique(fin) || iFin < iDebut) throw new Error(`Repère releve:${nom} absent ou en double`);
  return `${texte.slice(0, iDebut + debut.length)}\n${contenu}\n${texte.slice(iFin)}`;
}

export function legendeTrace(b: Bilan, releve: Releve): string {
  const dernier = releve.github > releve.moteur ? releve.github : releve.moteur;
  const phrases = [
    `${nombre(b.jours)} jours de code depuis septembre 2024, ${nombre(b.commits)} commits.`,
    `Relevé du ${enFrancais(dernier)}.`,
  ];
  if (releve.moteur < releve.github) phrases.push(`Moteur de marché : relevé du ${enFrancais(releve.moteur)}.`);
  return phrases.join(' ');
}

export function tableauChiffres(b: Bilan): string {
  const lignes = [...ETIQUETTES]
    .sort((x, y) => b.parProjet[y].commits - b.parProjet[x].commits)
    .map((e) => `| ${NOMS[e]} | ${nombre(b.parProjet[e].jours)} | ${nombre(b.parProjet[e].commits)} |`);
  return [
    '| Projet | Jours | Commits |',
    '|---|---:|---:|',
    ...lignes,
    '',
    `Journée la plus chargée : ${enFrancais(b.record.date)}, ${nombre(b.record.commits)} commits.`,
    'Depuis le 23 décembre 2026, le relevé compte les commits de la branche principale de chaque dépôt, hors commits de fusion.',
    'La hauteur d’un trait suit le logarithme du nombre de commits du jour.',
  ].join('\n');
}

export function phraseDuMoment(r: { jours: number; projets: Etiquette[] }): string {
  if (r.jours === 0) return 'Aucun jour de code sur les 30 derniers.';
  const jours = r.jours === 1 ? '1 jour de code' : `${r.jours} jours de code`;
  const noms = r.projets.slice(0, 2).map((e) => NOMS[e]);
  const projets = noms.length > 1 ? `Projets les plus actifs : ${noms.join(', ')}.` : `Projet : ${noms[0]}.`;
  return `${jours} sur les 30 derniers. ${projets}`;
}

/** Dépôt public d'un projet 42, quand il en a un. */
const DEPOTS_42: Record<string, string> = {
  Libft: 'libft',
  ft_printf: 'ft_printf',
  push_swap: 'push_swap',
  minitalk: 'minitalk',
  'fract-ol': 'fractol',
  Philosophers: 'Philosophers',
  minishell: 'minishell',
  cub3d: 'cub3d',
  Inception: 'inception_42',
  ft_irc: 'ft_irc',
};

function depot42(nom: string): string | undefined {
  return nom.startsWith('CPP Module') ? 'CPP-42' : DEPOTS_42[nom];
}

export function phraseNotes42(projets: Projet42[]): string {
  if (projets.length === 1) return '1 projet ou examen validé.';
  const auDessus = projets.filter((p) => p.note > 100).length;
  const suite = auDessus > 0 ? `, dont ${auDessus} au-dessus de 100` : '';
  return `${projets.length} projets et examens validés${suite}.`;
}

export function tableauNotes42(projets: Projet42[]): string {
  const lignes = [...projets]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p) => {
      const depot = depot42(p.nom);
      const nom = depot ? `[${p.nom}](https://github.com/SG-0205/${depot})` : p.nom;
      return `| ${enFrancais(p.date)} | ${nom} | ${p.note} |`;
    });
  return ['| Date | Projet | Note sur 125 |', '|---|---|---:|', ...lignes].join('\n');
}

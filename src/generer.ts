/*
  Le générateur : lit les données, relève GitHub si on le lui demande, puis produit les quatre
  graphiques et les zones du README. Tout est calculé en mémoire avant la première écriture :
  une erreur, à n'importe quelle étape, ne modifie aucun fichier.

    node src/generer.ts            sans réseau, à partir des fichiers de data/
    node src/generer.ts --github   relève d'abord les commits (JETON_RELEVE, TABLE_PROJETS)
    … --github --accepter-recul    accepte un relevé qui compte moins de commits que le précédent
*/
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEBUT, FIN_SOCLE, bilan, fusionner, recents, total, type Jour } from './activite.ts';
import { ajouterJours, ecartEnJours, jourDeParis, nombre } from './dates.ts';
import { lireTable, type Table } from './etiquettes.ts';
import { releverGithub, type Requete } from './github.ts';
import {
  legendeTrace,
  phraseDuMoment,
  phraseNotes42,
  remplacerZone,
  tableauChiffres,
  tableauNotes42,
  type Releve,
} from './readme.ts';
import { dessinerNotes42, type Projet42 } from './svg-notes42.ts';
import { dessinerTrace } from './svg-trace.ts';

/** Au-delà de ce nombre de jours, la date du relevé avance même si rien n'a changé. */
const AGE_MAX_DU_RELEVE = 7;

/** Un jour par ligne : les différences se lisent dans l'historique git. */
function ecrireJours(jours: Jour[]): string {
  return jours.length ? `[\n${jours.map((j) => JSON.stringify(j)).join(',\n')}\n]\n` : '[]\n';
}

/** Lit les données d'un dossier (celui du dépôt), sans rien écrire. */
function lireDonnees(racine: string) {
  const json = <T>(fichier: string): T => JSON.parse(readFileSync(join(racine, fichier), 'utf8'));
  return {
    socle: json<Jour[]>('data/socle.json'),
    github: json<Jour[]>('data/github.json'),
    moteur: json<Jour[]>('data/moteur.json'),
    releve: json<Releve>('data/releve.json'),
    projets42: json<Projet42[]>('data/projets42.json'),
  };
}

/** Rend les chemins, relatifs à « racine », des fichiers réellement modifiés. */
export async function generer(o: {
  racine: string;
  aujourdHui: string;
  github?: { jeton: string; login: string; table: Table; requete?: Requete; accepterRecul?: boolean };
}): Promise<string[]> {
  const donnees = lireDonnees(o.racine);
  const readme = readFileSync(join(o.racine, 'README.md'), 'utf8');
  let { github, releve } = donnees;

  if (o.github) {
    const { accepterRecul, ...acces } = o.github;
    const nouveau = await releverGithub({ ...acces, depuis: ajouterJours(FIN_SOCLE, 1) });
    // Un jeton qui ne voit plus tous les dépôts rendrait un relevé amputé : on refuse plutôt que d'effacer le tracé.
    const commits = (liste: Jour[]) => liste.reduce((somme, j) => somme + total(j), 0);
    if (!accepterRecul && commits(nouveau) < commits(github)) {
      const n = commits(nouveau);
      throw new Error(
        `Relevé GitHub en recul : ${n} commit${n > 1 ? 's' : ''} au lieu de ${commits(github)}. ` +
          'Le jeton voit-il encore tous les dépôts ? Pour accepter ce relevé : --accepter-recul',
      );
    }
    const change = ecrireJours(nouveau) !== ecrireJours(github);
    // Une nuit sans changement ne déplace pas la date : pas de commit pour rien.
    if (change || ecartEnJours(releve.github, o.aujourdHui) >= AGE_MAX_DU_RELEVE) {
      releve = { ...releve, github: o.aujourdHui };
    }
    github = nouveau;
  }

  const jours = fusionner(donnees.socle, github, donnees.moteur);
  const fin = releve.github > releve.moteur ? releve.github : releve.moteur;
  const b = bilan(jours);

  let texte = readme;
  texte = remplacerZone(texte, 'trace', legendeTrace(b, releve));
  texte = remplacerZone(texte, 'chiffres', tableauChiffres(b));
  texte = remplacerZone(texte, 'moment', phraseDuMoment(recents(jours, fin)));
  texte = remplacerZone(texte, 'bilan42', phraseNotes42(donnees.projets42));
  texte = remplacerZone(texte, 'notes42', tableauNotes42(donnees.projets42));

  const fichiers: [string, string][] = [
    ['data/github.json', ecrireJours(github)],
    ['data/releve.json', `${JSON.stringify(releve)}\n`],
    ['assets/trace-clair.svg', dessinerTrace(jours, { theme: 'clair', debut: DEBUT, fin })],
    ['assets/trace-sombre.svg', dessinerTrace(jours, { theme: 'sombre', debut: DEBUT, fin })],
    ['assets/notes42-clair.svg', dessinerNotes42(donnees.projets42, 'clair')],
    ['assets/notes42-sombre.svg', dessinerNotes42(donnees.projets42, 'sombre')],
    ['README.md', texte],
  ];

  // Tout est prêt : seuls les fichiers dont le contenu change sont écrits.
  const ecrits: string[] = [];
  for (const [fichier, contenu] of fichiers) {
    const chemin = join(o.racine, fichier);
    if (existsSync(chemin) && readFileSync(chemin, 'utf8') === contenu) continue;
    mkdirSync(dirname(chemin), { recursive: true });
    writeFileSync(chemin, contenu);
    ecrits.push(fichier);
  }
  return ecrits;
}

/** La ligne de bilan affichée en fin de production. Aucun nom de dépôt : les journaux de l'Action sont publics. */
export function ligneDeBilan(racine: string): string {
  const d = lireDonnees(racine);
  const b = bilan(fusionner(d.socle, d.github, d.moteur));
  return `Relevé : ${nombre(b.jours)} jours de code, ${nombre(b.commits)} commits.`;
}

async function principal(): Promise<void> {
  const racine = process.cwd();
  const aujourdHui = jourDeParis(new Date().toISOString());
  let github: { jeton: string; login: string; table: Table; accepterRecul: boolean } | undefined;
  if (process.argv.includes('--github')) {
    const jeton = process.env.JETON_RELEVE;
    if (!jeton?.trim()) throw new Error('JETON_RELEVE absent');
    github = {
      jeton: jeton.trim(),
      login: process.env.GITHUB_REPOSITORY_OWNER || 'SG-0205',
      table: lireTable(process.env.TABLE_PROJETS),
      accepterRecul: process.argv.includes('--accepter-recul'),
    };
  }
  await generer({ racine, aujourdHui, github });
  console.log(ligneDeBilan(racine));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  principal().catch((erreur: unknown) => {
    console.error(erreur instanceof Error ? erreur.message : 'Erreur inattendue');
    process.exit(1);
  });
}

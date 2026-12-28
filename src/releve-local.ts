/*
  Relevé d'un dépôt qui ne vit pas sur GitHub (le moteur de marché), depuis la machine de Samuel.

    node src/releve-local.ts <chemin du dépôt> [--auteur <adresse>]…

  Compte les commits de Samuel sur la branche courante, hors fusions, par jour de Paris,
  écrit data/moteur.json, date le relevé du jour, puis relance la production sans réseau.
  Reste ensuite à commiter et à pousser.
*/
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIN_SOCLE, type Etiquette, type Jour } from './activite.ts';
import { jourDeParis } from './dates.ts';
import { generer, ligneDeBilan } from './generer.ts';

/** « sortieGit » : une date « AAAA-MM-JJ » par ligne, une ligne par commit. */
export function compterParJour(sortieGit: string, etiquette: Etiquette): Jour[] {
  const parDate = new Map<string, number>();
  for (const ligne of sortieGit.split('\n')) {
    const date = ligne.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date <= FIN_SOCLE) continue;
    parDate.set(date, (parDate.get(date) ?? 0) + 1);
  }
  return [...parDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, n]) => ({ date, [etiquette]: n }) as Jour);
}

async function principal(): Promise<void> {
  const args = process.argv.slice(2);
  const auteurs: string[] = [];
  let chemin: string | undefined;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--auteur') auteurs.push(args[(i += 1)] ?? '');
    else chemin = args[i];
  }
  if (!chemin || auteurs.includes('')) throw new Error('Usage : node src/releve-local.ts <chemin du dépôt> [--auteur <adresse>]…');

  const git = (...a: string[]) =>
    execFileSync('git', ['-C', chemin, ...a], { encoding: 'utf8', env: { ...process.env, TZ: 'Europe/Paris' } });
  if (auteurs.length === 0) auteurs.push(git('config', 'user.email').trim());

  const sortie = git(
    'log',
    '--no-merges',
    '--date=format-local:%Y-%m-%d',
    '--pretty=%ad',
    ...auteurs.map((a) => `--author=${a}`),
  );

  const racine = process.cwd();
  const aujourdHui = jourDeParis(new Date().toISOString());
  const jours = compterParJour(sortie, 'moteur');
  const releve = JSON.parse(readFileSync(join(racine, 'data/releve.json'), 'utf8'));
  writeFileSync(join(racine, 'data/moteur.json'), jours.length ? `[\n${jours.map((j) => JSON.stringify(j)).join(',\n')}\n]\n` : '[]\n');
  writeFileSync(join(racine, 'data/releve.json'), `${JSON.stringify({ ...releve, moteur: aujourdHui })}\n`);
  await generer({ racine, aujourdHui });
  const commits = jours.reduce((somme, j) => somme + (j.moteur ?? 0), 0);
  console.log(`Moteur : ${commits} commits sur ${jours.length} jours depuis le 23 décembre 2026.`);
  console.log(ligneDeBilan(racine));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  principal().catch((erreur: unknown) => {
    console.error(erreur instanceof Error ? erreur.message : 'Erreur inattendue');
    process.exit(1);
  });
}

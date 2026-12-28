import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generer } from './generer.ts';
import type { Requete } from './github.ts';

const depot = fileURLToPath(new URL('..', import.meta.url));

/** Un dossier d'essai : le socle et le README réels, des relevés vides datés du 22 décembre 2026. */
function preparer(): string {
  const racine = mkdtempSync(join(tmpdir(), 'profil-'));
  mkdirSync(join(racine, 'data'));
  for (const f of ['data/socle.json', 'data/projets42.json', 'README.md']) cpSync(join(depot, f), join(racine, f));
  writeFileSync(join(racine, 'data/github.json'), '[]\n');
  writeFileSync(join(racine, 'data/moteur.json'), '[]\n');
  writeFileSync(join(racine, 'data/releve.json'), '{"github":"2026-12-22","moteur":"2026-12-22"}\n');
  return racine;
}

const lire = (racine: string, f: string) => readFileSync(join(racine, f), 'utf8');

function empreinte(racine: string): string {
  const h = createHash('sha256');
  for (const f of (readdirSync(racine, { recursive: true }) as string[]).sort()) {
    h.update(f);
    try {
      h.update(readFileSync(join(racine, f)));
    } catch {
      // dossier
    }
  }
  return h.digest('hex');
}

/** Fausse API : un seul dépôt public, dont les commits sont donnés par leurs dates. */
function api(dates: string[]): Requete {
  return async (url) =>
    new Response(
      JSON.stringify(
        url.includes('/user/repos')
          ? [{ name: 'un-depot', full_name: 'SG-0205/un-depot', fork: false, pushed_at: '2027-01-02T10:00:00Z' }]
          : dates.map((date) => ({ commit: { author: { date } }, parents: [{}] })),
      ),
    );
}
const github = (dates: string[]) => ({ jeton: 'j', login: 'SG-0205', table: {}, requete: api(dates) });
const DEUX_COMMITS = ['2026-12-24T10:00:00Z', '2026-12-24T11:00:00Z'];

test('sans réseau : produit les quatre graphiques et remplit les cinq zones', async () => {
  const racine = preparer();
  const ecrits = await generer({ racine, aujourdHui: '2026-12-28' });
  assert.deepEqual(ecrits.sort(), [
    'README.md',
    'assets/notes42-clair.svg',
    'assets/notes42-sombre.svg',
    'assets/trace-clair.svg',
    'assets/trace-sombre.svg',
  ]);
  const readme = lire(racine, 'README.md');
  assert.ok(readme.includes('297 jours de code depuis septembre 2024, 1\u202f104 commits. Relevé du 22 décembre 2026.'));
  assert.ok(readme.includes('| Moteur de marché | 226 | 494 |'));
  assert.ok(readme.includes('23 jours de code sur les 30 derniers. Projets les plus actifs : Scoring de crédit, Moteur de marché.'));
  assert.ok(readme.includes('31 projets et examens validés, dont 9 au-dessus de 100.'));
  assert.ok(readme.includes('| 20 mai 2023 | [Libft](https://github.com/SG-0205/libft) | 125 |'));
  assert.ok(lire(racine, 'assets/trace-clair.svg').includes('>22 déc. 2026<'));
  assert.ok(lire(racine, 'assets/trace-sombre.svg').includes('#0B101C'));
});

test('une seconde production ne modifie rien, même un autre jour', async () => {
  const racine = preparer();
  await generer({ racine, aujourdHui: '2026-12-28' });
  assert.deepEqual(await generer({ racine, aujourdHui: '2026-12-29' }), []);
});

test('relevé GitHub nouveau : données, date, graphiques et README changent', async () => {
  const racine = preparer();
  const ecrits = await generer({ racine, aujourdHui: '2026-12-27', github: github(DEUX_COMMITS) });
  assert.ok(ecrits.includes('data/github.json') && ecrits.includes('data/releve.json'));
  assert.deepEqual(JSON.parse(lire(racine, 'data/github.json')), [{ date: '2026-12-24', outils: 2 }]);
  assert.deepEqual(JSON.parse(lire(racine, 'data/releve.json')), { github: '2026-12-27', moteur: '2026-12-22' });
  assert.ok(
    lire(racine, 'README.md').includes(
      '298 jours de code depuis septembre 2024, 1\u202f106 commits. Relevé du 27 décembre 2026. Moteur de marché : relevé du 22 décembre 2026.',
    ),
  );
  assert.ok(lire(racine, 'assets/trace-clair.svg').includes('>27 déc. 2026<'));
});

test('relevé GitHub identique et récent : la date ne bouge pas, rien n’est écrit', async () => {
  const racine = preparer();
  await generer({ racine, aujourdHui: '2026-12-27', github: github(DEUX_COMMITS) });
  assert.deepEqual(await generer({ racine, aujourdHui: '2026-12-29', github: github(DEUX_COMMITS) }), []);
  assert.equal(JSON.parse(lire(racine, 'data/releve.json')).github, '2026-12-27');
});

test('relevé GitHub identique mais vieux de sept jours : la date avance', async () => {
  const racine = preparer();
  await generer({ racine, aujourdHui: '2026-12-27', github: github(DEUX_COMMITS) });
  const ecrits = await generer({ racine, aujourdHui: '2027-01-03', github: github(DEUX_COMMITS) });
  assert.equal(JSON.parse(lire(racine, 'data/releve.json')).github, '2027-01-03');
  assert.ok(!ecrits.includes('data/github.json'));
  assert.ok(lire(racine, 'README.md').includes('Relevé du 3 janvier 2027.'));
});

test('erreur de l’API : aucun fichier modifié', async () => {
  const racine = preparer();
  const avant = empreinte(racine);
  const requete: Requete = async () => new Response('', { status: 500 });
  await assert.rejects(
    generer({ racine, aujourdHui: '2026-12-28', github: { jeton: 'j', login: 'l', table: {}, requete } }),
    /GitHub a répondu 500/,
  );
  assert.equal(empreinte(racine), avant);
});

test('repère effacé du README : erreur qui le nomme, aucun fichier modifié', async () => {
  const racine = preparer();
  writeFileSync(join(racine, 'README.md'), lire(racine, 'README.md').replace('<!-- /releve:moment -->', ''));
  const avant = empreinte(racine);
  await assert.rejects(generer({ racine, aujourdHui: '2026-12-28' }), /Repère releve:moment absent ou en double/);
  assert.equal(empreinte(racine), avant);
  assert.ok(!existsSync(join(racine, 'assets')));
});

test('en ligne de commande, sans table des projets : sortie 1, message clair, rien d’écrit', () => {
  const racine = preparer();
  const avant = empreinte(racine);
  const { JETON_RELEVE: _j, TABLE_PROJETS: _t, ...env } = process.env;
  const r = spawnSync(process.execPath, [join(depot, 'src/generer.ts'), '--github'], {
    cwd: racine,
    env: { ...env, JETON_RELEVE: 'j' },
    encoding: 'utf8',
  });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /TABLE_PROJETS absente/);
  assert.equal(empreinte(racine), avant);
});

test('en ligne de commande, sans réseau : une ligne de bilan, sans nom de dépôt', () => {
  const racine = preparer();
  const sortie = execFileSync(process.execPath, [join(depot, 'src/generer.ts')], { cwd: racine, encoding: 'utf8' });
  assert.equal(sortie, 'Relevé : 297 jours de code, 1\u202f104 commits.\n');
});

test('relevé GitHub en recul (jeton qui ne voit plus tout) : refusé, aucun fichier modifié', async () => {
  const racine = preparer();
  await generer({ racine, aujourdHui: '2026-12-27', github: github(DEUX_COMMITS) });
  const avant = empreinte(racine);
  await assert.rejects(
    generer({ racine, aujourdHui: '2026-12-28', github: github([DEUX_COMMITS[0]]) }),
    /Relevé GitHub en recul : 1 commit au lieu de 2/,
  );
  assert.equal(empreinte(racine), avant);
});

test('relevé GitHub en recul accepté sur demande explicite', async () => {
  const racine = preparer();
  await generer({ racine, aujourdHui: '2026-12-27', github: github(DEUX_COMMITS) });
  await generer({ racine, aujourdHui: '2026-12-28', github: { ...github([DEUX_COMMITS[0]]), accepterRecul: true } });
  assert.deepEqual(JSON.parse(lire(racine, 'data/github.json')), [{ date: '2026-12-24', outils: 1 }]);
});

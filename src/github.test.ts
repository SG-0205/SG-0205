import { test } from 'node:test';
import assert from 'node:assert/strict';
import { releverGithub, type Requete } from './github.ts';

type Reponse = { statut?: number; corps?: unknown; suite?: string };

/** Fausse API : la première route dont le motif est dans l'adresse répond. Note les appels reçus. */
function fausseApi(routes: [string, Reponse][]) {
  const appels: { url: string; headers: Record<string, string> }[] = [];
  const requete: Requete = async (url, init) => {
    appels.push({ url, headers: init.headers });
    const route = routes.find(([motif]) => url.includes(motif));
    if (!route) return new Response('[]', { status: 404 });
    const { statut = 200, corps = [], suite } = route[1];
    const headers: Record<string, string> = suite ? { link: `<${suite}>; rel="next", <${suite}>; rel="last"` } : {};
    return new Response(JSON.stringify(corps), { status: statut, headers });
  };
  return { requete, appels };
}

const depot = (name: string, plus: Record<string, unknown> = {}) => ({
  name,
  full_name: `SG-0205/${name}`,
  fork: false,
  pushed_at: '2026-12-27T10:00:00Z',
  ...plus,
});
const commit = (date: string, parents = 1) => ({
  commit: { author: { date } },
  parents: Array.from({ length: parents }, (_, i) => ({ sha: String(i) })),
});

const API = 'https://api.github.com';
const base = { jeton: 'jeton-tres-secret', login: 'SG-0205', depuis: '2026-12-23' };

test('compte par jour de Paris et par étiquette, suit les pages, écarte les fusions', async () => {
  const { requete, appels } = fausseApi([
    ['/user/repos?affiliation=owner&per_page=100&page=2', { corps: [depot('beta'), depot('prive')] }],
    [
      '/user/repos',
      {
        corps: [depot('alpha'), depot('un-fork', { fork: true }), depot('endormi', { pushed_at: '2026-11-01T10:00:00Z' })],
        suite: `${API}/user/repos?affiliation=owner&per_page=100&page=2`,
      },
    ],
    ['/repos/SG-0205/alpha/commits?page=2', { corps: [commit('2026-12-24T09:00:00Z', 2), commit('2026-12-24T10:00:00Z')] }],
    [
      '/repos/SG-0205/alpha/commits',
      {
        corps: [commit('2026-12-22T23:30:00Z'), commit('2026-12-23T10:00:00Z')],
        suite: `${API}/repos/SG-0205/alpha/commits?page=2`,
      },
    ],
    ['/repos/SG-0205/beta/commits', { corps: [commit('2026-12-24T08:00:00Z'), commit('2026-12-24T08:05:00Z'), commit('2026-12-24T08:10:00Z')] }],
  ]);

  const jours = await releverGithub({ ...base, table: { alpha: 'scoring', prive: null }, requete });

  assert.deepEqual(jours, [
    { date: '2026-12-23', scoring: 2 },
    { date: '2026-12-24', scoring: 1, outils: 3 },
  ]);
  const adresses = appels.map((a) => a.url);
  assert.ok(!adresses.some((a) => a.includes('/un-fork/') || a.includes('/prive/') || a.includes('/endormi/')));
  assert.ok(adresses.some((a) => a.includes('/repos/SG-0205/alpha/commits?author=SG-0205&since=2026-12-22T00:00:00Z&per_page=100')));
});

test('un dépôt vide (409) est sauté', async () => {
  const { requete } = fausseApi([
    ['/user/repos', { corps: [depot('alpha'), depot('vide')] }],
    ['/repos/SG-0205/vide/commits', { statut: 409, corps: { message: 'Git Repository is empty.' } }],
    ['/repos/SG-0205/alpha/commits', { corps: [commit('2026-12-23T10:00:00Z')] }],
  ]);
  assert.deepEqual(await releverGithub({ ...base, table: {}, requete }), [{ date: '2026-12-23', outils: 1 }]);
});

test('un commit daté d’avant le premier jour à Paris est écarté', async () => {
  const { requete } = fausseApi([
    ['/user/repos', { corps: [depot('alpha')] }],
    ['/repos/SG-0205/alpha/commits', { corps: [commit('2026-12-22T22:00:00Z')] }],
  ]);
  assert.deepEqual(await releverGithub({ ...base, table: {}, requete }), []);
});

test('une erreur ne nomme ni le dépôt ni l’adresse', async () => {
  const { requete } = fausseApi([
    ['/user/repos', { corps: [depot('depot-secret')] }],
    ['/repos/SG-0205/depot-secret/commits', { statut: 500 }],
  ]);
  await assert.rejects(releverGithub({ ...base, table: {}, requete }), (e: Error) => e.message === 'GitHub a répondu 500');
});

test('une liste de dépôts refusée (403) arrête le relevé', async () => {
  const { requete } = fausseApi([['/user/repos', { statut: 403 }]]);
  await assert.rejects(releverGithub({ ...base, table: {}, requete }), /^Error: GitHub a répondu 403$/);
});

test('le jeton part dans Authorization et jamais dans l’adresse', async () => {
  const { requete, appels } = fausseApi([
    ['/user/repos', { corps: [depot('alpha')] }],
    ['/repos/SG-0205/alpha/commits', { corps: [] }],
  ]);
  await releverGithub({ ...base, table: {}, requete });
  assert.equal(appels.length, 2);
  for (const a of appels) {
    assert.equal(a.headers.Authorization, 'Bearer jeton-tres-secret');
    assert.ok(!a.url.includes('jeton-tres-secret'));
  }
});

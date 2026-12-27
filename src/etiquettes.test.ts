import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireTable, etiquetteDe } from './etiquettes.ts';

test('lireTable refuse une table absente', () => {
  assert.throws(() => lireTable(undefined), /TABLE_PROJETS absente/);
  assert.throws(() => lireTable('  '), /TABLE_PROJETS absente/);
});

test('lireTable refuse un texte qui n’est pas un objet JSON', () => {
  assert.throws(() => lireTable('{pas du json'), /TABLE_PROJETS illisible/);
  assert.throws(() => lireTable('["a"]'), /TABLE_PROJETS illisible/);
});

test('lireTable refuse une étiquette inconnue sans nommer le dépôt', () => {
  assert.throws(
    () => lireTable('{"depot-secret":"inconnue"}'),
    (e: Error) => /étiquette inconnue/.test(e.message) && !e.message.includes('depot-secret'),
  );
});

test('lireTable accepte étiquettes et dépôts écartés', () => {
  assert.deepEqual(lireTable('{"a":"scoring","b":null}'), { a: 'scoring', b: null });
});

test('etiquetteDe : table secrète, puis table publique, sinon outils', () => {
  assert.equal(etiquetteDe('libft', {}), '42');
  assert.equal(etiquetteDe('libft', { libft: 'outils' }), 'outils');
  assert.equal(etiquetteDe('jamais-vu', {}), 'outils');
  assert.equal(etiquetteDe('SG-0205', {}), null);
  assert.equal(etiquetteDe('archive', { archive: null }), null);
});

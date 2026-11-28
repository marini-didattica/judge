import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fuzzyScore, normalize } from '../src/lib/fuzzy.js';

test('normalize ignores case and diacritics', () => {
  assert.equal(normalize('Città È'), 'citta e');
});

test('empty query matches everything', () => {
  assert.ok(fuzzyScore('', 'Somma di due numeri') > 0);
  assert.ok(fuzzyScore('   ', 'Somma di due numeri') > 0);
});

test('exact prefix beats a match in the middle', () => {
  const prefix = fuzzyScore('massimo', 'Massimo di una lista');
  const middle = fuzzyScore('massimo', 'Calcola il massimo');
  assert.ok(prefix > middle);
});

test('diacritics and case are ignored', () => {
  assert.ok(fuzzyScore('citta', 'Città') > 0);
  assert.ok(fuzzyScore('PERCHE', 'Perché') > 0);
});

test('subsequence matches are accepted', () => {
  assert.ok(fuzzyScore('ftrl', 'Fattoriale') > 0);
});

test('missing letters do not match', () => {
  assert.equal(fuzzyScore('xyz', 'Fattoriale'), 0);
});

test('every word of a multi-word query must match', () => {
  assert.ok(fuzzyScore('somma numeri', 'Somma di due numeri') > 0);
  assert.ok(fuzzyScore('somma lettere', 'Somma di due numeri') === 0);
});

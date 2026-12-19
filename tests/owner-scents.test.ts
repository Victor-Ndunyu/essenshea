import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ownerScentAnswer } from '../lib/owner-scents.ts';
const library = JSON.parse(readFileSync(new URL('../website/data/fragrances.json', import.meta.url), 'utf8')).collections;

test('owner can search across collections without inventing stock', () => {
  const answer = ownerScentAnswer('/scents GARDENIA', library)!;
  assert.match(answer, /^1 scent listed/);
  assert.match(answer, /Stock not verified/);
  assert.match(answer, /Exotic fragrances/);
  assert.match(answer, /Fragrance oils/);
  assert.match(ownerScentAnswer('What scents do we have?', library)!, /Vanilla Bliss/);
  assert.match(ownerScentAnswer('/scents missing-scent', library)!, /Confirm sourcing/);
  assert.equal(ownerScentAnswer('change the price of vanilla', library), null);
  assert.equal(ownerScentAnswer('what scents are selling best?', library), null);
});

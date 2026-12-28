import test from 'node:test';
import assert from 'node:assert/strict';
import { checkScore } from '../lib/score.js';

const ok = { id: 'mabc1234xyz', name: 'Vic', cash: 812.5, sold: 900, ripped: 3, custom: false };
const err = change => checkScore({ ...ok, ...change }).error;

test('accepts a normal year', () => assert.deepEqual(checkScore(ok).score, ok));
test('accepts ordinary names that contain rude letters', () => {
  for (const name of ['Cassandra', 'Class 7B', 'José', '小明', 'Hancock']) assert.equal(err({ name }), undefined, name);
});
test('rejects rude, blank and long nicknames', () => {
  for (const name of ['fuck', 'f u c k', 'sh1t', '', '   ', '...', 'x'.repeat(13), 5]) assert.equal(err({ name }), 'name', String(name));
});
test('rejects impossible results', () => {
  for (const c of [{ cash: 1e6 }, { cash: '5' }, { cash: NaN }, { sold: -1 }, { sold: 1.5 }, { ripped: 999 }, { id: "x';--" }]) assert.equal(err(c), 'invalid', JSON.stringify(c));
  assert.equal(checkScore(null).error, 'invalid');
});
test('limits runaway debt', () => assert.equal(checkScore({ ...ok, cash: -1e15 }).score.cash, -999999999));

import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from 'obscenity';

const rude = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });

const LOWEST = -999_999_999;      // runaway debts are stored as this
const MAX_SOLD = 2_000_000;
const MAX_RIPPED = 150;           // a trip takes at least two days of a nine-month year
const MAX_PER_CANDY = 10;         // no one buys candy above about $10
const START = { normal: 40, custom: 500 }; // default and highest starting cash in the game

const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

/* Checks one submitted score. Returns { score } or { error }.
   The game runs in the player's browser, so this can only reject impossible
   results. It cannot prove that a believable one was really played. */
export function checkScore(b) {
  if (!b || typeof b !== 'object') return { error: 'invalid' };
  if (typeof b.id !== 'string' || !/^[a-z0-9]{8,24}$/.test(b.id)) return { error: 'invalid' };

  const name = typeof b.name === 'string'
    ? b.name.normalize('NFKC').replace(/[\p{C}\p{Z}\s]+/gu, ' ').trim()
    : '';
  if (!name || [...name].length > 12 || !/[\p{L}\p{N}]/u.test(name)) return { error: 'name' };
  if (rude.hasMatch(name) || rude.hasMatch(name.replace(/[^\p{L}\p{N}]/gu, ''))) return { error: 'name' };

  if (!whole(b.sold, MAX_SOLD) || !whole(b.ripped, MAX_RIPPED)) return { error: 'invalid' };
  if (typeof b.cash !== 'number' || !Number.isFinite(b.cash)) return { error: 'invalid' };
  const custom = b.custom === true;
  if (b.cash > (custom ? START.custom : START.normal) + b.sold * MAX_PER_CANDY) return { error: 'invalid' };

  const cash = Math.max(LOWEST, Math.round(b.cash * 100) / 100);
  return { score: { id: b.id, name, cash, sold: b.sold, ripped: b.ripped, custom } };
}

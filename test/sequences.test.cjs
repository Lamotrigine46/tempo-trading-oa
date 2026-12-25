'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const levels = [3, 0, 1, 2]; // Core, Hard, Advanced, Expert
function load(seed) {
  const math = Object.create(Math);
  math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const api = vm.createContext({ Math: math });
  for (const file of ['sequences.js', 'core.js']) {
    const filename = join(__dirname, '..', 'public', 'js', file);
    vm.runInContext(readFileSync(filename, 'utf8'), api, { filename });
  }
  return api;
}

// Recover the displayed values independently. Give every term the same power-of-ten
// denominator so differences, products and ratio checks need no rounding tolerance.
function parse({ q, a, terms }) {
  const tokens = q.split(', ');
  const gap = tokens.indexOf('?');
  assert.ok(gap >= 4, 'Show enough terms before the gap to infer the rule');
  assert.equal(tokens.lastIndexOf('?'), gap);
  assert.deepEqual(
    Array.from(terms),
    tokens.map((s) => (s === '?' ? null : Number(s))),
  );
  tokens[gap] = a;
  for (const value of tokens) assert.match(value, /^-?\d+(?:\.\d+)?$/);
  const places = Math.max(...tokens.map((x) => (x.split('.')[1] || '').length));
  const values = tokens.map((x) => {
    const [whole, decimal = ''] = x.split('.');
    return BigInt(whole + decimal.padEnd(places, '0'));
  });
  return { values, gap };
}

const gaps = (xs) => xs.slice(1).map((x, i) => x - xs[i]);
const constant = (xs) => xs.every((x) => x === xs[0]);
const geometric = (xs) =>
  !xs.includes(0n) && xs.slice(1).every((x, i) => x * xs[0] === xs[i] * xs[1]);

// Infer the intended rule from the visible prefix. Check every transition, including
// the one into the missing term and any checks after it.
function verify(type, xs, gap) {
  const d = gaps(xs);
  // For example, 6, 10, 18, 30 can continue with 46 (constant second differences)
  // or 50 (sum of the last two plus two). Require an extra clue for this overlap.
  if ((type === 1 || type === 6) && xs.length === 5) {
    assert.ok(d[1] !== 2n * d[0] || d[2] !== 3n * d[0], 'Ambiguous four-term prefix');
  }
  switch (type) {
    case 0:
      assert.ok(constant(d) && d[0] !== 0n);
      break;
    case 1:
      assert.ok(constant(gaps(d)) && !constant(d));
      break;
    case 2:
      assert.ok(geometric(xs) && !constant(xs));
      break;
    case 3: {
      assert.ok(gap >= 5);
      const m = (xs[3] - xs[1]) / (xs[2] - xs[0]);
      const b = xs[1] - m * xs[0];
      assert.ok(m > 1n && d[1] !== 0n);
      for (let i = 1; i < xs.length; i++) {
        assert.equal(xs[i], i % 2 ? m * xs[i - 1] + b : xs[i - 1] + d[1]);
      }
      break;
    }
    case 4:
      // Three terms alone can suggest a ratio or a constant second difference.
      assert.ok(gap >= 6 && gap + 2 < xs.length, 'Include a same-parity check after the gap');
      for (const parity of [0, 1]) {
        const strand = xs.filter((_, i) => i % 2 === parity);
        assert.ok(strand.length >= 4);
        assert.ok(constant(gaps(strand)) || geometric(strand));
      }
      break;
    case 5:
      assert.ok(geometric(d) && !constant(d));
      break;
    case 6: {
      const offsets = xs.slice(2).map((x, i) => x - xs[i] - xs[i + 1]);
      assert.ok(constant(offsets));
      break;
    }
    case 7: {
      const m = d[1] / d[0];
      const b = xs[1] - m * xs[0];
      assert.ok(m > 1n || m < -1n);
      assert.notEqual(b, 0n);
      for (let i = 1; i < xs.length; i++) assert.equal(xs[i], m * xs[i - 1] + b);
      break;
    }
    default:
      assert.fail('Unknown sequence type ' + type);
  }
}

for (const level of levels) {
  for (let type = 0; type < 8; type++) {
    test('sequenceProblem level ' + level + ', template ' + type, () => {
      const seed = 20261225 + level * 8 + type;
      const api = load(seed);
      for (let sample = 0; sample < 100; sample++) {
        const item = api.sequenceProblem(level, type);
        try {
          for (const field of [item.tag, item.hint, item.why]) {
            assert.match(field, /\S/);
            assert.doesNotMatch(field, /undefined|NaN|Infinity|\[object Object\]/);
          }
          const { values, gap } = parse(item);
          if (level !== 3) assert.ok(gap + 1 < values.length, 'Missing check term');
          verify(type, values, gap);
          assert.ok(api.equal(api.numberParts(item.a), item.a));
        } catch (error) {
          throw new Error(`Seed ${seed}, sample ${sample}, ${item.q} → ${item.a}`, {
            cause: error,
          });
        }
      }
    });
  }
}

test('Sequence sessions balance mixed patterns and honour focused drills without repeats', () => {
  const api = load(20261225);
  for (const level of levels) {
    for (let pattern = -1; pattern < 8; pattern++) {
      const items = api.build({ topic: 3, level, pattern, n: 60 });
      assert.equal(items.length, 60);
      assert.equal(
        new Set(items.map((x) => x.q)).size,
        60,
        'Duplicate in ' + level + '/' + pattern,
      );
      assert.ok(items.every((x) => x.group === 2 && x.type >= 0 && x.type < 8));
      if (pattern !== -1) {
        assert.ok(items.every((x) => x.type === pattern));
      } else {
        for (let i = 0; i < items.length; i += 8) {
          const cycle = items.slice(i, i + 8);
          assert.equal(new Set(cycle.map((x) => x.type)).size, cycle.length);
        }
      }
    }
  }
});

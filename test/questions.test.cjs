'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

// Each template gets a reproducible stream, independent of test order and host randomness.
function generator(file, name, seed) {
  const math = Object.create(Math);
  math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const context = vm.createContext({ Math: math });
  for (const filename of ['core-drill.js', file]) {
    const source = readFileSync(join(__dirname, '..', 'public', 'js', filename), 'utf8');
    vm.runInContext(source, context, { filename });
  }
  return context[name];
}

// Independent exact arithmetic. Keeping unreduced pairs is enough for these short
// expressions, and comparing cross-products avoids any rounding tolerance.
function number(text) {
  assert.match(text, /^-?\d+(?:\.\d+|\/[1-9]\d*)?$/);
  if (text.includes('/')) return text.split('/').map(BigInt);
  const [whole, fraction = ''] = text.split('.');
  return [BigInt(whole + fraction), 10n ** BigInt(fraction.length)];
}

const add = ([a, b], [c, d]) => [a * d + b * c, b * d];
const sub = ([a, b], [c, d]) => [a * d - b * c, b * d];
const mul = ([a, b], [c, d]) => [a * c, b * d];
function div([a, b], [c, d]) {
  assert.notEqual(c, 0n, 'Division by zero in prompt');
  return [a * d, b * c];
}

// Parse the displayed expression, never executing the question as JavaScript.
function expression(q) {
  const tokens = q.split(' ');
  const operand = () => number(tokens.shift().replace(/^\((\d+\/\d+)\)$/, '$1'));
  function product() {
    let value = operand();
    while (tokens[0] === '×' || tokens[0] === '÷') {
      const op = tokens.shift() === '×' ? mul : div;
      value = op(value, operand());
    }
    return value;
  }
  let value = product();
  while (tokens.length) {
    const op = tokens.shift();
    assert.match(op, /^[+−]$/);
    value = (op === '+' ? add : sub)(value, product());
  }
  return value;
}

const hundred = number('100');
const change = (start, end) => mul(hundred, div(sub(end, start), start));

// The wording determines both the calculation and the unit required by the user.
// Check the grammar before reading the quantities in their displayed order.
function solve(q) {
  const [a, b, c, d] = q.match(/\d+(?:\.\d+)?/g).map(number);
  const percent = (expected) => ({ expected, unit: '%' });
  const plain = (expected) => ({ expected, unit: undefined });
  if (/^[\d.]+% of \d+$/.test(q)) {
    return plain(div(mul(a, b), hundred));
  }
  if (/^\d+\/\d+ of \d+$/.test(q)) {
    return plain(mul(div(a, b), c));
  }
  if (/^£\d+ (rises|falls) by \d+%\. New price \(£\)\?$/.test(q)) {
    const difference = div(mul(a, b), hundred);
    return plain(q.includes('falls') ? sub(a, difference) : add(a, difference));
  }
  if (/^£\d+ to £\d+\. Percentage change\?$/.test(q)) {
    return percent(change(a, b));
  }
  if (/^A : B = \d+ : \d+\. Total = \d+\. Find (B − A|A)\.$/.test(q)) {
    const shareA = div(mul(c, a), add(a, b));
    const shareB = sub(c, shareA);
    return plain(q.endsWith('Find A.') ? shareA : sub(shareB, shareA));
  }
  if (
    /^After a [\d.]+% (rise|fall), the price is £[\d.]+\. Find the original price in pounds\.$/.test(
      q,
    )
  ) {
    const factor = q.includes('rise') ? add(hundred, a) : sub(hundred, a);
    return plain(div(mul(b, hundred), factor));
  }
  if (
    /^A price rises [\d.]+%, then falls [\d.]+%\. Find the signed net percentage change\.$/.test(q)
  ) {
    const end = div(mul(add(hundred, a), sub(hundred, b)), hundred);
    return percent(sub(end, hundred));
  }
  if (/^A rate moves from [\d.]+% to [\d.]+%\. Find the signed change in basis points\.$/.test(q)) {
    return plain(mul(sub(b, a), hundred));
  }
  if (
    /^A rate (rises|falls) by [\d.]+ basis points to [\d.]+%\. What was the starting rate \(%\)\?$/.test(
      q,
    )
  ) {
    return percent((q.includes('rises') ? sub : add)(b, div(a, hundred)));
  }
  if (
    /^An asset worth £\d+ loses [\d.]+ basis points of its value\. How much does it lose in pounds\?$/.test(
      q,
    )
  ) {
    return plain(div(mul(a, b), number('10000')));
  }
  if (/^A price moves from £[\d.]+ to £[\d.]+\. Find the signed percentage change\.$/.test(q)) {
    return percent(change(a, b));
  }
  if (
    /^A and B split \d+ in the ratio \d+ to \d+\. (Find A’s share\.|By how much does B exceed A\?)$/.test(
      q,
    )
  ) {
    const shareA = div(mul(a, b), add(b, c));
    return plain(q.includes('share') ? shareA : sub(sub(a, shareA), shareA));
  }
  if (
    /^A, B and C are in the ratio \d+ to \d+ to \d+\. B exceeds A by \d+\. Find their total\.$/.test(
      q,
    )
  ) {
    return plain(mul(add(add(a, b), c), div(d, sub(b, a))));
  }
  if (
    /^\d+ units? at £\d+, \d+ at £\d+\. Average price \(£\)\?$/.test(q) ||
    /^Buy \d+ units at £[\d.]+ and \d+ at £[\d.]+\. Find the average price per unit in pounds\.$/.test(
      q,
    )
  ) {
    return plain(div(add(mul(a, b), mul(c, d)), add(a, c)));
  }
  if (
    /^Buy \d+ units at £[\d.]+ and \d+ more at one price\. The average is £[\d.]+\. Find the second unit price \(£\)\.$/.test(
      q,
    )
  ) {
    return plain(div(sub(mul(add(a, c), d), mul(a, b)), c));
  }
  return plain(expression(q));
}

const suites = [
  ['arithmetic.js', 'multiProblem'],
  ['percentages.js', 'pctProblem'],
];

// IDs 0–2 remain stable for saved Hard, Advanced and Expert sessions.
const coreLevel = 3;
for (const [file, name] of suites) {
  for (const level of [coreLevel, 0, 1, 2]) {
    for (let type = 0; type < 10; type++) {
      const seed = 20261223 + level * 10 + type;
      test(name + ' level ' + level + ', template ' + type, () => {
        const generate = generator(file, name, seed);
        for (let sample = 0; sample < 100; sample++) {
          const { q, a, tag, why, unit, hint } = generate(level, type);
          try {
            const fields = [q, a, tag, why];
            if (level === coreLevel) fields.push(hint);
            for (const field of fields) {
              assert.match(field, /\S/);
              assert.doesNotMatch(field, /undefined|NaN|Infinity|\[object Object\]/);
            }
            const {
              expected: [n, d],
              unit: expectedUnit,
            } = solve(q);
            const [x, y] = number(a);
            assert.equal(unit, expectedUnit);
            assert.equal(x * d, n * y, 'Expected a value equivalent to ' + n + '/' + d);
          } catch (error) {
            error.message +=
              '\nSeed ' + seed + ', sample ' + sample + ', prompt ' + q + ', answer ' + a;
            throw error;
          }
        }
      });
    }
  }
}

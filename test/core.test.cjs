'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { join } = require('node:path');
const { readFileSync } = require('node:fs');

const api = vm.createContext({});
for (const file of ['arithmetic', 'percentages', 'core']) {
  const path = join(__dirname, '..', 'public', 'js', file + '.js');
  vm.runInContext(readFileSync(path, 'utf8'), api, { filename: path });
}

test('Accepts equivalent exact decimals and fractions', () => {
  for (const [input, expected] of [
    ['3/6', '.5'],
    ['0.375', '3/8'],
    ['  −3 / 4 ', '-0.75'],
    ['+.25', '1/4'],
    ['1,250', '1250'],
    ['.4/.8', '1/2'],
  ]) {
    assert.ok(api.equal(api.numberParts(input), expected), input);
  }
  assert.equal(api.equal(api.numberParts('0.3333'), '1/3'), false);
});

test('Percentage inputs use the units displayed beside the box', () => {
  assert.ok(api.equal(api.numberParts('-12.5%', '%'), '-12.5'));
  assert.ok(api.equal(api.numberParts('12.5', '%'), '12.5'));
  assert.equal(api.numberParts('12.5%'), null);
});
test('Rejects non-numbers, malformed groups, zero denominators and expressions', () => {
  for (const x of [
    '',
    '1/0',
    '0/0.00',
    '1//2',
    '0.1.2',
    '-',
    '1,00',
    '-1+2',
    'NaN',
    '1e3',
    '3/2/1',
    '2*5',
    '12.3.4',
    '<div>',
  ])
    assert.equal(api.numberParts(x), null, x);
});
test('Hard stop closes at the deadline, even when the screen has not redrawn', () => {
  const deadline = 5000;
  assert.equal(api.timedOut(1, 4999.99, deadline), false);
  assert.equal(api.timedOut(1, 5000, deadline), true);
  assert.equal(api.timedOut(1, 5017, deadline), true);
  assert.equal(api.timedOut(0, 8017, deadline), false);
});
test('Mixed sessions balance the two topics and use every template before repeating one', () => {
  for (const level of [0, 1, 2]) {
    const items = api.build({ topic: 0, n: 20, level });
    assert.equal(items.length, 20);
    for (const i of [0, 1]) {
      const qs = items.filter((x) => x.group === i);
      assert.equal(qs.length, 10);
      assert.equal(new Set(qs.map((x) => x.type)).size, 10);
      for (const item of qs) assert.ok(api.equal(api.numberParts(item.a, item.unit), item.a));
    }
  }
});
test('Focused sessions stay within the chosen topic', () => {
  for (const topic of [1, 2]) {
    const items = api.build({ topic, level: 0, n: 60 });
    assert.equal(items.length, 60);
    assert.ok(items.every((x) => x.group === topic - 1));
  }
});
test('Correct but late counts towards accuracy. Median includes incorrect submissions only if typed', () => {
  const rows = [
    { status: 'correct', ms: 2000, late: false },
    { status: 'wrong', ms: 4000, late: false },
    { status: 'correct', ms: 6000, late: true },
    { status: 'skip', ms: 500 },
    { status: 'timeout', ms: 5000 },
  ];
  const { count, n, ontime, median, total, acc, skips, timeouts } = api.stats({ rows });
  assert.deepEqual(
    [count, n, ontime, median, total, acc, skips, timeouts],
    [2, 5, 1, '4.00s', '17.50s', '40%', 1, 1],
  );
  assert.equal(api.stats({ rows: rows.slice(0, 2) }).median, '3.00s');
  assert.equal(api.stats({ rows: rows.slice(3) }).median, '—');
});

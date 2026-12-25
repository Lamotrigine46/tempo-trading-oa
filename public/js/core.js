'use strict';

// Stateless session building, input validation and scoring. No browser APIs are required.

function shuffled(a) {
  let b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[j], b[i]] = [b[i], b[j]];
  }
  return b;
}
// Each group owns a shuffled deck. Mixed maths stays separate from sequence practice.
function build(c) {
  const types = [[], [], []],
    who =
      c.topic === 0
        ? shuffled(Array.from({ length: c.n }, (_, i) => i % 2))
        : Array(c.n).fill(c.topic - 1);
  const seen = new Set();
  return who.map((i) => {
    if (!types[i].length) {
      const count = i === 2 ? 8 : 10;
      types[i] =
        i === 2 && Number.isInteger(c.pattern) && c.pattern >= 0 && c.pattern < count
          ? [c.pattern]
          : shuffled(Array.from({ length: count }, (_, id) => id));
    }
    const t = types[i].pop();
    let result,
      tries = 0;
    do {
      result = i === 2 ? sequenceProblem(c.level, t) : (i ? pctProblem : multiProblem)(c.level, t);
    } while (seen.has(result.q) && ++tries < 100);
    seen.add(result.q);
    return { ...result, group: i, type: t };
  });
}
// Preserve finite decimals as integer ratios. Reject expressions and zero divisors.
function numberParts(raw, unit) {
  let s = String(raw)
    .trim()
    .replaceAll('−', '-')
    .replace(/\s*\/\s*/g, '/');
  if (unit === '%') s = s.replace(/\s*%$/, '');
  if (s.includes(',')) {
    if (!/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) return null;
    s = s.replaceAll(',', '');
  }
  if (s.length > 42 || !/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(\/(?:\d+(?:\.\d*)?|\.\d+))?$/.test(s))
    return null;
  const pair = (x) => {
    const a = x.split('.');
    return [BigInt((a[0] || '0') + (a[1] || '')), 10n ** BigInt((a[1] || '').length)];
  };
  const [x, y = '1'] = s.split('/'),
    [a, b] = pair(x),
    [m, n] = pair(y);
  return m === 0n ? null : [a * n, b * m];
}
function equal(p, a) {
  const z = numberParts(a);
  return p[0] * z[1] === z[0] * p[1];
}
const asTime = (ms) => (ms / 1000).toFixed(2) + 's';
// Wrong submissions count towards the median. Skips and timeouts affect accuracy only.
function stats(r) {
  const rows = r.rows,
    n = rows.length,
    ok = rows.filter((x) => x.status === 'correct'),
    ontime = ok.filter((x) => !x.late).length;
  const vals = rows
      .filter((x) => ['correct', 'wrong'].includes(x.status))
      .map((x) => x.ms)
      .sort((a, b) => a - b),
    m = vals.length;
  const median = m ? asTime((vals[Math.floor(m / 2)] + vals[Math.floor((m - 1) / 2)]) / 2) : '—';
  return {
    n,
    count: ok.length,
    ontime,
    median,
    acc: Math.round((ok.length * 100) / n) + '%',
    total: asTime(rows.reduce((a, x) => a + x.ms, 0)),
    timeouts: rows.filter((z) => z.status === 'timeout').length,
    skips: rows.filter((z) => z.status === 'skip').length,
  };
}
const needs = (r) => r.status !== 'correct' || r.late;

// Check this on submission as well as on redraw. A delayed frame cannot grant extra time.
function timedOut(mode, elapsed, limit) {
  return mode === 1 && elapsed >= limit;
}

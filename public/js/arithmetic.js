'use strict';

// Levels 0, 1 and 2 are Hard, Advanced and Expert. Core uses 3 to preserve saved sessions.
// Type 0–9 is the stable index used in the drill guide and the tests.

function multiProblem(level, type) {
  if (level === 3) return coreDrill(0, type);
  const L = level;
  const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = (items) => items[rand(0, items.length - 1)];
  const sign = () => pick([-1, 1]);
  const f = (n) => String(+n.toFixed(4));
  const plus = (n) => (n < 0 ? ' − ' : ' + ') + f(Math.abs(n));
  const done = (q, a, why, tag) => ({ q, a: f(a), why, tag });
  switch (type) {
    case 0: {
      const n = L ? rand(123, 649) : rand(25, 79);
      const base = pick([40, 50, 60, 80, 100]);
      const d = sign() * rand([1, 1, 3][L], [2, 4, 8][L]);
      const extra = L === 2 ? sign() * rand(78, 560) : 0;
      const end = extra ? plus(extra) : '';
      return done(
        `${n} × ${base + d}${end}`,
        n * (base + d) + extra,
        `Start with ${base} groups of ${n}, then ${d < 0 ? 'remove' : 'add'} ${Math.abs(d)} ${Math.abs(d) === 1 ? 'group' : 'groups'}. Work out ${n * base}${plus(n * d)}${end}.`,
        'Compensation',
      );
    }
    case 1: {
      const m = L ? rand(4, L === 1 ? 9 : 14) * 10 + 5 : rand(3, 9) * 10;
      const gap = rand([3, 6, 11][L], [9, 15, 23][L]);
      const more = L === 2 ? sign() * rand(28, 276) : 0;
      const tail = more ? plus(more) : '';
      return done(
        `${m - gap} × ${m + gap}${tail}`,
        m * m - gap * gap + more,
        `Both factors sit ${gap} away from ${m}. Use ${m}² − ${gap}²${tail} = ${m * m} − ${gap * gap}${tail}.`,
        'Difference of squares',
      );
    }
    case 2: {
      const den = pick(
        [
          [10, 15, 20, 25, 50],
          [16, 28, 36, 44, 56, 84],
          [36, 52, 64, 76, 92, 116],
        ][L],
      );
      const q =
        L === 0 ? rand(10, 32) : L === 1 ? rand(17, 76) + 0.5 : rand(11, 68) + pick([0.25, 0.75]);
      const factor = L === 0 ? 100 : pick(L === 2 ? [100, 1000] : [1000]);
      const scale = den * q;
      const extra = L === 2 ? (sign() * rand(16, 268)) / 10 : 0;
      const end = extra ? plus(extra) : '';
      const tens = 10 * Math.round(q / 10);
      return done(
        `${f(scale / factor)} ÷ ${f(den / factor)}${end}`,
        q + extra,
        `Scale both by ${factor} to get ${scale} ÷ ${den}. Start with ${tens} × ${den} = ${tens * den}, so the result is ${tens}${plus(q - tens)}${end}.`,
        'Decimal division',
      );
    }
    case 3: {
      const n = L === 2 ? rand(107, 438) / 10 : rand(29, 98);
      const delta = pick(
        [
          [50, 100, 150],
          [15, 25, 35, 45, 75, 125],
          [18, 24, 32, 48, 72, 96],
        ][L],
      );
      const s = sign(),
        b = rand(7, Math.min(delta - 4, 71)),
        a = delta - s * b;
      const tail = L === 2 ? (sign() * rand(11, 151)) / 10 : 0;
      const end = tail ? plus(tail) : '';
      return done(
        `${a} × ${n}${s === 1 ? ' + ' : ' − '}${n} × ${b}${end}`,
        n * delta + tail,
        `Factor out ${n}. That gives (${a}${plus(s * b)}) × ${n}${end} = ${delta} × ${n}${end}.`,
        'Common factors',
      );
    }
    case 4: {
      const n = rand(17, L === 2 ? 59 : 38),
        m = L ? rand(14, 46) : rand(5, 12);
      const x = rand(109, 849),
        y = rand(13, 42),
        z = rand(12, 37);
      const head = L === 2 ? `${y} × ${z}` : String(x);
      const lead = L === 2 ? y * z : x;
      const change = L ? sign() * rand(42, 286) : 0;
      const tail = change ? plus(change) : '';
      return done(
        `${head} − ${n} × ${m}${tail}`,
        lead - n * m + change,
        `Multiply first to get ${lead} − ${n * m}${tail}. ${L ? `Group the outer terms as ${lead + change}, then subtract ${n * m}.` : `Use ${n} × (${Math.round(m / 10) * 10}${plus(m - Math.round(m / 10) * 10)}) for the product.`}`,
        'Order of operations',
      );
    }
    case 5: {
      const [p, d] = pick(
        [
          [
            [25, 4],
            [15, 4],
            [25, 2],
            [5, 4],
          ],
          [
            [25, 8],
            [35, 8],
            [15, 8],
            [75, 8],
          ],
          [
            [21, 8],
            [125, 16],
            [45, 16],
            [55, 16],
            [75, 16],
          ],
        ][L],
      );
      const n = L === 0 ? rand(6, 23) * d : L === 1 ? rand(121, 359) : rand(61, 257);
      const extra = L === 2 ? (sign() * rand(12, 151)) / 10 : 0;
      const suffix = extra ? plus(extra) : '';
      return done(
        `${n} × ${f(p / d)}${suffix}`,
        (n * p) / d + extra,
        `Replace ${f(p / d)} with ${p}/${d}. Multiply ${n} by ${p} to get ${n * p}, then ${L === 2 ? `work out ${n * p} ÷ ${d}${suffix}` : `divide by ${d}`}.`,
        'Decimal products',
      );
    }
    case 6: {
      const d = pick(
        [
          [4, 5, 6, 8, 9, 12],
          [11, 12, 13, 14, 15, 17],
          [13, 17, 19, 21, 23],
        ][L],
      );
      const k = rand(7, L ? 27 : 13);
      const j = pick(
        [
          [2, 3, 4],
          [4, 5, 6, 7],
          [6, 7, 8, 9],
        ][L],
      );
      const b = rand(7, L ? 26 : 12);
      const plusPart = L === 2 ? sign() * rand(71, 243) : 0;
      const tail = plusPart ? plus(plusPart) : '';
      return done(
        `${d * k} × ${j * b} ÷ ${d * j}${tail}`,
        k * b + plusPart,
        `Split the divisor into ${d} × ${j}. Divide ${d * k} by ${d} and ${j * b} by ${j}, leaving ${k} × ${b}${tail}.`,
        'Cancellation',
      );
    }
    case 7: {
      const x = rand(3, L === 2 ? 23 : L ? 12 : 6);
      let y = rand(4, L === 2 ? 19 : L ? 13 : 7);
      if (x === y) y += 1;
      const scale = L === 0 ? 1 : L === 1 ? 10 : pick([10, 100]);
      const scale2 = L === 2 ? (scale === 100 ? 10 : 100) : scale;
      const rest = L === 2 ? (sign() * rand(17, 768)) / 100 : 0;
      const suffix = rest ? plus(rest) : '';
      const div = scale * scale2;
      return done(
        `${f((100 - x) / scale)} × ${f((100 + y) / scale2)}${suffix}`,
        ((100 - x) * (100 + y)) / div + rest,
        `Use (100 − ${x})(100 + ${y}) = ${10000 + 100 * (y - x)} − ${x * y}.${L ? ` Then work out ${(100 - x) * (100 + y)} ÷ ${div}${suffix}.` : ''}`,
        'Near 100',
      );
    }
    case 8: {
      const a = rand(24, 88),
        b = rand(19, 94),
        x = L === 0 ? 1 : rand(2, L === 1 ? 5 : 9);
      const y = L === 0 ? 1 : rand(2, L === 1 ? 4 : 9);
      const adj = L === 2 ? sign() * rand(43, 227) : 0;
      const end = adj ? plus(adj) : '';
      return done(
        `${a} × ${b + y} − ${a - x} × ${b}${end}`,
        a * y + x * b + adj,
        `Both products contain ${a} × ${b}. Cancel it to leave ${a} × ${y} + ${x} × ${b}${end} = ${a * y} + ${x * b}${end}.`,
        'Cancelling products',
      );
    }
    default: {
      const scale = [10, 100, 1000][L];
      const a = rand(150, 975) * (L === 2 ? 13 : 1);
      const b = rand(336, 963) * (L === 2 ? 17 : 1);
      const c = rand(37, 687) * (L === 2 ? 11 : 1);
      const d = L ? rand(63, 642) * (L === 2 ? 13 : 1) : 0;
      const tail = d ? plus(-d / scale) : '';
      return done(
        `${f(a / scale)} − ${f(b / scale)} + ${f(c / scale)}${tail}`,
        (a - b + c - d) / scale,
        `Work in whole numbers by multiplying by ${scale}. Group the signs to get (${a + c} − ${b + d}) ÷ ${scale}.`,
        'Signed decimals',
      );
    }
  }
}

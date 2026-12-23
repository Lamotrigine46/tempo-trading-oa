'use strict';

// Fraction and percentage prompts share the same interface as arithmetic prompts.
// When unit is %, the expected answer is in percentage units (12.5 for 12.5%).

function pctProblem(level, type) {
  if (level === 3) return coreDrill(1, type);
  const int = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = (xs) => xs[int(0, xs.length - 1)];
  const at = (a, b, c) => [a, b, c][level];
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const num = (x) => String(Number(x.toFixed(8)));
  const frac = (n, d) => {
    const g = gcd(n, d);
    return d === g ? String(n / g) : `${n / g}/${d / g}`;
  };
  const coprime = (d, top) =>
    pick(Array.from({ length: top }, (_, i) => i + 1).filter((n) => gcd(n, d) === 1));
  const make = (q, a, why, tag, percent = false) => ({
    q,
    a: typeof a === 'number' ? num(a) : a,
    why,
    tag,
    ...(percent ? { unit: '%' } : {}),
  });
  switch (type) {
    case 0: {
      const d = at(8, 16, 32);
      const n = at(
        pick([1, 3, 5, 7]),
        pick([5, 7, 9, 11, 13, 15]),
        pick([5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27]),
      );
      const k = at(int(11, 30), int(9, 35) + 0.5, int(8, 28) + pick([0.25, 0.75]));
      const x = d * k,
        p = (n * 100) / d;
      return make(
        `${p}% of ${x}`,
        k * n,
        `${p}% is ${n}/${d}. Divide ${x} by ${d} to get ${k}, then multiply by ${n}.`,
        'Rapid percentages',
      );
    }
    case 1: {
      const d = at(pick([5, 8, 10]), pick([16, 20]), pick([16, 32]));
      const n = at(1, pick([3, 5, 7]), pick([5, 7, 9, 11, 13]));
      const k = at(int(10, 26), int(15, 55), int(12, 48) + 0.5);
      const up = Math.random() < 0.5,
        r = up ? d + n : d - n,
        p = (n * 100) / d,
        y = r * k;
      const factor = frac(r, d),
        g = gcd(r, d);
      return make(
        `After a ${p}% ${up ? 'rise' : 'fall'}, the price is £${y}. Find the original price in pounds.`,
        d * k,
        `The new price is ${factor} of the original. Divide ${y} by ${r / g}, then multiply by ${d / g}.`,
        'Reverse percentage',
      );
    }
    case 2: {
      const [d, f] = pick(
        at(
          [
            [4, 6],
            [6, 8],
            [8, 12],
            [6, 9],
            [10, 15],
          ],
          [
            [8, 14],
            [9, 12],
            [10, 16],
            [12, 18],
            [12, 20],
            [9, 15],
            [8, 20],
          ],
          [
            [12, 35],
            [14, 15],
            [16, 30],
            [18, 28],
            [15, 28],
            [24, 35],
            [16, 21],
          ],
        ),
      );
      const n = coprime(d, level === 2 ? d * 2 : d - 1),
        m = coprime(f, level === 2 ? f * 2 : f - 1);
      const sum = Math.random() < 0.5,
        op = sum ? '+' : '−',
        den = (d * f) / gcd(d, f),
        x = n * (den / d),
        y = m * (den / f);
      return make(
        `${n}/${d} ${op} ${m}/${f}`,
        frac(x + (sum ? y : -y), den),
        `Use ${den} as the common denominator. Combine the numerators in (${x} ${op} ${y})/${den} and reduce.`,
        'Fraction arithmetic',
      );
    }
    case 3: {
      const small = at(
        pick([10, 15, 20, 25, 40, 50]),
        pick([16, 24, 28, 32, 36, 44, 48, 52, 64, 72]),
        pick([25, 75, 125, 175, 225, 275, 375]),
      );
      const value = at(int(8, 32), int(9, 42) + pick([0.25, 0.75]), (int(31, 256) * 2 + 1) / 25);
      const den = small / 1000,
        x = value * den,
        shift = small * value;
      const sentence =
        level === 2
          ? `Multiply both numbers by 1,000. Cancel 25 to get ${num(shift / 25)} ÷ ${small / 25}.`
          : `Multiply both numbers by 1,000. Divide ${num(shift)} by ${small}, or halve both to get ${num(shift / 2)} ÷ ${small / 2}.`;
      return make(`${num(x)} ÷ ${num(den)}`, value, sentence, 'Decimal division');
    }
    case 4: {
      const p = pick(
        at(
          [10, 20, 25, 30],
          [7.5, 12.5, 17.5, 22.5, 27.5, 32.5, 37.5],
          [6.25, 18.75, 31.25, 43.75, 56.25],
        ),
      );
      const r = pick(
        at(
          [10, 20, 25, 30],
          [5, 10, 12.5, 15, 20, 25, 30, 35, 37.5, 40],
          [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48],
        ),
      );
      const loss = ((100 + p) * r) / 100,
        a = p - loss;
      return make(
        `A price rises ${p}%, then falls ${r}%. Find the signed net percentage change.`,
        a,
        `Start at 100. The price climbs to ${100 + p}, then loses ${num(loss)}, leaving ${num(100 + a)}.`,
        'Successive changes',
        true,
      );
    }
    case 5: {
      const x = int(280, 920),
        y = int(13, 210),
        up = Math.random() < 0.5;
      if (level === 0) {
        const b = x + (up ? y : -y);
        return make(
          `A rate moves from ${x / 100}% to ${b / 100}%. Find the signed change in basis points.`,
          b - x,
          `Convert each rate into basis points by multiplying by 100. Subtract ${x} from ${b}.`,
          'Basis points',
        );
      }
      if (level === 1) {
        const bp = y + 0.5,
          start = (x + (up ? -bp : bp)) / 100;
        return make(
          `A rate ${up ? 'rises' : 'falls'} by ${bp} basis points to ${x / 100}%. What was the starting rate (%)?`,
          start,
          `${bp} basis points equal ${num(bp / 100)} percentage points. Work backwards with ${x / 100} ${up ? '−' : '+'} ${num(bp / 100)}.`,
          'Basis points',
          true,
        );
      }
      const cash = int(12, 95) * 500,
        bp = int(3, 27) * 2.5;
      return make(
        `An asset worth £${cash} loses ${bp} basis points of its value. How much does it lose in pounds?`,
        (cash * bp) / 10000,
        `A basis point is 1/10,000 of the value. Multiply £${num(cash / 10000)} by ${bp}.`,
        'Basis points',
      );
    }
    case 6: {
      const d = at(pick([8, 10, 20]), pick([16, 20, 25]), pick([32, 40, 80]));
      const n = coprime(d, Math.floor(d * 0.7)),
        step = at(int(9, 42), int(5, 22) + 0.5, int(3, 16) + pick([0.25, 0.75]));
      const delta = Math.random() < 0.5 ? n : -n,
        x = d * step,
        y = (d + delta) * step;
      return make(
        `A price moves from £${x} to £${y}. Find the signed percentage change.`,
        (delta * 100) / d,
        `Divide the change of ${num(y - x)} by the starting price of ${x}. Cancel ${step} to get ${delta}/${d}, then multiply by 100.`,
        'Price moves',
        true,
      );
    }
    case 7: {
      if (level === 0) {
        const n = pick([1, 2, 3]),
          ds = [3, 4, 5, 6, 7, 8, 9, 10, 12].filter((d) => d > n && gcd(n, d) === 1);
        const a = pick(ds),
          b = pick(ds.filter((d) => d !== a));
        return make(
          '(' + n + '/' + a + ') ÷ (' + n + '/' + b + ')',
          frac(b, a),
          'Flip the second fraction. The two ' + n + 's cancel, leaving ' + b + '/' + a + '.',
          'Fraction division',
        );
      }
      for (let attempt = 0; attempt < 48; attempt++) {
        const p = pick(at([2, 3, 5], [3, 5, 7], [7, 11, 13])),
          r = pick(at([3, 4, 5], [4, 7, 9], [8, 9, 10]));
        const x = int(2, at(6, 11, 17)),
          y = int(2, at(7, 12, 19)),
          a = int(2, at(5, 9, 14)),
          b = int(2, at(6, 11, 16));
        const n1 = p * x,
          d1 = r * a,
          n2 = p * y,
          d2 = r * b;
        if (
          n1 % d1 === 0 ||
          n2 % d2 === 0 ||
          x * b === y * a ||
          (gcd(n1, d1) > 1 && gcd(n2, d2) > 1)
        )
          continue;
        const first = frac(n1, d1),
          second = frac(n2, d2),
          result = frac(x * b, y * a);
        const u = n1 / gcd(n1, d1),
          v = d1 / gcd(n1, d1),
          w = n2 / gcd(n2, d2),
          z = d2 / gcd(n2, d2);
        const top = gcd(u, w),
          base = gcd(z, v);
        if (top * base === 1) continue;
        return make(
          `(${first}) ÷ (${second})`,
          result,
          `Flip the divisor to get ${first} × ${z}/${w}. Cancel across the fractions to get (${u / top} × ${z / base})/(${v / base} × ${w / top}).`,
          'Fraction division',
        );
      }
      return make(
        '(15/28) ÷ (25/42)',
        '9/10',
        'Flip the divisor to get 15/28 × 42/25. Cancel to get 3/2 × 3/5.',
        'Fraction division',
      );
    }
    case 8: {
      const a = int(2, level === 0 ? 4 : 10),
        b = a + int(2, level === 0 ? 4 : 11),
        c = b + int(1, 7),
        k = int(5, level === 0 ? 18 : 36);
      if (level === 2) {
        return make(
          `A, B and C are in the ratio ${a} to ${b} to ${c}. B exceeds A by ${(b - a) * k}. Find their total.`,
          (a + b + c) * k,
          `The gap of ${(b - a) * k} represents ${b - a} parts. Each part is ${k}, and the total has ${a + b + c} parts.`,
          'Ratios',
        );
      }
      return make(
        `A and B split ${(a + b) * k} in the ratio ${a} to ${b}. ${level === 0 ? 'Find A’s share.' : 'By how much does B exceed A?'}`,
        (level === 0 ? a : b - a) * k,
        `Divide ${(a + b) * k} by ${a + b} to get ${k} per part. ${level === 0 ? 'A gets ' + a + ' parts.' : 'The gap is ' + (b - a) + ' parts.'}`,
        'Ratios',
      );
    }
    case 9: {
      const [a, b] = pick(
        at(
          [
            [2, 3],
            [3, 5],
            [1, 4],
            [3, 7],
          ],
          [
            [3, 5],
            [5, 3],
            [7, 9],
            [3, 13],
            [9, 11],
          ],
          [
            [3, 7],
            [5, 8],
            [7, 12],
            [9, 4],
            [11, 7],
          ],
        ),
      );
      const k = int(2, level === 0 ? 5 : 15),
        x =
          int(14, level === 0 ? 34 : 73) + at(0, pick([0.25, 0.5, 0.75]), pick([0.25, 0.5, 0.75]));
      const gap = at(
        a + b,
        a + b === 16 ? int(2, 14) : int(2, 16) / 2,
        (a + b) * pick([0.25, 0.5, 0.75, 1.25]),
      );
      const y = x + gap,
        avg = x + (gap * b) / (a + b);
      if (level === 2) {
        return make(
          `Buy ${a * k} units at £${x} and ${b * k} more at one price. The average is £${avg}. Find the second unit price (£).`,
          y,
          `The average is £${num(avg - x)} above £${x}. Multiply that gap by ${a + b}/${b} to get £${gap}, then add it to £${x}.`,
          'Weighted averages',
        );
      }
      return make(
        `Buy ${a * k} units at £${x} and ${b * k} at £${y}. Find the average price per unit in pounds.`,
        avg,
        `Start from £${x}. Add ${b}/${a + b} of the £${gap} premium because only ${b * k} of the ${(a + b) * k} units cost more.`,
        'Weighted averages',
      );
    }
  }
}

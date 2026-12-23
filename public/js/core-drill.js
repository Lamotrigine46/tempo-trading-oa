'use strict';

// Core uses whole-number answers or small, exact fractions. Each prompt trains one shortcut.
function coreDrill(group, type) {
  const int = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = (xs) => xs[int(0, xs.length - 1)];
  const gcd = (n, d) => (d ? gcd(d, n % d) : Math.abs(n));
  const frac = (n, d) => {
    const g = gcd(n, d);
    return d === g ? String(n / g) : `${n / g}/${d / g}`;
  };
  const make = (q, a, tag, hint, why, unit) => ({
    q,
    a: String(a),
    tag,
    hint,
    why,
    ...(unit ? { unit } : {}),
  });
  if (group === 0)
    switch (type) {
      case 0: {
        const n = int(13, 49),
          b = pick([10, 20, 30, 50]),
          s = pick([-1, 1]),
          op = s === 1 ? '+' : '−';
        return make(
          `${n} × ${b + s}`,
          n * (b + s),
          'Compensation',
          `Use ${b + s} = ${b} ${op} 1.`,
          `${n} × ${b} = ${n * b}. ${s > 0 ? 'Add' : 'Subtract'} one group of ${n} to get ${n * (b + s)}.`,
        );
      }
      case 1: {
        const m = pick([10, 20, 30, 40, 50]),
          g = int(1, 4);
        return make(
          `${m - g} × ${m + g}`,
          m * m - g * g,
          'Difference of squares',
          `Both numbers are ${g} away from ${m}. Try ${m}² − ${g}².`,
          `The middle terms cancel. ${m}² − ${g}² = ${m * m} − ${g * g} = ${m * m - g * g}.`,
        );
      }
      case 2: {
        const d = pick([2, 4, 5, 8]),
          n = int(4, 20);
        return make(
          `${(d * n) / 10} ÷ ${d / 10}`,
          n,
          'Decimal division',
          'Multiply both numbers by 10.',
          `Move both decimal points one place right. ${n * d} ÷ ${d} = ${n}.`,
        );
      }
      case 3: {
        const n = int(8, 36),
          b = pick([10, 20]),
          a = int(2, b - 2);
        return make(
          `${a} × ${n} + ${b - a} × ${n}`,
          n * b,
          'Common factors',
          `Add the two counts of ${n} first.`,
          `(${a} + ${b - a}) × ${n} = ${b} × ${n} = ${n * b}.`,
        );
      }
      case 4: {
        const a = int(4, 12),
          b = int(3, 9),
          c = int(4, 14) * 10;
        return make(
          `${c} − ${a} × ${b}`,
          c - a * b,
          'Order of operations',
          'Multiply first. Keep the minus sign.',
          `${a} × ${b} = ${a * b}, so ${c} − ${a * b} = ${c - a * b}.`,
        );
      }
      case 5: {
        const [p, d] = pick([
            [3, 2],
            [5, 2],
            [5, 4],
            [3, 4],
          ]),
          n = int(5, 22);
        return make(
          `${n * d} × ${p / d}`,
          n * p,
          'Decimal products',
          `Write ${p / d} as ${p}/${d}.`,
          `${n * d} ÷ ${d} = ${n}. Then ${n} × ${p} = ${n * p}.`,
        );
      }
      case 6: {
        const n = int(3, 11),
          b = int(4, 12),
          d = pick([3, 4, 5, 6, 8]);
        return make(
          `${n * d} × ${b} ÷ ${d}`,
          n * b,
          'Cancellation',
          `Divide ${n * d} by ${d} before multiplying.`,
          `(${n * d} ÷ ${d}) × ${b} = ${n} × ${b} = ${n * b}.`,
        );
      }
      case 7: {
        const n = int(12, 49),
          b = pick([99, 101]),
          op = b === 99 ? '−' : '+';
        return make(
          `${n} × ${b}`,
          n * b,
          'Near 100',
          `Start with ${n} × 100.`,
          `${n} × (100 ${op} 1) = ${n * 100} ${op} ${n} = ${n * b}.`,
        );
      }
      case 8: {
        const a = int(2, 9),
          b = int(12, 39),
          s = int(2, 8);
        return make(
          `${a} × ${b + s} − ${a} × ${b}`,
          a * s,
          'Cancelling products',
          `Factor out ${a}. Subtract inside the brackets.`,
          `${a} × (${b + s} − ${b}) = ${a} × ${s} = ${a * s}.`,
        );
      }
      case 9: {
        const a = int(40, 130),
          b = int(20, 110);
        return make(
          `${a / 10} − ${b / 10}`,
          (a - b) / 10,
          'Signed decimals',
          'Work in tenths, then divide by 10.',
          `${a} − ${b} = ${a - b}. Move the decimal point one place left to get ${(a - b) / 10}.`,
        );
      }
    }
  switch (type) {
    case 0: {
      const [p, d] = pick([
          [1, 4],
          [3, 4],
          [1, 8],
          [3, 8],
          [1, 5],
          [2, 5],
        ]),
        n = int(5, 22),
        rate = (p * 100) / d;
      return make(
        `${rate}% of ${n * d}`,
        n * p,
        'Rapid percentages',
        `${rate}% = ${p}/${d}. Divide first.`,
        `${n * d} ÷ ${d} = ${n}. Multiply by ${p} to get ${n * p}.`,
      );
    }
    case 1: {
      const d = pick([4, 5, 10]),
        n = int(5, 20),
        up = pick([1, -1]),
        s = up === 1 ? 'rises' : 'falls';
      return make(
        `£${n * d} ${s} by ${100 / d}%. New price (£)?`,
        n * (d + up),
        'Price after a change',
        `Find ${100 / d}% first, then ${up > 0 ? 'add' : 'subtract'} it.`,
        `${100 / d}% of £${n * d} is £${n}. The new price is £${n * d} ${up > 0 ? '+' : '−'} £${n} = £${n * (d + up)}.`,
      );
    }
    case 2: {
      const d = pick([4, 6, 8, 10, 12]),
        p = pick([1, 3, 5].filter((x) => x < d && gcd(x, d) === 1)),
        u = pick([1, -1]),
        n = d / 2 + u * p;
      return make(
        `1/2 ${u === 1 ? '+' : '−'} ${p}/${d}`,
        frac(n, d),
        'Fraction arithmetic',
        `Use ${d} as the common denominator.`,
        `1/2 = ${d / 2}/${d}. Combine the numerators to get ${n}/${d}${String(n) + '/' + d === frac(n, d) ? '' : ' = ' + frac(n, d)}.`,
      );
    }
    case 3: {
      const d = pick([2, 4, 5, 8]),
        k = int(3, 18);
      return make(
        `${d * k} ÷ ${d}`,
        k,
        'Exact division',
        `Think of the ${d} times table.`,
        `${d} × ${k} = ${d * k}, so the quotient is ${k}.`,
      );
    }
    case 4: {
      const d = pick([3, 4, 5, 8]),
        n = int(2, d - 1),
        k = int(4, 16);
      return make(
        `${frac(n, d)} of ${d * k}`,
        n * k,
        'Fraction of a number',
        'Divide by the denominator, then multiply by the numerator.',
        `${d * k} ÷ ${d / gcd(n, d)} = ${k * gcd(n, d)}. Then multiply by ${n / gcd(n, d)} to get ${n * k}.`,
      );
    }
    case 5: {
      const n = int(4, 18),
        p = pick([5, 10, 15, 20, 30]);
      return make(
        `${p}% of ${n * 20}`,
        (n * p) / 5,
        'Tens and halves',
        '10% is one tenth. Halve it for 5%.',
        `5% of ${n * 20} is ${n}. There are ${p / 5} lots of 5% in ${p}%, giving ${(n * p) / 5}.`,
      );
    }
    case 6: {
      const d = pick([4, 5, 10]),
        k = int(1, 6) * 5,
        u = pick([1, -1]),
        x = d * k,
        y = x + u * k;
      return make(
        `£${x} to £${y}. Percentage change?`,
        (u * 100) / d,
        'Price moves',
        'Change ÷ starting price × 100. Use − for a fall.',
        `The change is ${u * k}. Divide by ${x} to get ${u}/${d}, or ${(u * 100) / d}%.`,
        '%',
      );
    }
    case 7: {
      const d = pick([4, 5, 6, 8, 10, 12]),
        nums = Array.from({ length: d - 1 }, (_, i) => i + 1).filter((n) => gcd(n, d) === 1);
      const a = pick(nums),
        b = pick(nums.filter((n) => n !== a));
      return make(
        `(${a}/${d}) ÷ (${b}/${d})`,
        frac(a, b),
        'Fraction division',
        'Same denominator? Divide the two numerators.',
        `Flip the second fraction. The ${d}s cancel, leaving ${a} ÷ ${b} = ${frac(a, b)}.`,
      );
    }
    case 8: {
      const [a, b] = pick([
          [1, 2],
          [2, 3],
          [3, 5],
          [2, 5],
          [3, 7],
          [1, 4],
        ]),
        k = int(4, 15),
        total = (a + b) * k,
        gap = pick([true, false]),
        count = gap ? b - a : a;
      return make(
        `A : B = ${a} : ${b}. Total = ${total}. Find ${gap ? 'B − A' : 'A'}.`,
        count * k,
        'Ratios',
        `One part = ${total} ÷ (${a} + ${b}). ${gap ? 'Use the difference in parts.' : 'A gets ' + a + ' parts.'}`,
        `${total} ÷ ${a + b} = ${k} per part. ${gap ? 'B − A = (' + b + ' − ' + a + ')' : 'A = ' + a} × ${k} = ${count * k}.`,
      );
    }
    case 9: {
      const [a, b] = pick([
          [1, 2],
          [2, 1],
          [3, 1],
          [1, 3],
          [2, 3],
          [3, 2],
        ]),
        x = int(5, 25),
        gap = a + b;
      return make(
        `${a} ${a === 1 ? 'unit' : 'units'} at £${x}, ${b} at £${x + gap}. Average price (£)?`,
        x + b,
        'Weighted averages',
        'Total cost ÷ total units.',
        `The total is £${a * x} + £${b * (x + gap)} = £${(x + b) * (a + b)}. Divide by ${a + b} to get £${x + b}.`,
      );
    }
  }
}

'use strict';

// Stable level IDs are shared with the mental maths sessions. Use increasing difficulty here.
function sequenceProblem(level, type) {
  const rank = [1, 2, 3, 0][level];
  const int = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = (xs) => xs[int(0, xs.length - 1)];
  const signed = (n) => pick([-n, n]);
  const series = (n, at) => Array.from({ length: n }, (_, i) => at(i));
  const plus = (n) => (n < 0 ? ' − ' : ' + ') + Math.abs(n);
  const factor = (n) => (n < 0 ? `(${n})` : String(n));
  const size = rank === 0 ? 5 : 6;
  const make = (values, hole, tag, hint, why) => {
    const terms = values.slice();
    terms[hole] = null;
    const q = terms.map((x) => x ?? '?').join(', ');
    return { q, a: String(values[hole]), tag, hint, why, terms };
  };
  // Each calculation describes a step ending at i. Verify the next visible term as well.
  const work = (xs, hole, calculation) => {
    const step = (i) => `${calculation(i)} = ${xs[i]}.`;
    return step(hole) + (hole + 1 < xs.length ? ' Check ' + step(hole + 1) : '');
  };

  // Construct both ends of a geometric run from integer powers. Division happens last,
  // so a ratio like 2/3 never accumulates floating-point errors or needs rounding.
  function geometric(n, cap) {
    const choices = [
      [
        [2, 1, 2],
        [1, 2, 2],
        [3, 2, 2],
        [2, 3, 2],
      ],
      [
        [2, 1, 2],
        [1, 2, 4],
        [3, 2, 4],
        [2, 3, 4],
        [3, 4, 4],
        [5, 4, 25],
        [4, 5, 25],
      ],
      [
        [3, 2, 4],
        [2, 3, 4],
        [3, 4, 8],
        [4, 3, 8],
        [5, 4, 25],
        [4, 5, 25],
        [-2, 1, 2],
        [-1, 2, 2],
      ],
      [
        [-1, 2, 4],
        [-3, 2, 4],
        [-2, 3, 4],
        [-3, 4, 8],
        [4, 3, 8],
        [-5, 4, 25],
        [4, 5, 25],
        [5, 3, 25],
      ],
    ];
    const [p, q, scale] = pick(choices[rank]);
    // For short runs use powers of two as denominators so gaps can be added exactly.
    const den = n < 6 && scale === 25 ? 8 : scale;
    const largest = Math.max(Math.abs(p), q) ** (n - 1);
    const k = int(1, Math.max(1, Math.floor((cap * den) / largest)));
    const values = series(n, (i) => (k * p ** i * q ** (n - 1 - i)) / den);
    const ratio = q === 1 ? p : `${p}/${q}`;
    return { values, ratio: p < 0 ? `(${ratio})` : String(ratio), p, q };
  }

  switch (type) {
    case 0: {
      const base = int(6, [55, 125, 220, 300][rank]);
      const step = signed(int(2, [9, 22, 49, 75][rank]) + [0, 0, 0.5, pick([0.25, 0.75])][rank]);
      const xs = series(size, (i) => base + i * step);
      return make(
        xs,
        4,
        'Constant differences',
        'Subtract neighbouring terms. Keep the sign.',
        `Each step is ${step}. ` + work(xs, 4, (i) => xs[i - 1] + plus(step)),
      );
    }
    case 1: {
      const direction = rank === 0 ? 1 : signed(1);
      const change = direction * (int(1, [4, 6, 10, 14][rank]) + (rank === 3 ? 0.5 : 0));
      let first = direction * int(2, [9, 15, 20, 32][rank]);
      if (first === change) first += direction;
      const gaps = series(size - 1, (i) => first + i * change);
      const xs = [int(3, direction > 0 ? 45 : 130)];
      for (const gap of gaps) xs.push(xs.at(-1) + gap);
      return make(
        xs,
        4,
        'Second differences',
        'Write down the gaps. How much does each gap change?',
        `The first gaps are ${gaps.slice(0, 3).join(', ')}. They change by ${change}, so the next gap is ${gaps[3]}. ` +
          work(xs, 4, (i) => xs[i - 1] + plus(gaps[i - 1])),
      );
    }
    case 2: {
      const { values, ratio } = geometric(size, [360, 625, 850, 1250][rank]);
      return make(
        values,
        4,
        'Constant ratio',
        'Divide the second term by the first. Try a fraction.',
        `The common ratio is ${values[1]} ÷ ${values[0]} = ${ratio}. ` +
          work(values, 4, (i) => `${values[i - 1]} × ${ratio}`),
      );
    }
    case 3: {
      const m = rank < 2 ? 2 : pick([2, 3]);
      const offset = rank ? signed(int(1, [0, 3, 6, 9][rank])) : 0;
      const shift = signed(int(1, [5, 6, 9, 12][rank]));
      const hole = pick([5, 6]);
      const xs = [int(2, 18) + Math.abs(offset) + Math.abs(shift)];
      for (let i = 1; i < 8; i++) {
        const prev = xs.at(-1);
        xs.push(i % 2 ? m * prev + offset : prev + shift);
      }
      const a = ` × ${m}` + (offset ? plus(offset) : '');
      const b = plus(shift);
      return make(
        xs,
        hole,
        'Alternating operations',
        'Compare steps 1 and 3, then steps 2 and 4.',
        `Alternate x${a} and x${b}. ` + work(xs, hole, (i) => xs[i - 1] + (i % 2 ? a : b)),
      );
    }
    case 4: {
      // Four visible numbers on each strand, including one after the unknown on its strand.
      // For example 96, 72, 54 alone could suggest either × 3/4 or a second difference of 6.
      const parity = pick([0, 1]);
      const hole = 6 + parity;
      const d = signed(int(2, 11 + 3 * rank));
      const base = int(1, 33);
      const other = series(4 + parity, (i) => base + d * i);
      const start = int(34, 90);
      const step = -Math.sign(d) * int(2, 12);
      const geo = rank && geometric(5, [0, 220, 320, 500][rank]);
      const target = geo ? geo.values : series(5, (i) => start + i * step);
      const xs = series(hole + 3, (i) => (i % 2 === parity ? target : other)[Math.floor(i / 2)]);
      const rule = geo ? ` × ${geo.ratio}` : plus(step);
      return make(
        xs,
        hole,
        'Interleaved sequences',
        'Read positions 1, 3, 5… and 2, 4, 6… separately.',
        `The ${parity ? 'odd' : 'even'} positions change by ${d}. The ${parity ? 'even' : 'odd'} positions start ${target.slice(0, 3).join(', ')} and follow x${rule}. ` +
          work(target, 3, (i) => target[i - 1] + rule),
      );
    }
    case 5: {
      const { values, ratio, p, q } = geometric(size - 1, [54, 92, 150, 225][rank]);
      const direction = signed(1);
      const gaps = values.map((v) => direction * v);
      let start = int(2, 56) + (direction < 0 ? Math.ceil(values[0] * 2) : 0);
      // Avoid the special case where the terms themselves have the same common ratio.
      if (start * (p - q) === gaps[0] * q) start++;
      const xs = [start];
      for (const gap of gaps) xs.push(xs.at(-1) + gap);
      return make(
        xs,
        4,
        'Geometric differences',
        'Find the signed gaps first. Try dividing one gap by the previous gap.',
        `The gaps start ${gaps.slice(0, 3).join(', ')}. The next gap is ${gaps[2]} × ${ratio} = ${gaps[3]}. ` +
          work(xs, 4, (i) => xs[i - 1] + plus(gaps[i - 1])),
      );
    }
    case 6: {
      const offset = signed(int(1, [2, 5, 10, 16][rank]));
      let first = int(2, [10, 18, 27, 42][rank]) + Math.abs(offset);
      const delta = int(1, [6, 9, 13, 19][rank]);
      // An initial gap progression d, 2d, 3d would also fit a quadratic in a Core drill.
      if (first + offset === 2 * delta) first++;
      const xs = [first, first + delta];
      while (xs.length < size) xs.push(xs.at(-1) + xs.at(-2) + offset);
      const calc = (i) => `${xs[i - 2]}${plus(xs[i - 1])}${plus(offset)}`;
      return make(
        xs,
        4,
        'Fibonacci offsets',
        'Compare each term with the sum of the previous two.',
        `Add the previous two terms, then ${offset > 0 ? 'add' : 'subtract'} ${Math.abs(offset)}. ${calc(2)} = ${xs[2]}. ` +
          work(xs, 4, calc),
      );
    }
    case 7: {
      const m = pick([[2], [2], [2, 3, -2], [-2, -3]][rank]);
      const offset = signed(int(1, [4, 7, 11, 16][rank]));
      const xs = [int(1, 16) + Math.abs(offset)];
      while (xs.length < size) xs.push(xs.at(-1) * m + offset);
      const rule = ` × ${factor(m)}${plus(offset)}`;
      return make(
        xs,
        4,
        'Multiply then add',
        'Try a multiplier, then check whether the same adjustment works each time.',
        `Use x${rule} at every step. ${xs[0]}${rule} = ${xs[1]}. ` +
          work(xs, 4, (i) => xs[i - 1] + rule),
      );
    }
    default:
      throw new RangeError('Unknown sequence type');
  }
}

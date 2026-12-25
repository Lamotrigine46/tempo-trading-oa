'use strict';

// Browser UI, local preferences, optional audio, timer dial and session configuration.

const el = (id) => document.getElementById(id),
  app = el('app'),
  dialog = el('dialog');
const E = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const icons = {
  play: '<path fill="currentColor" stroke="none" d="M5 4.7Q5 2.8 6.9 3.8L20 11.1Q21.4 12 20 12.9L6.9 20.2Q5 21.2 5 19.3Z"/>',
  muted: '<path d="M11 4 5.8 8.5H2.5v7h3.3L11 20Z M16 9l6 6m-6 0 6-6"/>',
  sound: '<path d="M11 4 5.8 8.5H2.5v7h3.3L11 20Z M15 8q4 4 0 8 M18 5q7 7 0 14"/>',
  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9.4 9.5C9 5 17.8 6.8 14 11c-1.1 1.2-2 1-2 2.6M12 17h.05"/>',
  mix: '<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 4-3h3m-3-3 3 3-3 3"/>',
  math: '<path d="M3 6h7 M6.5 2.5v7 M14 6h7 M3.8 14l5.5 5.5 M9.3 14l-5.5 5.5 M14 15h7m-7 4h7"/>',
  pct: '<path d="M4 20 20 4"/><circle cx="6.4" cy="6.4" r="2.7"/><circle cx="17.6" cy="17.6" r="2.7"/>',
  clock: '<circle cx="12" cy="13" r="8.5"/><path d="M10 1.5h4 M12 8v5l3 1M18.5 6l2-2"/>',
  flex: '<path d="M3 12q4-11 9 0t9 0q-4-11-9 0T3 12"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  cross: '<path d="M6 6l12 12M18 6 6 18"/>',
  copy: '<rect x="8.5" y="8.5" width="12.5" height="13" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/>',
  history: '<path d="M3 10a9 9 0 1 1 .7 6M3 4v6h6 M12 7v5l3 2"/>',
  gauge: '<path d="M3 18a10 10 0 1 1 18 0H3Zm9-5 5-5"/><circle cx="12" cy="13" r="1"/>',
  list: '<path d="M9 5h12M9 12h12M9 19h12 M3 5h1M3 12h1M3 19h1"/>',
  medal:
    '<circle cx="12" cy="14" r="7"/><path d="m8 8-4-6h6l3 5m3 1 4-6h-5l-2 4M10 14l1.5 1.5L15 12"/>',
  more: '<path d="m6 9 6 6 6-6"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
};
function icon(k, n = 20) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[k] || ''}</svg>`;
}
function bars(n) {
  return `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<rect x="${1 + 5 * i}" y="${13 - 3 * i}" width="3" height="${5 + 3 * i}" rx="1" fill="currentColor" opacity="${i <= n ? 1 : 0.23}"/>`).join('')}</svg>`;
}
const topics = ['Mixed', 'Arithmetic', 'Fractions & %', 'Sequences'],
  levels = ['Hard', 'Advanced', 'Expert', 'Core'],
  modes = ['Pace check', 'Hard stop'];
const prefix = 'tempo.trading-oa.v1.';
function read(k, d) {
  try {
    return JSON.parse(localStorage.getItem(prefix + k)) ?? d;
  } catch {
    return d;
  }
}
function write(k, v) {
  try {
    localStorage.setItem(prefix + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
// Settings are versioned separately from history so the new default also reaches returning users.
const levelOrder = [3, 0, 1, 2];
const defaults = {
  level: 3,
  n: 10,
  sec: 20,
  mode: 0,
  hints: true,
};
const maths = {
  ...defaults,
  topic: read('settings', {}).topic ?? 0,
  ...read('practice.v2', {}),
};
const sequences = {
  ...defaults,
  pattern: -1,
  ...read('sequences.v1', {}),
  topic: 3,
};
const patterns = [
  'Constant differences',
  'Second differences',
  'Constant ratios',
  'Alternating operations',
  'Odd & even positions',
  'Geometric differences',
  'Fibonacci variants',
  'Multiply & add',
];
const patternLabel = (type) => patterns[type] || 'Mixed patterns';
const presets = (c) => (c.topic === 3 ? [10, 15, 20, 30] : [5, 8, 12, 20]);
let cfg = location.hash === '#sequences' ? sequences : maths;
let saved = read('history', []),
  view = '',
  active = null,
  sound = read('sound', false),
  audioCtx,
  noticeTimer = 0;
function notify(t) {
  el('toast').innerText = t;
  el('toast').classList.add('up');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el('toast').classList.remove('up'), 2700);
}
function readyAudio() {
  if (!sound) return;
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch {}
}
function beep(f = 630, d = 0.07) {
  if (!sound || !audioCtx) return;
  try {
    const o = audioCtx.createOscillator(),
      g = audioCtx.createGain(),
      t = audioCtx.currentTime;
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start(t);
    o.stop(t + d);
  } catch {}
}
function soundUI() {
  el('audio').innerHTML = icon(sound ? 'sound' : 'muted', 21);
  el('audio').title = sound ? 'Mute sound' : 'Enable sound';
  el('audio').setAttribute('aria-label', el('audio').title);
  el('audio').setAttribute('aria-pressed', sound);
}
el('audio').onclick = () => {
  sound = !sound;
  write('sound', sound);
  soundUI();
  readyAudio();
  beep();
  notify('Sound ' + (sound ? 'on' : 'off'));
};
soundUI();
el('help').innerHTML = icon('help', 22);
function modal(t, body) {
  dialog.innerHTML = `<div class="between"><h2 id="dialogTitle">${t}</h2><button class="iconBtn" id="close" aria-label="Close">${icon('cross')}</button></div>${body}`;
  el('close').onclick = () => dialog.close();
  dialog.showModal();
}
dialog.onclick = (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  }
};
el('help').onclick = () =>
  modal(
    'How to practise',
    `<h3>Pick a challenge</h3><p>Try Core with 20 seconds per question. Hints give the first step and can be switched off. Move up to Hard when you are ready. Pace check lets you keep going after zero. Hard stop automatically moves on at zero. Switching tabs does not pause the current question.</p><h3>Type the exact answer</h3><p>Use a number, decimal or fraction such as −3.5 or 7/16. If you see % next to the answer, enter 12.5 for 12.5%. Otherwise omit units. Work mentally.</p><h3>Keep your rhythm</h3><p>Press <kbd>Enter</kbd> to submit or <kbd>S</kbd> to skip. Your time includes typing and stops at submission. Only the time spent on questions counts. The countdown and transitions are excluded.</p><h3>Review your pace</h3><p>Correct answers count towards accuracy, even if late. On-time scores require a correct answer within the target. Skips and timeouts count as misses. Review the last 30 sessions in this browser.</p><p class="secondary">Original training questions. Timings and levels are for practice only.</p>`,
  );
function page(kind, html) {
  view = kind;
  const timed = kind === 'run';
  el('practice').classList.toggle('current', kind === 'setup' && cfg.topic !== 3);
  el('sequenceTab').classList.toggle('current', kind === 'setup' && cfg.topic === 3);
  el('history').classList.toggle('current', kind === 'history');
  el('nav')
    .querySelectorAll('button')
    .forEach((button) => {
      if (button.classList.contains('current')) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  el('nav').hidden = timed;
  el('stop').hidden = !timed;
  el('help').hidden = timed;
  el('home').disabled = timed;
  app.className = 'wrap ' + kind;
  app.innerHTML = html;
  window.scrollTo(0, 0);
}
function openPractice(isSequence) {
  cfg = isSequence ? sequences : maths;
  const hash = isSequence ? '#sequences' : '#maths';
  if (location.hash !== hash) {
    try {
      window.history.replaceState(null, '', hash);
    } catch {
      // Some local-file viewers block history changes. Switching sections still works.
    }
  }
  setup();
}
window.addEventListener('hashchange', () => {
  if (!active) openPractice(location.hash === '#sequences');
});
el('home').onclick = () => setup();
el('practice').onclick = () => openPractice(false);
el('sequenceTab').onclick = () => openPractice(true);
el('history').onclick = () => historyPage();
const pickList = (key, title, items, values, cls = '') =>
  `<div class="field ${cls}"><h3 id="lbl-${key}">${title}</h3><div class="segments" role="group" aria-labelledby="lbl-${key}">${items.map((a, i) => `<button type="button" data-set="${key}" data-v="${values ? values[i] : i}">${a}</button>`).join('')}</div></div>`;
// One SVG scale is shared by the setup preview and live timer.
function face(id) {
  let ticks = '';
  for (let i = 0; i <= 90; i++) {
    const major = i % 5 === 0;
    ticks += `<line x1="160" y1="13" x2="160" y2="${major ? 28 : 21}" transform="rotate(${i * 3.2 - 144} 160 160)" stroke="currentColor" opacity="${major ? 1 : 0.47}" stroke-linecap="round" stroke-width="${major ? 2.4 : 1.55}"/>`;
  }
  return `<div class="face" id="${id}"><svg viewBox="0 0 320 280" aria-hidden="true"><g class="ticks">${ticks}</g><circle r="121" cx="160" cy="160" fill="none" transform="rotate(126 160 160)" stroke="currentColor" opacity=".15" stroke-width="9" pathLength="100" stroke-dasharray="80 100" stroke-linecap="round"/><circle class="arc" r="121" cx="160" cy="160" fill="none" transform="rotate(126 160 160)" stroke="currentColor" stroke-width="9" pathLength="100" stroke-dasharray="80 100" stroke-linecap="round"/><g class="pointer" transform="rotate(144 160 160)"><path fill="currentColor" d="M154 6h12l-6 9Z"/></g></svg><div class="reading"><b class="time">20.0</b><span class="caption">SEC PER QUESTION</span></div><div class="clockmark">${icon('clock', 26)}</div></div>`;
}
function setFace(f, v, max, overtime = false) {
  const shown = Math.max(0, v),
    rt = Math.min(1, shown / max);
  f.classList.toggle('late', overtime);
  f.classList.toggle('urgent', !overtime && rt <= 0.22);
  f.classList.toggle('wide', shown >= 99.95);
  f.querySelector('.time').textContent =
    (overtime ? '+' : '') + (Math.ceil(shown * 10 - 1e-8) / 10).toFixed(1);
  f.querySelector('.arc').setAttribute('stroke-dasharray', 80 * rt + ' 100');
  f.querySelector('.pointer').setAttribute('transform', `rotate(${-144 + 288 * rt} 160 160)`);
}
// The same terms appear in the preview, timed exercise and completed answer.
function termStrip(item, solved = false) {
  const shown = item.terms.map((value) => value ?? (solved ? item.a : '?'));
  const terms = shown.map((value, i) => {
    const gap = item.terms[i] === null;
    return `<span${gap ? ' class="gap"' : ''}>${E(String(value).replace('-', '−'))}</span>`;
  });
  // Give long, signed or fractional sequences extra room. Text can wrap between terms.
  const measure = Math.ceil(shown.join('').length * 0.59 + shown.length * 0.77 + 0.5);
  return `<div role="img" aria-label="${E(shown.join(', ').replace('?', 'missing number'))}" class="terms${solved ? ' solved' : ''}" style="--measure:${measure}">${terms.join(' ')}</div>`;
}
function sequenceFocus() {
  return `<div class="field">
    <div class="between patternHeading"><h3><label for="pattern">Pattern</label></h3>
      <button class="link" id="patternGuide">Quick guide ${icon('help', 16)}</button></div>
    <div class="patternSelect">${icon('mix', 18)}
      <select id="pattern">${[-1, ...patterns.keys()].map((i) => `<option value="${i}">${E(patternLabel(i))}</option>`).join('')}</select>
      ${icon('more', 18)}
    </div></div>`;
}
function guidePatterns() {
  modal(
    'Finding the pattern',
    `<h3>Start with the gaps</h3>
    <p>Subtract each term from the next. Keep the signs. Are the gaps constant, changing by the same amount, or scaling by the same factor?</p>
    <h3>Check for fractions</h3>
    <p>Try dividing neighbouring terms or gaps. For example, 16, 24, 36 grow by half each time. The next value is 36 × 3/2 = 54.</p>
    <h3>Look two steps apart</h3>
    <p>Try the odd and even positions separately. Also check whether two different operations take turns.</p>
    <h3>Try a fixed adjustment</h3>
    <p>Subtract the previous two terms from the current one. A repeated remainder suggests a Fibonacci variant. If a single multiplier almost fits, look for a fixed amount added after each multiplication.</p>
    <h3>Use the terms after the gap</h3>
    <p>Put your answer in the gap and check the rest of the sequence. Each exercise scores the intended rule shown in review.</p>`,
  );
}
function setup() {
  active = null;
  const seq = cfg.topic === 3;
  page(
    'setup',
    `${
      seq
        ? `<div class="headline sequenceHeading between"><div><h1>Number sequences</h1><p>Find the missing term. Check your rule against every number.</p></div>
    <div class="exampleBox"><div class="between"><span class="overline">Sample</span><button class="link" id="showExample">Show solution</button></div><div id="sampleTerms"></div></div></div>`
        : '<div class="headline"><div><h1>Mental maths</h1><p>Train your speed and accuracy for trading assessments.</p></div></div>'
    }
 <div class="layout">
 <section class="config panel" aria-label="Session setup">
 ${
   seq
     ? sequenceFocus()
     : pickList(
         'topic',
         'Focus',
         topics.slice(0, 3).map((s, i) => icon(['mix', 'math', 'pct'][i], 18) + s),
         null,
         'topics',
       )
 }
 <div class="difficulty">
 ${pickList(
   'level',
   'Difficulty',
   levelOrder.map((id, i) => bars(i) + levels[id]),
   levelOrder,
 )}
 <button type="button" id="hints" aria-label="Show hints" aria-pressed="true"><i></i><span>Hints on</span></button></div>
 ${pickList('n', 'Questions', ['10', '20', '40', '60'], [10, 20, 40, 60])}
 <div class="field seconds"><h3 id="lbl-sec">Time per question</h3><div class="segments" role="group" aria-labelledby="lbl-sec">${presets(
   cfg,
 )
   .map((s) => `<button data-set="sec" data-v="${s}">${s}s</button>`)
   .join(
     '',
   )}<label id="customBox"><input id="custom" aria-label="Custom seconds per question from 2 to 120" inputmode="numeric" autocomplete="off" type="text" maxlength="3" placeholder="Custom" value="${presets(cfg).includes(cfg.sec) ? '' : cfg.sec}"><span>s</span></label></div></div>
 <div class="field"><h3 id="lbl-mode">Timer mode</h3><div class="modes" role="group" aria-labelledby="lbl-mode">${modes.map((m, i) => `<button data-set="mode" data-v="${i}"><span class="modeTitle"><i></i>${m}</span><small>${i ? 'Move on at zero' : 'Finish even after zero'}</small></button>`).join('')}</div></div>
 </section>
 <aside class="console"><div class="visor"><div class="station"><div class="overline">${icon('target', 17)} Session preview</div><div class="flag" aria-hidden="true"></div></div>
 ${face('sample')}
 <div class="previewMeta"><div><b id="numPreview">10</b><span>Questions</span></div><div><b id="duration">3m 20s</b><span id="durationLabel">Target time</span></div></div></div>
 <div class="launch"><button class="start" id="start">${icon('play', 21)} Start session</button><div class="footHint">or press <kbd>Enter</kbd> to start</div></div></aside>
 </div>
 <div class="bottomInfo"><span>${icon('list', 18)}<span id="example"></span></span><button class="link" id="guide">How it works</button></div>`,
  );
  if (seq) {
    el('pattern').onchange = () => {
      cfg.pattern = Number(el('pattern').value);
      updateSetup();
    };
    el('patternGuide').onclick = guidePatterns;
  }
  app.querySelectorAll('[data-set]').forEach(
    (b) =>
      (b.onclick = () => {
        const key = b.dataset.set;
        cfg[key] = Number(b.dataset.v);
        if (key === 'sec') el('custom').value = '';
        updateSetup();
      }),
  );
  el('hints').onclick = () => {
    cfg.hints = !cfg.hints;
    updateSetup();
  };
  el('custom').oninput = () => {
    const inp = el('custom');
    inp.value = inp.value.replace(/\D/g, '');
    const t = Number(inp.value);
    if (!inp.value) {
      cfg.sec = 20;
    } else if (t >= 2 && t <= 120) {
      cfg.sec = t;
    }
    updateSetup();
  };
  el('custom').onblur = () => {
    const v = Number(el('custom').value);
    if (presets(cfg).includes(v)) el('custom').value = '';
    updateSetup();
  };
  el('guide').onclick = () => el('help').click();
  el('start').onclick = () => {
    if (!el('start').disabled) launch({ ...cfg });
  };
  updateSetup();
}
function updateSetup() {
  const seq = cfg.topic === 3;
  el('hints').hidden = !seq && cfg.level !== 3;
  el('hints').setAttribute('aria-pressed', String(cfg.hints));
  el('hints').querySelector('span').textContent = cfg.hints ? 'Hints on' : 'Hints off';
  const custom = el('custom').value;
  const bad = custom !== '' && !(Number(custom) >= 2 && Number(custom) <= 120);
  el('customBox').classList.toggle('filled', !!custom);
  el('customBox').classList.toggle('invalid', bad);
  el('custom').setAttribute('aria-invalid', bad);
  el('start').disabled = bad;
  app
    .querySelectorAll('[data-set]')
    .forEach((b) =>
      b.setAttribute(
        'aria-pressed',
        Number(b.dataset.v) === cfg[b.dataset.set] && !(b.dataset.set === 'sec' && custom),
      ),
    );
  setFace(el('sample'), cfg.sec, cfg.sec);
  el('numPreview').textContent = cfg.n;
  el('durationLabel').textContent = cfg.mode ? 'Time limit' : 'Target time';
  const secs = cfg.n * cfg.sec;
  el('duration').textContent =
    (secs >= 60 ? Math.floor(secs / 60) + 'm ' : '') + (secs % 60 ? (secs % 60) + 's' : '');
  if (seq) {
    el('pattern').value = String(cfg.pattern);
    const sample = el('sampleTerms');
    const key = cfg.pattern + '/' + cfg.level;
    if (sample.dataset.key !== key) {
      const item = sequenceProblem(
        cfg.level,
        cfg.pattern < 0 ? Math.floor(Math.random() * patterns.length) : cfg.pattern,
      );
      sample.dataset.key = key;
      sample.innerHTML = termStrip(item);
      el('showExample').onclick = () =>
        modal(
          'Sample solution',
          `<h3>${E(item.tag)}</h3>${termStrip(item, true)}<p>${E(item.why)}</p>`,
        );
    }
    el('example').textContent = bad
      ? 'Choose between 2 and 120 seconds.'
      : cfg.pattern < 0
        ? 'All 8 patterns in shuffled order.'
        : 'Practise one pattern with fresh numbers.';
    write('sequences.v1', cfg);
    return;
  }
  const ex = [
    ['76 × 49', '318 × 47', '417 × 56 − 173', '37 × 19'],
    ['37.5% of 184', '31.25% of 376', '21.875% of 488', '37.5% of 80'],
  ];
  el('example').textContent = bad
    ? 'Choose between 2 and 120 seconds.'
    : 'Sample  ·  ' +
      (cfg.topic === 2 ? ex[1][cfg.level] : ex[0][cfg.level]) +
      (cfg.topic === 0 ? '   ·   ' + ex[1][cfg.level] : '');
  write('practice.v2', cfg);
}

'use strict';

// State transitions: ready → ask → transition → ask or finish.
// Freeze input between questions so a repeated key cannot submit twice.

const timerNow = () => performance.now();
function launch(settings, arr) {
  readyAudio();
  dialog.close();
  const c = { ...settings };
  const items = arr || build(c);
  c.n = items.length;
  const run = {
    c,
    items,
    rows: [],
    retry: !!arr,
    budget: c.sec * 1000,
    phase: 'ready',
    start: null,
    frame: null,
  };
  active = run;
  page(
    'run',
    `<div class="runHead between"><div class="runInfo"><div class="overline">${arr ? 'Targeted retry' : topics[c.topic]} &nbsp;·&nbsp; ${levels[c.level]}</div><h2 id="counter">Ready</h2></div><div class="runTotal"><span>${modes[c.mode]} · ${c.sec}s</span><span id="total">0.00s elapsed</span></div></div>
 <div class="runprogress"><i id="progress"></i></div>
 <div class="board panel"><div class="countin" id="countin"><span class="overline">Get ready</span><b id="count">3</b><span>${c.mode ? 'Auto-advance at zero' : 'Finish even after zero'}</span></div>
 <div class="live hidden" id="live"><div class="clockWrap">${face('clock')}</div>
 <div class="ask">${c.topic === 3 ? '<div class="sequencePrompt">Find the missing number</div>' : ''}<div class="question" id="question" aria-live="polite"></div>
 <div class="coach" id="coach" hidden><b>Hint</b><span id="cue"></span></div>
 <form id="entry" novalidate><div class="inputline"><div class="inputBox"><input type="text" id="response" aria-label="Answer" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="38" placeholder="Your answer" enterkeyhint="go"><b id="unit"></b></div><button class="mainBtn" id="send">Submit</button></div>
 <div id="entryMsg" role="status"></div></form>
 <div class="keyRow between"><span class="secondary">${icon('clock', 17)}<span id="spent">0.0s used</span></span><button class="link" id="skip">Skip <kbd>S</kbd></button></div></div>
 </div></div>
 <div class="runFoot between"><span>Use a number or exact fraction. Include any minus sign.</span><span><kbd>Enter</kbd> Submit &nbsp;&nbsp; <kbd>S</kbd> Skip</span></div>`,
  );
  el('response').readOnly = true;
  el('entry').onsubmit = (e) => {
    e.preventDefault();
    submit('answer');
  };
  el('response').oninput = () => {
    if (run.phase === 'ask') {
      el('entryMsg').textContent = '';
      el('entryMsg').className = '';
    }
  };
  el('skip').onclick = () => submit('skip');
  el('response').focus({ preventScroll: true });
  run.readyAt = timerNow() + 3000;
  countdown(run);
}
function countdown(r) {
  if (active !== r) return;
  const n = Math.ceil((r.readyAt - timerNow()) / 1000);
  if (n <= 0) {
    el('countin').hidden = true;
    el('live').classList.remove('hidden');
    beep(875, 0.1);
    ask(r);
    return;
  }
  if (n !== r.cue) {
    el('count').textContent = n;
    r.cue = n;
    beep(490);
  }
  r.frame = requestAnimationFrame(() => countdown(r));
}
function ask(r) {
  if (r !== active) return;
  const ix = r.rows.length;
  if (ix >= r.items.length) {
    finish(r);
    return;
  }
  r.phase = 'ask';
  r.item = r.items[ix];
  r.lastSecond = -1;
  const { q, unit } = r.item;
  const f = el('clock');
  setFace(f, r.c.sec, r.c.sec);
  f.querySelector('.caption').textContent = 'SECONDS LEFT';
  el('counter').textContent = 'Question ' + (ix + 1) + ' of ' + r.items.length;
  el('progress').style.width = (100 * ix) / r.items.length + '%';
  const question = el('question');
  if (r.item.terms) {
    question.className = 'question sequence';
    question.innerHTML = termStrip(r.item);
  } else {
    question.className = 'question ' + (q.length > 38 ? 'story' : q.length > 21 ? 'long' : '');
    question.textContent = q;
  }
  const hint = (r.c.hints && r.item.hint) || '';
  el('cue').textContent = hint;
  el('coach').hidden = !hint;
  el('response').setAttribute('aria-describedby', hint ? 'question cue' : 'question');
  el('unit').textContent = unit || '';
  el('entryMsg').textContent = '';
  el('entryMsg').className = '';
  el('send').disabled = false;
  el('skip').disabled = false;
  const input = el('response');
  input.readOnly = false;
  input.value = '';
  input.placeholder = unit ? 'Percentage' : 'Your answer';
  input.focus({ preventScroll: true });
  el('live').classList.remove('transition');
  r.start = timerNow();
  tick(r);
}
// Always recompute from a monotonic clock. Never count animation frames as seconds.
function tick(r) {
  if (!r || active !== r || r.phase !== 'ask') return;
  const elapsed = Math.max(0, timerNow() - r.start),
    left = r.budget - elapsed;
  if (timedOut(r.c.mode, elapsed, r.budget)) {
    record(r, 'timeout', r.budget);
    return;
  }
  const late = left < 0;
  const f = el('clock');
  setFace(f, Math.abs(left) / 1000, r.c.sec, late);
  f.querySelector('.caption').textContent = late ? 'OVER TARGET' : 'SECONDS LEFT';
  el('spent').textContent = (elapsed / 1000).toFixed(1) + 's used';
  el('total').textContent =
    ((r.rows.reduce((s, x) => s + x.ms, 0) + elapsed) / 1000).toFixed(1) + 's elapsed';
  if (late && r.lastSecond !== 0) {
    beep(290, 0.12);
    r.lastSecond = 0;
  }
  r.frame = requestAnimationFrame(() => tick(r));
}
function submit(action) {
  const r = active;
  if (!r || r.phase !== 'ask') return;
  const ms = timerNow() - r.start;
  if (timedOut(r.c.mode, ms, r.budget)) {
    record(r, 'timeout', r.budget);
    return;
  }
  if (action === 'skip') {
    record(r, 'skip', ms);
    return;
  }
  const val = el('response').value.trim(),
    v = numberParts(val, r.item.unit);
  if (!v) {
    el('entryMsg').className = 'bad';
    el('entryMsg').textContent = 'Use a number or fraction, e.g. −2.5 or 3/8.';
    el('response').focus();
    return;
  }
  record(r, equal(v, r.item.a) ? 'correct' : 'wrong', ms);
}
function record(r, status, ms) {
  if (!r || active !== r || r.phase !== 'ask') return;
  r.phase = 'transition';
  cancelAnimationFrame(r.frame);
  const late = ms > r.budget;
  r.rows.push({ item: r.item, status, ms, value: el('response').value.trim(), late });
  const skipped = status === 'skip',
    timeout = status === 'timeout';
  el('response').readOnly = true;
  el('skip').disabled = true;
  el('send').disabled = true;
  el('progress').style.width = (100 * r.rows.length) / r.items.length + '%';
  const f = el('clock');
  setFace(f, Math.abs(ms - r.budget) / 1000, r.c.sec, late);
  f.querySelector('.caption').textContent = late
    ? 'OVER TARGET'
    : timeout
      ? 'TIME UP'
      : 'SECONDS LEFT';
  el('spent').textContent = asTime(ms) + ' used';
  el('entryMsg').className = timeout ? 'bad' : 'recorded';
  el('entryMsg').textContent = timeout
    ? 'Time up'
    : skipped
      ? 'Skipped'
      : 'Recorded in ' + asTime(ms);
  el('live').classList.add('transition');
  beep(timeout ? 225 : 535, 0.055);
  r.next = setTimeout(() => ask(r), timeout ? 700 : 360);
}
el('stop').onclick = () => {
  const r = active;
  if (!r) return;
  modal(
    'End this session?',
    `<p>Only submitted, skipped and timed-out questions will be saved. The timer keeps running until you end the session.</p><div class="actions"><button class="plain" id="stay">Keep practising</button><button class="mainBtn" id="leave">End now</button></div>`,
  );
  el('stay').onclick = () => dialog.close();
  el('leave').onclick = () => {
    dialog.close();
    finish(r, true);
  };
};
dialog.addEventListener('close', () => {
  if (active?.phase === 'ask') el('response')?.focus({ preventScroll: true });
});
function finish(r, partial = false) {
  if (!r || active !== r) return;
  cancelAnimationFrame(r.frame);
  clearTimeout(r.next);
  active = null;
  dialog.close();
  if (!r.rows.length) {
    setup();
    return;
  }
  const data = { c: r.c, rows: r.rows, date: Date.now(), partial, retry: r.retry };
  saved = [data, ...saved].slice(0, 30);
  const ok = write('history', saved);
  beep(920, 0.16);
  showResults(data);
  if (!ok) notify('History is available until you close this page.');
}
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
  if (e.repeat && ['Enter', 's', 'S'].includes(e.key)) {
    e.preventDefault();
    return;
  }
  if (
    view === 'setup' &&
    e.key === 'Enter' &&
    e.target.tagName !== 'SELECT' &&
    (e.target.tagName !== 'BUTTON' || e.target.dataset.set !== undefined)
  ) {
    e.preventDefault();
    el('start').click();
    return;
  }
  if (!active) return;
  if (e.key.toLowerCase() === 's') {
    e.preventDefault();
    submit('skip');
  } else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    submit('answer');
  }
});

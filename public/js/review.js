'use strict';

// Review a saved snapshot, retry missed items or generate fresh questions.

const label = (r) =>
  ({
    correct: r.late ? 'Correct, late' : 'Correct',
    wrong: 'Incorrect',
    skip: 'Skipped',
    timeout: 'Time up',
  })[r.status];
const labelClass = (r) =>
  needs(r) ? (['wrong', 'timeout'].includes(r.status) ? 'bad' : 'amber') : 'good';
const dateLabel = (d) =>
  new Date(d).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
const sessionTitle = (r) =>
  (r.retry ? 'Retry · ' : '') +
  topics[r.c.topic] +
  (r.c.topic === 3 ? ' · ' + patternLabel(r.c.pattern) : '') +
  ' · ' +
  levels[r.c.level] +
  ' · ' +
  modes[r.c.mode] +
  ' · ' +
  r.c.sec +
  's' +
  (r.c.topic === 3 && r.c.hints ? ' · Hints on' : '') +
  (r.partial ? ' · Partial' : '');
const tagged = (v, i) => v + (i.unit && !v.endsWith('%') ? '%' : '');
function reviewRow(r, i, c) {
  const { item, value, ms, status, late } = r,
    delta = ms - c.sec * 1000;
  return `<details data-needs="${needs(r)}" class="answerRow"><summary><div class="rowQ"><b>${i + 1}</b><div>${E(item.q)}</div></div><span class="state ${labelClass(r)}">${label(r)}</span><span class="taken">${asTime(ms)}</span>${icon('more', 17)}</summary>
 <div class="solution"><div class="subtle">${E(topics[item.group + 1] + ' · ' + item.tag)} · ${status === 'timeout' ? 'Limit reached' : asTime(Math.abs(delta)) + (late ? ' over target' : ' under target')}</div><div class="pair"><span>${status === 'skip' || status === 'timeout' ? 'Unsubmitted' : 'Your answer'} <b>${E(value ? tagged(value, item) : '—')}</b></span><span>Correct answer <b>${E(tagged(item.a, item))}</b></span></div>${item.terms ? termStrip(item, true) : ''}<p>${E(item.why)}</p></div></details>`;
}
function patternReport(rows) {
  const groups = patterns
    .map((name, type) => {
      const matching = rows.filter((z) => z.item.type === type);
      return matching.length ? { name, type, ...stats({ rows: matching }) } : null;
    })
    .filter(Boolean);
  // Put the lowest on-time rates first. Work from all recorded rows, including skips.
  groups.sort((a, b) => a.ontime / a.n - b.ontime / b.n);
  return `<div class="between reviewHeading"><h2>By pattern</h2><span class="secondary">Drill 10 new questions</span></div>
    <section class="panel patternReport"><table><thead><tr><th>Pattern</th><th>Correct</th><th>On time</th><th>Median</th><th aria-label="Practice"></th></tr></thead>
    <tbody>${groups
      .map(
        (g) => `<tr>
      <th scope="row">${E(g.name)}</th><td>${g.count}/${g.n}</td>
      <td class="${g.ontime === g.n ? 'good' : 'amber'}">${g.ontime}/${g.n}</td>
      <td>${g.median}</td>
      <td><button class="soft" data-drill="${g.type}" aria-label="Drill 10 questions · ${E(g.name)}">Drill</button></td></tr>`,
      )
      .join('')}
    </tbody></table></section>`;
}
function showResults(r) {
  const t = stats(r),
    rows = r.rows,
    missed = rows.filter(needs),
    num = missed.length;
  const late = t.count - t.ontime;
  const text =
    num === 0
      ? 'All answers were correct and on time. Try a shorter timer or a higher level.'
      : [
          late ? late + ' correct but late' : '',
          t.n - t.count - t.timeouts - t.skips
            ? t.n - t.count - t.timeouts - t.skips + ' incorrect'
            : '',
          t.timeouts ? t.timeouts + ' timed out' : '',
          t.skips ? t.skips + ' skipped' : '',
        ]
          .filter(Boolean)
          .join(' · ');
  const longest = Math.max(...rows.map((x) => x.ms), r.c.sec * 1000) * 1.1;
  page(
    'results',
    `<div class="headline between"><div><h1>Session review</h1><p>${E(sessionTitle(r))}</p></div><div class="actions"><button class="plain" id="copy">${icon('copy', 17)} Copy summary</button><button id="new" class="mainBtn">New session</button></div></div>
 <section class="boxStats panel">${[
   ['Accuracy', t.acc, `${t.count} of ${t.n} correct`],
   ['Correct on time', t.ontime + ' / ' + t.n, 'Within ' + r.c.sec + 's'],
   ['Median answer', t.median, 'Submitted answers'],
   ['Total time', t.total, 'Active questions'],
 ]
   .map(([s, v, n]) => `<div><span>${s}</span><b>${v}</b><small>${n}</small></div>`)
   .join('')}</section>
 <div class="pace panel"><div class="between"><h2>Time per question</h2><span class="secondary">Dashed line · ${r.c.sec}s target</span></div>
 <div class="plot" style="--target:${(100 * r.c.sec * 1000) / longest}%">${rows.map((z, i) => `<button class="bar ${labelClass(z)}" data-idx="${i}" title="${i + 1} · ${asTime(z.ms)} · ${label(z)}" aria-label="Question ${i + 1}, ${label(z)}, ${asTime(z.ms)}" style="--h:${(z.ms / longest) * 100}%"><i></i>${rows.length <= 10 || !i || i + 1 === rows.length || (i + 1) % 10 === 0 ? `<span>${i + 1}</span>` : ''}</button>`).join('')}</div>
 <div class="between wrapButtons"><p>${text}</p>${num ? `<button class="soft" id="retry">${icon('history', 18)} Retry missed &amp; late (${num})</button>` : ''}</div></div>
 ${r.c.topic === 3 ? patternReport(rows) : ''}
 <div class="between reviewHeading"><h2>Worked answers</h2>${num && num < rows.length ? '<button class="link" id="filter">Missed &amp; late only</button>' : ''}</div>
 <section class="panel allAnswers">${rows.map((x, i) => reviewRow(x, i, r.c)).join('')}</section>
 <div class="actions after"><button class="plain" id="return">Change settings</button><button class="mainBtn" id="again">Fresh questions</button></div>`,
  );
  const fresh = () => launch({ ...r.c });
  el('return').onclick = el('new').onclick = () => openPractice(r.c.topic === 3);
  app.querySelectorAll('[data-drill]').forEach((button) => {
    button.onclick = () => launch({ ...r.c, n: 10, pattern: Number(button.dataset.drill) });
  });
  el('again').onclick = fresh;
  if (num) el('retry').onclick = () => launch({ ...r.c }, shuffled(missed.map((x) => x.item)));
  el('copy').onclick = () => copyResults(r);
  let filter = false;
  const toggle = (on) => {
    filter = on;
    if (el('filter')) el('filter').textContent = filter ? 'Show all' : 'Missed & late only';
    app.querySelectorAll('[data-needs="false"]').forEach((x) => (x.hidden = filter));
  };
  if (el('filter')) el('filter').onclick = () => toggle(!filter);
  app.querySelectorAll('.bar').forEach(
    (b) =>
      (b.onclick = () => {
        toggle(false);
        const d = app.querySelectorAll('.answerRow')[Number(b.dataset.idx)];
        d.open = true;
        d.scrollIntoView({ block: 'center', behavior: 'smooth' });
        d.querySelector('summary').focus({ preventScroll: true });
      }),
  );
}
async function copyResults(r) {
  const t = stats(r);
  const s =
    `Tempo · ${sessionTitle(r)}\n${t.count}/${t.n} correct · ${t.ontime}/${t.n} correct on time · median ${t.median} · ${t.timeouts} timed out · ${t.skips} skipped\n` +
    r.rows
      .map(
        (z, i) =>
          `${i + 1}. ${z.item.tag} | ${z.item.q} | ${z.status === 'timeout' || z.status === 'skip' ? '—' : z.value} | ${label(z)} | ${asTime(z.ms)}`,
      )
      .join('\n');
  try {
    await navigator.clipboard.writeText(s);
    notify('Summary copied');
  } catch {
    modal(
      'Copy your session',
      '<textarea rows="10" aria-label="Session summary" readonly id="copyArea"></textarea><p>Copy the selected text to keep your summary.</p>',
    );
    el('copyArea').value = s;
    el('copyArea').select();
  }
}
function historyPage() {
  page(
    'history',
    `<div class="headline between"><div><h1>History</h1><p>Your last 30 sessions on this browser.</p></div><button id="beginNew" class="mainBtn">New session</button></div>${
      saved.length
        ? `<section class="panel historyList">${saved
            .map((r, i) => {
              const s = stats(r);
              return `<button class="log" data-log="${i}"><span><b>${E(sessionTitle(r))}</b><small>${dateLabel(r.date)}</small></span><span><b>${s.acc}</b><small>Accuracy</small></span><span><b>${s.ontime}/${s.n}</b><small>On time</small></span><span><b>${s.median}</b><small>Median</small></span>${icon('list', 20)}</button>`;
            })
            .join('')}</section><button id="clear" class="link muted">Clear history</button>`
        : `<div class="blank panel">${icon('history', 40)}<h2>No sessions yet</h2><p>Complete a session to see your times and worked answers here.</p></div>`
    }`,
  );
  el('beginNew').onclick = () => setup();
  app
    .querySelectorAll('[data-log]')
    .forEach((b) => (b.onclick = () => showResults(saved[Number(b.dataset.log)])));
  if (el('clear'))
    el('clear').onclick = () => {
      modal(
        'Clear history?',
        `<p>This will delete all ${saved.length} saved sessions in this browser.</p><div class="actions"><button class="plain" id="cancel">Cancel</button><button class="mainBtn" id="deleteHistory">Clear history</button></div>`,
      );
      el('cancel').onclick = () => dialog.close();
      el('deleteHistory').onclick = () => {
        saved = [];
        write('history', saved);
        dialog.close();
        historyPage();
      };
    };
}
setup();

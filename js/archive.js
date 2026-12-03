(function () {
  'use strict';
  var screen = document.getElementById('screen');
  var form = document.getElementById('cmd');
  var input = document.getElementById('in');
  var REDUCED = AR.reduced();
  var skip = false, busy = false, pending = [];
  var state = { stage: 'boot', wrong: 0, hints: 0, solved: AR.load('p1') === '1' };

  var JOBS = {
    '0301': ['2023-03-07', '2024-03-06'], '0302': ['2023-09-14', '2024-09-13'], '0303': ['2024-02-10', '2025-02-09'],
    '0304': ['2024-05-21', '2025-05-21'], '0305': ['2024-10-03', '2025-10-03'], '0306': ['2025-04-17', '2026-04-17'],
    '0307': ['2023-12-14', '2024-12-14'], '0308': ['2025-08-02', '2026-08-02'], '0309': ['2024-01-12', '2025-01-11']
  };

  var QUEUE = [
    'scheduler queue: jobs that did not complete',
    '',
    'job   opened      retire',
    '0301  2023-03-07  2024-03-06',
    '0302  2023-09-14  2024-09-13',
    '0303  2024-02-10  2025-02-09',
    '0304  2024-05-21  2025-05-21',
    '0305  2024-10-03  2025-10-03',
    '0306  2025-04-17  2026-04-17',
    '0307  2023-12-14  2024-12-14',
    '0308  2025-08-02  2026-08-02',
    '0309  2024-01-12  2025-01-11',
    '',
    '6 more jobs are sealed.',
    'every job says: deleted. every record is still here.',
    '',
    'one date is wrong. find it, then: flag <job>'
  ].join('\n');

  var RULES = [
    'THE 3 RULES OF THE ARCHIVE',
    '',
    '1. a record dies exactly 365 days after it opens.',
    '   (open date + 365 days. nothing else.)',
    '2. count days, not years. the scheduler',
    '   does not care about birthdays or calendars.',
    '3. nobody edits a date by hand. ever.',
    '',
    'your job: find the one job where someone did.'
  ].join('\n');

  var HINTS = [
    'rule 4.2 says days are counted, not years. think about what a year can contain that a count of 365 does not expect.',
    'some jobs look wrong because their retire date is one day early. check whether they are actually wrong. then look for the job that looks completely ordinary.',
    'add exactly 365 days to each opened date and compare with the retire column. the job that is out by one day is the one that was edited by hand.',
    'if you are still stuck: it is the job whose retire date is the same day next year, even though a 29th of february sits in between. flag it by number.'
  ];

  function scrollEnd() { screen.scrollTop = screen.scrollHeight; }
  function el(cls, text) {
    var d = document.createElement('div');
    d.className = 'ln' + (cls ? ' ' + cls : '');
    if (text != null) d.textContent = text;
    screen.appendChild(d); scrollEnd(); return d;
  }
  function pre(text, cls) {
    var p = document.createElement('pre');
    p.className = 'tbl' + (cls ? ' ' + cls : '');
    p.textContent = text; screen.appendChild(p); scrollEnd(); return p;
  }
  function link(text, href) {
    var a = document.createElement('a');
    a.className = 'go'; a.href = href; a.textContent = text + '  →';
    var wrap = document.createElement('div'); wrap.className = 'ln'; wrap.appendChild(a);
    screen.appendChild(wrap); scrollEnd();
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, (skip || REDUCED) ? 0 : ms); }); }

  async function typeLine(text, cls) {
    var d = el(cls, '');
    if (skip || REDUCED || !text) { d.textContent = text; scrollEnd(); return; }
    for (var i = 1; i <= text.length; i++) {
      if (skip) { d.textContent = text; break; }
      d.textContent = text.slice(0, i);
      if (i % 4 === 0) scrollEnd();
      await sleep(10);
    }
    scrollEnd();
    await sleep(110);
  }

  async function say(items) {
    busy = true;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it === '') { el('gap', ''); await sleep(120); }
      else if (typeof it === 'string') { await typeLine(it); }
      else if (it.pre) { pre(it.pre, it.cls); await sleep(250); }
      else if (it.link) { link(it.link.text, it.link.href); }
      else if (it.dim) { await typeLine(it.dim, 'dim'); }
      else if (it.ox) { await typeLine(it.ox, 'ox'); }
      else if (it.glitch) { var g = el('ox glitch', it.glitch); await sleep(500); }
    }
    busy = false; skip = false;
    input.focus({ preventScroll: true });
    if (pending.length) { var nx = pending.shift(); setTimeout(function () { run(nx); }, 0); }
  }

  function skipper() { if (busy) skip = true; }
  document.addEventListener('pointerdown', skipper);
  document.addEventListener('keydown', function (e) { if (busy && e.key !== 'Tab') skip = true; });

  /* ---- scenes ---- */
  var SLIDES = [
    '<span class="k">dec 8. 8:01 pm.</span><p>you wake up at a metal desk. it is cold. a tube light is buzzing over your head.</p><p>your phone says <em>NO SERVICE</em>.</p>',
    '<span class="k">where</span><p>a basement. concrete walls, steel doors, a sign: <em>EVERLAST RETENTION. we forget so you don\'t have to.</em></p><p>a terminal glows on the desk. it is the only thing in the building that is on.</p>',
    '<span class="k">the badge</span><p>there is a badge by the keyboard. one letter on it: <em>A</em>.</p><p>under it, small print: INVESTIGATOR. CLEARANCE B1. next to it, a folder with your name on the tab.</p>',
    '<span class="k">your file</span><table class="dos"><tr><td>subject</td><td>A</td></tr><tr><td>known as</td><td>honey / babyy / my love / aishu</td></tr><tr><td>self reported intelligence</td><td>"stoopid"</td></tr><tr><td>ruling</td><td class="r">false</td></tr><tr><td>last seen</td><td>smiling at a phone</td></tr><tr><td>other roles</td><td class="r">[sealed]</td></tr></table>',
    '<span class="k">the rule</span><p>everything that ever happens gets filed in this building.</p><p>exactly <em>365 days</em> later, it is deleted. no exceptions. tonight at midnight, the yearly purge runs.</p>',
    '<span class="k">the problem</span><p><em>15 records</em> should be gone already. every night the scheduler deletes them. every morning they are back.</p><p>someone signs for them once a day, for a whole year. the signature says <em>R</em>. nobody has seen R since.</p>',
    '<span class="k">the speaker</span><p>the wall speaker clicks on. a voice, too close to the mic, trying not to laugh:</p><p class="say">"hi. do not be scared. i know how this looks. sit down, i will explain everything. ...mostly."</p><p>it cuts out. the light flickers. a clock starts counting down: <em>3 hours 57 minutes</em>.</p>',
    '<span class="k">your job</span><p>find out who is keeping the 15 records alive, and why. <em>before midnight.</em></p><ul><li>6 rooms. 1 puzzle in each. solve it, the door opens.</li><li>the lookout in the corner is your hint button. every hint costs the archive one record. the purge eats it.</li><li>nothing can go wrong. take your time.</li></ul>'
  ];
  function showIntro(done) {
    var box = document.getElementById('intro'), slide = document.getElementById('slide'), dots = document.getElementById('dots'), btn = document.getElementById('introbtn');
    var i = 0;
    SLIDES.forEach(function () { dots.appendChild(document.createElement('i')); });
    function draw() {
      slide.style.animation = 'none'; void slide.offsetWidth; slide.style.animation = '';
      slide.innerHTML = SLIDES[i];
      Array.prototype.forEach.call(dots.children, function (d, k) { d.className = k <= i ? 'on' : ''; });
      btn.textContent = i === SLIDES.length - 1 ? 'begin' : 'next';
    }
    box.hidden = false; draw(); btn.focus();
    btn.onclick = function () {
      if (i < SLIDES.length - 1) { i++; draw(); return; }
      box.hidden = true; AR.save('intro', '1'); done();
    };
  }

  function boot() {
    state.stage = 'boot';
    return say([
      { ox: 'EVERLAST RETENTION / TERMINAL 1' },
      '15 records refused to be deleted.',
      'purge runs at midnight.',
      '',
      'identify yourself.'
    ]).then(function () { state.stage = 'name'; });
  }

  function memo() {
    return say([
      '',
      'hi, A. it already had your name. it just wanted you to say it.',
      '',
      { pre: [
        'FIRST TASK',
        '1. type  queue  to see the jobs that failed',
        '2. type  rules  to see how dates should work',
        '3. one job has a date someone edited by hand',
        '4. type  flag  and its number, like  flag 0301'
      ].join('\n'), cls: 'rec' },
      { dim: 'stuck? tap the lookout in the corner. he is always there.' }
    ]).then(function () { state.stage = 'main'; });
  }

  function welcomeBack() {
    state.stage = 'main';
    return say([
      { ox: 'THE ARCHIVE' },
      'case cf-1208 is open. day 364 of 365.',
      'job 0307 has been flagged. record 0001 is unsealed.',
      'next: the records office has R\'s paperwork.',
      { link: { text: 'room 2: the records office', href: 'records/' } }
    ]);
  }

  async function solved() {
    AR.save('p1', '1'); state.solved = true;
    await say([
      'flagged. nice.', '',
      'job 0307 should have been deleted on 2024-12-13.',
      'it is still here. someone pushed its date forward one day, by hand.',
      'account: R. owner: unknown.',
      '',
      'unsealing the record behind it...',
      ''
    ]);
    await say([{ glitch: 'RECORD 0001' }]);
    await say([
      { pre: [
        'a corridor outside a classroom. a door is being held open for slightly longer than necessary. the person holding it is hoping someone in particular will walk through.',
        '',
        'status: not retired. extended by 1 day.'
      ].join('\n'), cls: 'rec' },
      'R has been editing more than this one record. his paperwork is in the records office. go.',
      { link: { text: 'room 2: the records office', href: 'records/' } }
    ]);
  }

  /* ---- commands ---- */
  function run(raw) {
    var s = raw.trim();
    if (!s) return;
    el('you', s);
    if (state.stage === 'name') { state.stage = 'wait'; memo(); return; }
    if (state.stage !== 'main') return;
    var m = s.match(/^(\S+)\s*(.*)$/);
    var cmd = m[1].toLowerCase(), arg = (m[2] || '').trim();
    switch (cmd) {
      case 'help': case '?':
        say([{ pre: [
          'commands',
          '  queue        scheduler jobs that did not complete',
          '  rules        retention rules (excerpt)',
          '  open <job>   look at a job',
          '  flag <job>   report a job as altered',
          '  hint         ask for a hint',
          '  whoami       the archive\'s opinion of you',
          '  clear        clear the screen'
        ].join('\n') }]); break;
      case 'queue': case 'ls': case 'list':
        say([{ pre: QUEUE }]); break;
      case 'rules': case 'rule':
        say([{ pre: RULES }]); break;
      case 'open': case 'cat': case 'show':
        openJob(arg); break;
      case 'flag':
        flagJob(arg); break;
      case 'hint':
        var h = HINTS[Math.min(state.hints, HINTS.length - 1)];
        say([{ dim: 'hint ' + (Math.min(state.hints, HINTS.length - 1) + 1) + ' of ' + HINTS.length }, h]);
        state.hints++; break;
      case 'whoami':
        say(['investigator.', 'name on file: the one you gave, and some others.', 'aliases on file: 4']); break;
      case 'clear': case 'cls':
        screen.innerHTML = ''; break;
      case 'date':
        say(['archive time: day 364 of 365. the scheduler is aware of the number.']); break;
      case 'sudo': case 'su':
        say(['the archive has no administrator. it has a clerk, and the clerk is not here.']); break;
      case 'exit': case 'quit': case 'logout':
        say(['there is no exit from here. there is a door. you will find it.']); break;
      default:
        say(['unknown command. the archive does not guess.', { dim: 'type: help' }]);
    }
  }

  function jobId(arg) {
    var d = (arg.match(/\d{3,4}/) || [''])[0];
    if (!d) return '';
    return ('0000' + d).slice(-4);
  }

  function openJob(arg) {
    var id = jobId(arg);
    if (!id) { say(['open needs a job number. example: open 0301']); return; }
    var j = JOBS[id];
    if (!j) { say(['no such job. the six sealed jobs cannot be opened yet.']); return; }
    if (id === '0307' && state.solved) {
      say([{ pre: 'RECORD 0001\na corridor outside a classroom. a door is being held open for slightly longer than necessary. the person holding it is hoping someone in particular will walk through.\n\nstatus: not retired. extended by 1 day.', cls: 'rec' }]);
      return;
    }
    say([{ pre: [
      'job ' + id,
      'opened   ' + j[0],
      'retire   ' + j[1],
      'status   retirement reported complete',
      'record   still present. contents sealed.'
    ].join('\n') }]);
  }

  function flagJob(arg) {
    var id = jobId(arg);
    if (!id) { say(['flag needs a job number. example: flag 0301']); return; }
    if (!JOBS[id]) { say(['no such job.']); return; }
    if (state.solved && id === '0307') { say(['already flagged. the records office is waiting.', { link: { text: 'room 2: the records office', href: 'records/' } }]); return; }
    if (AR.check('p1', id)) { solved(); return; }
    state.wrong++;
    var lines = ['no. job ' + id + ' passes inspection. the scheduler\'s arithmetic is correct on that one.'];
    if (state.wrong >= 3) lines.push({ dim: 'type: hint   if you would like one.' });
    say(lines);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value; input.value = '';
    if (busy) { skip = true; if (v.trim()) pending.push(v); return; }
    run(v);
  });
  document.querySelectorAll('.quick button').forEach(function (b) {
    b.addEventListener('click', function () { if (busy || state.stage !== 'main') { skip = true; return; } run(b.getAttribute('data-cmd')); });
  });

  if (state.solved) welcomeBack(); else if (AR.load('intro') === '1') boot(); else showIntro(boot);
})();

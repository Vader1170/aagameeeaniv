(function () {
  'use strict';
  var b = document.body, d = b.dataset;
  if (!d.ch) return;
  var SS = null; try { SS = window.sessionStorage; } catch (e) {}
  function seen(k) { try { return SS && SS.getItem(k); } catch (e) { return null; } }
  function mark(k) { try { SS && SS.setItem(k, '1'); } catch (e) {} }

  // clock and purge countdown
  var hm = (d.time || '8:00 PM').match(/(\d+):(\d+)\s*(AM|PM)/i), h = +hm[1] % 12 + (/pm/i.test(hm[3]) ? 12 : 0), m = +hm[2];
  var left = (24 * 60) - (h * 60 + m), lh = Math.floor(left / 60), lm = left % 60;
  var hud = document.createElement('div'); hud.className = 'hud';
  hud.innerHTML = '<span class="clk"></span><span class="prg' + (left <= 30 ? ' warn' : '') + '"><i>purge in </i></span>';
  hud.querySelector('.clk').textContent = d.time + ' / dec 8';
  hud.querySelector('.prg').appendChild(document.createTextNode(lh + 'h ' + (lm < 10 ? '0' : '') + lm + 'm'));
  document.body.appendChild(hud);

  // chapter card
  var key = 'cf.card.' + d.ch;
  if (!seen(key) && !seen('cf1208.nocard')) {
    var c = document.createElement('div'); c.className = 'chcard'; c.setAttribute('role', 'presentation');
    var n = document.createElement('div'); n.className = 'n'; n.textContent = d.ch === '7' ? 'FINAL CHAPTER' : 'CHAPTER ' + d.ch;
    var t = document.createElement('div'); t.className = 't'; t.textContent = d.title || '';
    var mm = document.createElement('div'); mm.className = 'm'; mm.textContent = (d.loc || '') + '. ' + d.time + '.';
    c.appendChild(n); c.appendChild(t); c.appendChild(mm); document.body.appendChild(c);
    var gone = false, hide = function () { if (gone) return; gone = true; mark(key); c.classList.add('out'); setTimeout(function () { c.remove(); showIC(); }, 700); };
    c.addEventListener('click', hide); setTimeout(hide, 2600);
  } else { setTimeout(showIC, 600); }

  // intercom line
  var ic = null;
  function showIC() {
    var it = document.getElementById('intro'); if (it && !it.hidden) { setTimeout(showIC, 900); return; }
    if (!d.radio || seen('cf.ic.' + d.ch)) return; mark('cf.ic.' + d.ch);
    ic = document.createElement('div'); ic.className = 'ic'; ic.setAttribute('aria-live', 'polite');
    ic.innerHTML = '<b>INTERCOM</b>'; ic.appendChild(document.createTextNode(d.radio));
    document.body.appendChild(ic); setTimeout(function () { ic.classList.add('on'); }, 50);
    var off = function () { ic.classList.remove('on'); };
    ic.addEventListener('click', off); setTimeout(off, 9000);
  }

  // the lookout
  var lb = document.createElement('button'); lb.type = 'button'; lb.className = 'look'; lb.setAttribute('aria-label', 'the lookout. tap for a hint');
  lb.innerHTML = '<svg viewBox="0 0 56 64" aria-hidden="true"><ellipse cx="28" cy="61" rx="15" ry="2.5" fill="#000" opacity=".5"/><rect x="19" y="40" width="18" height="17" rx="2" fill="#5c6b34"/><rect x="21" y="55" width="5" height="6" fill="#3d4724"/><rect x="30" y="55" width="5" height="6" fill="#3d4724"/><circle cx="28" cy="29" r="9" fill="#e8b39b"/><path d="M17 27a11 11 0 0 1 22 0z" fill="#6b7d3b"/><rect x="15" y="26" width="26" height="3" fill="#4a5929"/><rect x="18" y="30" width="8" height="8" rx="2" fill="#1b1b1f"/><rect x="30" y="30" width="8" height="8" rx="2" fill="#1b1b1f"/><circle class="eye" cx="22" cy="34" r="2" fill="#ff2f6d"/><circle class="eye" cx="34" cy="34" r="2" fill="#ff2f6d"/><rect x="26" y="33" width="4" height="2" fill="#1b1b1f"/></svg>';
  var tip = document.createElement('div'); tip.className = 'lk'; tip.setAttribute('aria-live', 'polite');
  document.body.appendChild(lb); document.body.appendChild(tip);
  var tt = null;
  lb.addEventListener('click', function () {
    var det = document.querySelector('details.ask'), hb = document.getElementById('hintbtn') || document.querySelector('[data-hint]');
    var msg = d.look || 'i am watching. always. you are doing fine.';
    if (det) { det.open = true; try { det.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} msg = 'hints are open down there. one at a time. no shame.'; }
    else { var q = document.getElementById('hintq') || document.getElementById('hint'); if (q) { q.click(); msg = 'i pressed the hint button for you.'; } }
    tip.textContent = msg; tip.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { tip.classList.remove('on'); }, 4200);
  });
})();

/* ===== GAME LAYER (stakes + score). paste at the very end of shared/story.js ===== */
(function () {
  'use strict';
  if (!document.body.dataset.ch || !window.AR) return;
  var START = 15, FLOOR = 3;                       // records start at 15, never drop below 3
  function num(k, d) { var v = parseInt(AR.load(k), 10); return isNaN(v) ? d : v; }
  if (!AR.load('t0')) AR.save('t0', Date.now());

  // records counter in the top bar
  var hud = document.querySelector('.hud'), rec = document.createElement('span');
  if (hud) hud.insertBefore(rec, hud.lastChild);
  function alive() { return Math.max(FLOOR, START - num('hints', 0)); }
  function paint() { rec.className = 'rec' + (alive() <= 8 ? ' low' : ''); rec.textContent = 'records ' + alive() + '/' + START; }
  paint();

  // R reacts every time a hint costs a record
  var REACT = {
    1: 'that cost one record. it is gone. i am fine. (i am not fine.)',
    3: 'three records gone. i am taking this very calmly.',
    6: 'six. i am not mad. i just want you to know i can count.',
    9: 'nine. i would let all of them burn for you. please stop pressing it though.',
    12: 'twelve. three left. please. ...okay press it. i will live.'
  };
  var toastEl = null, toastT = null;
  function toast(msg) {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement('div'); toastEl.className = 'ic on';
    toastEl.innerHTML = '<b>INTERCOM</b>'; toastEl.appendChild(document.createTextNode(msg));
    document.body.appendChild(toastEl); clearTimeout(toastT);
    toastT = setTimeout(function () { if (toastEl) toastEl.remove(); }, 5200);
  }
  function hit() {
    var n = num('hints', 0) + 1; AR.save('hints', n); paint();
    if (START - n >= FLOOR) toast(REACT[n] || 'another record gone. the purge is eating them.');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#hintbtn, .quick button');
    if (b && (b.id === 'hintbtn' || (b.textContent || '').trim() === 'hint')) hit();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'in' && e.target.value.trim().toLowerCase() === 'hint') hit();
  }, true);

  // ROOM CLEARED banner
  var NAMES = { p1: 'the night desk', p2: 'the records office', p3: 'the radio room', p4: 'the evidence room', p5: 'the basement', p7: 'the late call', p6: 'the top floor door' };
  var _save = AR.save;
  AR.save = function (k, v) {
    var first = /^p[1-7]$/.test(k) && String(v) === '1' && AR.load(k) !== '1';
    _save(k, v);
    if (first) {
      var d = document.createElement('div'); d.className = 'clr';
      d.innerHTML = '<div class="a">ROOM CLEARED</div><div class="b"></div>';
      d.querySelector('.b').textContent = NAMES[k] + '. records alive ' + alive() + '/' + START + '. hints used ' + num('hints', 0) + '.';
      document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2800);
    }
  };

  // final score card on the last screen
  var end = document.getElementById('end');
  function card() {
    var h = num('hints', 0), mins = Math.max(1, Math.round((Date.now() - num('t0', Date.now())) / 60000));
    var rank = h === 0 ? 'S' : h <= 3 ? 'A' : h <= 8 ? 'B' : 'C';
    var LINE = {
      S: 'no hints. smartest investigator this building has ever had. (she says she is stoopid. she is lying.)',
      A: 'a few hints. he put them there on purpose, because he wanted you to win.',
      B: 'a lot of hints. he is thrilled. every hint was one more minute with you.',
      C: 'hints galore. he regrets nothing. the lookout says you are the best he has ever watched over.'
    };
    var s = document.createElement('div'); s.className = 'score';
    s.innerHTML = '<div class="r"></div><div class="t">CASE CLOSED</div><ul><li class="a"></li><li class="b"></li><li class="d"></li><li class="c"></li></ul><p></p>';
    s.querySelector('.r').textContent = rank;
    s.querySelector('.a').textContent = 'time on the case: ' + (mins > 600 ? 'a while' : mins + ' min');
    s.querySelector('.b').textContent = 'hints used: ' + h;
    var stars = ['p1','p2','p3','p4','p5','p7'].filter(function (k) { return AR.load('st_' + k) === '1'; }).length;
    s.querySelector('.d').textContent = 'rooms cleared with no hints: ' + stars + '/6';
    s.querySelector('.c').textContent = 'records saved: 26/26 (he restored every one anyway)';
    s.querySelector('p').textContent = LINE[rank];
    end.insertBefore(s, end.firstChild);
  }
  if (end) new MutationObserver(function (m, ob) { if (!end.hidden) { ob.disconnect(); card(); } }).observe(end, { attributes: true, attributeFilter: ['hidden'] });
})();

/* ===== KEEPSAKES LINK. paste at the very end of shared/story.js ===== */
(function () {
  'use strict';
  var d = document.body.dataset;
  if (!d.ch) return;
  var a = document.createElement('a');
  a.className = 'kp'; a.textContent = 'keepsakes';
  a.href = (d.depth === '0' ? '' : '../') + 'keepsakes/';
  document.body.appendChild(a);
})();

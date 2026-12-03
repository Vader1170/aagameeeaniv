(function () {
  'use strict';
  var board = document.getElementById('board');
  var uvBtn = document.getElementById('uv');
  var lamp = document.getElementById('lamp');
  var prints = [];
  var lx = 0, ly = 0, raf = 0;

  /* prints */
  window.AR_EXHIBITS.forEach(function (x) {
    var p = document.createElement('article');
    p.className = 'print'; p.tabIndex = 0; p.setAttribute('role', 'button');
    p.setAttribute('aria-pressed', 'false');
    p.setAttribute('aria-label', 'exhibit ' + x.cat + ', ' + x.title + '. press to turn over.');
    var inks = '';
    if (x.mark) inks = '<span class="ink" style="left:' + x.at[0] + '%;top:' + x.at[1] + '%">' + x.mark[0] + ' · ' + x.mark[1] + '</span>';
    else inks = '<span class="ink small" style="left:' + x.at[0] + '%;top:' + x.at[1] + '%">' + x.note + '</span>';
    p.innerHTML =
      '<div class="face front">' + x.svg + '</div>' +
      '<div class="face back"><span class="pencil">cat. ' + x.cat + '</span><span class="pencil2">verso</span><div class="inks">' + inks + '</div></div>' +
      '<div class="plac"><span>' + x.cat + '</span><span>' + x.title + '</span></div>';
    function flip() {
      var f = p.classList.toggle('flipped');
      p.setAttribute('aria-pressed', f ? 'true' : 'false');
      schedule();
    }
    p.addEventListener('click', flip);
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    board.appendChild(p); prints.push(p);
  });

  /* lamp */
  function schedule() { if (!raf) raf = requestAnimationFrame(update); }
  function update() {
    raf = 0;
    lamp.style.left = (lx - 75) + 'px'; lamp.style.top = (ly - 75) + 'px';
    prints.forEach(function (p) {
      if (!p.classList.contains('flipped')) return;
      var b = p.querySelector('.back'), r = b.getBoundingClientRect();
      b.style.setProperty('--px', (lx - r.left) + 'px');
      b.style.setProperty('--py', (ly - r.top) + 'px');
      b.querySelector('.inks').style.setProperty('--px', (lx - r.left) + 'px');
      b.querySelector('.inks').style.setProperty('--py', (ly - r.top) + 'px');
    });
  }
  function clamp() {
    lx = Math.max(20, Math.min(window.innerWidth - 20, lx));
    ly = Math.max(20, Math.min(window.innerHeight - 20, ly));
  }
  uvBtn.addEventListener('click', function () {
    var on = uvBtn.getAttribute('aria-pressed') !== 'true';
    uvBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    uvBtn.textContent = 'uv lamp: ' + (on ? 'on' : 'off');
    document.body.classList.toggle('uv', on);
    lamp.hidden = !on;
    if (on) { lx = window.innerWidth / 2; ly = window.innerHeight * 0.55; clamp(); schedule(); }
  });
  var drag = false, dx = 0, dy = 0;
  lamp.addEventListener('pointerdown', function (e) {
    drag = true; dx = lx - e.clientX; dy = ly - e.clientY;
    try { lamp.setPointerCapture(e.pointerId); } catch (er) {}
    e.preventDefault();
  });
  lamp.addEventListener('pointermove', function (e) {
    if (!drag) return; lx = e.clientX + dx; ly = e.clientY + dy; clamp(); schedule();
  });
  function end() { drag = false; }
  lamp.addEventListener('pointerup', end); lamp.addEventListener('pointercancel', end);
  lamp.addEventListener('keydown', function (e) {
    var s = e.shiftKey ? 70 : 24, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (!m) return; e.preventDefault(); lx += m[0]; ly += m[1]; clamp(); schedule();
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', function () { clamp(); schedule(); });

  /* sequence log */
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  var cells = document.getElementById('cells'), inputs = [];
  ROM.forEach(function (r, i) {
    var c = document.createElement('label'); c.className = 'cell';
    var inp = document.createElement('input');
    inp.maxLength = 1; inp.autocomplete = 'off'; inp.setAttribute('autocapitalize', 'characters'); inp.setAttribute('aria-label', 'position ' + r);
    inp.addEventListener('input', function () {
      inp.value = inp.value.replace(/[^a-zA-Z]/g, '').slice(-1).toUpperCase();
      if (inp.value && inputs[i + 1]) inputs[i + 1].focus();
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Backspace' && !inp.value && inputs[i - 1]) inputs[i - 1].focus();
    });
    c.appendChild(inp); c.appendChild(document.createTextNode(r)); cells.appendChild(c); inputs.push(inp);
  });
  var msg = document.getElementById('seqmsg'), done = document.getElementById('done'), wrong = 0;
  function finish(silent) {
    AR.save('p4', '1'); done.hidden = false;
    if (!silent) setTimeout(function () { done.scrollIntoView({ behavior: AR.reduced() ? 'auto' : 'smooth', block: 'center' }); }, 200);
  }
  document.getElementById('seqform').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = inputs.map(function (i) { return i.value; }).join('');
    if (v.length < 8) { msg.textContent = 'eight positions. some are still empty.'; return; }
    if (AR.check('p4', v)) { msg.textContent = ''; finish(false); return; }
    wrong++;
    msg.textContent = 'the archive does not recognise that sequence.' + (wrong >= 3 ? ' (there is a hint desk below.)' : '');
  });

  var HINTS = [
    'some of the prints have been written on, on the back. the writing only shows under the lamp.',
    'turn a print over by tapping it. switch the lamp on and drag it slowly across the back. marks can sit near a corner.',
    'every mark has a position (a roman numeral) and a letter. the numeral says which box in the sequence log the letter goes in.',
    'eight marks make a word. one print has nothing useful on it. the word is a place, and the last level of this building has the same name.'
  ];
  var hb = document.getElementById('hintbtn'), hn = 0;
  hb.addEventListener('click', function () {
    var p = document.createElement('p');
    p.textContent = 'hint ' + (hn + 1) + ' of ' + HINTS.length + ': ' + HINTS[hn];
    hb.parentNode.insertBefore(p, hb); hn++;
    if (hn >= HINTS.length) hb.hidden = true;
  });
  if (AR.load('p4') === '1') finish(true);
})();

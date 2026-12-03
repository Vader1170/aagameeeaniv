(function () {
  'use strict';
  var F0 = 3141, TOL = 2;
  var tune = document.getElementById('tune');
  var freq = document.getElementById('freq');
  var needle = document.getElementById('needle');
  var power = document.getElementById('power');
  var vol = document.getElementById('vol');
  var lamp = document.getElementById('lamp'), lampText = document.getElementById('lamptext');
  var segs = document.getElementById('segs');
  var scope = document.getElementById('scope'), sctx = scope.getContext('2d');
  var audio = document.getElementById('notice');
  var tx = document.getElementById('tx');
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, nodes = null, on = false, locked = false, hasLocked = false;

  /* scale ticks */
  var svg = document.getElementById('scalesvg'), s = '';
  for (var k = 3000; k <= 5000; k += 20) {
    var x = (k - 3000) / 2000 * 1000, major = k % 100 === 0;
    s += '<line x1="' + x + '" x2="' + x + '" y1="' + (major ? 6 : 24) + '" y2="40" stroke="' + (major ? '#8a6325' : '#3a4044') + '" stroke-width="' + (major ? 2 : 1) + '"/>';
  }
  svg.innerHTML = s;
  for (var q = 0; q < 10; q++) segs.appendChild(document.createElement('i'));

  var GROUPS = '15 11 09 14 19 11 03 02 06 03 03 08 02 13 01 10';
  document.getElementById('caption').textContent =
    '[a flat voice, with static]\nattention. attention.\nretirement notice. sixteen groups. repeating.\n' + GROUPS +
    '\n[the groups are read once more]\nend of notice.\n\n(each group is a two-digit number. the method is on the card from cabinet 3.)';

  function mhz(v) { return (v / 1000).toFixed(3); }
  function levels(v) {
    var d = Math.abs(v - F0);
    var sig = d <= 3 ? 1 : d >= 45 ? 0 : Math.pow((45 - d) / 42, 2);
    var stat = (0.5 * Math.min(1, d / 300) + 0.06) * (1 - 0.85 * sig);
    var wf = (d < 160 && d > 2) ? 30 + d * 11 : 0;
    var wg = (d < 160 && d > 2) ? 0.05 * (1 - d / 160) : 0;
    return { d: d, sig: sig, stat: stat, wf: wf, wg: wg, prox: Math.max(0, 1 - d / 300) };
  }

  function apply() {
    var v = +tune.value, L = levels(v);
    freq.textContent = mhz(v);
    needle.style.left = ((v - 3000) / 2000 * 100) + '%';
    var lit = Math.floor(L.prox * 10 + (L.d <= TOL ? 1 : 0));
    Array.prototype.forEach.call(segs.children, function (e, i) { e.className = i < lit ? 'on' : ''; });
    var isLocked = on && L.d <= TOL;
    if (isLocked !== locked) {
      locked = isLocked;
      lamp.classList.toggle('on', locked);
      lampText.textContent = locked ? 'lock' : 'no lock';
      if (locked) onLock();
    }
    if (nodes) {
      var t = ctx.currentTime;
      nodes.stat.gain.setTargetAtTime(L.stat, t, 0.05);
      nodes.sig.gain.setTargetAtTime(L.sig, t, 0.08);
      nodes.wg.gain.setTargetAtTime(L.wg, t, 0.05);
      if (L.wf) nodes.osc.frequency.setTargetAtTime(L.wf, t, 0.05);
    }
  }

  function onLock() {
    tx.hidden = false;
    if (!hasLocked) {
      hasLocked = true;
      try { audio.currentTime = 0; } catch (e) {}
    }
    if (!nodes) { audio.play().catch(function () {}); }
  }

  function noiseBuffer(c) {
    var len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.35 * w) / 1.35; d[i] = last * 3; if (Math.random() < 0.0004) d[i] += (Math.random() - .5) * 2.5; }
    return b;
  }

  function start() {
    on = true; power.setAttribute('aria-pressed', 'true'); power.textContent = 'power off';
    if (!AC) { document.getElementById('nowebaudio').hidden = false; apply(); return; }
    if (!ctx) {
      ctx = new AC();
      var master = ctx.createGain(); master.gain.value = vol.value / 100;
      var an = ctx.createAnalyser(); an.fftSize = 1024;
      master.connect(an); an.connect(ctx.destination);
      var nsrc = ctx.createBufferSource(); nsrc.buffer = noiseBuffer(ctx); nsrc.loop = true;
      var nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 1800; nf.Q.value = 0.4;
      var stat = ctx.createGain(); stat.gain.value = 0.4;
      nsrc.connect(nf); nf.connect(stat); stat.connect(master); nsrc.start();
      var osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = 800;
      var wg = ctx.createGain(); wg.gain.value = 0; osc.connect(wg); wg.connect(master); osc.start();
      var src = ctx.createMediaElementSource(audio);
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600;
      var sig = ctx.createGain(); sig.gain.value = 0;
      src.connect(hp); hp.connect(lp); lp.connect(sig); sig.connect(master);
      nodes = { master: master, an: an, stat: stat, sig: sig, osc: osc, wg: wg };
    }
    ctx.resume();
    audio.play().catch(function () {});
    apply(); draw();
  }
  function stop() {
    on = false; power.setAttribute('aria-pressed', 'false'); power.textContent = 'power on';
    if (ctx) ctx.suspend();
    audio.pause();
    locked = false; lamp.classList.remove('on'); lampText.textContent = 'no lock';
    sctx.clearRect(0, 0, scope.width, scope.height);
  }
  power.addEventListener('click', function () { on ? stop() : start(); });
  vol.addEventListener('input', function () { if (nodes) nodes.master.gain.value = vol.value / 100; });

  function draw() {
    if (!on || !nodes) return;
    var a = nodes.an, buf = new Uint8Array(a.fftSize);
    a.getByteTimeDomainData(buf);
    sctx.fillStyle = '#080a0b'; sctx.fillRect(0, 0, scope.width, scope.height);
    sctx.strokeStyle = '#f2a93b'; sctx.lineWidth = 1.5; sctx.beginPath();
    for (var i = 0; i < buf.length; i++) {
      var x = i / buf.length * scope.width, y = buf[i] / 255 * scope.height;
      if (i === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
    }
    sctx.stroke();
    requestAnimationFrame(draw);
  }

  tune.addEventListener('input', apply);
  Array.prototype.forEach.call(document.querySelectorAll('.fine button'), function (b) {
    b.addEventListener('click', function () {
      tune.value = Math.max(3000, Math.min(5000, +tune.value + (+b.getAttribute('data-step')))); apply();
    });
  });
  document.getElementById('restart').addEventListener('click', function () { audio.currentTime = 0; audio.play().catch(function () {}); });
  document.getElementById('back5').addEventListener('click', function () { audio.currentTime = Math.max(0, audio.currentTime - 5); });
  apply();

  /* filing */
  var form = document.getElementById('fileform'), ans = document.getElementById('answer'), msg = document.getElementById('filemsg');
  var done = document.getElementById('done'), wrong = 0;
  function finish(silent) {
    AR.save('p3', '1'); done.hidden = false;
    if (!silent) setTimeout(function () { done.scrollIntoView({ behavior: AR.reduced() ? 'auto' : 'smooth', block: 'center' }); }, 200);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (AR.check('p3', ans.value)) { msg.textContent = ''; finish(false); return; }
    wrong++;
    msg.textContent = 'the archive does not recognise that as the notice.' + (wrong >= 3 ? ' (there is a hint desk below.)' : '');
  });
  var pad = document.getElementById('pad');
  try { pad.value = AR.load('pad') || ''; } catch (e) {}
  pad.addEventListener('input', function () { AR.save('pad', pad.value); });

  var HINTS = [
    'the broadcast has to be tuned in first. the card from cabinet 3 says where. the whistle in the static gets lower as you get closer. use the fine buttons near the end.',
    'when the lamp is green, write down the 16 two-digit numbers. the voice reads them twice. captions are under the dial if you want them.',
    'the key is the cabinet combination. subtract its digits, in order and repeating, from the groups. if a result is zero or less, add 26. then turn numbers into letters.',
    'the first group is 15. the first key digit is 1. 15 minus 1 is 14, which is the letter n. the message is a short sentence, and you may find you have heard it before.'
  ];
  var hb = document.getElementById('hintbtn'), hn = 0;
  hb.addEventListener('click', function () {
    var p = document.createElement('p');
    p.textContent = 'hint ' + (hn + 1) + ' of ' + HINTS.length + ': ' + HINTS[hn];
    hb.parentNode.insertBefore(p, hb); hn++;
    if (hn >= HINTS.length) hb.hidden = true;
  });
  if (AR.load('p3') === '1') finish(true);
})();

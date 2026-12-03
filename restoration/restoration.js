(function () {
  'use strict';
  var C = window.AR_CONTENT, CFG = window.AR_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var reveal = function (id, scroll) {
    var e = $(id); e.hidden = false;
    if (scroll !== false) setTimeout(function () { e.scrollIntoView({ behavior: AR.reduced() ? 'auto' : 'smooth', block: 'start' }); }, 60);
  };

  /* door */
  var wrong = 0;
  $('doorform').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('reason').value;
    if (AR.check('final', v)) {
      AR.save('p6', '1'); $('door').hidden = true; reveal('findings'); return;
    }
    wrong++;
    $('doormsg').textContent = wrong >= 4 ? 'it starts with I and ends with what he calls you. six words, in room order.' :
      wrong >= 2 ? 'the door stays shut. tap KEYS at the top left. the six words go in the order of the rooms.' : 'the door stays shut.';
  });
  (function () {
    var kr = $('keyrow'); if (!kr || !window.AR_KEYS) return;
    AR_KEYS.rooms.forEach(function (r) { var b = document.createElement('span'), g = AR_KEYS.got(r); b.className = 'kb' + (g ? ' on' : ''); b.textContent = g ? r.frag : '?'; kr.appendChild(b); });
  })();
  if (AR.load('p6') === '1') { $('door').hidden = true; $('findings').hidden = false; }

  /* findings */
  var fl = $('findlist');
  C.findings.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; fl.appendChild(li); });
  $('tofind').addEventListener('click', function () { $('tofind').hidden = true; reveal('review'); });

  /* review */
  var sigData = null;
  document.querySelectorAll('input[name=d]').forEach(function (r) {
    r.addEventListener('change', function () {
      var v = r.value;
      $('revmsg').textContent = C.review[v];
      $('signbox').hidden = v !== 'retain';
      if (v === 'retain') sizeCanvas();
    });
  });

  /* signature */
  var cv = $('sig'), g = cv.getContext('2d'), drawing = false, inked = false, lastX = 0, lastY = 0;
  function sizeCanvas() {
    var r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width) return;
    if (cv.width !== Math.round(r.width * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#2a2420';
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.addEventListener('pointerdown', function (e) {
    drawing = true; var p = pos(e); lastX = p[0]; lastY = p[1];
    try { cv.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drawing) return; var p = pos(e);
    g.beginPath(); g.moveTo(lastX, lastY); g.lineTo(p[0], p[1]); g.stroke();
    lastX = p[0]; lastY = p[1]; if (!inked) { inked = true; $('filesig').disabled = false; }
  });
  function up() { drawing = false; }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('clearsig').addEventListener('click', function () {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.restore();
    inked = false; $('filesig').disabled = true;
  });
  function filed(withSig) {
    if (withSig) { try { sigData = cv.toDataURL('image/png'); } catch (e) { sigData = null; } }
    $('review').querySelectorAll('input,button').forEach(function (n) { n.disabled = true; });
    $('restore').hidden = false;
    if (sigData) { var im = $('sigimg'); im.src = sigData; im.hidden = false; }
    $('certificate').hidden = false;
    setTimeout(function () { $('restore').scrollIntoView({ behavior: AR.reduced() ? 'auto' : 'smooth', block: 'start' }); }, 60);
    startRestore();
  }
  $('filesig').addEventListener('click', function () { filed(true); });

  /* ring of chain stitches */
  var N = C.records.length, NS = 'http://www.w3.org/2000/svg', links = [];
  var rs = $('ringsvg');
  for (var i = 0; i < N; i++) {
    var a = (i / N) * 2 * Math.PI - Math.PI / 2, cx = 100 + 74 * Math.cos(a), cy = 100 + 74 * Math.sin(a);
    var el = document.createElementNS(NS, 'ellipse');
    el.setAttribute('cx', cx.toFixed(2)); el.setAttribute('cy', cy.toFixed(2)); el.setAttribute('rx', '17'); el.setAttribute('ry', '8.5');
    el.setAttribute('transform', 'rotate(' + (a * 180 / Math.PI + 90 + 0).toFixed(2) + ' ' + cx.toFixed(2) + ' ' + cy.toFixed(2) + ')');
    el.setAttribute('fill', 'none'); el.setAttribute('stroke', '#d6c8ae'); el.setAttribute('stroke-width', '2'); el.setAttribute('stroke-dasharray', '3 3');
    rs.appendChild(el); links.push(el);
  }
  function lightLink(k) {
    var el = links[k]; el.setAttribute('stroke', '#b4553a'); el.setAttribute('stroke-width', '2.6'); el.removeAttribute('stroke-dasharray');
  }

  /* restoration cards */
  var idx = -1, timer = 0;
  function showRecord() {
    var r = C.records[idx];
    $('cardn').textContent = 'record ' + r.n;
    $('cardarch').textContent = r.archive;
    var rest = $('cardrest'); rest.textContent = r.restored; rest.classList.remove('on');
    $('nextrec').disabled = true;
    $('count').textContent = (idx + 1) + ' of ' + N;
    var delay = AR.reduced() ? 0 : 1300;
    clearTimeout(timer);
    timer = setTimeout(function () {
      rest.classList.add('on'); lightLink(idx); $('nextrec').disabled = false;
      $('nextrec').textContent = idx === N - 1 ? 'close the file' : 'next record';
    }, delay);
  }
  function startRestore() { idx = 0; showRecord(); }
  $('nextrec').addEventListener('click', function () {
    if (idx < N - 1) { idx++; showRecord(); }
    else {
      $('ringtext').classList.add('on'); $('nextrec').hidden = true;
      buildLetter(); reveal('letter');
    }
  });

  /* letter */
  function buildLetter() {
    var b = $('letterbody'); if (b.children.length) return;
    C.letter.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; b.appendChild(p); });
  }
  $('toaudio').addEventListener('click', function () { $('toaudio').hidden = true; setupAudio(); reveal('voice'); });

  /* audio, song, photos */
  var audioReady = false;
  function setupAudio() {
    if (audioReady) return; audioReady = true;
    var tr = $('transcript');
    C.transcript.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; tr.appendChild(p); });
    var a = $('msg');
    function check() {
      if (!isFinite(a.duration)) return;
      if (a.duration < 20) {
        if (AR.dev) { $('audiowarn').hidden = false; $('audiowarn').textContent = 'dev: message.mp3 is still the placeholder (' + a.duration.toFixed(1) + 's). replace it with your recording.'; }
        else { a.hidden = true; document.querySelector('.tr').hidden = true; $('voice').querySelector('.soft').hidden = true; }
      }
    }
    a.addEventListener('loadedmetadata', check);
    a.addEventListener('error', function () { a.hidden = true; document.querySelector('.tr').hidden = true; $('voice').querySelector('.soft').hidden = true; });
    if (a.readyState >= 1) check();
    if (CFG.song) { $('songbox').hidden = false; $('songtitle').textContent = CFG.songTitle || 'one more'; $('song').src = CFG.song; }
    if (CFG.photos && CFG.photos.length) {
      var ph = $('photos'); ph.hidden = false;
      CFG.photos.forEach(function (p) {
        var f = document.createElement('figure'), im = document.createElement('img'), c = document.createElement('figcaption');
        im.src = p.src; im.alt = p.caption || ''; im.loading = 'lazy'; c.textContent = p.caption || '';
        f.appendChild(im); if (p.caption) f.appendChild(c); ph.appendChild(f);
      });
    }
  }
  $('toend').addEventListener('click', function () { $('toend').hidden = true; setupEnd(); reveal('end'); });

  /* ending, calendar */
  function setupEnd() {
    $('sign').textContent = 'ily. ' + (CFG.signoff || 'r');
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//cf-1208//EN', 'BEGIN:VEVENT',
      'UID:cf1208-review@archive', 'DTSTAMP:20261208T000000Z', 'DTSTART;VALUE=DATE:20271208', 'DTEND;VALUE=DATE:20271209',
      'RRULE:FREQ=YEARLY', 'SUMMARY:retention review (cf-1208)', 'DESCRIPTION:reviewing authority: both of us. outcome: already decided.',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    $('ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }
  window.addEventListener('resize', function () { if (!$('signbox').hidden) sizeCanvas(); });
})();

/* every cleared room gives her a key word and 4 recovered records. the 6 key words make the sentence for the final door. */
(function () {
  'use strict';
  var D = document.body.dataset;
  if (!D.ch || !window.AR || !window.AR_CONTENT) return;
  var ROOMS = [
    { k: 'p1', ch: '1', name: 'the night desk', frag: 'I' },
    { k: 'p2', ch: '2', name: 'the records office', frag: 'WILL' },
    { k: 'p3', ch: '3', name: 'the radio room', frag: 'ALWAYS' },
    { k: 'p4', ch: '4', name: 'the evidence room', frag: 'KEEP' },
    { k: 'p5', ch: '5', name: 'the basement', frag: 'YOU' },
    { k: 'p7', ch: '6', name: 'the late call', frag: 'BABYY' }
  ];
  var RECS = window.AR_CONTENT.records;
  function recsOf(i) { return RECS.slice(i * 4, i * 4 + 4); }
  function num(k, d) { var v = parseInt(AR.load(k), 10); return isNaN(v) ? d : v; }
  function got(r) { return AR.load(r.k) === '1'; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  window.AR_KEYS = { rooms: ROOMS, got: got };

  // hints at the moment she enters a room, so a no-hint star can be awarded
  var mine = ROOMS.filter(function (r) { return r.ch === D.ch; })[0];
  if (mine && AR.load('h0_' + mine.k) === null) AR.save('h0_' + mine.k, num('hints', 0));

  var layer = null;
  function close() { if (layer) { layer.remove(); layer = null; document.body.style.overflow = ''; } }
  function keyRow(hi) {
    var row = el('div', 'rv-keys');
    ROOMS.forEach(function (r, i) {
      var b = el('span', 'kb' + (got(r) ? ' on' : '') + (hi === i ? ' new' : ''), got(r) ? r.frag : '?');
      row.appendChild(b);
    });
    return row;
  }
  function card(rec, open) {
    var c = el('div', 'rv-rec' + (open ? ' on' : ''));
    c.appendChild(el('b', '', 'record ' + rec.n));
    var cold = el('p', 'cold', rec.archive), warm = el('p', 'warm', rec.restored), btn = el('button', 'rv-btn', 'restore');
    btn.type = 'button';
    btn.addEventListener('click', function () { c.classList.add('on'); btn.remove(); update(); });
    c.appendChild(cold); c.appendChild(warm); if (!open) c.appendChild(btn);
    return c;
  }
  function update() {
    if (!layer) return;
    var left = layer.querySelectorAll('.rv-btn').length, go = layer.querySelector('.rv-go');
    if (go) go.textContent = left ? 'continue (' + left + ' still sealed)' : 'continue';
  }
  function open(idx, isNew) {
    close();
    layer = el('div', 'rv'); layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true');
    var box = el('div', 'rv-box');
    if (isNew) {
      var r = ROOMS[idx], used = num('hints', 0) - num('h0_' + r.k, 0);
      box.appendChild(el('div', 'rv-h', 'RECOVERED'));
      box.appendChild(el('p', 'rv-s', r.name + ' ' + (used === 0 ? ': no hints used. gold star.' : ': ' + used + ' hint' + (used === 1 ? '' : 's') + ' used.')));
      box.appendChild(el('p', 'rv-s', 'key ' + (idx + 1) + ' of 6: ' + r.frag + '. write it down. the six keys make a sentence.'));
      box.appendChild(keyRow(idx));
      box.appendChild(el('p', 'rv-s', 'four records came back with it. tap restore on each one.'));
      recsOf(idx).forEach(function (x) { box.appendChild(card(x, false)); });
    } else {
      box.appendChild(el('div', 'rv-h', 'CASE BOARD'));
      box.appendChild(el('p', 'rv-s', 'keys found: ' + ROOMS.filter(got).length + ' of 6. they go in order, one per room.'));
      box.appendChild(keyRow(-1));
      ROOMS.forEach(function (r, i) {
        if (got(r)) { box.appendChild(el('p', 'rv-room', r.name + (AR.load('st_' + r.k) === '1' ? '  *' : ''))); recsOf(i).forEach(function (x) { box.appendChild(card(x, true)); }); }
        else box.appendChild(el('p', 'rv-room dim', r.name + ': sealed. solve it to recover 4 records and a key.'));
      });
    }
    var go = el('button', 'rv-go', 'continue'); go.type = 'button'; go.addEventListener('click', close);
    box.appendChild(go); layer.appendChild(box); document.body.appendChild(layer); document.body.style.overflow = 'hidden';
    layer.scrollTop = 0; update();
  }

  // hud pill
  var pill = el('button', 'kk', 'keys ' + ROOMS.filter(got).length + '/6'); pill.type = 'button';
  pill.addEventListener('click', function () { open(0, false); });
  document.body.appendChild(pill);

  // first clear of a room
  var _s = AR.save;
  AR.save = function (k, v) {
    var idx = -1; ROOMS.forEach(function (r, i) { if (r.k === k) idx = i; });
    var first = idx >= 0 && String(v) === '1' && AR.load(k) !== '1';
    _s.apply(AR, arguments);
    if (first) {
      _s('st_' + k, num('hints', 0) - num('h0_' + k, 0) === 0 ? '1' : '0');
      pill.textContent = 'keys ' + ROOMS.filter(got).length + '/6';
      var skip = false; try { skip = !!window.sessionStorage.getItem('cf1208.noreveal'); } catch (e) {}
      if (!skip) setTimeout(function () { open(idx, true); }, 3000);
    }
  };
})();

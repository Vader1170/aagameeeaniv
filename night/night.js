(function () {
  'use strict';
  var M = [
    { n: 'me', t: '03/10/2026, 21:22', rep: 'If it were up to me well I would text you all the time', l: ['Hey btww', "I'm on the phone now (somehow yeah I have it) so I can text longer tonight"] },
    { n: 'her', t: '21:23', l: ['WOAHH', 'wait can u maybe call rn?', 'im home alone'] },
    { n: 'me', t: '21:23', l: ["I'm in the darkkk I won't be able to speak though"] },
    { n: 'her', t: '21:23', l: ['lolll', 'okie ill speak'] },
    { n: 'me', t: '21:23', rep: 'wifeyy: im home alone', l: ['You ate?'] },
    { n: 'me', t: '21:23', rep: 'wifeyy: okie ill speak', l: ['Okayyy'] },
    { n: 'her', t: '21:23', l: ['yess'] },
    { n: 'me', t: '21:24', l: ['Hold on', 'Okay Im ready'] },
    { n: 'her', t: '21:25', l: ['yayy'] },
    { sys: true },
    { n: 'me', t: '21:25', l: ['Hi iii'] }
  ];
  var NAMES = { me: 'Vader_117', her: 'wifeyy' };
  var chat = document.getElementById('chat');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  M.forEach(function (m) {
    if (m.sys) {
      var s = el('div', 'sys'); s.appendChild(el('span', 'ph', 'call')); s.appendChild(document.createTextNode('wifeyy started a call that lasted an hour. 21:25')); chat.appendChild(s); return;
    }
    var r = el('div', 'row'), av = el('div', 'av ' + m.n, m.n === 'me' ? 'V' : 'w'), body = el('div');
    var who = el('div', 'who', NAMES[m.n]); who.appendChild(el('em', '', m.t)); body.appendChild(who);
    if (m.rep) body.appendChild(el('div', 'rep', m.rep));
    m.l.forEach(function (x) { body.appendChild(el('p', 'msg1', x)); });
    r.appendChild(av); r.appendChild(body); chat.appendChild(r);
  });
  var lg = el('div', 'logline'); lg.appendChild(document.createTextNode('archive call log: ended at ')); lg.appendChild(el('span', 'blk', '00:00')); lg.appendChild(document.createTextNode(' (blanked)')); chat.appendChild(lg);
  var HINTS = [
    'find the grey line in the middle of the chat. it says how long the call lasted.',
    'the call started at 21:25 and lasted an hour.',
    'add one hour to 21:25. use the 24 hour clock.',
    'the answer is 22:25. type it as 2225.'
  ];
  var done = document.getElementById('done'), msg = document.getElementById('msg');
  function finish() { done.hidden = false; AR.save('p7', '1'); }
  document.getElementById('f').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = document.getElementById('w').value;
    if (AR.check('p7', v)) { msg.textContent = ''; finish(); return; }
    msg.textContent = 'no. start time plus one hour. four digits.';
  });
  var hb = document.getElementById('hintbtn'), hn = 0;
  hb.addEventListener('click', function () {
    var p = document.createElement('p');
    p.textContent = 'hint ' + (hn + 1) + ' of ' + HINTS.length + ': ' + HINTS[hn];
    hb.parentNode.insertBefore(p, hb); hn++;
    if (hn >= HINTS.length) hb.hidden = true;
  });
  if (AR.load('p7') === '1') finish();
})();

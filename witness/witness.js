(function () {
  'use strict';
  var REC = [
    { id: 'r1', text: 'form R-11, request to retain. 365 forms on file, one per day. requester on every one: R. extension requested: 1 day.' },
    { id: 'r2', text: 'record 0002. an invitation to a birthday, issued by a parent on behalf of a child. recorded reaction of the recipient: excited and nervous, both at maximum.' },
    { id: 'r3', text: 'record 0003. the recipient saw a third party (a.) with the child and concluded they were together. conclusion filed as a loss. conclusion was incorrect.' },
    { id: 'r4', text: 'record 0004. a birthday. a song, unprompted. a seat next to the recipient. all three retained.' },
    { id: 'r5', text: 'record 0008. a departure. the recipient\'s internal file on this event is lengthy. reviewed several times. not retired.' },
    { id: 'r6', text: 'exhibit E-1. hand-drawn diagram, two pages, headed DAY 1 and DAY 2. boxes, arrows. signed R.' },
    { id: 'r7', text: 'record 0014. a phone, left face up, found face down. the recipient reports he has never told anyone he does this.' },
    { id: 'r8', text: 'exhibit E-8. mirror photograph. submitted unsolicited. retained by the recipient.' },
    { id: 'r9', text: 'record 0020. a 7 day maths camp. different batches. subject R was seen at every possible meal next to subject A. one sneaky kiss. filed under: worth it.' }
  ];
  var TITLES = {
    r1: 'form R-11, daily extension (365)', r2: 'record 0002, the invitation', r3: 'record 0003, the third party', r4: 'record 0004, a birthday song',
    r5: 'record 0008, a departure', r6: 'exhibit E-1, hand-drawn diagram', r7: 'record 0014, the phone', r8: 'exhibit E-8, mirror photograph', r9: 'record 0020, the maths camp'
  };
  var S = [
    { text: 'for the record: i have no idea why those records keep appearing. i have not touched them. i was nowhere near them.',
      press: 'i did not touch them. i am not a person who touches records. why are you looking at me like that.',
      hint: 'the witness is very sure. the cabinet at the records office held something that says otherwise.',
      needs: 'r1',
      reaction: '...okay. that one has my name on it. 365 times. the form only lets you extend by one day. no box for longer. i checked. i hate the form too.' },
    { text: 'when the invitation came in grade 8, i was calm. very calm. i barely thought about it.',
      press: 'completely calm. steady heart rate. ask anyone.',
      hint: 'the archive recorded how the recipient reacted.',
      needs: 'r2',
      reaction: 'fine. it was her mum who invited me, technically, and i was sooo excited and so nervous. i read it like ten times. okay more.' },
    { text: 'there was a guy, aarav. someone told me he was her boyfriend. i honestly never thought about it again.',
      press: 'no thoughts. head empty. completely fine.',
      hint: 'one of the records is about a third party, and how the witness took the news.',
      needs: 'r3',
      reaction: 'i was sad. properly sad, and i told nobody. he was not your boyfriend. i know that now. i have confirmed it with the relevant authority, which is you.' },
    { text: 'and when she left the school in grade 9, i was fine. totally fine. i had things to do.',
      press: 'busy. productive. thriving.',
      hint: 'a departure is on record. look at what the archive says about how long the witness kept it.',
      needs: 'r5',
      reaction: 'it is lengthy because i missed her sooo much. i did not know where to put it, so i carried it around.' },
    { text: 'and project day in grade 10 was a coincidence. her friends were around, my friend was around, we all ended up in the same place over two days. the universe did that.',
      press: 'the universe is very organised. i do not want to say anything bad about it.',
      hint: 'a coincidence does not usually come with a diagram. check the exhibits.',
      needs: 'r6',
      reaction: 'that is, um. a diagram. of a coincidence. ...okay it is a plan. it has steps. i drew arrows. i am not sorry it worked. not even a little.' },
    { text: 'and the camp in may. different batches, so we barely saw each other. i mostly just ate. i think i sat near her once. maybe. nothing happened.',
      press: 'seven days. very educational. very quiet. i ate a lot of food and thought about maths.',
      hint: 'a 7 day camp is on file. look for what happened at the meals.',
      needs: 'r9',
      reaction: 'okay okay. i sat next to her at every meal i could. different batches and i still found her. and there was a sneaky kiss and it was the best part of the whole week. i am not even a little sorry. i am telling you it was worth it.' },
    { text: 'and the thing with my phone. she flipped it over the way i do. i have never told anyone i do that. i do not know how she knew.',
      press: 'i never told her. she just did it, and i was standing there thinking: oh nooo. (good oh no.)',
      hint: '',
      needs: null,
      reaction: 'nothing contradicts that one. that part is just true. i do not know why you would try to catch me on the one honest thing i said.' }
  ];
  var FINAL = [
    'okay. busted. i touched the records every day. i was not calm. i was sad about aarav and sad when you left. and i planned all of it, with arrows.',
    'you worked that out so fast. you are smarter. (no, you are. we settled this.)',
    'there is one last field on the form. i have filled it in every day for a year. i never thought you would read it. ilyyy.'
  ];

  var log = document.getElementById('log'), actions = document.getElementById('actions');
  var overlay = document.getElementById('record'), itemsEl = document.getElementById('items');
  var i = 0, resolved = false, wrong = 0, assist = false, pressed = false, finished = false;

  function add(cls, text) {
    var d = document.createElement('div'); d.className = 'ln ' + cls; d.textContent = text;
    log.appendChild(d); d.scrollIntoView({ block: 'nearest', behavior: AR.reduced() ? 'auto' : 'smooth' }); return d;
  }
  function btn(label, fn, alt, disabled) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    if (alt) b.className = 'alt'; if (disabled) b.disabled = true; b.addEventListener('click', fn); return b;
  }
  function render() {
    actions.innerHTML = '';
    if (finished) return;
    var s = S[i];
    actions.appendChild(btn('press', press, true));
    actions.appendChild(btn('present', openRecord, false));
    actions.appendChild(btn(i === S.length - 1 ? 'accept' : 'next statement', next, true, !(resolved || s.needs === null)));
  }
  function show() {
    resolved = false; wrong = 0; assist = false; pressed = false;
    add('r stmt', S[i].text); render();
  }
  function press() {
    add('you', 'press');
    add('r', S[i].press);
    if (!pressed && S[i].hint) { add('sys', '(' + S[i].hint + ')'); }
    pressed = true;
  }
  function openRecord() {
    itemsEl.innerHTML = '';
    REC.forEach(function (r) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = (assist && r.id === S[i].needs ? '★ ' : '') + r.text;
      if (assist && r.id === S[i].needs) b.className = 'star';
      b.addEventListener('click', function () { overlay.hidden = true; present(r.id); });
      li.appendChild(b); itemsEl.appendChild(li);
    });
    overlay.hidden = false;
    itemsEl.querySelector('button').focus();
  }
  document.getElementById('closerec').addEventListener('click', function () { overlay.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') overlay.hidden = true; });

  function present(id) {
    var s = S[i];
    add('you', 'present: ' + TITLES[id]);
    if (resolved) { add('r', 'we have done that one.'); return; }
    if (s.needs === null) { add('r', s.reaction); render(); return; }
    if (id === s.needs) {
      add('ok', 'contradiction found');
      add('r', s.reaction); resolved = true; render();
    } else {
      wrong++;
      add('r', 'that does not contradict anything i just said. i look relieved, which i accept is suspicious in itself.');
      if (wrong >= 3 && !assist) { assist = true; add('sys', '(the item that fits is now starred in the court record.)'); }
    }
  }
  function next() {
    if (i < S.length - 1) { i++; show(); return; }
    finish();
  }
  function finish() {
    finished = true; actions.innerHTML = '';
    add('you', 'accept');
    FINAL.forEach(function (t) { add('r', t); });
    AR.save('p5', '1');
    var f = document.getElementById('final'); f.hidden = false;
    setTimeout(function () { f.scrollIntoView({ behavior: AR.reduced() ? 'auto' : 'smooth', block: 'center' }); }, 300);
  }
  add('sys', 'R sits down very straight. he looks nervous. he is also trying not to smile.');
  show();
})();

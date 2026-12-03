(function () {
  'use strict';
  var FORMS = [
    { n: '081047220', date: '2025-12-08', reason: 'not finished.' },
    { n: '562388224', date: '2025-12-09', reason: 'she replied.' },
    { n: '636514045', date: '2025-12-10', reason: 'it was a good day.' },
    { n: '310241679', date: '2025-12-11', reason: 'we were dumb about it again.' }
  ];
  var holder = document.getElementById('forms');
  FORMS.forEach(function (f, i) {
    var a = document.createElement('article');
    a.className = 'form';
    var digits = f.n.split('').join(' ');
    a.innerHTML =
      '<h3><span>form R-11</span><span>' + (i + 1) + ' of 4</span></h3>' +
      '<dl>' +
      '<dt>request</dt><dd>to retain</dd>' +
      '<dt>form no.</dt><dd class="fno">' + digits + ' <span class="blot" role="img" aria-label="stained, illegible"></span></dd>' +
      '<dt>requester</dt><dd>R</dd>' +
      '<dt>records</dt><dd>all (15)</dd>' +
      '<dt>extension</dt><dd>1 day</dd>' +
      '<dt>filed</dt><dd>' + f.date + '</dd>' +
      '<dt>reason</dt><dd>' + f.reason + '</dd>' +
      '</dl><div class="invalid">invalid: check character illegible</div>';
    holder.appendChild(a);
  });

  var dials = Array.prototype.slice.call(document.querySelectorAll('.dial'));
  var msg = document.getElementById('lockmsg');
  var lock = document.getElementById('lock');
  var opened = document.getElementById('opened');
  var wrong = 0, hintNo = 0;

  dials.forEach(function (d, i) {
    d.addEventListener('input', function () {
      d.value = d.value.replace(/[^0-9]/g, '').slice(-1);
      if (d.value && dials[i + 1]) dials[i + 1].focus();
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Backspace' && !d.value && dials[i - 1]) dials[i - 1].focus();
      if (e.key === 'ArrowLeft' && dials[i - 1]) dials[i - 1].focus();
      if (e.key === 'ArrowRight' && dials[i + 1]) dials[i + 1].focus();
    });
    d.addEventListener('focus', function () { d.select(); });
  });

  function openCabinet(silent) {
    AR.save('p2', '1');
    opened.hidden = false;
    msg.style.color = '#2f5a3a';
    msg.textContent = silent ? '' : 'it opens. window 3 says that was quick. window 4 says it was luck.';
    if (!silent) setTimeout(function () { opened.scrollIntoView({ behavior: AR.reduced() ? 'auto' : 'smooth', block: 'start' }); }, 350);
  }

  lock.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = dials.map(function (d) { return d.value; }).join('');
    if (v.length < 4) { msg.style.color = ''; msg.textContent = 'the cabinet wants four digits.'; return; }
    if (AR.check('p2', v)) { openCabinet(false); return; }
    wrong++;
    msg.style.color = '';
    msg.textContent = 'it does not open. it clicks in a way the clerk at window 3 describes as wrong.' + (wrong >= 3 ? ' (there is a hint desk below.)' : '');
    lock.classList.remove('shake'); void lock.offsetWidth; lock.classList.add('shake');
  });

  var HINTS = [
    'each form number has 10 digits. the stain hides the 10th. notice 11-b on the board says how to get it back.',
    'for each form: multiply the 9 visible digits by 10, 9, 8, 7, 6, 5, 4, 3, 2, then add. the 10th digit is what you need to reach the next multiple of 11.',
    'worked example, first form (081047220): 0x10 + 8x9 + 1x8 + 0x7 + 4x6 + 7x5 + 2x4 + 2x3 + 0x2 = 153. the next multiple of 11 is 154. so the check character is 1. do the same for the other three.',
    'the four check characters, in the order the forms were filed, are the combination.'
  ];
  var hb = document.getElementById('hintbtn');
  hb.addEventListener('click', function () {
    var p = document.createElement('p');
    p.textContent = 'hint ' + (hintNo + 1) + ' of ' + HINTS.length + ': ' + HINTS[Math.min(hintNo, HINTS.length - 1)];
    hb.parentNode.insertBefore(p, hb);
    hintNo++;
    if (hintNo >= HINTS.length) hb.hidden = true;
  });

  if (AR.load('p2') === '1') openCabinet(true);
})();

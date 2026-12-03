/* drawn exhibits. each is an svg string in a 320 x 240 frame. the "photographs" are illustrations on purpose. */
(function () {
  'use strict';
  function wrap(inner, stamp) {
    return '<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" role="img" preserveAspectRatio="xMidYMid slice">' +
      '<defs><radialGradient id="v" cx="50%" cy="50%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>' +
      inner +
      '<rect width="320" height="240" fill="url(#v)"/>' +
      '<text x="312" y="231" text-anchor="end" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="11" fill="#f0a04b" letter-spacing="1">' + stamp + '</text></svg>';
  }
  var S = {};
  S.invitation = wrap(
    '<rect width="320" height="240" fill="#3b3833"/><rect y="168" width="320" height="72" fill="#2a2724"/>' +
    '<rect x="34" y="108" width="176" height="104" fill="#cdc5b0"/><path d="M34 108 L122 164 L210 108" fill="#bbb29a" stroke="#9a917b"/>' +
    '<g transform="rotate(-6 210 120)"><rect x="150" y="34" width="124" height="156" fill="#e9e2d0"/><rect x="158" y="42" width="108" height="140" fill="none" stroke="#b7ac90"/>' +
    '<text x="212" y="86" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#4c4636">you are</text><text x="212" y="104" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#4c4636">invited</text>' +
    '<rect x="182" y="124" width="60" height="4" fill="#bdb298"/><rect x="190" y="136" width="44" height="4" fill="#bdb298"/><rect x="186" y="148" width="52" height="4" fill="#bdb298"/>' +
    '<circle cx="212" cy="60" r="9" fill="#b9553f" opacity=".8"/></g>' +
    '<rect x="236" y="196" width="60" height="5" rx="2" fill="#1d1b19" transform="rotate(-12 266 198)"/>', 'GRADE 8');
  S.birthday = wrap(
    '<rect width="320" height="240" fill="#34322f"/><rect y="150" width="320" height="90" fill="#262421"/>' +
    '<rect x="116" y="92" width="88" height="14" fill="#d8d0bb"/><rect x="122" y="76" width="76" height="16" fill="#c9c0a8"/>' +
    '<rect x="156" y="60" width="3" height="16" fill="#e9e2d0"/><rect x="172" y="60" width="3" height="16" fill="#e9e2d0"/><rect x="140" y="62" width="3" height="14" fill="#e9e2d0"/>' +
    '<circle cx="157" cy="56" r="3" fill="#f0a04b"/><circle cx="173" cy="56" r="3" fill="#f0a04b"/><circle cx="141" cy="58" r="3" fill="#f0a04b"/>' +
    '<rect x="60" y="130" width="60" height="9" fill="#1b1a18"/><rect x="64" y="96" width="7" height="60" fill="#1b1a18"/><rect x="62" y="139" width="6" height="52" fill="#1b1a18"/><rect x="112" y="139" width="6" height="52" fill="#1b1a18"/>' +
    '<rect x="128" y="130" width="60" height="9" fill="#141311"/><rect x="181" y="96" width="7" height="60" fill="#141311"/><rect x="130" y="139" width="6" height="52" fill="#141311"/><rect x="180" y="139" width="6" height="52" fill="#141311"/>' +
    '<text x="42" y="70" font-family="Georgia,serif" font-size="30" fill="#cfc7b0" opacity=".75">♪</text>', 'GRADE 9');
  S.sheet = wrap(
    '<rect width="320" height="240" fill="#2e2c29"/>' +
    '<g transform="rotate(-3 160 120)"><rect x="40" y="22" width="240" height="200" fill="#e7e1cf"/>' +
    '<g stroke="#c6bda3" stroke-width="1"><path d="M40 52H280M40 82H280M40 112H280M40 142H280M40 172H280M40 202H280"/><path d="M80 22V222M120 22V222M160 22V222M200 22V222M240 22V222"/></g>' +
    '<path d="M70 150 L150 70 L190 150 Z" fill="none" stroke="#3b3a35" stroke-width="2"/><circle cx="144" cy="128" r="30" fill="none" stroke="#3b3a35" stroke-width="1.5" stroke-dasharray="4 3"/>' +
    '<text x="62" y="162" font-family="Georgia,serif" font-style="italic" font-size="13" fill="#3b3a35">B</text><text x="148" y="64" font-family="Georgia,serif" font-style="italic" font-size="13" fill="#3b3a35">A</text><text x="194" y="160" font-family="Georgia,serif" font-style="italic" font-size="13" fill="#3b3a35">C</text>' +
    '<path d="M206 60c14-8 22 6 36-2s18 8 30 2M206 84c12-6 22 6 34 0M208 108c16-6 20 6 34-2" fill="none" stroke="#4d4a42" stroke-width="1.4"/>' +
    '<path d="M60 190c20-8 30 6 50-2s28 6 44 0" fill="none" stroke="#b9553f" stroke-width="1.6"/></g>' +
    '<rect x="228" y="196" width="70" height="6" rx="3" fill="#caa24f" transform="rotate(-20 262 199)"/>', 'OLYMPIAD');
  S.perfume = wrap(
    '<rect width="320" height="240" fill="#363430"/><rect y="176" width="320" height="64" fill="#262421"/>' +
    '<rect x="72" y="70" width="68" height="106" rx="4" fill="#9aa39e" opacity=".85"/><rect x="80" y="78" width="52" height="90" rx="2" fill="#c9d1cc" opacity=".35"/>' +
    '<rect x="94" y="46" width="40" height="26" fill="#17161a"/><rect x="108" y="36" width="12" height="12" fill="#2a2830"/>' +
    '<rect x="86" y="108" width="44" height="26" fill="#e9e2d0" opacity=".85"/>' +
    '<g transform="rotate(7 220 130)"><rect x="170" y="70" width="112" height="116" fill="#e9e2d0"/><rect x="178" y="78" width="96" height="14" fill="#3b3a35"/>' +
    '<text x="226" y="89" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" fill="#e9e2d0">ADMIT ONE</text>' +
    '<rect x="182" y="108" width="40" height="34" fill="#cfc7b0"/><rect x="230" y="106" width="36" height="4" fill="#bdb298"/><rect x="230" y="118" width="30" height="4" fill="#bdb298"/><rect x="230" y="130" width="34" height="4" fill="#bdb298"/><rect x="182" y="156" width="84" height="4" fill="#bdb298"/></g>', 'TECHNOTHLON');
  S.chair = wrap(
    '<rect width="320" height="240" fill="#2f2e2b"/><polygon points="190,0 320,0 320,150 120,240 60,240" fill="#4a4740" opacity=".55"/>' +
    '<rect y="190" width="320" height="50" fill="#232220"/>' +
    '<rect x="120" y="118" width="90" height="10" fill="#14130f"/><rect x="198" y="60" width="9" height="70" fill="#14130f"/><rect x="124" y="128" width="7" height="66" fill="#14130f"/><rect x="198" y="128" width="7" height="66" fill="#14130f"/>' +
    '<path d="M203 66 C 214 92 190 112 205 150" fill="none" stroke="#b9553f" stroke-width="3"/><rect x="195" y="148" width="22" height="30" rx="2" fill="#d8d0bb"/><rect x="200" y="154" width="12" height="3" fill="#8b836c"/>', 'GRADE 9');
  S.plan = wrap(
    '<rect width="320" height="240" fill="#302e2a"/>' +
    '<g transform="rotate(2 160 120)"><rect x="24" y="14" width="272" height="212" fill="#ebe5d3"/><path d="M24 44H296M24 74H296M24 104H296M24 134H296M24 164H296M24 194H296" stroke="#c9c1a6"/>' +
    '<g font-family="Georgia,serif" font-style="italic" fill="#3b3a35"><text x="36" y="38" font-size="14">DAY 1</text><text x="190" y="38" font-size="14">DAY 2</text>' +
    '<text x="40" y="76" font-size="11">my friend</text><text x="40" y="126" font-size="11">her friends</text><text x="196" y="76" font-size="11">be there</text><text x="196" y="126" font-size="11">look surprised</text>' +
    '<text x="40" y="214" font-size="11" fill="#b9553f">totally a coincidence</text></g>' +
    '<g fill="none" stroke="#3b3a35" stroke-width="1.6"><rect x="34" y="52" width="82" height="34" rx="3"/><rect x="34" y="102" width="82" height="34" rx="3"/><rect x="188" y="52" width="82" height="34" rx="3"/><rect x="188" y="102" width="82" height="34" rx="3"/>' +
    '<path d="M75 86V102M75 136V160H229V136M116 69H188M116 119H188" /><path d="M222 142l7-7 7 7" /><path d="M180 66l8 3-8 3M180 116l8 3-8 3"/></g></g>', 'PROJECT DAY');
  S.phone = wrap(
    '<rect width="320" height="240" fill="#2d2b28"/><rect y="150" width="320" height="90" fill="#242220"/>' +
    '<g transform="rotate(-14 160 130)"><rect x="100" y="40" width="120" height="180" rx="16" fill="#1a1a1c" stroke="#55545a" stroke-width="2"/>' +
    '<rect x="112" y="52" width="48" height="48" rx="12" fill="#2b2b2f" stroke="#55545a"/><circle cx="127" cy="67" r="8" fill="#0d0d0f" stroke="#6b6a72"/><circle cx="147" cy="67" r="8" fill="#0d0d0f" stroke="#6b6a72"/><circle cx="137" cy="86" r="8" fill="#0d0d0f" stroke="#6b6a72"/>' +
    '<circle cx="160" cy="150" r="9" fill="#d9d9dc" opacity=".6"/></g>' +
    '<path d="M250 200c20-30 40-30 60-10" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="14" stroke-linecap="round"/>', 'UNDATED');
  S.hug = wrap(
    '<rect width="320" height="240" fill="#33312d"/><rect y="196" width="320" height="44" fill="#232220"/>' +
    '<ellipse cx="160" cy="214" rx="70" ry="8" fill="#000" opacity=".4"/>' +
    '<circle cx="134" cy="72" r="20" fill="#1a1917"/><path d="M104 190 C 98 120 112 98 134 98 C 156 98 166 120 164 150 L 160 196 Z" fill="#1a1917"/>' +
    '<circle cx="188" cy="62" r="18" fill="#100f0e"/><path d="M160 178 C 160 112 168 84 190 84 C 212 84 222 108 218 178 Z" fill="#100f0e"/>' +
    '<path d="M110 130 C 140 150 180 150 214 128" fill="none" stroke="#2b2926" stroke-width="12" stroke-linecap="round"/>' +
    '<rect x="170" y="176" width="12" height="14" fill="#100f0e"/><rect x="194" y="176" width="12" height="14" fill="#100f0e"/>', '29 DEC 2025');
  S.mirror = wrap(
    '<rect width="320" height="240" fill="#2d2c2a"/><rect x="70" y="14" width="180" height="212" fill="#8d958f" opacity=".55" stroke="#bfc6c0" stroke-width="5"/>' +
    '<circle cx="160" cy="62" r="15" fill="#171615"/><path d="M130 190 C 124 120 138 86 160 86 C 182 86 196 120 190 190 Z" fill="#171615"/>' +
    '<path d="M132 100 L104 118 L110 132" fill="none" stroke="#171615" stroke-width="12" stroke-linecap="round"/><rect x="92" y="126" width="30" height="7" rx="2" fill="#171615"/><rect x="88" y="121" width="7" height="17" fill="#171615"/><rect x="119" y="121" width="7" height="17" fill="#171615"/>' +
    '<rect x="196" y="22" width="40" height="14" fill="#fff" opacity=".14"/>', 'UNSOLICITED');

  /* position + letter hidden under uv on the back of each print.
     catalogue numbers are scrambled on purpose: the numeral is the position. */
  window.AR_EXHIBITS = [
    { cat: 'E-1', title: 'hand-drawn diagram, two pages', svg: S.plan,       mark: ['VI', 'E'],  at: [58, 62] },
    { cat: 'E-2', title: 'invitation, conveyed via parent', svg: S.invitation, mark: ['I', 'B'],   at: [14, 70] },
    { cat: 'E-3', title: 'phone, face down',              svg: S.phone,      mark: ['VII', 'N'], at: [62, 22] },
    { cat: 'E-4', title: 'a birthday, seating noted',     svg: S.birthday,   mark: ['II', 'A'],  at: [20, 30] },
    { cat: 'E-5', title: 'fragrance, with admit card',    svg: S.perfume,    mark: ['IV', 'E'],  at: [52, 74] },
    { cat: 'E-6', title: 'a hug, duration not recorded',  svg: S.hug,        mark: ['VIII', 'T'],at: [24, 56] },
    { cat: 'E-7', title: 'answer sheet, unfinished',      svg: S.sheet,      mark: ['III', 'S'], at: [64, 54] },
    { cat: 'E-8', title: 'mirror photograph',             svg: S.mirror,     mark: null,         at: [30, 40], note: 'retained.' },
    { cat: 'E-9', title: 'an empty chair, a lanyard',     svg: S.chair,      mark: ['V', 'M'],   at: [16, 20] }
  ];
})();

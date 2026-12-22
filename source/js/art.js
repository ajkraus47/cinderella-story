/* All pictures for Grace's Cinderella Story, drawn as SVG. Original drawings; nothing copied from film art. */
(function () {
  'use strict';
  var INK = '#4a3f6b';
  var PLAIN = '#fbf7ef';
  var PALETTE = [
    { id: 'blue', hex: '#6fb7f2' }, { id: 'pink', hex: '#f78fb8' }, { id: 'purple', hex: '#b592ec' },
    { id: 'yellow', hex: '#ffd65c' }, { id: 'mint', hex: '#86dcb4' }, { id: 'red', hex: '#ee6a6a' },
    { id: 'white', hex: '#fbf7ef' }, { id: 'navy', hex: '#3d4f9c' }
  ];
  var PARTS = ['band', 'bodice', 'sleeves', 'skirt', 'over', 'sash', 'hem', 'slippers'];
  var SHAPES = [
    { skirt: 'M126,214 C62,246 30,350 22,428 Q150,452 278,428 C270,350 238,246 174,214 Z',
      hem: 'M22,428 Q150,452 278,428 L275,402 Q150,426 25,402 Z',
      over: ['M128,214 C92,236 62,290 58,342 C92,338 124,300 146,216 Z', 'M172,214 C208,236 238,290 242,342 C208,338 176,300 154,216 Z'] },
    { skirt: 'M128,214 C84,250 60,350 50,428 Q150,448 250,428 C240,350 216,250 172,214 Z',
      hem: 'M50,428 Q150,448 250,428 L248,400 Q230,418 214,402 Q198,420 182,404 Q166,422 150,406 Q134,422 118,404 Q102,420 86,402 Q70,418 52,400 Z',
      over: ['M128,214 C96,240 76,290 70,328 Q90,346 110,326 Q130,348 150,328 Q170,348 190,326 Q210,346 230,328 C224,290 204,240 172,214 Z'] },
    { skirt: 'M128,214 C96,250 70,340 60,428 Q170,450 292,436 C262,380 226,260 172,214 Z',
      hem: 'M60,428 Q170,450 292,436 L281,412 Q170,426 63,402 Z',
      over: ['M172,214 C150,260 110,320 66,374 C120,368 190,322 206,262 C198,240 186,226 172,214 Z'] }
  ];

  function defs() {
    return '<defs>' +
      '<linearGradient id="gloss" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".3" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1d55" stop-opacity=".16"/></linearGradient>' +
      '<radialGradient id="glow"><stop offset="0" stop-color="#fff6c9" stop-opacity=".95"/><stop offset="1" stop-color="#fff6c9" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2260"/><stop offset=".55" stop-color="#5a3f95"/><stop offset="1" stop-color="#f3a6b7"/></linearGradient>' +
      '<linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f7"/><stop offset="1" stop-color="#e9f7ff"/></linearGradient>' +
      '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9ecd0"/><stop offset="1" stop-color="#ecd2a2"/></linearGradient>' +
      '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7935c"/><stop offset="1" stop-color="#a87443"/></linearGradient>' +
      '<linearGradient id="attic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2f6b"/><stop offset="1" stop-color="#6a4f9a"/></linearGradient>' +
      '<radialGradient id="pumpkin-glow"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ballwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b2f6e"/><stop offset=".7" stop-color="#c9799b"/><stop offset="1" stop-color="#f3c6a0"/></linearGradient>' +
      '<linearGradient id="ballfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d59a"/><stop offset="1" stop-color="#b98a4e"/></linearGradient>' +
      '<linearGradient id="parlour" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9e0"/><stop offset="1" stop-color="#e9b9c8"/></linearGradient>' +
      '<linearGradient id="sky-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#122a66"/><stop offset=".6" stop-color="#4a7fd0"/><stop offset="1" stop-color="#d6ecff"/></linearGradient>' +
      '<linearGradient id="sky-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f7fe0"/><stop offset=".55" stop-color="#f7a8cf"/><stop offset="1" stop-color="#ffe6c2"/></linearGradient>' +
      '<linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f7ff"/><stop offset="1" stop-color="#9fd0f5"/></linearGradient>' +
      '</defs>';
  }

  function sticker(t) {
    switch (t) {
      case 'star': return '<path d="M0,-13 L3.8,-4.2 13,-3.6 5.8,2.6 8.2,12 0,6.8 -8.2,12 -5.8,2.6 -13,-3.6 -3.8,-4.2 Z" fill="#ffe27a" stroke="#d99a1c" stroke-width="1.5" stroke-linejoin="round"/>';
      case 'heart': return '<path d="M0,11 C-16,0 -11,-12 -4,-10 C-1,-9 0,-6 0,-5 C0,-6 1,-9 4,-10 C11,-12 16,0 0,11 Z" fill="#ff6f91" stroke="#c23b62" stroke-width="1.5"/>';
      case 'flower': return '<g fill="#fff" stroke="#e58ab0" stroke-width="1.3"><circle cx="0" cy="-8" r="5.5"/><circle cx="7.6" cy="-2.5" r="5.5"/><circle cx="4.7" cy="6.5" r="5.5"/><circle cx="-4.7" cy="6.5" r="5.5"/><circle cx="-7.6" cy="-2.5" r="5.5"/></g><circle r="4.5" fill="#ffd65c" stroke="#d99a1c" stroke-width="1"/>';
      case 'butterfly': return '<g stroke="#7a56c9" stroke-width="1.3"><path d="M0,0 C-6,-16 -18,-12 -14,-2 C-18,6 -8,12 0,2 Z" fill="#c9a8ff"/><path d="M0,0 C6,-16 18,-12 14,-2 C18,6 8,12 0,2 Z" fill="#c9a8ff"/></g><ellipse rx="1.8" ry="7" fill="#4a3f6b"/>';
      case 'bow': return '<g fill="#ff9ec4" stroke="#c94f86" stroke-width="1.4" stroke-linejoin="round"><path d="M0,0 L-14,-9 L-14,9 Z"/><path d="M0,0 L14,-9 L14,9 Z"/><circle r="4"/></g>';
      case 'crown': return '<path d="M-13,8 L-13,-6 L-6,2 L0,-10 L6,2 L13,-6 L13,8 Z" fill="#ffd65c" stroke="#c98a12" stroke-width="1.5" stroke-linejoin="round"/><circle cx="0" cy="3" r="2.4" fill="#ee6a6a"/>';
      case 'rose': return '<circle r="10" fill="#ee5f7d" stroke="#a82a4c" stroke-width="1.4"/><path d="M-5,-2 Q0,-9 6,-2 Q2,2 -1,0 Q-3,4 4,5" fill="none" stroke="#a82a4c" stroke-width="1.6" stroke-linecap="round"/><path d="M-7,6 Q-15,8 -13,14 Q-6,14 -4,8 Z" fill="#5fba7d" stroke="#3f8f57" stroke-width="1"/>';
      case 'moon': return '<path d="M9,-12 A13,13 0 1 0 9,12 A12.5,12.5 0 0 1 9,-12 Z" fill="#ffd65c" stroke="#c98a12" stroke-width="1.6" stroke-linejoin="round"/>';
    }
    return '';
  }

  function moon(x, y, r) {
    var k = r / 52;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')"><circle r="52" fill="#fff6c9"/><circle cx="-18" cy="-14" r="9" fill="#f1e3a0"/><circle cx="16" cy="14" r="13" fill="#f1e3a0"/><circle cx="22" cy="-26" r="6" fill="#f1e3a0"/></g>';
  }
  function arm(d) {
    return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/>' +
           '<path d="' + d + '" fill="none" stroke="#f8d7c0" stroke-width="11" stroke-linecap="round"/>';
  }

  /* Cinderella in a 300 x 470 box. gown = {shape, colors:{part:hex}, stickers:[{t,x,y}]}; opts = {pads, glass, lost} */
  function cinderella(gown, opts) {
    gown = gown || {}; opts = opts || {};
    var c = gown.colors || {}, sh = SHAPES[gown.shape || 0] || SHAPES[0];
    function col(p) { return c[p] || PLAIN; }
    function part(p, inner) { return '<g class="part" data-part="' + p + '" fill="' + col(p) + '" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round">' + inner + '</g>'; }
    /* pad: an invisible, larger tap area for the small parts, used only in the gown studio. */
    function pad(p, inner) { return opts.pads ? '<g class="part pad" data-part="' + p + '" fill="transparent" stroke="none">' + inner + '</g>' : ''; }
    var s = '<g class="cinderella">';
    s += '<ellipse class="shade" cx="150" cy="456" rx="120" ry="10" fill="#000" opacity=".14"/>';
    // back hair + bun
    s += '<g fill="#f6cf5a" stroke="#c9952a" stroke-width="2"><circle cx="150" cy="24" r="21"/><ellipse cx="150" cy="76" rx="50" ry="47"/></g>';
    s += pad('slippers', '<rect x="88" y="430" width="124" height="38" rx="14"/>');
    // glass: the two glass slippers, once the lost one has been tried on. lost: one foot is bare, because its slipper lies on the stairs
    s += opts.glass ? '<g class="std" transform="translate(62,434)">' + Art.slipper() + '</g><g class="std" transform="translate(238,434) scale(-1,1)">' + Art.slipper() + '</g>' :
      part('slippers', '<ellipse cx="118" cy="446" rx="21" ry="9"/>' + (opts.lost ? '' : '<ellipse cx="180" cy="446" rx="21" ry="9"/>')) +
      (opts.lost ? '<path d="M166,440 q10,-6 22,0 q12,6 6,12 h-24 q-10,-4 -4,-12 Z" fill="#f8d7c0" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/>' : '');
    s += arm('M100,166 Q80,200 86,238') + arm('M200,166 Q220,200 214,238');
    s += '<ellipse cx="86" cy="243" rx="8.5" ry="10" fill="#f8d7c0" stroke="' + INK + '" stroke-width="2"/><ellipse cx="214" cy="243" rx="8.5" ry="10" fill="#f8d7c0" stroke="' + INK + '" stroke-width="2"/>';
    s += part('skirt', '<path d="' + sh.skirt + '"/>');
    s += '<path d="' + sh.skirt + '" fill="url(#gloss)" pointer-events="none"/>';
    s += part('over', sh.over.map(function (d) { return '<path d="' + d + '"/>'; }).join(''));
    s += part('hem', '<path d="' + sh.hem + '"/>');
    // neck and head
    s += '<path d="M140,112 h20 v20 q6,9 22,12 Q150,162 118,144 q16,-3 22,-12 Z" fill="#f8d7c0" stroke="#d9a98c" stroke-width="1.5" stroke-linejoin="round"/>';
    s += part('bodice', '<path d="M118,142 Q150,158 182,142 L176,214 Q150,223 124,214 Z"/>');
    s += part('sleeves', '<ellipse cx="104" cy="154" rx="24" ry="20"/><ellipse cx="196" cy="154" rx="24" ry="20"/>');
    s += pad('sash', '<rect x="116" y="197" width="88" height="40" rx="12"/>');
    s += part('sash', '<path d="M123,204 Q150,213 177,204 L177,219 Q150,228 123,219 Z"/><ellipse cx="192" cy="203" rx="13" ry="7.5" transform="rotate(-24 192 203)"/><ellipse cx="191" cy="223" rx="12" ry="7" transform="rotate(28 191 223)"/><circle cx="178" cy="212" r="6"/>');
    s += '<path d="M141,131 Q150,136 159,131" fill="none" stroke="#2c2640" stroke-width="3.5" stroke-linecap="round"/>';
    s += '<circle cx="150" cy="84" r="43" fill="#f8d7c0" stroke="#d9a98c" stroke-width="1.8"/>';
    s += '<path d="M107,80 C108,38 192,38 193,80 C178,56 152,60 139,72 C128,60 114,66 107,80 Z" fill="#f6cf5a" stroke="#c9952a" stroke-width="1.8"/>';
    s += pad('band', '<ellipse cx="150" cy="54" rx="48" ry="22"/>');
    s += part('band', '<path d="M109,60 Q150,34 191,60 L189,70 Q150,46 111,70 Z"/>');
    s += '<g class="face"><ellipse cx="134" cy="90" rx="5.2" ry="7" fill="#2d4a8a"/><ellipse cx="166" cy="90" rx="5.2" ry="7" fill="#2d4a8a"/>' +
         '<circle cx="135.6" cy="87.5" r="1.9" fill="#fff"/><circle cx="167.6" cy="87.5" r="1.9" fill="#fff"/>' +
         '<path d="M126,80 Q134,75 141,79 M159,79 Q166,75 174,80" fill="none" stroke="#b8862b" stroke-width="2" stroke-linecap="round"/>' +
         '<circle cx="121" cy="104" r="8" fill="#ff9fb3" opacity=".5"/><circle cx="179" cy="104" r="8" fill="#ff9fb3" opacity=".5"/>' +
         '<path d="M140,107 Q150,117 160,107" fill="none" stroke="#c8506a" stroke-width="2.6" stroke-linecap="round"/></g>';
    s += '<g class="stickers">' + (gown.stickers || []).map(function (st, i) {
      return '<g class="sticker" data-i="' + i + '" transform="translate(' + st.x + ',' + st.y + ') scale(1.25)">' + sticker(st.t) + '</g>';
    }).join('') + '</g>';
    return s + '</g>';
  }

  /* Murphy in a 200 x 180 box: black coat, feathered white chest blaze, white spot on his head, wagging tail. */
  function murphy(collar, wear) {
    var K = '#1c1b24', RIM = '#4b4a5c';
    var on = Art.dressed(wear || Store.s.murphy);   // whatever Grace has dressed him in, on every page of the story
    if (!wear) wear = Store.s.murphy;
    if (wear.colors.collar) collar = wear.colors.collar;
    return '<g class="murphy">' +
      '<ellipse class="shade" cx="100" cy="174" rx="62" ry="7" fill="#000" opacity=".16"/>' + on.behind +
      '<g class="tail"><path d="M56,140 C24,136 14,104 30,84 C34,104 44,118 62,124 Z" fill="' + K + '" stroke="' + RIM + '" stroke-width="2"/><path d="M30,84 C26,96 30,104 36,108 C34,98 34,92 30,84 Z" fill="#fff"/></g>' +
      '<ellipse cx="100" cy="122" rx="48" ry="50" fill="' + K + '" stroke="' + RIM + '" stroke-width="2"/>' +
      '<path d="M82,94 Q100,84 118,94 L122,112 L114,108 L118,128 L108,122 L106,146 L100,160 L94,146 L92,122 L82,128 L86,108 L78,112 Z" fill="#fff"/>' + on.body +
      '<g stroke="' + RIM + '" stroke-width="2"><ellipse cx="78" cy="166" rx="15" ry="9" fill="' + K + '"/><ellipse cx="122" cy="166" rx="15" ry="9" fill="' + K + '"/></g>' +
      '<path d="M68,168 h12 M112,168 h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' + on.feet +
      '<g class="head">' +
      '<path d="M68,38 Q38,40 44,88 Q62,82 72,56 Z" fill="' + K + '" stroke="' + RIM + '" stroke-width="2"/>' +
      '<path d="M132,38 Q162,40 156,88 Q138,82 128,56 Z" fill="' + K + '" stroke="' + RIM + '" stroke-width="2"/>' +
      '<circle cx="100" cy="58" r="38" fill="' + K + '" stroke="' + RIM + '" stroke-width="2"/>' +
      '<ellipse cx="100" cy="27" rx="8" ry="10" fill="#fff"/>' +
      '<ellipse cx="100" cy="76" rx="21" ry="15" fill="#33323f"/>' +
      '<circle cx="85" cy="54" r="7" fill="#fff"/><circle cx="115" cy="54" r="7" fill="#fff"/>' +
      '<circle cx="86" cy="55" r="5" fill="#5a3a1c"/><circle cx="114" cy="55" r="5" fill="#5a3a1c"/>' +
      '<circle cx="87.5" cy="53" r="1.8" fill="#fff"/><circle cx="115.5" cy="53" r="1.8" fill="#fff"/>' +
      '<ellipse cx="100" cy="68" rx="7.5" ry="5.5" fill="#000"/><ellipse cx="98" cy="66.5" rx="2.2" ry="1.3" fill="#fff" opacity=".7"/>' +
      '<path d="M90,78 Q100,86 110,78" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path class="tongue" d="M95,81 Q100,96 105,81 Z" fill="#ff8fa3" stroke="#d45d78" stroke-width="1.2"/>' + on.head +
      '</g>' +
      '<path d="M72,92 Q100,108 128,92" fill="none" stroke="' + (collar || '#ffd65c') + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M72,92 Q100,108 128,92" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 9"/>' +
      '<circle cx="100" cy="106" r="6" fill="#ffe27a" stroke="#c98a12" stroke-width="1.5"/>' + on.neck +
      '</g>';
  }

  /* Mouse in an 80 x 90 box. kind: 'jaq' (slim, red) or 'gus' (round, yellow, with cheese). */
  function mouse(kind) {
    var gus = kind === 'gus';
    var shirt = gus ? '#ffd65c' : '#e65f5f', hat = gus ? '#5fba7d' : '#c9413f';
    var w = gus ? 24 : 17;
    return '<g class="mouse">' +
      '<path d="M' + (40 + w - 4) + ',74 q22,2 20,-18" fill="none" stroke="#e7a3a8" stroke-width="3.2" stroke-linecap="round"/>' +
      '<ellipse cx="40" cy="64" rx="' + w + '" ry="22" fill="' + shirt + '" stroke="' + INK + '" stroke-width="2"/>' +
      '<ellipse cx="30" cy="86" rx="9" ry="4.5" fill="#b08968"/><ellipse cx="50" cy="86" rx="9" ry="4.5" fill="#b08968"/>' +
      '<circle cx="20" cy="22" r="12" fill="#b08968" stroke="' + INK + '" stroke-width="2"/><circle cx="60" cy="22" r="12" fill="#b08968" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="20" cy="22" r="6.5" fill="#f4b6bb"/><circle cx="60" cy="22" r="6.5" fill="#f4b6bb"/>' +
      '<circle cx="40" cy="34" r="20" fill="#c8a17e" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M24,22 Q40,2 56,22 Q40,14 24,22 Z" fill="' + hat + '" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<circle cx="33" cy="32" r="3" fill="#221"/><circle cx="47" cy="32" r="3" fill="#221"/>' +
      '<ellipse cx="40" cy="41" rx="3.4" ry="2.6" fill="#e7707d"/>' +
      '<path d="M34,45 Q40,51 46,45" fill="none" stroke="#221" stroke-width="1.8" stroke-linecap="round"/>' +
      (gus ? '<path d="M52,56 l22,-8 l0,18 Z" fill="#ffd65c" stroke="#c98a12" stroke-width="1.8"/><circle cx="68" cy="58" r="2" fill="#c98a12"/>' : '') +
      '</g>';
  }

  /* Lucifer the cat, curled up asleep, in a 150 x 90 box. */
  function lucifer() {
    var F = '#2f2a38', R = '#5a5468';
    return '<g class="lucifer">' +
      '<ellipse cx="78" cy="58" rx="62" ry="30" fill="' + F + '" stroke="' + R + '" stroke-width="2"/>' +
      '<path class="cat-tail" d="M132,66 C150,60 150,84 118,84 C90,86 70,84 62,78" fill="none" stroke="' + F + '" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M22,24 L28,2 L44,20 Z M52,18 L66,2 L72,26 Z" fill="' + F + '" stroke="' + R + '" stroke-width="2"/>' +
      '<circle cx="46" cy="44" r="28" fill="' + F + '" stroke="' + R + '" stroke-width="2"/>' +
      '<ellipse cx="46" cy="54" rx="14" ry="9" fill="#efe9e2"/>' +
      '<g class="cat-eyes-shut"><path d="M30,42 q6,5 12,0 M50,42 q6,5 12,0" fill="none" stroke="#efe9e2" stroke-width="2.4" stroke-linecap="round"/></g>' +
      '<g class="cat-eyes-open"><ellipse cx="36" cy="42" rx="6" ry="5" fill="#f4e04d"/><ellipse cx="56" cy="42" rx="6" ry="5" fill="#f4e04d"/><ellipse cx="36" cy="42" rx="1.6" ry="4.4" fill="#111"/><ellipse cx="56" cy="42" rx="1.6" ry="4.4" fill="#111"/></g>' +
      '<path d="M43,50 l6,0 l-3,4 Z" fill="#e7707d"/>' +
      '<path d="M16,54 h-14 M16,58 l-13,5 M76,54 h14 M76,58 l13,5" stroke="#efe9e2" stroke-width="1.4"/>' +
      '</g>';
  }

  function frog() {
    return '<g class="frog"><ellipse cx="30" cy="34" rx="26" ry="18" fill="#6cc66a" stroke="#2f7a3a" stroke-width="2"/>' +
      '<circle cx="18" cy="16" r="9" fill="#6cc66a" stroke="#2f7a3a" stroke-width="2"/><circle cx="42" cy="16" r="9" fill="#6cc66a" stroke="#2f7a3a" stroke-width="2"/>' +
      '<circle cx="18" cy="15" r="4" fill="#111"/><circle cx="42" cy="15" r="4" fill="#111"/>' +
      '<path d="M16,36 Q30,46 44,36" fill="none" stroke="#2f7a3a" stroke-width="2.4" stroke-linecap="round"/></g>';
  }
  function dust() {
    return '<g class="dust" fill="#cfc6b8" opacity=".9"><circle cx="20" cy="30" r="10"/><circle cx="36" cy="24" r="12"/><circle cx="48" cy="34" r="8"/></g>';
  }

  /* Sewing things, each in a 60 x 60 box. */
  function item(kind) {
    if (kind === 'ribbon') return '<g class="item"><path d="M30,28 L8,12 Q2,28 8,44 Z M30,28 L52,12 Q58,28 52,44 Z" fill="#ff8fc0" stroke="#c94f86" stroke-width="2.2" stroke-linejoin="round"/><path d="M26,32 L16,56 L26,50 L30,58 Z M34,32 L44,56 L34,50 L30,58 Z" fill="#ff8fc0" stroke="#c94f86" stroke-width="2"/><circle cx="30" cy="28" r="7" fill="#ffb3d6" stroke="#c94f86" stroke-width="2.2"/></g>';
    if (kind === 'thread') return '<g class="item"><rect x="12" y="4" width="36" height="9" rx="3" fill="#d9a066" stroke="#8a5a2b" stroke-width="2"/><rect x="12" y="47" width="36" height="9" rx="3" fill="#d9a066" stroke="#8a5a2b" stroke-width="2"/><rect x="16" y="13" width="28" height="34" fill="#5aa9f0" stroke="#2c6fb5" stroke-width="2"/><path d="M16,21 h28 M16,29 h28 M16,37 h28" stroke="#2c6fb5" stroke-width="1.6"/><path d="M44,40 q14,4 8,16" fill="none" stroke="#5aa9f0" stroke-width="2.4" stroke-linecap="round"/></g>';
    return '<g class="item"><path d="M22,22 L14,4 M32,20 L34,2 M40,24 L50,8" stroke="#8d8d9a" stroke-width="2.2" stroke-linecap="round"/><circle cx="14" cy="4" r="3.6" fill="#ffd65c"/><circle cx="34" cy="2" r="3.6" fill="#6fb7f2"/><circle cx="50" cy="8" r="3.6" fill="#86dcb4"/><ellipse cx="30" cy="38" rx="24" ry="19" fill="#ee5a5a" stroke="#a82a2a" stroke-width="2.2"/><path d="M30,20 Q20,38 30,57 M30,20 Q42,38 30,57 M8,34 Q30,44 52,34" fill="none" stroke="#a82a2a" stroke-width="1.5" opacity=".7"/><path d="M24,20 Q30,14 36,20 Z" fill="#5fba7d" stroke="#2f7a3a" stroke-width="1.5"/></g>';
  }
  /* The small "something is poking out" tell for a hiding place. */
  function tell(kind) {
    switch (kind) {
      case 'ribbon': return '<path d="M0,0 q8,-14 16,-4 q6,8 14,-2" fill="none" stroke="#ff8fc0" stroke-width="6" stroke-linecap="round"/>';
      case 'thread': return '<path d="M0,0 q10,-12 6,-22 q-4,-8 6,-14" fill="none" stroke="#5aa9f0" stroke-width="3.5" stroke-linecap="round"/>';
      case 'pins': return '<path d="M0,0 L-6,-18 M8,0 L12,-20" stroke="#8d8d9a" stroke-width="2.4" stroke-linecap="round"/><circle cx="-6" cy="-18" r="4.5" fill="#ffd65c"/><circle cx="12" cy="-20" r="4.5" fill="#6fb7f2"/>';
      case 'gus': return '<path d="M0,0 q12,-4 14,-16 q2,-8 10,-8" fill="none" stroke="#e7a3a8" stroke-width="3.2" stroke-linecap="round"/>';
      case 'frog': return '<circle cx="0" cy="0" r="7" fill="#6cc66a" stroke="#2f7a3a" stroke-width="2"/><circle cx="18" cy="0" r="7" fill="#6cc66a" stroke="#2f7a3a" stroke-width="2"/><circle cx="0" cy="-1" r="3" fill="#111"/><circle cx="18" cy="-1" r="3" fill="#111"/>';
    }
    return '';
  }

  function treat(kind) {
    if (kind === 'bone') return '<g><path d="M14,22 a8,8 0 1 1 6,-10 l22,0 a8,8 0 1 1 6,10 a8,8 0 1 1 -6,10 l-22,0 a8,8 0 1 1 -6,-10 Z" fill="#fff6e5" stroke="#b9925e" stroke-width="2.2"/></g>';
    if (kind === 'biscuit') return '<g><circle cx="31" cy="24" r="21" fill="#e2a55c" stroke="#9c6628" stroke-width="2.2"/><circle cx="23" cy="18" r="3" fill="#7a4a1c"/><circle cx="37" cy="16" r="3" fill="#7a4a1c"/><circle cx="34" cy="30" r="3" fill="#7a4a1c"/><circle cx="22" cy="31" r="3" fill="#7a4a1c"/></g>';
    return '<g><path d="M31,10 C10,2 2,26 14,40 C22,48 28,44 31,42 C34,44 40,48 48,40 C60,26 52,2 31,10 Z" fill="#ee5a5a" stroke="#a82a2a" stroke-width="2.2"/><path d="M31,10 q2,-8 8,-9" fill="none" stroke="#6b4a1f" stroke-width="2.6" stroke-linecap="round"/><path d="M34,6 q10,-6 14,2 q-8,4 -14,-2 Z" fill="#5fba7d" stroke="#2f7a3a" stroke-width="1.5"/></g>';
  }

  function stars(n, w, h, seed) {
    var s = '', x = seed || 7;
    for (var i = 0; i < n; i++) { x = (x * 9301 + 49297) % 233280; var px = x / 233280 * w; x = (x * 9301 + 49297) % 233280; var py = x / 233280 * h;
      s += '<circle class="twinkle" style="animation-delay:' + (i % 7) * 0.4 + 's" cx="' + px.toFixed(0) + '" cy="' + py.toFixed(0) + '" r="' + (1 + (i % 3) * 0.7) + '" fill="#fff" opacity=".85"/>'; }
    return s;
  }
  function palace(x, y, k) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')"><g fill="#d9d4f2" stroke="#8f86c9" stroke-width="2">' +
      '<rect x="20" y="70" width="140" height="80"/><rect x="0" y="40" width="34" height="110"/><rect x="146" y="40" width="34" height="110"/><rect x="72" y="10" width="36" height="140"/></g>' +
      '<g fill="#8c7be0" stroke="#5b4bb5" stroke-width="2"><path d="M-6,40 L17,-6 L40,40 Z"/><path d="M140,40 L163,-6 L186,40 Z"/><path d="M64,10 L90,-46 L116,10 Z"/></g>' +
      '<g fill="#ffe9a0"><rect x="82" y="34" width="16" height="26" rx="8"/><rect x="9" y="62" width="14" height="22" rx="7"/><rect x="157" y="62" width="14" height="22" rx="7"/><path d="M76,150 v-34 a14,14 0 0 1 28,0 v34 Z"/></g></g>';
  }


  /* Everything outside the 1024 x 768 core. Each scene's bands of colour carry on to the edges of the screen,
     so the picture fills an iPad of any shape. Drawn first; the scene itself is drawn on top. */
  function wide(kind) {
    var L = -440, W = 1904, T = -540, B = 768;
    // each band reaches a little under the next one, or a hairline shows between them on an upright iPad
    function band(y, h, fill) { return '<rect x="' + L + '" y="' + y + '" width="' + W + '" height="' + h + '" fill="' + fill + '"/>'; }
    function side(yl, yr, fill) { return '<rect x="' + L + '" y="' + yl + '" width="' + (-L + 2) + '" height="' + (B - yl + 540) + '" fill="' + fill + '"/><rect x="1022" y="' + yr + '" width="442" height="' + (B - yr + 540) + '" fill="' + fill + '"/>'; }
    var farStars = '<g transform="translate(-440,0)">' + stars(26, 440, 380, 21) + '</g><g transform="translate(1024,0)">' + stars(26, 440, 380, 33) + '</g>';
    var s = '';
    if (kind === 'title' || kind === 'map' || kind === 'garden' || kind === 'stairs') {
      s += band(T, 542, '#1c2260') + band(0, 768, 'url(#sky-night)') + '<g transform="translate(-440,-300)">' + stars(40, 1904, 300, 51) + '</g>' + farStars;
      if (kind === 'garden') s += side(500, 500, '#4f8f6c') + side(600, 600, '#5fa37a') + band(B - 2, 542, '#5fa37a');
      if (kind === 'stairs') s += side(560, 560, '#4b4a86') + band(B - 2, 542, '#4b4a86');
    } else if (kind === 'kitchen') {
      s += band(T, 542, '#f9ecd0') + band(0, 768, 'url(#wall)') + band(540, 228, 'url(#wood)') + band(B - 2, 542, '#a87443') + '<path d="M' + L + ',540 H1464" stroke="#8a5a2b" stroke-width="5"/>';
      for (var i = 0; i < 10; i++) { var bx = (i % 2 ? 1040 : -400) + (i * 67) % 330, by = 40 + (i * 113) % 430; s += '<rect x="' + bx + '" y="' + by + '" width="64" height="30" rx="9" fill="none" stroke="#dcc291" stroke-width="2" opacity=".7"/>'; }
    } else if (kind === 'attic') {
      s += band(T, 542, '#2c2355') + band(0, 768, 'url(#attic)') + band(640, 128, 'url(#wood)') + band(B - 2, 542, '#a87443') +
        '<path d="M-440,0 L0,0 L0,120 L-440,223 Z M1464,0 L1024,0 L1024,120 L1464,223 Z" fill="#2c2355"/>' +
        '<path d="M-440,223 L0,120 M1024,120 L1464,223" fill="none" stroke="#8a5a2b" stroke-width="16"/><path d="M' + L + ',640 H1464" stroke="#8a5a2b" stroke-width="5"/>';
    } else if (kind === 'ballroom') {
      s += band(T, 542, '#5b2f6e') + band(0, 484, 'url(#ballwall)') + band(484, 284, 'url(#ballfloor)') + band(B - 2, 542, '#b98a4e') + '<path d="M' + L + ',484 H1464" stroke="#8a5a2b" stroke-width="6"/>';
    } else if (kind === 'parlour') {
      s += band(T, 542, '#f6d9e0') + band(0, 600, 'url(#parlour)') + band(600, 168, 'url(#wood)') + band(B - 2, 542, '#a87443') + '<path d="M' + L + ',600 H1464" stroke="#8a5a2b" stroke-width="5"/>';
    }
    return s;
  }

  /* The kingdom map. flags: {c1done ... c5done} */
  function map(flags) {
    var s = wide('map') + stars(60, 1024, 380, 11) +
      moon(880, 112, 50) +
      // the hills run on past both edges in one line, so a wide screen shows no seam
      '<path d="M-440,430 Q-200,520 0,430 Q200,340 420,410 T820,380 T1180,372 T1464,400 V1310 H-440 Z" fill="#4f6fb0"/>' +
      '<path d="M-440,560 Q-260,610 0,520 Q260,430 520,500 T1024,470 T1464,480 V1310 H-440 Z" fill="#5fa37a"/>' +
      '<path d="M-440,660 Q-300,720 0,640 Q300,560 600,620 T1024,600 T1464,620 V1310 H-440 Z" fill="#74bf86"/>' +
      '<path d="M640,574 Q750,604 806,688" fill="none" stroke="#f3e2b3" stroke-width="22" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M150,560 C300,600 380,520 520,580 S760,560 800,430" fill="none" stroke="#f3e2b3" stroke-width="26" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M150,560 C300,600 380,520 520,580 S760,560 800,430" fill="none" stroke="#d9c38a" stroke-width="3" stroke-dasharray="4 16" stroke-linecap="round"/>';
    // palace (chapter 4)
    s += '<g class="place go" data-go="c4">' + (flags.c4done ? '<circle class="glow-pulse" cx="815" cy="330" r="170" fill="url(#glow)" opacity=".6" pointer-events="none"/>' : '') + palace(720, 250, 1.05) + '<circle cx="815" cy="330" r="130" fill="transparent"/></g>';
    // clock tower (chapter 5)
    s += '<g class="place go" data-go="c5"><g transform="translate(560,250)"><rect x="0" y="40" width="62" height="170" fill="#cfc8ee" stroke="#8f86c9" stroke-width="2"/><path d="M-8,40 L31,-20 L70,40 Z" fill="#8c7be0" stroke="#5b4bb5" stroke-width="2"/><circle cx="31" cy="84" r="22" fill="#fffbe6" stroke="#8f86c9" stroke-width="3"/><path d="M31,84 V68 M31,84 h10" stroke="#4a3f6b" stroke-width="3" stroke-linecap="round"/></g><rect x="540" y="220" width="110" height="250" fill="transparent"/></g>';
    // chateau: house (chapter 1) and attic tower (chapter 2)
    s += '<g transform="translate(60,300)">' +
      '<rect x="230" y="-60" width="110" height="290" fill="#f1dcc0" stroke="#a9855a" stroke-width="2.5"/>' +
      '<path d="M218,-60 L285,-150 L352,-60 Z" fill="#6f8fd6" stroke="#4763a8" stroke-width="2.5"/>' +
      '<rect x="20" y="70" width="230" height="160" fill="#f6e6cc" stroke="#a9855a" stroke-width="2.5"/>' +
      '<path d="M0,74 L135,-20 L270,74 Z" fill="#d9716a" stroke="#a5453f" stroke-width="2.5"/>' +
      '<rect x="60" y="-6" width="26" height="50" fill="#c9b08c" stroke="#a9855a" stroke-width="2"/>' +
      (flags.c1done ? '<g class="smoke" fill="#fff" opacity=".7"><circle cx="74" cy="-22" r="10"/><circle cx="86" cy="-44" r="13"/><circle cx="72" cy="-70" r="16"/></g>' : '') +
      '<rect x="46" y="110" width="50" height="50" rx="6" fill="#ffe9a0" stroke="#a9855a" stroke-width="2.5"/><path d="M71,110 v50 M46,135 h50" stroke="#a9855a" stroke-width="2"/>' +
      '<path d="M150,230 v-78 a34,34 0 0 1 68,0 v78 Z" fill="#9c6a3c" stroke="#6b4423" stroke-width="2.5"/><circle cx="206" cy="190" r="4" fill="#ffd65c"/>' +
      (flags.c1done ? '<path d="M20,70 q58,26 115,0 q58,26 115,0" fill="none" stroke="#fff" stroke-width="2"/><g><path d="M50,80 l10,18 l10,-16 Z" fill="#f78fb8"/><path d="M100,84 l10,16 l10,-18 Z" fill="#ffd65c"/><path d="M150,82 l10,18 l10,-16 Z" fill="#86dcb4"/><path d="M200,80 l10,16 l10,-18 Z" fill="#6fb7f2"/></g>' : '') +
      '<circle class="glow-pulse" cx="285" cy="-10" r="44" fill="url(#glow)"/>' +
      '<path d="M263,10 v-26 a22,22 0 0 1 44,0 v26 Z" fill="#ffe9a0" stroke="#a9855a" stroke-width="2.5"/><path d="M285,-38 v48 M263,-10 h44" stroke="#a9855a" stroke-width="2"/>' +
      '</g>';
    // pumpkin patch (chapter 3): always glowing; the coach waits on the road once it is made
    s += '<g class="place go" data-go="c3"><g transform="translate(560,610)">' +
      '<circle class="glow-pulse" cx="60" cy="40" r="120" fill="url(#pumpkin-glow)"/>' +
      '<path d="M0,70 q60,-30 130,0" fill="none" stroke="#3f8f57" stroke-width="5"/>' +
      '<g stroke="#b5651d" stroke-width="2.5" fill="#ffb347"><ellipse cx="60" cy="44" rx="48" ry="38"/><ellipse cx="60" cy="44" rx="26" ry="38"/><ellipse cx="60" cy="44" rx="8" ry="38"/></g>' +
      '<path d="M60,8 q-2,-16 12,-18" fill="none" stroke="#3f8f57" stroke-width="6" stroke-linecap="round"/>' +
      '<g stroke="#b5651d" stroke-width="2" fill="#e8893a"><ellipse cx="-30" cy="70" rx="22" ry="17"/><ellipse cx="140" cy="76" rx="18" ry="14"/></g>' +
      '</g><rect x="500" y="570" width="230" height="150" fill="transparent"/></g>';
    return s;
  }

  /* Chapter 1 kitchen. Returns background only; hiding places are added by ch1.js. */
  function kitchen() {
    var s = wide('kitchen');
    for (var i = 0; i < 14; i++) { var bx = (i * 173) % 980, by = 30 + (i * 97) % 440; s += '<rect x="' + bx + '" y="' + by + '" width="64" height="30" rx="9" fill="none" stroke="#dcc291" stroke-width="2" opacity=".7"/>'; }
    // window
    s += '<g><path d="M380,360 V190 a130,130 0 0 1 260,0 V360 Z" fill="url(#sky-day)" stroke="#8a5a2b" stroke-width="10"/>' +
      '<clipPath id="win"><path d="M385,355 V190 a125,125 0 0 1 250,0 V355 Z"/></clipPath><g clip-path="url(#win)">' +
      '<circle cx="590" cy="130" r="30" fill="#fff3b0"/><path d="M380,330 Q470,260 560,310 T700,290 V360 H380 Z" fill="#8fd08f"/>' + palace(452, 236, 0.42) +
      '<path d="M380,345 Q500,310 640,345 V360 H380 Z" fill="#6fbf7a"/></g>' +
      '<path d="M510,62 V360 M380,230 H640" stroke="#8a5a2b" stroke-width="7"/>' +
      '<rect x="356" y="356" width="308" height="20" rx="6" fill="#b98652" stroke="#8a5a2b" stroke-width="3"/>' +
      '<path d="M372,70 q-30,150 4,290 q30,-40 26,-290 Z M648,70 q30,150 -4,290 q-30,-40 -26,-290 Z" fill="#bfe3f7" stroke="#7fb5d6" stroke-width="2.5"/></g>';
    // fireplace
    s += '<g><path d="M40,540 V300 a110,110 0 0 1 220,0 V540 Z" fill="#cdbfae" stroke="#8d7f70" stroke-width="4"/><path d="M80,540 V330 a70,70 0 0 1 140,0 V540 Z" fill="#3a2d2a"/>' +
      '<path class="flame" d="M150,540 q-36,-34 -8,-66 q4,22 16,22 q-6,-30 14,-48 q-4,34 18,48 q14,22 -8,44 Z" fill="#ff9a3c"/><path class="flame" d="M150,540 q-18,-18 -2,-36 q8,14 12,-6 q14,22 2,42 Z" fill="#ffe27a"/>' +
      '<rect x="26" y="280" width="248" height="22" rx="6" fill="#b98652" stroke="#8a5a2b" stroke-width="3"/></g>';
    // shelf and cupboard
    s += '<rect x="720" y="206" width="270" height="16" rx="5" fill="#b98652" stroke="#8a5a2b" stroke-width="3"/><path d="M740,222 l14,34 M970,222 l-14,34" stroke="#8a5a2b" stroke-width="5"/>' +
      '<g stroke="#8a5a2b" stroke-width="2"><rect x="738" y="160" width="34" height="46" rx="6" fill="#f78fb8"/><rect x="930" y="150" width="40" height="56" rx="6" fill="#86dcb4"/></g>';
    // floor
    s += '<rect y="540" width="1024" height="228" fill="url(#wood)"/><path d="M0,540 H1024" stroke="#8a5a2b" stroke-width="5"/>';
    for (var j = -3; j < 14; j++) s += '<path d="M' + (j * 120 - 40) + ',540 l' + (j * 30 - 140) * 3.3 + ',752" stroke="#94643a" stroke-width="2" opacity=".6"/>';      // they run on to the lower edge of an upright iPad
    // table
    s += '<g><rect x="410" y="470" width="14" height="130" fill="#8a5a2b"/><rect x="616" y="470" width="14" height="130" fill="#8a5a2b"/>' +
      '<path d="M372,446 H668 L690,500 Q520,520 350,500 Z" fill="#fff" stroke="#c9b9a0" stroke-width="3"/><path d="M350,500 Q380,520 410,503 Q440,522 470,506 Q500,524 530,507 Q560,524 590,506 Q620,522 650,503 Q676,518 690,500" fill="none" stroke="#f78fb8" stroke-width="4"/></g>';
    return s;
  }

  function attic() {
    var s = wide('attic') +
      '<path d="M0,0 L512,-160 L1024,0 V120 L512,0 L0,120 Z" fill="#2c2355"/>' +
      '<path d="M0,120 L512,0 L1024,120" fill="none" stroke="#8a5a2b" stroke-width="16"/>' +
      '<g><circle cx="250" cy="250" r="96" fill="#1c2260" stroke="#8a5a2b" stroke-width="10"/><circle cx="286" cy="222" r="30" fill="#fff6c9"/>' + '<g transform="translate(160,170)">' + stars(12, 180, 150, 5) + '</g>' +
      '<path d="M250,154 V346 M154,250 H346" stroke="#8a5a2b" stroke-width="6"/></g>' +
      '<rect y="640" width="1024" height="128" fill="url(#wood)"/><path d="M0,640 H1024" stroke="#8a5a2b" stroke-width="5"/>' +
      '<ellipse cx="250" cy="700" rx="210" ry="36" fill="#d9716a" stroke="#a5453f" stroke-width="3"/><ellipse cx="250" cy="700" rx="170" ry="24" fill="none" stroke="#ffd65c" stroke-width="3" stroke-dasharray="4 10"/>';
    return s;
  }

  window.Art = {
    INK: INK, PLAIN: PLAIN, PALETTE: PALETTE, PARTS: PARTS, SHAPES: SHAPES,
    defs: defs, sticker: sticker, cinderella: cinderella, murphy: murphy, mouse: mouse, lucifer: lucifer,
    frog: frog, dust: dust, item: item, tell: tell, treat: treat, map: map, kitchen: kitchen, attic: attic, palace: palace, stars: stars, moon: moon, wide: wide
  };
})();

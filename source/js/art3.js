/* Pictures for Murphy's dressing room and Grace's own ball: his clothes, the four places, the cake, the map's two new spots.
   Original drawings. Clothes are drawn in Murphy's own 200 x 180 box so they sit on him wherever he appears in the story. */
(function () {
  'use strict';
  var INK = Art.INK, CREAM = '#fffbe6';

  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    function ch(v) { return Math.max(0, Math.min(255, Math.round(v * k))); }
    return '#' + ((1 << 24) + (ch(n >> 16 & 255) << 16) + (ch(n >> 8 & 255) << 8) + ch(n & 255)).toString(16).slice(1);
  }
  function mirror(inner) { return '<g transform="translate(200,0) scale(-1,1)">' + inner + '</g>'; }
  function look(c, w) { return 'fill="' + c + '" stroke="' + shade(c, .62) + '" stroke-width="' + (w || 2.6) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function bow(x, y, k, c) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')" ' + look(c, 1.5) + '><path d="M0,0 C-8,-14 -20,-14 -20,-8 V8 C-20,14 -8,14 0,0 Z"/><path d="M0,0 C8,-14 20,-14 20,-8 V8 C20,14 8,14 0,0 Z"/><circle r="5.5"/></g>';
  }
  function bloom(x, y, k, c) {
    var s = '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')"><g ' + look(c, 1.6) + '>';
    for (var i = 0; i < 5; i++) { var a = i * 1.2566 - 1.5708; s += '<circle cx="' + (Math.cos(a) * 8).toFixed(1) + '" cy="' + (Math.sin(a) * 8).toFixed(1) + '" r="6.4"/>'; }
    return s + '</g><circle r="5" fill="#ffe27a" stroke="#d99a1c" stroke-width="1.2"/></g>';
  }
  function star(x, y, k) { return '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')">' + Art.sticker('star') + '</g>'; }

  /* Each slot is a list; number 0 always means "nothing". box = what the button shows. on = the layer it is drawn in. */
  var WEAR = {
    hat: [null,
      { id: 'crown', color: '#ffd65c', box: '56 -30 88 76', draw: function (c) {
        return '<g ' + look(c) + '><path d="M70,30 L62,-8 L84,10 L100,-18 L116,10 L138,-8 L130,30 Q100,40 70,30 Z"/><path d="M70,21 Q100,31 130,21" fill="none"/></g>' +
          '<g fill="#fff6c9" stroke="' + shade(c, .62) + '" stroke-width="2"><circle cx="62" cy="-9" r="5"/><circle cx="100" cy="-19" r="5.5"/><circle cx="138" cy="-9" r="5"/></g><circle cx="83" cy="17" r="4" fill="#ee6a6a"/><circle cx="100" cy="19" r="4.6" fill="#6fb7f2"/><circle cx="117" cy="17" r="4" fill="#ee6a6a"/>'; } },
      { id: 'party hat', color: '#f78fb8', box: '58 -60 86 104', draw: function (c) {
        return '<path d="M71,29 L104,-42 L130,29 Q100,41 71,29 Z" ' + look(c) + '/><path d="M79,12 Q102,22 124,12 L127,21 Q100,32 75,21 Z M89,-10 Q104,-3 116,-10 L119,-2 Q104,6 85,-2 Z" fill="#fff" opacity=".85"/>' +
          '<circle cx="104" cy="-45" r="10" fill="' + CREAM + '" stroke="#d99a1c" stroke-width="2.4"/>'; } },
      { id: 'flower crown', color: '#f78fb8', box: '46 0 108 60', draw: function (c) {
        return '<path d="M62,46 Q70,16 100,15 Q130,16 138,46" fill="none" stroke="#4d9a5f" stroke-width="7" stroke-linecap="round"/><g fill="#6cc66a" stroke="#3f8f57" stroke-width="1.4"><ellipse cx="68" cy="30" rx="8" ry="4.6" transform="rotate(-50 68 30)"/><ellipse cx="88" cy="17" rx="8" ry="4.6" transform="rotate(-14 88 17)"/><ellipse cx="113" cy="17" rx="8" ry="4.6" transform="rotate(14 113 17)"/><ellipse cx="132" cy="30" rx="8" ry="4.6" transform="rotate(50 132 30)"/></g>' +
          bloom(61, 44, .95, c) + bloom(76, 25, 1.05, '#fbf7ef') + bloom(100, 16, 1.3, c) + bloom(124, 25, 1.05, '#fbf7ef') + bloom(139, 44, .95, c); } },
      { id: 'magic hat', color: '#3d4f9c', box: '40 -62 112 104', draw: function (c) {
        return '<ellipse cx="100" cy="27" rx="54" ry="11" ' + look(c) + '/><path d="M69,25 Q80,-14 95,-32 Q112,-52 142,-46 Q123,-38 122,-20 Q124,4 131,25 Q100,37 69,25 Z" ' + look(c) + '/><path d="M70,20 Q100,32 130,20" fill="none" stroke="#ffd65c" stroke-width="6" stroke-linecap="round"/>' +
          star(93, 0, .72) + star(111, -20, .56) + star(114, 8, .46) + star(142, -46, .7); } },
      { id: 'woolly hat', color: '#ee6a6a', box: '48 -36 104 88', draw: function (c) {
        return '<path d="M65,36 Q58,-12 100,-13 Q142,-12 135,36 Z" ' + look(c) + '/><path d="M66,16 l11,-10 11,10 12,-10 12,10 11,-10 11,10" fill="none" stroke="#fff" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<rect x="56" y="25" width="88" height="18" rx="9" fill="' + CREAM + '" stroke="#cbb98d" stroke-width="2.4"/><path d="M70,28 v12 M84,28 v12 M100,28 v12 M116,28 v12 M130,28 v12" stroke="#dccfa8" stroke-width="2.4"/><circle cx="100" cy="-19" r="14" fill="' + CREAM + '" stroke="#cbb98d" stroke-width="2.4"/>'; } },
      { id: 'giant bow', color: '#b592ec', box: '46 -24 108 76', draw: function (c) { return bow(100, 13, 2.35, c); } },
      { id: 'Gus', color: null, box: '62 -48 78 76', draw: function () { return '<g transform="translate(70,-41) scale(.72)">' + Art.mouse('gus') + '</g>'; } }
    ],
    face: [null,
      { id: 'round glasses', color: '#ee6a6a', box: '58 28 84 52', draw: function (c) {
        return '<g fill="#fff" fill-opacity=".28" stroke="' + c + '" stroke-width="6"><circle cx="83" cy="54" r="15.5"/><circle cx="117" cy="54" r="15.5"/></g><path d="M66,50 L58,46 M134,50 L142,46" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/>'; } },
      { id: 'heart glasses', color: '#f78fb8', box: '56 28 88 54', draw: function (c) {
        var h = '<path d="M0,17 C-24,1 -17,-17 -6,-14 C-2,-13 0,-9 0,-8 C0,-9 2,-13 6,-14 C17,-17 24,1 0,17 Z" fill="#fff" fill-opacity=".28" stroke="' + c + '" stroke-width="6" stroke-linejoin="round"/>';
        return '<g transform="translate(82,54)">' + h + '</g><g transform="translate(118,54)">' + h + '</g><path d="M97,50 Q100,46 103,50" fill="none" stroke="' + c + '" stroke-width="5"/>'; } },
      { id: 'star glasses', color: '#ffd65c', box: '54 24 92 58', draw: function (c) {
        var h = '<path d="M0,-20 L5.8,-6.4 20,-5.5 9,4 12.6,18.4 0,10.4 -12.6,18.4 -9,4 -20,-5.5 -5.8,-6.4 Z" fill="#fff" fill-opacity=".3" stroke="' + c + '" stroke-width="6" stroke-linejoin="round"/>';
        return '<g transform="translate(81,54)">' + h + '</g><g transform="translate(119,54)">' + h + '</g><path d="M97,50 Q100,46 103,50" fill="none" stroke="' + c + '" stroke-width="5"/>'; } },
      { id: 'moustache', color: '#c98a4e', box: '56 58 88 42', draw: function (c) {
        return '<path d="M100,75 C90,64 74,68 70,80 C68,86 61,87 57,82 C58,96 76,99 88,92 C94,89 98,84 100,81 C102,84 106,89 112,92 C124,99 142,96 143,82 C139,87 132,86 130,80 C126,68 110,64 100,75 Z" ' + look(c, 2.2) + '/>'; } }
    ],
    neck: [null,
      { id: 'bow tie', color: '#ee6a6a', box: '54 78 92 60', draw: function (c) { return bow(100, 108, 1.95, c); } },
      { id: 'scarf', color: '#86dcb4', box: '50 80 104 86', draw: function (c) {
        return '<path d="M112,112 L134,106 L146,152 L121,159 Z" ' + look(c) + '/><path d="M119,130 l23,-7 M123,145 l23,-7" stroke="#fff" stroke-width="6"/><path d="M122,159 l1,7 M130,157 l1,7 M138,155 l1,7" stroke="' + shade(c, .62) + '" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M62,87 Q100,118 138,87 L141,104 Q100,137 59,104 Z" ' + look(c) + '/><path d="M74,97 l-5,15 M92,106 l-2,17 M111,106 l3,16 M127,97 l5,14" stroke="#fff" stroke-width="6"/>'; } },
      { id: 'bandana', color: '#6fb7f2', box: '54 82 92 72', draw: function (c) {
        return '<path d="M63,90 Q100,113 137,90 L133,103 L100,150 L67,103 Z" ' + look(c) + '/><g fill="#fff"><circle cx="82" cy="109" r="4.4"/><circle cx="100" cy="113" r="4.4"/><circle cx="118" cy="109" r="4.4"/><circle cx="91" cy="125" r="4.4"/><circle cx="109" cy="125" r="4.4"/><circle cx="100" cy="137" r="4"/></g>'; } },
      { id: 'pearls', color: '#f78fb8', box: '56 82 88 60', draw: function (c) {
        var s = '<g fill="#fffdf4" stroke="#c9bfa3" stroke-width="1.6">';
        for (var i = 0; i <= 10; i++) { var t = i / 10, u = 1 - t; s += '<circle cx="' + (u * u * 66 + 2 * u * t * 100 + t * t * 134).toFixed(1) + '" cy="' + (u * u * 92 + 2 * u * t * 128 + t * t * 92).toFixed(1) + '" r="5.6"/>'; }
        return s + '</g><g transform="translate(100,124) scale(1.15)"><path d="M0,11 C-16,0 -11,-12 -4,-10 C-1,-9 0,-6 0,-5 C0,-6 1,-9 4,-10 C11,-12 16,0 0,11 Z" ' + look(c, 2) + '/></g>'; } }
    ],
    back: [null,
      { id: 'cape', color: '#ee6a6a', box: '-2 82 204 100', on: 'behind', draw: function (c) {
        return '<path d="M66,88 C34,104 4,146 2,172 Q28,184 52,174 Q76,184 100,176 Q124,184 148,174 Q172,184 198,172 C196,146 166,104 134,88 Z" ' + look(c, 3) + '/><path d="M70,96 C50,116 34,146 30,176 M130,96 C150,116 166,146 170,176" fill="none" stroke="' + shade(c, .74) + '" stroke-width="3"/>' + star(20, 158, .8) + star(180, 158, .8); },
        front: function () { return '<path d="M68,92 Q100,112 132,92" fill="none" stroke="#ffd65c" stroke-width="5" stroke-linecap="round"/><circle cx="68" cy="92" r="6.5" fill="#ffe27a" stroke="#c98a12" stroke-width="2"/><circle cx="132" cy="92" r="6.5" fill="#ffe27a" stroke="#c98a12" stroke-width="2"/>'; } },
      { id: 'wings', color: '#b592ec', box: '-20 34 240 148', on: 'behind', draw: function (c) {
        var w = '<g ' + look(c, 3) + ' fill-opacity=".94"><path d="M74,112 C52,42 -10,30 -14,78 C-16,114 36,130 74,122 Z"/><path d="M76,120 C34,120 0,140 8,162 C18,184 64,164 80,136 Z"/></g><g fill="#fff" opacity=".8"><circle cx="16" cy="76" r="9"/><circle cx="38" cy="92" r="6"/><circle cx="30" cy="152" r="6"/></g>';
        return w + mirror(w); } },
      { id: 'jumper', color: '#6fb7f2', box: '40 90 120 88', on: 'body', draw: function (c) {
        return '<path d="M56,100 Q100,128 144,100 Q156,128 147,158 Q100,178 53,158 Q44,128 56,100 Z" ' + look(c) + '/><path d="M49,122 Q100,146 151,122 M50,138 Q100,162 150,138" fill="none" stroke="#fff" stroke-width="6" opacity=".9"/><path d="M53,154 Q100,174 147,154" fill="none" stroke="' + shade(c, .74) + '" stroke-width="6" stroke-linecap="round"/><g transform="translate(100,137) scale(1.2)">' + Art.sticker('heart') + '</g>'; } },
      { id: 'tutu', color: '#f78fb8', box: '10 112 180 72', on: 'body', draw: function (c) {
        return '<path d="M52,128 Q100,148 148,128 L186,152 Q176,166 160,158 Q150,174 132,164 Q118,180 100,169 Q82,180 68,164 Q50,174 40,158 Q24,166 14,152 Z" ' + look(c) + '/><path d="M53,126 Q100,146 147,126 L170,142 Q160,152 148,146 Q138,158 124,151 Q112,163 100,155 Q88,163 76,151 Q62,158 52,146 Q40,152 30,142 Z" fill="#fff" fill-opacity=".62"/><path d="M54,122 Q100,143 146,122" fill="none" stroke="' + shade(c, .74) + '" stroke-width="8" stroke-linecap="round"/>' + star(46, 148, .5) + star(100, 160, .55) + star(154, 148, .5); } }
    ],
    feet: [null,
      { id: 'boots', color: '#ffd65c', box: '46 138 108 46', draw: function (c) {
        var b = '<path d="M66,146 H92 V162 Q94,177 80,178 H62 Q50,177 53,167 Q56,160 66,160 Z" ' + look(c) + '/><rect x="61" y="143" width="35" height="9" rx="4.5" fill="#fffdf4" stroke="' + shade(c, .62) + '" stroke-width="2"/><path d="M58,168 q4,-4 9,-3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
        return b + mirror(b); } },
      { id: 'glass slippers', color: null, box: '46 142 108 42', draw: function () {
        var b = '<g transform="translate(56,151) scale(.52)">' + Art.slipper() + '</g>';
        return mirror(b).replace('translate(200,0)', 'translate(200,0)') + b; } },
      { id: 'stripy socks', color: '#86dcb4', box: '46 140 108 44', draw: function (c) {
        var b = '<path d="M64,150 Q78,145 92,150 L95,166 Q94,177 78,177 Q60,177 61,166 Z" ' + look(c) + '/><path d="M63,157 Q78,152 93,157 M61,166 Q78,161 95,166" fill="none" stroke="#fff" stroke-width="4.4"/>';
        return b + mirror(b); } }
    ]
  };
  var SLOTS = ['hat', 'face', 'neck', 'back', 'feet'];
  function piece(wear, slot) { return WEAR[slot][wear && wear[slot]] || null; }
  function pieceColor(wear, slot) { var p = piece(wear, slot); return (wear.colors && wear.colors[slot]) || (p && p.color) || '#ffd65c'; }
  /* What Murphy has on, split into the layers his drawing needs. */
  function dressed(wear) {
    var out = { behind: '', body: '', feet: '', head: '', neck: '' };
    if (!wear) return out;
    SLOTS.forEach(function (slot) {
      var p = piece(wear, slot); if (!p) return;
      var g = '<g class="wear" data-slot="' + slot + '">' + p.draw(pieceColor(wear, slot)) + '</g>';
      if (slot === 'hat' || slot === 'face') out.head += g;
      else if (slot === 'back') { out[p.on] += g; if (p.front) out.neck = p.front() + out.neck; }
      else out[slot] += g;
    });
    // a hat goes over glasses, whichever she chose last
    if (piece(wear, 'hat') && piece(wear, 'face')) {
      out.head = '<g class="wear" data-slot="face">' + piece(wear, 'face').draw(pieceColor(wear, 'face')) + '</g><g class="wear" data-slot="hat">' + piece(wear, 'hat').draw(pieceColor(wear, 'hat')) + '</g>';
    }
    return out;
  }
  /* True while Gus is Murphy's hat: then he cannot be standing somewhere else as well. */
  function riding(wear) { var p = piece(wear, 'hat'); return !!p && p.id === 'Gus'; }
  function wearIcon(slot, i, color) { var p = WEAR[slot][i]; return '<svg class="std" viewBox="' + p.box + '">' + p.draw(color || p.color || '#ffd65c') + '</svg>'; }

  // ---------- the cake: one more layer for every wish granted ----------
  var TIERS = ['#f78fb8', '#ffd65c', '#86dcb4', '#6fb7f2', '#b592ec'];
  /* In a 150 x 260 box, table legs on the ground at y = 260. */
  function cake(n, bare) {
    var s = bare ? '' : '<ellipse cx="75" cy="258" rx="74" ry="7" fill="#000" opacity=".15"/>' +
      '<path d="M8,186 H142 L150,254 Q132,262 118,252 Q104,264 90,253 Q75,264 60,253 Q46,264 32,252 Q18,262 0,254 Z" fill="#fffdf4" stroke="#cbb98d" stroke-width="3" stroke-linejoin="round"/>' +
      '<g fill="#f78fb8"><path d="M22,190 l8,14 8,-14 Z M112,190 l8,14 8,-14 Z"/></g><g fill="#6fb7f2"><path d="M52,190 l8,14 8,-14 Z M82,190 l8,14 8,-14 Z"/></g>' +
      '<rect x="4" y="180" width="142" height="11" rx="5.5" fill="#e9defb" stroke="#8f86c9" stroke-width="2.6"/>' +
      '<ellipse cx="75" cy="176" rx="60" ry="8" fill="#fff" stroke="#b9b2dc" stroke-width="2.6"/>';
    var y = 172;
    for (var i = 0; i < n; i++) {
      var w = 104 - i * 17, h = 27, x = 75 - w / 2, c = TIERS[i], d = '';
      y -= h;
      for (var k = 0, m = 5 - (i > 2 ? 1 : 0), q = w / m; k < m; k++) d += 'q' + (q / 2).toFixed(1) + ',' + (k % 2 ? 17 : 13) + ' ' + q.toFixed(1) + ',0 ';
      s += '<g class="tier" data-tier="' + i + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h + 2) + '" rx="7" ' + look(c) + '/><path d="M' + x + ',' + (y + 5) + ' ' + d + 'V' + (y + 4) + ' q0,-6 -7,-6 H' + (x + 7) + ' q-7,0 -7,6 Z" fill="#fffdf4" stroke="#e3d8bd" stroke-width="1.6" stroke-linejoin="round"/></g>';
    }
    if (n >= TIERS.length) s += '<g class="tier" data-tier="top"><g transform="translate(75,' + (y - 11) + ') scale(1.25)">' + Art.sticker('crown') + '</g></g>';
    else if (n > 0) s += '<circle cx="75" cy="' + (y - 7) + '" r="7.5" fill="#ee5a5a" stroke="#a82a2a" stroke-width="2"/><path d="M75,' + (y - 14) + ' q2,-9 10,-10" fill="none" stroke="#3f8f57" stroke-width="2.4" stroke-linecap="round"/>';
    return s;
  }

  // ---------- four places for the ball. Every one is drawn far past the core, because the picture is shown smaller while she is choosing ----------
  var L = -900, W = 2824, FLOOR = 500;
  function wideRect(y, h, fill) { return '<rect x="' + L + '" y="' + y + '" width="' + W + '" height="' + h + '" fill="' + fill + '"/>'; }
  function hills(y, amp, step, fill) {
    var d = 'M' + L + ',' + y, x = L, up = 1;
    while (x < L + W) { d += ' q' + step / 2 + ',' + (-amp * up) + ' ' + step + ',0'; x += step; up = up === 1 ? .55 : 1; }
    return '<path d="' + d + ' V1500 H' + L + ' Z" fill="' + fill + '"/>';
  }
  function scatter(n, y0, h, seed, r, fill) {
    var s = '<g fill="' + fill + '">', q = seed;
    for (var i = 0; i < n; i++) { q = (q * 16807) % 2147483647; var x = L + q % W; q = (q * 16807) % 2147483647; s += '<circle cx="' + x + '" cy="' + (y0 + q % h) + '" r="' + (r * (.6 + (q % 7) / 9)).toFixed(1) + '"/>'; }
    return s + '</g>';
  }
  function lantern(x, y, c) {
    return '<g transform="translate(' + x + ',' + y + ')"><circle r="46" fill="url(#glow)" opacity=".55"/><path d="M0,-26 V-17" stroke="#6b4423" stroke-width="3"/><ellipse rx="19" ry="21" ' + look(c) + '/><path d="M-8,-19 Q-15,0 -8,19 M8,-19 Q15,0 8,19" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.4"/><rect x="-8" y="-23" width="16" height="6" rx="3" fill="#ffd65c"/><rect x="-8" y="17" width="16" height="6" rx="3" fill="#ffd65c"/></g>';
  }
  function hall() {
    var s = wideRect(-900, 902, '#5b2f6e') + wideRect(0, FLOOR, 'url(#ballwall)');
    for (var i = -5; i < 10; i++) {
      var x = 60 + i * 226;
      s += '<path d="M' + x + ',450 V176 a70,70 0 0 1 140,0 V450 Z" fill="#1c2260" stroke="#ffd65c" stroke-width="7"/><g transform="translate(' + (x + 10) + ',116)">' + Art.stars(6, 120, 300, 3 + i) + '</g>' +
        '<path d="M' + (x - 14) + ',98 q-18,186 6,352 q34,-60 24,-352 Z M' + (x + 154) + ',98 q18,186 -6,352 q-34,-60 -24,-352 Z" fill="#c9413f" stroke="#8f2c2a" stroke-width="3"/>';
    }
    s += wideRect(FLOOR, 268, 'url(#ballfloor)') + wideRect(766, 700, '#b98a4e') + '<path d="M' + L + ',' + FLOOR + ' h' + W + '" stroke="#8a5a2b" stroke-width="6"/>';
    for (var j = -10; j < 22; j++) s += '<path d="M' + (j * 110) + ',' + FLOOR + ' l' + (j * 60 - 330) * 3 + ',' + (768 - FLOOR) * 3 + '" stroke="#a8773c" stroke-width="2" opacity=".45"/>';      // as far as the lower edge of an upright iPad
    [128, 512, 896].forEach(function (cx, k) { s += '<g transform="translate(' + cx + ',' + (k === 1 ? 62 : 84) + ')">' + Art.chandelier(true) + '</g>'; });
    return s;
  }
  function roses() {
    var s = wideRect(-900, 902, '#1c2260') + wideRect(0, 560, 'url(#sky-night)') + scatter(90, -500, 780, 77, 2, '#fff') + Art.moon(880, 96, 48) + hills(400, 70, 420, '#4f6fb0');
    // a clipped hedge with roses, and a rose arch in the middle
    s += '<g fill="#3f8f57" stroke="#2c6b3f" stroke-width="3">'; for (var i = 0; i < 26; i++) s += '<circle cx="' + (L + 40 + i * 110) + '" cy="438" r="62"/>';
    s += '</g>' + wideRect(438, 70, '#3f8f57');
    var pinks = ['#f78fb8', '#ee6a6a', '#fbf7ef', '#ffd65c'];
    for (var j = 0; j < 40; j++) s += bloom(L + 30 + j * 71, 416 + (j * 37) % 62, .95, pinks[j % 4]);
    s += wideRect(FLOOR, 1000, '#74bf86') + hills(506, 14, 220, '#74bf86');
    s += '<ellipse cx="512" cy="640" rx="640" ry="126" fill="#e9defb" stroke="#b9a9dc" stroke-width="5"/><ellipse cx="512" cy="640" rx="560" ry="104" fill="none" stroke="#cdbdea" stroke-width="4" stroke-dasharray="16 14"/>';
    var wire = [[-900, 26, -560, 150, -240, 40], [-240, 40, 130, 178, 512, 58], [512, 58, 894, 178, 1264, 40], [1264, 40, 1580, 150, 1924, 26]], cs = ['#f78fb8', '#ffd65c', '#86dcb4', '#6fb7f2'], n = 0;
    wire.forEach(function (w) { s += '<path d="M' + w[0] + ',' + w[1] + ' Q' + w[2] + ',' + w[3] + ' ' + w[4] + ',' + w[5] + '" fill="none" stroke="#6b4423" stroke-width="4"/>'; });
    wire.forEach(function (w) {
      [.14, .36, .64, .86].forEach(function (t) {
        var u = 1 - t; s += lantern(Math.round(u * u * w[0] + 2 * u * t * w[2] + t * t * w[4]), Math.round(u * u * w[1] + 2 * u * t * w[3] + t * t * w[5]) + 27, cs[n++ % 4]);
      });
    });
    return s;
  }
  function fir(x, y, k, lit) {
    var s = '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')"><rect x="-10" y="-24" width="20" height="28" fill="#7a5230" stroke="#4f3219" stroke-width="3"/>';
    [[0, 78, 86], [-54, 64, 78], [-104, 48, 72]].forEach(function (t) {
      s += '<path d="M' + -t[1] + ',' + (t[0] - 18) + ' L0,' + (t[0] - 18 - t[2]) + ' L' + t[1] + ',' + (t[0] - 18) + ' Q' + t[1] * .5 + ',' + (t[0] - 4) + ' 0,' + (t[0] - 14) + ' Q' + -t[1] * .5 + ',' + (t[0] - 4) + ' ' + -t[1] + ',' + (t[0] - 18) + ' Z" fill="#2f7f6b" stroke="#1d5a4b" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M' + -t[1] * .36 + ',' + (t[0] - 18 - t[2] * .62) + ' L0,' + (t[0] - 20 - t[2]) + ' L' + t[1] * .36 + ',' + (t[0] - 18 - t[2] * .62) + ' Q' + t[1] * .2 + ',' + (t[0] - t[2] * .62) + ' 0,' + (t[0] - 24 - t[2] * .6) + ' Q' + -t[1] * .2 + ',' + (t[0] - t[2] * .62) + ' ' + -t[1] * .36 + ',' + (t[0] - 18 - t[2] * .62) + ' Z" fill="#fff"/>';
    });
    if (lit) { var cs = ['#ffd65c', '#ee6a6a', '#6fb7f2', '#f78fb8']; [[-44, -24], [-14, -18], [18, -18], [46, -26], [-34, -76], [0, -70], [32, -78], [-18, -126], [16, -124]].forEach(function (b, i) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="7" fill="' + cs[i % 4] + '" stroke="#fff" stroke-width="2"/>'; }); s += star(0, -196, 1.5); }
    return s + '</g>';
  }
  function snow() {
    var s = wideRect(-900, 902, '#122a66') + wideRect(0, 560, 'url(#sky-snow)') + scatter(80, -500, 760, 41, 2, '#fff') +
      '<g fill="none" stroke-linecap="round" opacity=".34"><path d="M-900,90 Q-600,250 -300,150 Q100,10 480,130 T1300,90 T2000,70" stroke="#8ff2cf" stroke-width="44"/><path d="M-900,170 Q-600,320 -300,220 Q160,90 560,200 T1300,160 T2000,140" stroke="#c9a8ff" stroke-width="34"/></g>' +
      Art.moon(884, 92, 44) + hills(410, 90, 460, '#b9d8f4') + '<g opacity=".95">' + Art.palace(430, 246, .92) + '</g>' + hills(462, 46, 330, '#e4f2ff');
    s += wideRect(FLOOR, 1000, '#f4faff') + hills(508, 18, 260, '#f4faff') + '<ellipse cx="512" cy="642" rx="640" ry="124" fill="url(#ice)" stroke="#8fc3ec" stroke-width="5"/><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"><path d="M150,600 q60,-26 130,-32 M210,622 q40,-16 84,-20 M720,712 q90,-6 150,-32"/></g>';
    [[-420, 540, 1.1], [-190, 506, .9], [1200, 510, .95], [1440, 540, 1.1]].forEach(function (f) { s += fir(f[0], f[1], f[2], false); });
    s += fir(28, 520, 1.12, true) + fir(996, 520, 1.12, true);
    return s;
  }
  function puff(x, y, k, fill) { return '<g transform="translate(' + x + ',' + y + ') scale(' + k + ')" fill="' + fill + '"><circle cx="-54" r="34"/><circle cx="-12" cy="-22" r="46"/><circle cx="44" cy="-8" r="38"/><rect x="-86" y="0" width="168" height="34" rx="17"/></g>'; }
  function clouds() {
    var s = wideRect(-900, 902, '#7f7fe0') + wideRect(0, 620, 'url(#sky-cloud)');
    ['#ff8fa3', '#ffb56b', '#ffe27a', '#9be3b0', '#8cc8ff', '#c9a8ff'].forEach(function (c, i) { s += '<circle cx="512" cy="560" r="' + (474 - i * 25) + '" fill="none" stroke="' + c + '" stroke-width="26" opacity=".86"/>'; });
    [[-600, 60], [-380, 120], [-170, 40], [60, 128], [206, 54], [820, 58], [964, 132], [1190, 46], [1400, 120], [1640, 60]].forEach(function (p, i) { s += '<path d="M' + p[0] + ',-900 V' + (p[1] - 18) + '" stroke="#fff" stroke-width="2.6" opacity=".7"/>' + star(p[0], p[1], 1.7 + (i % 3) * .35); });
    s += puff(-420, 330, 1.5, '#fff') + puff(110, 300, 1.05, '#fff') + puff(930, 282, 1.15, '#fff') + puff(1400, 330, 1.5, '#fff');
    s += '<g fill="#ffe9f3">'; for (var i = 0; i < 24; i++) s += '<circle cx="' + (L + 40 + i * 122) + '" cy="' + (508 + (i % 3) * 10) + '" r="' + (62 + (i % 4) * 9) + '"/>'; s += '</g>';
    s += '<g fill="#fff">'; for (var j = 0; j < 24; j++) s += '<circle cx="' + (L - 20 + j * 124) + '" cy="' + (548 + (j % 2) * 12) + '" r="' + (64 + (j % 3) * 8) + '"/>'; s += '</g>' + wideRect(548, 900, '#fff');
    return s + '<ellipse cx="512" cy="654" rx="620" ry="104" fill="#ffe3f0" opacity=".75"/>';
  }
  var PLACES = [{ id: 'the ballroom', draw: hall, bits: 'spark' }, { id: 'the rose garden', draw: roses, bits: 'petal' }, { id: 'the snow', draw: snow, bits: 'snow' }, { id: 'the clouds', draw: clouds, bits: 'star' }];
  /* The little things that drift down while everyone dances. */
  function bit(kind, i) {
    if (kind === 'snow') return '<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M0,-10 V10 M-8.7,-5 L8.7,5 M-8.7,5 L8.7,-5"/></g>';
    if (kind === 'petal') return '<path d="M0,-9 C10,-8 10,6 0,10 C-8,4 -8,-6 0,-9 Z" fill="' + (i % 2 ? '#ffc1d8' : '#f78fb8') + '" stroke="#d96d98" stroke-width="1.4"/>';
    if (kind === 'star') return '<g transform="scale(.75)">' + Art.sticker('star') + '</g>';
    return '<circle r="' + (4 + i % 3) + '" fill="#ffe9a0" opacity=".9"/>';
  }

  /* A snowman in a top hat, in a 130 x 190 box. His head is its own group: it pops off when he is excited. */
  function snowman() {
    var o = 'fill="#fff" stroke="#8db6dd" stroke-width="3"';
    return '<g class="snowman"><ellipse class="shade" cx="65" cy="186" rx="54" ry="6" fill="#000" opacity=".15"/>' +
      '<path d="M24,118 L-2,92 M8,101 L4,86 M106,118 L132,92 M122,101 L126,86" fill="none" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="65" cy="134" r="49" ' + o + '/><circle cx="65" cy="122" r="4.6" fill="#3a3550"/><circle cx="65" cy="140" r="4.6" fill="#3a3550"/><circle cx="65" cy="158" r="4.6" fill="#3a3550"/>' +
      '<g class="sm-head"><circle cx="65" cy="66" r="32" ' + o + '/><circle cx="54" cy="60" r="4.4" fill="#3a3550"/><circle cx="76" cy="60" r="4.4" fill="#3a3550"/><path d="M64,66 L92,73 L64,77 Z" fill="#ff9a3c" stroke="#d1691a" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M48,80 Q62,92 78,84" fill="none" stroke="#3a3550" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 7"/><circle cx="46" cy="72" r="5" fill="#ff9fb3" opacity=".6"/>' +
      '<path d="M41,38 V6 H89 V38 Z" fill="#3d4f9c" stroke="#26336b" stroke-width="3" stroke-linejoin="round"/><path d="M41,30 H89" stroke="#ee6a6a" stroke-width="9"/><path d="M28,39 H102" stroke="#26336b" stroke-width="9" stroke-linecap="round"/></g>' +
      '<path d="M38,92 Q65,110 92,92 L94,104 Q65,122 36,104 Z M80,104 l16,-2 6,32 -16,4 Z" fill="#ee6a6a" stroke="#a82a2a" stroke-width="2.6" stroke-linejoin="round"/></g>';
  }
  /* Murphy's dressing room: a big gold mirror, a rug and a striped wall. */
  function dressingRoom() {
    var s = wideRect(-900, 1502, '#e6ddfb');
    for (var i = 0; i < 48; i++) s += '<rect x="' + (L + i * 60) + '" y="-900" width="30" height="1500" fill="#dacdf6"/>';
    s += wideRect(590, 12, '#fffdf4') + wideRect(600, 168, 'url(#wood)') + wideRect(766, 700, '#a87443') + '<path d="M' + L + ',600 h' + W + '" stroke="#8a5a2b" stroke-width="5"/>';
    s += '<ellipse cx="245" cy="356" rx="196" ry="256" fill="#ffd65c" stroke="#c98a12" stroke-width="5"/><ellipse cx="245" cy="356" rx="174" ry="234" fill="#d6ecff" stroke="#c98a12" stroke-width="4"/><path d="M130,300 L250,150 M150,372 L330,152" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".6"/>' +
      '<g transform="translate(245,98) scale(2.1)">' + Art.sticker('crown') + '</g>' +
      '<ellipse cx="245" cy="640" rx="224" ry="40" fill="#f78fb8" stroke="#c94f86" stroke-width="4"/><ellipse cx="245" cy="640" rx="196" ry="29" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 14" stroke-linecap="round"/>';
    return s;
  }

  // ---------- two new spots on the kingdom map ----------
  /* Murphy's open clothes trunk in a 120 x 110 box. */
  function trunk() {
    return '<ellipse cx="60" cy="106" rx="58" ry="7" fill="#000" opacity=".15"/>' +
      '<path d="M10,54 Q8,10 34,8 H86 Q112,10 110,54 Z" fill="#a5683a" stroke="#6b4423" stroke-width="4" stroke-linejoin="round"/><path d="M22,52 Q20,20 38,18 H82 Q100,20 98,52 Z" fill="#ffd9e6"/>' +
      '<g transform="translate(16,20) scale(.42)">' + WEAR.hat[4].draw('#3d4f9c') + '</g><g transform="translate(40,44) scale(1.1)">' + Art.sticker('flower') + '</g><path d="M66,58 q8,-26 26,-18 q10,8 2,22 Z" fill="#86dcb4" stroke="#3f8f57" stroke-width="2.6"/>' +
      '<path d="M4,54 H116 L110,104 H10 Z" fill="#c07f49" stroke="#6b4423" stroke-width="4" stroke-linejoin="round"/><path d="M4,54 H116" stroke="#ffd65c" stroke-width="7" stroke-linecap="round"/><path d="M28,58 L30,102 M92,58 L90,102" stroke="#6b4423" stroke-width="4"/>' +
      '<path d="M18,56 q6,34 20,38 q10,-10 2,-38 Z" fill="#ee6a6a" stroke="#a82a2a" stroke-width="2.6"/><rect x="52" y="60" width="16" height="16" rx="4" fill="#ffd65c" stroke="#c98a12" stroke-width="2.4"/>';
  }
  /* Grace's pavilion in a 230 x 230 box. The roof takes the colour of the place she last chose. */
  function pavilion(place) {
    var roof = ['#d9716a', '#f78fb8', '#6fb7f2', '#b592ec'][place || 0], dark = shade(roof, .66), s = '';
    s += '<circle class="glow-pulse" cx="115" cy="130" r="128" fill="url(#glow)" opacity=".5" pointer-events="none"/><ellipse cx="115" cy="222" rx="112" ry="9" fill="#000" opacity=".15"/>' +
      '<path d="M24,94 H206 V210 H24 Z" fill="#fff6c9" opacity=".75"/>' +
      '<g fill="#fffdf4" stroke="#b9a9dc" stroke-width="3"><rect x="18" y="88" width="16" height="122" rx="5"/><rect x="196" y="88" width="16" height="122" rx="5"/><rect x="2" y="206" width="226" height="16" rx="6"/></g>' +
      '<path d="M0,94 Q30,44 115,14 Q200,44 230,94 Z" fill="' + roof + '" stroke="' + dark + '" stroke-width="4" stroke-linejoin="round"/><path d="M58,94 Q72,44 115,14 Q158,44 172,94 Z" fill="#fffdf4" stroke="' + dark + '" stroke-width="3"/><path d="M96,94 Q100,44 115,14 Q130,44 134,94 Z" fill="' + roof + '" stroke="' + dark + '" stroke-width="3"/>' +
      '<path d="M0,94 q14.4,22 28.8,0 q14.4,22 28.8,0 q14.4,22 28.8,0 q14.4,22 28.8,0 q14.4,22 28.8,0 q14.4,22 28.8,0 q14.4,22 28.8,0 q14.4,22 28.4,0 Z" fill="#ffd65c" stroke="#c98a12" stroke-width="3" stroke-linejoin="round"/>' +
      star(115, 8, 1.3);
    [[-6, 120, '#f78fb8'], [12, 104, '#6fb7f2'], [222, 116, '#86dcb4'], [240, 102, '#ffd65c']].forEach(function (b) { s += '<path d="M' + b[0] + ',' + (b[1] + 18) + ' Q' + (b[0] < 100 ? 22 : 208) + ',168 ' + (b[0] < 100 ? 26 : 204) + ',196" fill="none" stroke="#fff" stroke-width="2.4"/><ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="15" ry="18" ' + look(b[2]) + '/>'; });
    return s;
  }

  Art.WEAR = WEAR; Art.SLOTS = SLOTS; Art.dressed = dressed; Art.wearIcon = wearIcon; Art.riding = riding; Art.pieceColor = pieceColor; Art.shade = shade;
  Art.cake = cake; Art.TIERS = TIERS; Art.PLACES = PLACES; Art.bit = bit; Art.trunk = trunk; Art.pavilion = pavilion; Art.bow = bow; Art.snowman = snowman; Art.dressingRoom = dressingRoom;
})();

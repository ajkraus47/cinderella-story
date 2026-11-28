/* Chapter 2: the gown. Tap a colour then a part of the gown (or drag the colour onto it); add sparkles;
   choose a skirt; twirl. Gus has three optional picture wishes. Each one she grants gives her a new sparkle. */
(function () {
  'use strict';
  var BASE_STICKERS = ['star', 'heart', 'flower', 'butterfly', 'bow'];
  var WISHES = [
    { part: 'skirt', color: '#f78fb8', unlock: 'crown', view: '0 190 300 280' },
    { part: 'sash', color: '#ffd65c', unlock: 'rose', view: '95 170 120 90' },
    { part: 'sleeves', color: '#b592ec', unlock: 'moon', view: '60 110 180 90' }
  ];
  var CX = 50, CY = 100, CK = 1.3;   // where Cinderella stands in the scene
  var GREY = '#e3e0ee';
  var S = Store.s, st = null;

  function $(sel) { return App.scene.querySelector(sel); }
  function snap() { return JSON.stringify(S.gown); }
  function unlocked() { return BASE_STICKERS.concat(WISHES.slice(0, S.c2.wishes).map(function (w) { return w.unlock; })); }
  function mini(gown) { return '<svg viewBox="0 0 300 470">' + Art.cinderella(gown) + '</svg>'; }
  function bounce(el) { if (!el) return; el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); }
  function isPlain() { return Store.sameGown(S.gown, Store.plainGown()); }
  function closetMatch() { for (var i = 0; i < S.closet.length; i++) if (Store.sameGown(S.closet[i], S.gown)) return i; return -1; }

  function enter() {
    st = { tool: { type: 'color', value: Art.PALETTE[0].hex }, undo: [], painted: false, wishSaid: false, twirling: false, wishBusy: false, drag: null, twirled: false };
    var html = App.svg(Art.attic() +
      '<g id="c2-spin"><g id="c2-cind" transform="translate(' + CX + ',' + CY + ') scale(' + CK + ')"></g></g>') +
      '<div id="c2-panel">' +
      '<div id="c2-shapes" class="row"></div><button id="c2-wish" class="wish" aria-label="Gus has a wish"></button>' +
      '<div id="c2-colors" class="grid"></div>' +
      '<div id="c2-side"><button id="c2-undo" class="tool-btn" aria-label="Undo"><svg viewBox="0 0 60 60"><path d="M22,14 L10,26 L22,38 M10,26 H36 a12,12 0 0 1 0,24 H24" fill="none" stroke="#4a3f6b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button id="c2-help" class="tool-btn" aria-label="Show me what to do"><svg viewBox="-4 -2 68 74"><path d="M24,66 C10,60 6,46 12,38 L20,42 L20,10 a6,6 0 0 1 12,0 L32,30 L44,33 a8,8 0 0 1 6,9 L46,60 Q36,70 24,66 Z" fill="#fff" stroke="#4a3f6b" stroke-width="4" stroke-linejoin="round"/></svg></button></div>' +
      '<div id="c2-stickers" class="row"></div>' +
      '<div id="c2-closet" class="row"></div>' +
      '<button id="c2-twirl" class="gold-round twirl" aria-label="Twirl"><svg viewBox="-24 -24 48 48"><path d="M-17,-8 A19,19 0 0 1 15,-11" fill="none" stroke="#4a2f00" stroke-width="3.2" stroke-linecap="round"/><path d="M17,-17 L16,-9 L8,-11" fill="none" stroke="#4a2f00" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M17,8 A19,19 0 0 1 -15,11" fill="none" stroke="#4a2f00" stroke-width="3.2" stroke-linecap="round"/><path d="M-17,17 L-16,9 L-8,11" fill="none" stroke="#4a2f00" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g transform="scale(.95)">' + Art.sticker('star') + '</g></svg></button>' +
      '</div>' +
      '<button id="c2-next" class="gold-round" hidden aria-label="Go on"><svg viewBox="0 0 100 100"><path d="M30,50 H66 M52,34 L68,50 L52,66" fill="none" stroke="#4a2f00" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    App.show('c2', html);
    drawGown(); drawShapes(); drawColors(); drawStickers(); drawCloset(); drawWish();
    $('#c2-cind').addEventListener('click', tapGown);
    $('#c2-undo').onclick = undo;
    $('#c2-help').onclick = help;
    $('#c2-twirl').onclick = twirl;
    $('#c2-wish').onclick = function () { if (S.c2.wishes < WISHES.length) announceWish(); else { Voice.sfx('pop'); bounce(this); } };
    App.later(function () { Voice.say('c2_start'); }, 500);
    App.later(checkWish, 1800);
    App.idle(nudge, 20000, 40000);
  }

  function drawGown() { $('#c2-cind').innerHTML = Art.cinderella(S.gown, { pads: true }); $('#c2-undo').disabled = !st.undo.length; }
  function drawShapes() {
    var fill = S.gown.colors.skirt || '#cfe6ff', over = S.gown.colors.over || '#9cc9f5';
    $('#c2-shapes').innerHTML = Art.SHAPES.map(function (sh, i) {
      return '<button class="shape' + (S.gown.shape === i ? ' on' : '') + '" data-shape="' + i + '" aria-label="Skirt ' + (i + 1) + '"><svg viewBox="10 200 290 260"><path d="' + sh.skirt + '" fill="' + fill + '" stroke="#4a3f6b" stroke-width="7" stroke-linejoin="round"/>' + sh.over.map(function (d) { return '<path d="' + d + '" fill="' + over + '" stroke="#4a3f6b" stroke-width="5"/>'; }).join('') + '</svg></button>';
    }).join('');
    $('#c2-shapes').querySelectorAll('.shape').forEach(function (b) {
      b.onclick = function () { var i = Number(b.dataset.shape); if (i === S.gown.shape) return; change(function () { S.gown.shape = i; }); Voice.sfx('magic'); drawWish(); };
    });
  }
  /* Marks the chosen colour or sparkle without rebuilding the buttons (a finger may still be on one). */
  function markTool() {
    App.scene.querySelectorAll('.swatch').forEach(function (b) { b.classList.toggle('on', st.tool.type === 'color' && st.tool.value === b.dataset.hex); });
    App.scene.querySelectorAll('.stick').forEach(function (b) { b.classList.toggle('on', st.tool.type === 'sticker' && st.tool.value === b.dataset.t); });
  }
  function drawColors() {
    $('#c2-colors').innerHTML = Art.PALETTE.map(function (c) {
      return '<button class="swatch" data-hex="' + c.hex + '" style="background:' + c.hex + '" aria-label="' + c.id + '"></button>';
    }).join('');
    $('#c2-colors').querySelectorAll('.swatch').forEach(function (b) {
      // chosen as soon as the finger lands, so she can also drag the colour onto the gown
      b.addEventListener('pointerdown', function () { st.tool = { type: 'color', value: b.dataset.hex }; st.drag = b.dataset.hex; Voice.sfx('pop'); markTool(); });
      b.onclick = function () { st.tool = { type: 'color', value: b.dataset.hex }; markTool(); };
    });
    markTool();
  }
  function drawStickers() {
    $('#c2-stickers').innerHTML = unlocked().map(function (t) {
      return '<button class="stick" data-t="' + t + '" aria-label="' + t + ' sparkle"><svg viewBox="-17 -17 34 34">' + Art.sticker(t) + '</svg></button>';
    }).join('');
    $('#c2-stickers').querySelectorAll('.stick').forEach(function (b) {
      b.onclick = function () { st.tool = { type: 'sticker', value: b.dataset.t }; Voice.sfx('pop'); markTool(); };
    });
    markTool();
  }
  function drawCloset() {
    var h = '';
    for (var i = 0; i < Store.CLOSET_MAX; i++) {
      var g = S.closet[i];
      h += g ? '<button class="hanger full' + (S.closetAt === i ? ' on' : '') + '" data-i="' + i + '" aria-label="Wear saved gown ' + (i + 1) + '">' + mini(g) + '</button>'
             : '<span class="hanger" aria-hidden="true"><svg viewBox="0 0 60 60"><path d="M30,16 a6,6 0 1 1 6,6 q-6,2 -6,8 L8,44 h44 L30,30" fill="none" stroke="#cdbbe8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    }
    $('#c2-closet').innerHTML = h;
    $('#c2-closet').querySelectorAll('button.hanger').forEach(function (b) {
      b.onclick = function () { var i = Number(b.dataset.i); change(function () { S.gown = Store.cleanGown(S.closet[i]); }); Voice.sfx('magic'); drawWish(); };
    });
  }
  /* Gus's wish card: a close-up of the one part he wants, in the colour he wants; everything else is grey. */
  function drawWish() {
    var el = $('#c2-wish'), w = WISHES[S.c2.wishes];
    if (!w) { el.classList.add('happy'); el.innerHTML = '<svg viewBox="0 0 200 110"><g transform="translate(20,12)">' + Art.mouse('jaq') + '</g><g transform="translate(100,12)">' + Art.mouse('gus') + '</g><g transform="translate(100,22) scale(1.2)">' + Art.sticker('heart') + '</g></svg>'; return; }
    var colors = {}; Art.PARTS.forEach(function (p) { colors[p] = GREY; }); colors[w.part] = w.color;
    el.innerHTML = '<svg viewBox="0 0 200 110"><g transform="translate(0,16) scale(.95)">' + Art.mouse('gus') + '</g>' +
      '<circle cx="78" cy="78" r="5" fill="#fff"/><circle cx="88" cy="62" r="11" fill="' + w.color + '" stroke="#fff" stroke-width="3"/>' +
      '<rect x="102" y="4" width="94" height="102" rx="18" fill="#fff" stroke="#e0a72a" stroke-width="3"/>' +
      '<svg x="107" y="9" width="84" height="92" viewBox="' + w.view + '">' + Art.cinderella({ shape: S.gown.shape, colors: colors, stickers: [] }) + '</svg></svg>';
  }
  function swatchXY(hex) {
    var i = Art.PALETTE.map(function (c) { return c.hex; }).indexOf(hex);
    return { x: 474 + (i % 4) * 102 + 43, y: 232 + Math.floor(i / 4) * 100 + 43 };
  }
  /* Says the wish and shows it three ways: the card hops, the wanted part of the real gown shimmers, a hand points at the colour. */
  function announceWish() {
    var w = WISHES[S.c2.wishes]; if (!w) return;
    Voice.say('c2_wish'); bounce($('#c2-wish'));
    App.scene.querySelectorAll('#c2-cind .part:not(.pad)[data-part="' + w.part + '"]').forEach(function (p) { p.classList.add('want'); });
    bounce($('.swatch[data-hex="' + w.color + '"]'));
    var xy = swatchXY(w.color); App.point(xy.x, xy.y, 3200);
    App.later(function () { App.scene.querySelectorAll('#c2-cind .part.want').forEach(function (p) { p.classList.remove('want'); }); }, 4200);
  }
  /* Runs after every change, so a wish that is already true is granted straight away instead of being missed. */
  function checkWish() {
    var w = WISHES[S.c2.wishes];
    if (!st || st.wishBusy || !w || S.gown.colors[w.part] !== w.color) return false;
    st.wishBusy = true; S.c2.wishes++; Store.save();
    App.later(function () {
      Voice.sfx('found'); Voice.say('c2_wish_done'); App.sparkle(880, 150, 18);
      drawWish(); drawStickers(); bounce($('#c2-stickers'));
    }, 400);
    App.later(function () { st.wishBusy = false; checkWish(); }, 2400);
    return true;
  }

  function change(fn) {
    st.undo.push(snap()); if (st.undo.length > 40) st.undo.shift();
    fn(); S.closetAt = closetMatch(); Store.save();
    drawGown(); drawShapes(); drawCloset(); checkWish();
  }
  function undo() {
    var prev = st.undo.pop(); if (!prev) return;
    S.gown = Store.cleanGown(JSON.parse(prev)); S.closetAt = closetMatch(); Store.save(); Voice.sfx('pop');
    drawGown(); drawShapes(); drawCloset(); drawWish(); checkWish();
  }
  /* Where on Cinderella a tap landed, worked out from the picture's own box (reliable when the stage is scaled). */
  function localPoint(x, y) {
    var r = document.getElementById('stage').getBoundingClientRect();   // the stage is always the 1024 x 768 core, however wide the picture is drawn
    return { x: ((x - r.left) * 1024 / r.width - CX) / CK, y: ((y - r.top) * 768 / r.height - CY) / CK };
  }
  function partAt(x, y) {
    var els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
    for (var i = 0; i < els.length; i++) { var p = els[i] && els[i].closest && els[i].closest('#c2-cind .part'); if (p) return p.dataset.part; }
    return null;
  }
  function paint(name, hex) {
    var now = S.gown.colors[name] || Art.PLAIN;
    if (now === hex) { Voice.sfx('paint'); checkWish(); return; }
    change(function () { S.gown.colors = Object.assign({}, S.gown.colors); if (hex === Art.PLAIN) delete S.gown.colors[name]; else S.gown.colors[name] = hex; });
    Voice.sfx('paint'); afterPaint();
  }
  function tapGown(evt) {
    if (st.twirling) return;
    if (st.tool.type === 'color') { var name = partAt(evt.clientX, evt.clientY); if (name) paint(name, st.tool.value); return; }
    var stk = evt.target.closest('.sticker');
    if (stk) { var i = Number(stk.dataset.i); change(function () { S.gown.stickers = S.gown.stickers.filter(function (_, j) { return j !== i; }); }); Voice.sfx('pop'); return; }
    if (!evt.target.closest('.part')) return;
    if (S.gown.stickers.length >= 40) { Voice.sfx('nope'); bounce($('#c2-stickers')); return; }
    var p = localPoint(evt.clientX, evt.clientY);
    change(function () { S.gown.stickers = S.gown.stickers.concat([{ t: st.tool.value, x: Math.round(p.x), y: Math.round(p.y) }]); });
    Voice.sfx('pop');
  }
  /* Dragging a colour from its pot and letting go on the gown paints that part. */
  document.addEventListener('pointerup', function (evt) {
    if (!st || !st.drag || !document.getElementById('c2-cind')) { if (st) st.drag = null; return; }
    var hex = st.drag; st.drag = null;
    if (st.twirling) return;
    var name = partAt(evt.clientX, evt.clientY); if (name) paint(name, hex);
  });
  document.addEventListener('pointercancel', function () { if (st) st.drag = null; });

  function afterPaint() {
    if (st.painted) return;
    st.painted = true;
    var at = S.c2.wishes;
    if (WISHES[at] && !st.wishSaid) App.later(function tell() {
      if (st.wishSaid || st.wishBusy || S.c2.wishes !== at || !WISHES[S.c2.wishes]) return;
      if (Voice.busy() || st.twirling) { App.later(tell, 1500); return; }   // never talk over praise or a twirl
      st.wishSaid = true; announceWish();
    }, 2600);
  }
  function nextShowing() { var n = document.getElementById('c2-next'); return n && !n.hidden; }
  function help() {
    if (nextShowing() && st.twirled) { App.point(816, 610, 2600); return; }
    if (isPlain()) { Voice.say('c2_start'); App.point(520, 300, 1600); App.later(function () { App.point(240, 520, 1800); }, 1700); }
    else if (!S.gown.stickers.length) { Voice.say('c2_stickers'); App.point(500, 480, 1600); App.later(function () { App.point(240, 520, 1800); }, 1700); }
    else { Voice.say('c2_twirl_hint'); App.point(936, 640, 2600); }
  }
  /* After a quiet while: show the way on if it is open, otherwise the next thing she has not tried. */
  function nudge() {
    if (!st || st.twirling) return;
    if (nextShowing()) { App.point(816, 610, 3000); return; }
    if (isPlain()) { App.point(520, 300, 1600); App.later(function () { App.point(240, 520, 1800); }, 1700); }   // wordless: a colour, then the gown
    else if (!st.twirled) bounce($('#c2-twirl'));
  }
  function saveToCloset() {
    if (isPlain()) return false;
    var at = closetMatch();
    if (at >= 0) { S.closetAt = at; return false; }
    if (S.closet.length >= Store.CLOSET_MAX) S.closet.shift();   // closet full: the oldest gown makes room
    S.closet.push(Store.cleanGown(S.gown)); S.closetAt = S.closet.length - 1;
    return true;
  }
  function twirl() {
    if (st.twirling) return;
    if (isPlain()) { help(); return; }
    st.twirling = true; st.twirled = true;
    var sp = $('#c2-spin'); sp.classList.remove('spin'); void sp.getBoundingClientRect(); sp.classList.add('spin');
    Voice.sfx('twirl'); App.sparkle(245, 420, 30);
    var saved = saveToCloset(), tell = saved && !S.c2.savedSaid;
    if (tell) S.c2.savedSaid = true;
    Store.save(); drawCloset();
    Voice.say('c2_twirl', function () { if (tell) { Voice.say('c2_saved'); bounce($('#c2-closet')); } });
    App.later(function () {
      st.twirling = false;
      if (S.c2.done === 0) {
        var n = $('#c2-next'); n.hidden = false; $('#c2-twirl').classList.add('calm');
        n.onclick = function () { S.c2.done = 1; Store.save(); Voice.sfx('pop'); App.story('c2_surprise', function () { App.home('c2'); }); };
      }
    }, 1800);
  }

  window.Ch2 = { enter: enter, WISHES: WISHES };
})();

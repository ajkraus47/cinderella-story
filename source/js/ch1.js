/* Chapter 1: morning at the chateau. Find the ribbon, thread and pincushion in the kitchen.
   Three rounds with different hiding places. Murphy gives a hint when he is tapped, and on his own if nothing is tapped for a while. */
(function () {
  'use strict';
  var W = '#8a5a2b';
  var ITEMS = ['ribbon', 'thread', 'pins'];
  var FOUND_LINE = { ribbon: 'c1_found_ribbon', thread: 'c1_found_thread', pins: 'c1_found_pins' };
  /* x,y = where the surprise pops up; cx,cy = where a tell pokes out; hit = the tap area (Murphy's paw prints lead to its middle). */
  var SPOTS = {
    pot: { x: 440, y: 286, cx: 458, cy: 314, hit: [396, 250, 90, 110],
      art: '<path d="M412,312 h56 l-8,44 h-40 Z" fill="#d9774a" stroke="#9c4a26" stroke-width="3"/><rect x="406" y="304" width="68" height="12" rx="4" fill="#e58a5c" stroke="#9c4a26" stroke-width="3"/>' +
           '<g class="lid lift"><path d="M440,306 V268 M440,300 q-16,-10 -20,-28 M440,300 q16,-10 20,-30" fill="none" stroke="#3f8f57" stroke-width="5" stroke-linecap="round"/><circle cx="440" cy="262" r="11" fill="#f78fb8" stroke="#c94f86" stroke-width="2"/><circle cx="418" cy="268" r="9" fill="#ffd65c" stroke="#c98a12" stroke-width="2"/><circle cx="462" cy="266" r="9" fill="#b592ec" stroke="#7a56c9" stroke-width="2"/></g>' },
    teapot: { x: 520, y: 356, cx: 546, cy: 386, hit: [462, 372, 120, 80],
      art: '<path d="M560,410 q34,-20 30,-4 q-10,10 -26,24 Z" fill="#fff" stroke="#6f8fd6" stroke-width="3"/><path d="M482,402 q-28,10 -6,34" fill="none" stroke="#6f8fd6" stroke-width="7" stroke-linecap="round"/>' +
           '<ellipse cx="520" cy="418" rx="44" ry="30" fill="#fff" stroke="#6f8fd6" stroke-width="3"/><path d="M490,418 q30,14 60,0" fill="none" stroke="#f78fb8" stroke-width="4"/>' +
           '<g class="lid lift"><ellipse cx="520" cy="390" rx="26" ry="8" fill="#dfe9ff" stroke="#6f8fd6" stroke-width="3"/><circle cx="520" cy="380" r="6" fill="#f78fb8" stroke="#c94f86" stroke-width="2"/></g>' },
    jar: { x: 850, y: 104, cx: 874, cy: 140, hit: [800, 118, 100, 92],
      art: '<rect x="818" y="140" width="64" height="66" rx="14" fill="#ffe9c2" stroke="' + W + '" stroke-width="3"/><circle cx="850" cy="176" r="15" fill="#e2a55c" stroke="#9c6628" stroke-width="2"/><circle cx="845" cy="172" r="2.4" fill="#7a4a1c"/><circle cx="855" cy="180" r="2.4" fill="#7a4a1c"/>' +
           '<g class="lid lift"><rect x="812" y="128" width="76" height="14" rx="6" fill="#d9716a" stroke="#a5453f" stroke-width="3"/><circle cx="850" cy="124" r="7" fill="#d9716a" stroke="#a5453f" stroke-width="3"/></g>' },
    cupboard: { x: 860, y: 404, cx: 858, cy: 470, hit: [760, 330, 200, 210],
      art: '<rect x="760" y="330" width="200" height="212" rx="8" fill="#5a3b22" stroke="' + W + '" stroke-width="4"/><path d="M768,440 h184" stroke="#3d2714" stroke-width="5"/>' +
           '<rect x="862" y="336" width="92" height="200" rx="4" fill="#c7935c" stroke="' + W + '" stroke-width="3"/><circle cx="874" cy="440" r="6" fill="#ffd65c" stroke="#c98a12" stroke-width="2"/>' +
           '<g class="lid door"><rect x="766" y="336" width="92" height="200" rx="4" fill="#c7935c" stroke="' + W + '" stroke-width="3"/><rect x="780" y="352" width="64" height="168" rx="4" fill="none" stroke="#a87443" stroke-width="3"/><circle cx="846" cy="440" r="6" fill="#ffd65c" stroke="#c98a12" stroke-width="2"/></g>' +
           '<rect x="752" y="318" width="216" height="16" rx="5" fill="#b98652" stroke="' + W + '" stroke-width="3"/>' },
    basket: { x: 250, y: 556, cx: 292, cy: 594, hit: [186, 574, 128, 86],
      art: '<path d="M194,596 h112 l-10,58 h-92 Z" fill="#dcae6a" stroke="#9c6f2e" stroke-width="3"/><path d="M200,612 h100 M203,628 h94 M206,642 h88" stroke="#9c6f2e" stroke-width="2.5" opacity=".7"/>' +
           '<g class="lid tip"><path d="M188,598 q62,-34 124,0 q-62,12 -124,0 Z" fill="#bfe3f7" stroke="#7fb5d6" stroke-width="3"/><path d="M214,588 q36,-12 72,0" fill="none" stroke="#fff" stroke-width="3"/></g>' },
    boot: { x: 716, y: 596, cx: 712, cy: 632, hit: [672, 624, 110, 100],
      art: '<g class="lid tilt"><path d="M690,632 h44 v52 q40,2 46,24 v10 h-90 Z" fill="#7a4a2a" stroke="#4a2a14" stroke-width="3" stroke-linejoin="round"/><path d="M690,650 h44" stroke="#4a2a14" stroke-width="3"/><rect x="686" y="716" width="96" height="8" rx="3" fill="#3a2010"/></g>' },
    cauldron: { x: 150, y: 398, cx: 178, cy: 432, hit: [96, 420, 108, 96],
      art: '<path d="M150,330 V432" stroke="#2c2c34" stroke-width="5"/><path d="M108,452 a42,44 0 0 0 84,0 Z" fill="#3b3b46" stroke="#1d1d24" stroke-width="3"/><rect x="100" y="440" width="100" height="14" rx="6" fill="#4b4b58" stroke="#1d1d24" stroke-width="3"/>' +
           '<g class="lid lift"><path d="M112,440 q38,-26 76,0 Z" fill="#5a5a68" stroke="#1d1d24" stroke-width="3"/><circle cx="150" cy="422" r="6" fill="#8d8d9a" stroke="#1d1d24" stroke-width="2"/></g>' },
    rug: { x: 602, y: 640, cx: 646, cy: 700, hit: [396, 662, 250, 68],
      art: '<g class="lid slide"><ellipse cx="520" cy="696" rx="128" ry="32" fill="#7fb5d6" stroke="#4d86a8" stroke-width="3"/><ellipse cx="520" cy="696" rx="96" ry="21" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 10"/><ellipse cx="520" cy="696" rx="52" ry="10" fill="#f78fb8" opacity=".8"/></g>' },
    cushion: { x: 884, y: 636, cx: 954, cy: 704, hit: [800, 610, 170, 120],
      art: '<g class="lid lift"><rect x="800" y="684" width="168" height="44" rx="20" fill="#9a6fd6" stroke="#6a45a8" stroke-width="3"/><path d="M800,706 h-10 M968,706 h10" stroke="#ffd65c" stroke-width="6" stroke-linecap="round"/><path d="M820,694 q64,12 128,0" fill="none" stroke="#c9a8ff" stroke-width="3"/></g>' }
  };
  /* tells: which hidden things show a bit poking out. */
  var ROUNDS = [
    { items: { ribbon: 'pot', thread: 'basket', pins: 'cushion' }, decoys: { jar: 'gus', boot: 'frog' }, tells: ['ribbon', 'thread', 'pins', 'gus'] },
    { items: { ribbon: 'cupboard', thread: 'teapot', pins: 'rug' }, decoys: { cushion: 'gus', boot: 'frog' }, tells: ['ribbon', 'pins', 'frog'] },
    { items: { ribbon: 'boot', thread: 'cushion', pins: 'jar' }, decoys: { basket: 'gus', rug: 'frog' }, tells: ['ribbon', 'thread', 'gus'] }
  ];
  var st = null;

  function tween(el, a, b, ms, done) {
    var t0 = performance.now();
    function f(now) {
      var k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      el.setAttribute('transform', 'translate(' + (a.x + (b.x - a.x) * e).toFixed(1) + ',' + (a.y + (b.y - a.y) * e).toFixed(1) + ') scale(' + (a.s + (b.s - a.s) * e).toFixed(3) + ')');
      if (!el.isConnected) return;
      if (k < 1) requestAnimationFrame(f); else if (done) done();
    }
    requestAnimationFrame(f);
  }
  function $(sel) { return App.scene.querySelector(sel); }
  function what(spot) {
    var r = st.round, k;
    for (k in r.items) if (r.items[k] === spot) return { type: 'item', kind: k };
    if (r.decoys[spot]) return { type: 'decoy', kind: r.decoys[spot] };
    return { type: 'empty' };
  }

  function enter() {
    if (Store.s.c1.done === 0) App.story('c1_story', begin); else begin();
  }
  function begin() {
    var round = ROUNDS[Store.s.c1.round % ROUNDS.length];
    st = { alive: true, round: round, found: {}, turn: App.turns(), flying: 0, lucifer: true, murphyAt: { x: 30, y: 594, s: .78 }, catTaps: 0, done: false, hinting: false, hintSpot: null, first: false };
    var s = Art.kitchen(), id, sp, w;
    for (id in SPOTS) { sp = SPOTS[id]; s += '<g class="spot" data-spot="' + id + '">' + sp.art + '<rect class="hit" x="' + sp.hit[0] + '" y="' + sp.hit[1] + '" width="' + sp.hit[2] + '" height="' + sp.hit[3] + '" fill="transparent"/></g>'; }
    for (id in SPOTS) { w = what(id); if (w.type !== 'empty' && round.tells.indexOf(w.kind) >= 0) s += '<g class="tell" data-for="' + id + '" transform="translate(' + SPOTS[id].cx + ',' + SPOTS[id].cy + ')"><g class="tell-in">' + Art.tell(w.kind) + '</g></g>'; }
    s += '<g id="hint-layer"></g>';
    s += '<g id="yarn" class="toy" transform="translate(345,726) scale(1)"><g class="yarn-in"><circle r="42" fill="transparent"/><circle class="yarn-glow" r="36" fill="#fff6a0" opacity="0"/><circle r="24" fill="#f78fb8" stroke="#c94f86" stroke-width="3"/><path d="M-18,-8 q18,-14 36,0 M-22,4 q22,-12 44,2 M-14,16 q14,-10 30,0" fill="none" stroke="#c94f86" stroke-width="2.5"/><path d="M20,12 q20,10 30,-4" fill="none" stroke="#f78fb8" stroke-width="4" stroke-linecap="round"/></g></g>';
    s += '<g id="lucifer" transform="translate(806,614) scale(1)"><g class="cat-body">' + Art.lucifer() + '</g><text class="zzz" x="20" y="-6">z</text><text class="zzz z2" x="38" y="-24">z</text></g>';
    s += '<g id="murphy" class="toy" transform="translate(30,594) scale(.78)"><g class="trick">' + Art.murphy(App.collar()) + '</g></g>';
    s += '<g id="tray"><rect x="382" y="10" width="260" height="84" rx="26" fill="#fffbe6" stroke="#e0a72a" stroke-width="4" opacity=".96"/>';
    ITEMS.forEach(function (k, i) { s += '<g class="slot" data-slot="' + k + '" transform="translate(' + (410 + i * 80) + ',20) scale(1.05)">' + Art.item(k) + '</g>'; });
    s += '</g><g id="reveal" transform="translate(0,0) scale(1)"></g>';
    App.show('c1', App.svg(s) + '<div id="treats" hidden></div><button id="c1-next" class="gold-round" hidden aria-label="Go on"><svg viewBox="0 0 100 100"><path d="M30,50 H66 M52,34 L68,50 L52,66" fill="none" stroke="#4a2f00" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></button>');
    st.alive = true;
    // she left in the middle last time: what she had found is still on the tray
    Store.s.c1.have.forEach(function (k) { st.found[k] = true; onTray(k); var t = $('.tell[data-for="' + round.items[k] + '"]'); if (t) t.remove(); });
    if (allFound()) App.later(finish, 700);
    App.scene.querySelectorAll('.spot').forEach(function (g) { g.addEventListener('click', function () { tapSpot(g.dataset.spot); }); });
    $('#lucifer').addEventListener('click', tapLucifer);
    $('#yarn').addEventListener('click', tapYarn);
    // she may also carry the yarn to the cat: it rolls on from wherever she lets it go
    App.slide($('#yarn'), 110, function () { return st.lucifer && !st.done ? '<svg viewBox="-46 -46 92 92">' + $('#yarn .yarn-in').innerHTML + '</svg>' : ''; }, function (x, y, px, py) {
      var p = App.at(px, py); st.yarnAt = { x: p.x, y: Math.min(740, p.y), s: 1 }; $('#yarn').setAttribute('transform', 'translate(' + st.yarnAt.x + ',' + st.yarnAt.y + ') scale(1)'); tapYarn();
    }, true);
    $('#murphy').addEventListener('click', tapMurphy);
    App.later(function () { Voice.say('c1_start'); }, 500);
    App.idle(nudge, 20000, 30000);
  }

  function reveal(inner, x, y, scale) {
    var r = $('#reveal'); r.innerHTML = '<g class="pop">' + inner + '</g>';
    r.setAttribute('transform', 'translate(' + (x - 30 * scale) + ',' + (y - 30 * scale) + ') scale(' + scale + ')');
    return r;
  }
  function closeSpot(id) { var g = $('.spot[data-spot="' + id + '"]'); if (g) g.classList.remove('open'); }
  function allFound() { return ITEMS.every(function (k) { return st.found[k]; }); }
  function onTray(kind) { $('.slot[data-slot="' + kind + '"]').classList.add('have'); }
  /* What she has found flies to its place on the tray by itself, so she can already look somewhere else. */
  function toTray(kind, sp) {
    var r = $('#reveal'), f = document.createElementNS('http://www.w3.org/2000/svg', 'g'), i = ITEMS.indexOf(kind);
    f.setAttribute('pointer-events', 'none'); f.innerHTML = Art.item(kind); r.innerHTML = ''; r.parentNode.appendChild(f); st.flying++;
    tween(f, { x: sp.x - 45, y: sp.y - 45, s: 1.5 }, { x: 410 + i * 80, y: 20, s: 1.05 }, 700, function () {
      f.remove(); onTray(kind); Voice.sfx('pop');
      if (--st.flying === 0 && allFound()) finish();
    });
  }

  function tapSpot(id) {
    if (!st || st.done) return;
    if (id === 'cushion' && st.lucifer) { tapLucifer(); return; }
    if (st.turn.wait(function () { tapSpot(id); })) return;
    var g = $('.spot[data-spot="' + id + '"]'), sp = SPOTS[id], w = what(id);
    function hide() { $('#reveal').innerHTML = ''; closeSpot(id); }
    g.classList.remove('hinted'); g.classList.add('open'); Voice.sfx('peek');
    if (w.type === 'item' && !st.found[w.kind]) {
      reveal(Art.item(w.kind), sp.x, sp.y, 1.5);
      Voice.sfx('found'); Voice.say(FOUND_LINE[w.kind]); App.sparkle(sp.x, sp.y, 14);
      if (st.hintSpot === g) clearHint();
      var tell = $('.tell[data-for="' + id + '"]'); if (tell) tell.remove();
      st.found[w.kind] = true; Store.s.c1.have.push(w.kind); Store.save();
      st.turn.show(1100, 550, function () { closeSpot(id); toTray(w.kind, sp); });
    } else if (w.type === 'decoy') {
      reveal(w.kind === 'gus' ? Art.mouse('gus') : Art.frog(), sp.x, sp.y - 10, w.kind === 'gus' ? 1.1 : 1.3);
      Voice.sfx('nope'); Voice.say(w.kind === 'gus' ? 'c1_decoy_gus' : 'c1_decoy_frog');
      st.turn.show(1900, 550, hide);
    } else {
      reveal(Art.dust(), sp.x, sp.y, 1.2); Voice.sfx('nope'); Voice.say('c1_decoy_empty');
      st.turn.show(1300, 550, hide);
    }
  }

  function again(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
  /* The yarn keeps bouncing and glowing, with a pointing hand, until she rolls it. */
  function callYarn() {
    if (!st.lucifer) return;
    $('#yarn').classList.add('call');
    App.point(350, 664, 3600);
  }
  function tapLucifer() {
    if (!st || !st.lucifer || st.done) return;
    again($('#lucifer'), 'grumble'); App.later(function () { if (st.lucifer) $('#lucifer').classList.remove('grumble'); }, 1600);
    Voice.sfx('nope'); Voice.say('c1_lucifer');
    again($('#yarn'), 'wiggle');
    if (++st.catTaps >= 2) callYarn();
  }
  function tapYarn() {
    if (!st || st.done) return;
    var y = $('#yarn');
    if (!st.lucifer) { Voice.sfx('pop'); again(y, 'wiggle'); return; }
    if (st.turn.wait(tapYarn)) return;
    Voice.sfx('pop'); st.turn.take(); st.lucifer = false; y.classList.remove('call'); clearHint();
    var l = $('#lucifer'); l.classList.add('awake');
    tween(y, st.yarnAt || { x: 345, y: 726, s: 1 }, { x: 1090 + App.ex(), y: 740, s: 1 }, 1500);
    App.later(function () {
      Voice.say('c1_lucifer_moves');
      tween(l, { x: 806, y: 614, s: 1 }, { x: 1080 + App.ex(), y: 650, s: 1 }, 1100, function () {
        // he peeks back in from the edge, out of the way
        l.setAttribute('transform', 'translate(884,476) scale(.8)'); l.classList.add('peek');
        y.setAttribute('transform', 'translate(872,566) scale(.7)');       // with the yarn beside him
        st.turn.free();
      });
    }, 500);
  }

  function clearHint() {
    if (st.hintSpot) { st.hintSpot.classList.remove('hinted'); st.hintSpot = null; }
    $('#hint-layer').innerHTML = ''; $('#murphy').classList.remove('sniff'); st.hinting = false;
  }
  /* Murphy's hint: paw prints to a hiding place, which then glows. Runs when he is tapped, and on its own after a quiet while. */
  function hint() {
    if (!st || st.turn.busy() || st.done || st.hinting) return;
    var left = ITEMS.filter(function (k) { return !st.found[k]; });
    var free = left.filter(function (k) { return !(st.round.items[k] === 'cushion' && st.lucifer); });
    var from = { x: st.murphyAt.x + 120, y: st.murphyAt.y + 60 };
    Voice.sfx('bark');
    if (!free.length) {            // the only thing left is under the cat: send her to the yarn instead
      Voice.say('c1_lucifer'); App.trail(from, { x: 345, y: 716 }, 5); again($('#lucifer'), 'grumble');
      App.later(callYarn, 800); return;
    }
    var id = st.round.items[free[0]], sp = SPOTS[id], g = $('.spot[data-spot="' + id + '"]');
    var cx = sp.hit[0] + sp.hit[2] / 2, cy = sp.hit[1] + sp.hit[3] / 2;
    clearHint(); st.hinting = true;
    Voice.say('c1_murphy_hint'); $('#murphy').classList.add('sniff');
    App.trail(from, { x: cx, y: cy }, 6);
    App.later(function () {
      if (st.found[free[0]]) { clearHint(); return; }
      st.hintSpot = g; g.classList.add('hinted'); Voice.sfx('bark');
      $('#hint-layer').innerHTML = '<ellipse class="hint-ring" cx="' + cx + '" cy="' + cy + '" rx="' + (sp.hit[2] / 2 + 14) + '" ry="' + (sp.hit[3] / 2 + 14) + '" fill="none" stroke="#fff6a0" stroke-width="9"/>';
    }, 900);
    App.later(function () { $('#murphy').classList.remove('sniff'); st.hinting = false; }, 2600);
    App.later(clearHint, 9000);
  }
  function tapMurphy() {
    if (!st) return;
    if (st.done || st.turn.busy()) { again($('#murphy'), 'hop'); Voice.sfx('bark'); return; }
    hint();
  }

  function finish() {
    st.done = true; clearHint();
    // Credit is given here, as soon as everything is found, so leaving by the home button still counts.
    var S = Store.s; st.first = S.c1.done === 0;
    S.c1.done++; S.c1.round = (S.c1.round + 1) % ROUNDS.length; S.c1.have = []; Store.save();
    App.sparkle(512, 52, 26); Voice.sfx('magic');
    var m = $('#murphy'), to = { x: 420, y: 560, s: .95 };
    tween(m, st.murphyAt, to, 900, function () { st.murphyAt = to; });
    App.later(function () {
      var t = document.getElementById('treats'); t.hidden = false;
      t.innerHTML = ['bone', 'biscuit', 'apple'].map(function (k) {
        return '<button class="treat" data-treat="' + k + '" aria-label="Give Murphy the ' + k + '"><svg viewBox="-4 -4 70 56">' + Art.treat(k) + '</svg></button>';
      }).join('');
      t.querySelectorAll('.treat').forEach(function (b) {
        b.onclick = function () { giveTreat(b); };
        App.slide(b, 96, function () { return st.treating ? '' : b.innerHTML; }, function () { giveTreat(b, true); }, true);      // wherever she drops it, a dog finds it
      });
      // Let "You found the ...!" finish before the next instruction starts (but never wait long).
      (function wait(n) {
        if (Voice.busy() && n < 16) { App.later(function () { wait(n + 1); }, 150); return; }
        if (!st.treated) Voice.say('c1_all_found');
      })(0);
    }, 900);
  }
  function giveTreat(b, carried) {
    if (st.treating) return; st.treating = true; st.treated = true;
    var kind = b.dataset.treat, cls = { bone: 'spin', biscuit: 'jump', apple: 'roll' }[kind];
    b.classList.add(carried ? 'gone' : 'given'); Voice.sfx('bark');
    var tr = $('#murphy .trick'); tr.classList.remove('spin', 'jump', 'roll'); void tr.getBoundingClientRect(); tr.classList.add(cls);
    App.later(function () { Voice.say('c1_trick'); App.sparkle(500, 600, 16); }, 500);
    App.later(function () { st.treating = false; b.classList.remove('given', 'gone'); var n = document.getElementById('c1-next'); n.classList.toggle('up', st.lucifer); n.hidden = false; }, 1500);      // never on the sleeping cat
    document.getElementById('c1-next').onclick = complete;
  }
  function complete() {
    st.alive = false; Voice.sfx('pop');
    if (st.first) App.story('c1_surprise', function () { App.home('c1'); }); else App.home('back');
  }
  /* After a quiet while Murphy hops and barks and a hand shows him: "ask me". He does not give the answer unless she taps him.
     The one exception is the cat: if the cushion is all that is left, the yarn starts calling. */
  function nudge() {
    if (!st) return;
    if (!st.done) {
      if (st.turn.busy()) return;
      var left = ITEMS.filter(function (k) { return !st.found[k]; });
      if (st.lucifer && left.length && left.every(function (k) { return st.round.items[k] === 'cushion'; })) { callYarn(); return; }
      again($('#murphy'), 'hop'); Voice.sfx('bark'); App.point(st.murphyAt.x + 88, st.murphyAt.y + 66, 3000); return;
    }
    var n = document.getElementById('c1-next'), t = document.getElementById('treats');
    if (n && !n.hidden) App.pointAt('#c1-next', 3000); else if (t && !t.hidden) App.point(500, 300, 3000);
  }

  window.Ch1 = { enter: enter, SPOTS: SPOTS, ROUNDS: ROUNDS, ITEMS: ITEMS };
})();

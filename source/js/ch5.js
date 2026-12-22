/* Chapter 5: midnight and the slipper. Part one: find the glass slipper on the palace stairs. A star gives it away only after she has
   looked in three other places, or has been looking for a while; whatever else is hiding there can still be found afterwards.
   Part two: try it on three feet, by tapping somebody or by carrying the slipper there. Wrong feet are silly, never scolded;
   Cinderella's fits, and her gown comes back. */
(function () {
  'use strict';
  var S = Store.s, st = null;
  var ARROW = '<svg viewBox="0 0 100 100"><path d="M30,50 H66 M52,34 L68,50 L52,66" fill="none" stroke="#4a2f00" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function $(q) { return App.scene.querySelector(q); }
  function again(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
  /* Flies from a to b. A newer flight takes over from an older one, wherever it is (el.at). */
  function fly(el, a, b, ms, done) {
    var t0 = performance.now(), run = el.run = (el.run || 0) + 1;
    (function f(now) {
      if (!el.isConnected || el.run !== run) return;
      var k = Math.min(1, ((now || t0) - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, p;
      p = el.at = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - Math.sin(Math.PI * e) * 60, s: a.s + (b.s - a.s) * e };
      el.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ') scale(' + p.s.toFixed(3) + ')');
      if (k < 1) requestAnimationFrame(f); else if (done) done();
    })();
  }
  function urn() {
    return '<g fill="#f78fb8" stroke="#c94f86" stroke-width="2"><circle cx="22" cy="-6" r="13"/><circle cx="46" cy="-16" r="14"/><circle cx="70" cy="-6" r="13"/></g><g fill="#5fba7d" stroke="#2f7a3a" stroke-width="2"><ellipse cx="34" cy="4" rx="12" ry="7"/><ellipse cx="60" cy="4" rx="12" ry="7"/></g>' +
      '<path d="M8,8 H84 L74,34 Q78,60 62,84 H30 Q14,60 18,34 Z" fill="#e9defb" stroke="#8f86c9" stroke-width="3.5" stroke-linejoin="round"/><path d="M4,8 H88" stroke="#8f86c9" stroke-width="8" stroke-linecap="round"/><rect x="24" y="84" width="44" height="12" rx="4" fill="#cfc8ee" stroke="#8f86c9" stroke-width="3"/>';
  }
  function bush() {
    return '<g fill="#3f8f57" stroke="#2c6b3f" stroke-width="3.5"><circle cx="34" cy="60" r="34"/><circle cx="92" cy="60" r="34"/><circle cx="63" cy="36" r="38"/></g><g fill="#fff"><circle cx="40" cy="44" r="5"/><circle cx="84" cy="52" r="5"/><circle cx="62" cy="22" r="5"/></g>';
  }
  function rug() {
    return '<path d="M0,40 Q60,-10 120,40 L120,58 Q60,20 0,58 Z" fill="#8c7be0" stroke="#5b4bb5" stroke-width="3.5" stroke-linejoin="round"/><path d="M10,46 Q60,4 110,46" fill="none" stroke="#ffd65c" stroke-width="4"/>';
  }
  /* art, where it sits, the tap area [x, y, w, h], and where the thing inside pops out */
  var SPOTS = {
    urnL: { art: urn, at: [274, 452], hit: [252, 412, 136, 160], out: [320, 530] },
    urnR: { art: urn, at: [658, 452], hit: [636, 412, 136, 160], out: [704, 530] },
    bushL: { art: bush, at: [64, 600], hit: [44, 574, 166, 140], out: [127, 680] },
    bushR: { art: bush, at: [834, 600], hit: [814, 574, 166, 140], out: [897, 680] },
    rug: { art: rug, at: [452, 690], hit: [432, 664, 160, 100], out: [512, 668] }
  };
  var ROUNDS = [
    { slipper: 'bushR', frog: 'urnL', gus: 'rug', seats: ['gus', 'frog', 'cinderella'] },
    { slipper: 'urnL', frog: 'bushL', gus: 'urnR', seats: ['cinderella', 'lucifer', 'gus'] },
    { slipper: 'rug', frog: 'bushR', gus: 'bushL', seats: ['frog', 'cinderella', 'lucifer'] }
  ];
  var SEATX = [330, 560, 790], CUSHION = { x: 166, y: 440, s: 1 };

  function enter() { if (S.c5.done === 0) App.story('c5_story', stairs); else stairs(); }

  // ---------- part one: the stairs ----------
  function stairs() {
    var round = ROUNDS[S.c5.round % ROUNDS.length];
    st = { part: 1, round: round, turn: App.turns(), found: false, looked: {}, hinting: false, first: false };
    var s = Art.stairs() + '<g id="c5-prince" class="toy" style="--k:2.27" transform="translate(446,356) scale(.44)">' + Art.prince() + '</g>', id, sp;
    for (id in SPOTS) {
      sp = SPOTS[id];
      s += '<g class="spot5" data-spot="' + id + '"><g transform="translate(' + sp.at[0] + ',' + sp.at[1] + ')"><g class="lid5">' + sp.art() + '</g></g><rect class="hit" x="' + sp.hit[0] + '" y="' + sp.hit[1] + '" width="' + sp.hit[2] + '" height="' + sp.hit[3] + '" fill="transparent"/></g>';
    }
    sp = SPOTS[round.slipper];
    s += '<g class="glint" style="display:none" transform="translate(' + (sp.out[0] + 34) + ',' + Math.max(sp.hit[1] + 26, sp.out[1] - 34) + ')">' + Art.sticker('star') + '</g>';      // always on the hiding place itself
    // what is missing: the Prince is thinking of it
    s += '<g id="think5" class="toy std"><g class="std"><g fill="#fff" stroke="#8f86c9" stroke-width="3"><circle cx="586" cy="398" r="6"/><circle cx="606" cy="376" r="9"/><ellipse cx="686" cy="316" rx="54" ry="44"/></g><g class="std" transform="translate(647,292) scale(.98)"><g class="float">' + Art.slipper() + '</g></g></g></g>';
    s += '<g id="hint5"></g><g id="reveal5"></g><g id="c5-slip" class="toy" style="display:none" transform="translate(0,0) scale(1)"><g class="slip-in">' + Art.slipper() + '</g></g>';
    s += '<g id="c5-murphy" class="toy" transform="translate(236,640) scale(.6)">' + Art.murphy(App.collar()) + '</g>';
    App.show('c5', App.svg(s) + '<button id="c5-next" class="gold-round" hidden aria-label="Go on">' + ARROW + '</button>');
    App.scene.querySelectorAll('.spot5').forEach(function (g) { g.addEventListener('click', function () { peek(g.dataset.spot); }); });
    $('#c5-slip').addEventListener('click', function () { again($('.slip-in'), 'pop'); Voice.sfx('found'); App.sparkle(512, 290, 16); });
    $('#c5-murphy').addEventListener('click', sniff); bow();
    // nothing hides in the windows or behind the clock, but they answer
    App.scene.querySelectorAll('.win5').forEach(function (g) { g.addEventListener('click', function () { again(g, 'blink'); Voice.sfx('peek'); }); });
    $('#door5').addEventListener('click', function () { again($('#door5'), 'knock'); Voice.sfx('peek'); });
    $('#think5').addEventListener('click', think);
    $('#clock').addEventListener('click', function () { again($('#clock'), 'tick'); Voice.note(523.25, .9); });
    document.getElementById('c5-next').onclick = function () { Voice.sfx('pop'); parlour(); };
    App.later(function () { Voice.say('c5_start'); }, 500);
    App.later(glint, 45000);
    App.idle(nudge, 20000, 30000);
  }
  function bow() { $('#c5-prince').addEventListener('click', function () { again($('#c5-prince'), 'bounce'); Voice.sfx('pop'); think(); }); }
  function think() { var t = $('#think5'); if (t) { again(t, 'bounce'); Voice.sfx('pop'); } }
  function glint() { var g = $('.glint'); if (g && !st.found) g.style.display = ''; }
  function peek(id) {
    if (!st || st.part !== 1 || st.turn.wait(function () { peek(id); })) return;
    var sp = SPOTS[id], g = $('.spot5[data-spot="' + id + '"]'), r = st.round;
    st.turn.take(); g.classList.add('open'); Voice.sfx('peek'); clearHint();
    var x = sp.out[0], y = sp.out[1];
    function show(inner, k) { $('#reveal5').innerHTML = '<g transform="translate(' + (x - 30 * k) + ',' + (y - 30 * k) + ') scale(' + k + ')"><g class="pop">' + inner + '</g></g>'; }
    function close(ms) {
      st.turn.show(ms, 850, function () { $('#reveal5').innerHTML = ''; g.classList.remove('open'); });
      if (st.found) return;
      st.looked[id] = true; if (Object.keys(st.looked).length >= 3) App.later(glint, 1200);
    }
    if (id === r.slipper && !st.found) {
      st.found = true; ['.glint', '#think5'].forEach(function (q) { var e = $(q); if (e) e.remove(); });
      var sl = $('#c5-slip'); sl.style.display = ''; sl.setAttribute('transform', 'translate(' + (x - 40) + ',' + (y - 30) + ') scale(1)');
      App.later(function () {
        Voice.sfx('found'); App.sparkle(x, y, 22); Voice.say('c5_found');
        fly(sl, { x: x - 40, y: y - 30, s: 1 }, { x: 452, y: 250, s: 1.5 }, 900, function () { App.sparkle(512, 290, 16); });
        App.later(function () { document.getElementById('c5-next').hidden = false; }, 1500);
        st.turn.show(1500, 950, function () { g.classList.remove('open'); });
      }, 350);
    } else if (id === r.frog) { App.later(function () { show(Art.frog(), 1.5); Voice.sfx('nope'); Voice.say('c1_decoy_frog', null, true); }, 300); close(2000); }
    else if (id === r.gus) { App.later(function () { show(Art.mouse('gus'), 1.1); Voice.sfx('nope'); Voice.say('c1_decoy_gus', null, true); }, 300); close(2000); }
    else { App.later(function () { show(Art.dust(), 1.2); Voice.sfx('nope'); Voice.say('c1_decoy_empty', null, true); }, 300); close(1500); }
  }
  function clearHint() { var h = $('#hint5'); if (h) h.innerHTML = ''; if (st) st.hinting = false; }
  /* Murphy's hint, only when she taps him: paw prints to the right hiding place, which then glows. */
  function sniff() {
    if (!st || st.part !== 1) return;
    var m = $('#c5-murphy'); again(m, 'hop'); Voice.sfx('bark');
    if (st.found) { App.pointAt('#c5-next', 3000); return; }
    if (st.turn.busy() || st.hinting) return;
    st.hinting = true; var tok = st.hintTok = (st.hintTok || 0) + 1;
    var sp = SPOTS[st.round.slipper], cx = sp.hit[0] + sp.hit[2] / 2, cy = sp.hit[1] + sp.hit[3] / 2;
    Voice.say('c1_murphy_hint'); App.trail({ x: 300, y: 690 }, { x: cx, y: cy }, 6);
    App.later(function () {
      if (!st || st.found || st.part !== 1) return;
      $('#hint5').innerHTML = '<ellipse class="hint-ring" cx="' + cx + '" cy="' + cy + '" rx="' + (sp.hit[2] / 2 + 10) + '" ry="' + (sp.hit[3] / 2 + 10) + '" fill="none" stroke="#fff6a0" stroke-width="9"/>';
    }, 900);
    App.later(function () { if (st && st.hintTok === tok) clearHint(); }, 9000);
  }

  // ---------- part two: who does the slipper fit? ----------
  function who(name) {
    if (name === 'cinderella') return '<g transform="translate(-99,-294) scale(.66)"><g class="sit">' + Art.cinderella(Store.plainGown(), { lost: true }) + '</g></g>';      // one foot is bare until the slipper is on it
    if (name === 'gus') return '<g transform="translate(-84,-190) scale(2.1)"><g class="sit">' + Art.mouse('gus') + '</g></g>';
    if (name === 'frog') return '<g transform="translate(-72,-112) scale(2.4)"><g class="sit">' + Art.frog() + '</g></g>';
    return '<g class="awake" id="lucifer" transform="translate(-100,-118) scale(1.36)"><g class="sit"><g class="cat-body">' + Art.lucifer() + '</g></g></g>';
  }
  function parlour() {
    var seats = st.round.seats;
    st = { part: 2, round: st.round, turn: App.turns(), done: false, first: false };
    var s = Art.parlour();
    s += '<g id="c5-prince" class="toy" style="--k:1.52" transform="translate(20,298) scale(.66)">' + Art.prince() + '</g>';
    s += '<g id="cushion" transform="translate(150,466)"><path d="M0,22 Q50,-8 100,22 Q50,48 0,22 Z" fill="#c9413f" stroke="#8f2c2a" stroke-width="3"/><path d="M0,22 l-10,10 M100,22 l10,10" stroke="#ffd65c" stroke-width="5" stroke-linecap="round"/></g>';
    seats.forEach(function (name, i) {
      var x = SEATX[i];
      s += '<g class="seat toy" data-who="' + name + '" transform="translate(' + x + ',600)">' +
        (name === 'cinderella' ? '' : '<g transform="translate(-60,-10)">' + Art.stool(['#86dcb4', '#ffd65c', '#6fb7f2'][i]) + '</g>') +
        who(name) + '<rect class="hit" x="-100" y="-300" width="200" height="380" fill="transparent"/></g>';
    });
    s += '<g id="c5-slip" class="toy" transform="translate(' + CUSHION.x + ',' + CUSHION.y + ') scale(1)"><g class="slip-in">' + Art.slipper() + '</g><rect class="hit" x="-26" y="-26" width="116" height="102" fill="transparent"/></g>';
    s += '<g id="c5-murphy" class="toy" transform="translate(34,640) scale(.56)">' + Art.murphy(App.collar()) + '</g>';
    App.show('c5', App.svg(s) + '<button id="c5-next" class="gold-round" hidden aria-label="Go on">' + ARROW + '</button>');
    App.scene.querySelectorAll('.seat').forEach(function (g) { g.addEventListener('click', function () { tryOn(g); }); });
    $('#c5-slip').addEventListener('click', offer); bow();
    App.slide($('#c5-slip'), 100, function () { return st.done || st.flying ? '' : '<svg viewBox="-10 -25 100 100">' + Art.slipper() + '</svg>'; }, carried, true);
    $('#c5-murphy').addEventListener('click', function () {
      again($('#c5-murphy'), 'hop'); Voice.sfx('bark');
      if (st.done) { App.pointAt('#c5-next', 3000); return; }
      var i = st.round.seats.indexOf('cinderella'); App.point(SEATX[i], 560, 3200);
    });
    document.getElementById('c5-next').onclick = finale;
    App.later(function () { Voice.say('c5_try'); }, 500);
    App.idle(nudge, 20000, 30000);
  }
  /* She tapped the slipper itself: it sparkles, and one after the other they all wiggle, "me, me!" */
  function offer() {
    if (!st || st.done || st.flying) return;
    var p = $('#c5-slip').at || CUSHION;
    again($('.slip-in'), 'pop'); Voice.sfx('found'); App.sparkle(p.x + 40, p.y + 24, 14);
    if (!st.turn.busy()) App.scene.querySelectorAll('.seat').forEach(function (g, i) { App.later(function () { if (st.turn.busy() || st.done) return; g.classList.remove('hop', 'wobble'); again(g, 'wig'); }, 250 + i * 200); });
  }
  /* She carried it: it goes on the foot of whoever is under her finger, or back to its cushion. */
  function carried(x, y, px, py) {
    if (!st || st.part !== 2 || st.done || st.flying) return;
    var sl = $('#c5-slip'), p = App.at(px, py), g = seatAt(x, y) || seatAt(px, py);
    sl.run = (sl.run || 0) + 1; sl.at = { x: p.x - 40, y: p.y - 25, s: 1 }; st.homing = false;
    sl.setAttribute('transform', 'translate(' + sl.at.x + ',' + sl.at.y + ') scale(1)');
    if (g) tryOn(g); else { Voice.sfx('pop'); goHome(); }
  }
  function seatAt(x, y) { var e = document.elementsFromPoint(x, y).filter(function (e) { return e.closest('.seat'); })[0]; return e ? e.closest('.seat') : null; }
  function goHome() { if (st.homing) return; st.homing = true; var sl = $('#c5-slip'); fly(sl, sl.at || CUSHION, CUSHION, 700); }      // on its way back she can already send it to somebody else
  function tryOn(g) {
    if (!st || st.part !== 2 || st.done || st.turn.wait(function () { tryOn(g); })) return;
    var name = g.dataset.who, i = st.round.seats.indexOf(name), x = SEATX[i], sl = $('#c5-slip');
    // on Cinderella it lands exactly where she will wear it; on everybody else it is a glass slipper in front of somebody
    var foot = name === 'cinderella' ? { x: x - 58, y: 592.4, s: .66 } : { x: x - 40, y: 560, s: 1 };
    st.turn.take(); st.flying = true; st.homing = false; Voice.sfx('pop');
    fly(sl, sl.at || CUSHION, foot, 700, function () {
      st.flying = false;
      if (name === 'cinderella') {
        st.done = true; st.first = S.c5.done === 0;
        S.c5.done++; S.c5.round = (S.c5.round + 1) % ROUNDS.length; Store.save();
        Voice.sfx('found'); App.sparkle(x, 420, 40); App.sparkle(x, 604, 24);
        sl.style.display = 'none';        // from now on she wears it, and the other one as well
        var sit = g.querySelector('.sit'); sit.innerHTML = Art.cinderella(S.gown, { glass: true }); again(sit, 'pop');
        App.later(function () { Voice.sfx('twirl'); Voice.say('c5_fits'); }, 400);
        App.later(function () { document.getElementById('c5-next').hidden = false; }, 1600);
        return;
      }
      g.classList.remove('wig'); again(g, name === 'frog' ? 'hop' : 'wobble');
      Voice.sfx(name === 'lucifer' ? 'nope' : 'peek'); Voice.say('c5_no_' + (name === 'lucifer' ? 'cat' : name));
      st.turn.show(1300, 700, goHome);
    });
  }
  function nudge() {
    if (!st) return;
    var n = document.getElementById('c5-next');
    if (n && !n.hidden) { App.pointAt(n, 3000); return; }
    if (st.part === 1 && !st.turn.busy()) App.scene.querySelectorAll('.spot5').forEach(function (g, i) { App.later(function () { if (g.isConnected) again(g, 'wig'); }, i * 180); });   // the hiding places wiggle: "tap us"
    var m = $('#c5-murphy'); if (m) { again(m, 'hop'); Voice.sfx('bark'); }
  }

  Cards.c5_story = function () {
    var s = '<rect width="760" height="440" fill="url(#sky-night)"/>' + Art.stars(40, 760, 260, 31) +
      '<circle cx="610" cy="96" r="60" fill="#fffbe6" stroke="#c98a12" stroke-width="8"/><path d="M610,96 V52" stroke="#4a3f6b" stroke-width="8" stroke-linecap="round"/><circle cx="610" cy="96" r="6" fill="#4a3f6b"/>';
    for (var i = 0; i < 5; i++) s += '<rect x="' + (300 - i * 60) + '" y="' + (240 + i * 40) + '" width="' + (460 + i * 60) + '" height="42" fill="' + (i % 2 ? '#e3def6' : '#f4f1fb') + '" stroke="#8f86c9" stroke-width="3"/>';
    return s + '<g transform="translate(90,40) scale(.7)">' + Art.cinderella(S.gown, { lost: true }) + '</g><g transform="translate(470,250) scale(1.5)"><g class="float">' + Art.slipper() + '</g></g>' +
      '<circle class="glow-pulse" cx="530" cy="290" r="80" fill="url(#glow)" opacity=".6"/>';
  };
  // The last picture can play her own dance again. The story still ends without a song.
  function finale() {
    App.story('c5_end', function () { App.home(st.first ? 'c5' : 'back'); });
    if (!S.tune.length) return;
    var button = document.createElement('button');
    button.id = 'c5-replay'; button.className = 'gold-round';
    button.setAttribute('aria-label', 'Play your fireworks dance');
    button.innerHTML = Ch4.noteIcon; App.scene.appendChild(button);
    var run = 0;
    st.rest = function () { run++; button.disabled = false; var c = $('.card-art'); if (c) c.classList.remove('playing-score'); };
    button.onclick = function () {
      if (button.disabled) return;
      button.disabled = true; Voice.stop(); App.clearHands();
      $('.card-art').classList.add('playing-score'); var mine = ++run;
      S.tune.forEach(function (n, i) {
        App.later(function () {
          if (mine !== run) return;
          Voice.note(Ch4.BELLS[n].f);
          Ch4.dance($('#c5-dancers'), S.steps[i]);
          again($('#c5-fire-' + i), 'active');
        }, i * 430);
      });
      App.later(function () { if (mine === run) st.rest(); }, S.tune.length * 430 + 450);
    };
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && st && st.rest && document.getElementById('c5-replay')) st.rest(); });      // asleep: the rest of the tune does not come all at once later
  Cards.c5_end = function () {
    var s = '<rect width="760" height="440" fill="url(#sky-night)"/>' + Art.stars(50, 760, 300, 37) + Art.palace(290, 120, 1.0) +
      '<path d="M0,340 Q200,300 400,330 T760,320 V440 H0 Z" fill="#5fa37a"/>';
    [[110, 90, '#ffd65c'], [640, 80, '#f78fb8'], [380, 50, '#86dcb4'], [200, 190, '#6fb7f2'], [580, 200, '#c9a8ff']].forEach(function (f, i) {
      s += '<g transform="translate(' + f[0] + ',' + f[1] + ')"><g class="fw" style="animation-delay:' + (i * 0.4) + 's">' + Art.firework(f[2]) + '</g></g>';
    });
    S.tune.forEach(function (n, i) {
      var x = [84, 248, 502, 674][n];
      s += '<g transform="translate(' + x + ',' + (i % 2 ? 136 : 87) + ')"><g class="c5-burst" id="c5-fire-' + i + '">' +
        Art.firework(Ch4.BELLS[n].c) + '</g></g>';
    });
    return s + '<g id="c5-dancers"><g class="d d1" transform="translate(259,111) scale(.66)">' + Art.cinderella(S.gown, { glass: true }) +
      '</g><g class="d d2" transform="translate(390,125) scale(.66)">' + Art.prince() + '</g></g>' +
      '<g transform="translate(20,270) scale(.5)">' + Art.coach(S.coach) + '</g><g transform="translate(570,310) scale(.62)">' + Art.murphy(App.collar()) + '</g>' +
      '<g transform="translate(200,350) scale(.7)">' + Art.mouse('jaq') + '</g><g transform="translate(520,352) scale(.7)">' + Art.mouse('gus') + '</g>';
  };
  window.Ch5 = { enter: enter, SPOTS: SPOTS, ROUNDS: ROUNDS };
})();

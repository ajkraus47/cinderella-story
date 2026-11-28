/* Chapter 3: the pumpkin coach. Wave the wand (three taps on the pumpkin), make the coach her own, then take it for a ride.
   Square wheels wobble and the tall star bonks the old tree: both are funny, safe, and hers to fix. */
(function () {
  'use strict';
  var S = Store.s, st = null;
  var ARROW = '<svg viewBox="0 0 100 100"><path d="M30,50 H66 M52,34 L68,50 L52,66" fill="none" stroke="#4a2f00" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var PLAY = '<svg viewBox="0 0 100 100"><path d="M38,26 L76,50 L38,74 Z" fill="#4a2f00"/></svg>';
  function $(q) { return App.scene.querySelector(q); }
  function again(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
  function slide(el, a, b, ms, done) {
    var t0 = performance.now();
    (function f(now) {
      if (!el.isConnected) return;
      var k = Math.min(1, ((now || t0) - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      el.setAttribute('transform', 'translate(' + (a + (b - a) * e).toFixed(1) + ',0)');
      if (k < 1) requestAnimationFrame(f); else if (done) done();
    })();
  }
  function pumpkin() {
    return '<g class="pk-in"><circle class="glow-pulse" r="130" fill="url(#pumpkin-glow)"/><g stroke="#b5651d" stroke-width="3" fill="#ffb347"><ellipse rx="70" ry="54"/><ellipse rx="38" ry="54"/><ellipse rx="10" ry="54"/></g>' +
      '<path d="M0,-52 q-2,-22 16,-26" fill="none" stroke="#3f8f57" stroke-width="8" stroke-linecap="round"/><circle r="110" fill="transparent"/></g>';
  }
  function icon(inner, vb) { return '<svg viewBox="' + vb + '">' + inner + '</svg>'; }

  function enter() { if (S.c3.done === 0) App.story('c3_story', begin); else begin(); }
  function begin() {
    st = { phase: 'wand', taps: 0, busy: false, driving: false, done: false, first: false, last: '' };
    var s = Art.garden() +
      '<g id="c3-fg" class="toy" transform="translate(36,330)">' + Art.godmother() + '</g>' +
      '<g id="c3-murphy" class="toy" transform="translate(60,652) scale(.6)">' + Art.murphy(App.collar()) + '</g>' +
      '<g id="rig" transform="translate(0,0)">' +
        '<g id="c3-pumpkin" class="toy" transform="translate(400,604) scale(1)">' + pumpkin() + '</g>' +
        '<g id="c3-mice"><g transform="translate(540,574)">' + Art.mouse('jaq') + '</g><g transform="translate(626,572)">' + Art.mouse('gus') + '</g></g>' +
        '<g id="c3-horses" style="display:none"><path d="M520,590 H650" stroke="#c98a12" stroke-width="5"/><g transform="translate(528,545) scale(.8)">' + Art.horse() + '</g><g transform="translate(612,549) scale(.8)">' + Art.horse() + '</g></g>' +
        '<g id="c3-coach" style="display:none" transform="translate(256,426) scale(.8)">' + Art.coach(S.coach) + '</g>' +
      '</g>';
    var cols = Store.COACH_COLORS.map(function (c) { return '<button class="c3-col" data-color="' + c + '" style="background:' + c + '" aria-label="Coach colour"></button>'; }).join('');
    var wheels = [0, 1, 2].map(function (i) { return '<button class="c3-opt" data-wheels="' + i + '" aria-label="Wheels ' + (i + 1) + '">' + icon(Art.wheel(i), '-52 -52 104 104') + '</button>'; }).join('');
    var tops = [0, 1, 2].map(function (i) { return '<button class="c3-opt" data-top="' + i + '" aria-label="Top ' + (i + 1) + '">' + icon(Art.coachTop(i), i === 1 ? '110 -100 140 170' : '130 -4 100 80') + '</button>'; }).join('');
    App.show('c3', App.svg(s) +
      '<div id="c3-panel" hidden><div class="c3-row">' + cols + '</div><div class="c3-row"><span id="c3-wheels" class="c3-row">' + wheels + '</span><span class="c3-gap"></span><span id="c3-tops" class="c3-row">' + tops + '</span></div></div>' +
      '<button id="c3-go" class="gold-round" hidden aria-label="Ride the coach">' + PLAY + '</button>' +
      '<button id="c3-next" class="gold-round" hidden aria-label="Go on">' + ARROW + '</button>');
    $('#c3-pumpkin').addEventListener('click', wave);
    $('#c3-fg').addEventListener('click', function () { if (st.phase === 'wand') wave(); else { again($('#c3-fg'), 'wave'); Voice.sfx('magic'); App.sparkle(250, 350, 10); } });
    $('#c3-murphy').addEventListener('click', help);
    App.scene.querySelectorAll('#c3-panel button').forEach(function (b) { b.addEventListener('click', function () { choose(b); }); });
    document.getElementById('c3-go').onclick = go;
    document.getElementById('c3-next').onclick = complete;
    marks();
    App.later(function () { Voice.say('c3_start'); }, 500);
    App.idle(nudge, 20000, 30000);
  }
  function marks() {
    App.scene.querySelectorAll('.c3-col').forEach(function (b) { b.classList.toggle('on', b.dataset.color === S.coach.color); });
    App.scene.querySelectorAll('[data-wheels]').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.wheels) === S.coach.wheels); });
    App.scene.querySelectorAll('[data-top]').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.top) === S.coach.top); });
  }
  function wave() {
    if (!st || st.phase !== 'wand' || st.busy) return;
    st.busy = true; st.taps++;
    again($('#c3-fg'), 'wave'); Voice.sfx('magic'); App.sparkle(400, 590, 14 + st.taps * 6);
    var p = $('#c3-pumpkin'); p.setAttribute('transform', 'translate(400,' + (604 - st.taps * 12) + ') scale(' + (1 + st.taps * 0.24) + ')'); again(p, 'bounce');
    if (st.taps < 3) { App.later(function () { st.busy = false; }, 420); return; }
    App.later(function () {
      App.sparkle(400, 560, 40); App.sparkle(600, 600, 24); Voice.sfx('twirl');
      p.style.display = 'none'; $('#c3-mice').style.display = 'none';
      var c = $('#c3-coach'); c.style.display = ''; again(c.firstElementChild, 'pop'); $('#c3-horses').style.display = '';
      st.phase = 'design'; st.busy = false;
      document.getElementById('c3-panel').hidden = false; document.getElementById('c3-go').hidden = false;
      Voice.say('c3_coach');
    }, 700);
  }
  function choose(b) {
    if (!st || st.driving) return;
    if (b.dataset.color) S.coach.color = b.dataset.color;
    if (b.dataset.wheels) S.coach.wheels = Number(b.dataset.wheels);
    if (b.dataset.top) S.coach.top = Number(b.dataset.top);
    Store.save(); Voice.sfx('paint'); marks();
    var c = $('#c3-coach'); c.innerHTML = Art.coach(S.coach);
  }
  function go() {
    if (!st || st.driving || st.phase !== 'design') return;
    st.driving = true; Voice.sfx('pop'); App.clearHands();
    var rig = $('#rig'), panel = document.getElementById('c3-panel'), goBtn = document.getElementById('c3-go');
    panel.classList.add('off'); goBtn.hidden = true; rig.classList.add('rolling');
    function back(from, row) {
      rig.classList.remove('rolling', 'bumpy');
      App.later(function () {
        slide(rig, from, 0, 900, function () { st.driving = false; panel.classList.remove('off'); goBtn.hidden = false; again(document.getElementById(row), 'bounce'); });
      }, 1100);
    }
    if (S.coach.wheels === 2) {              // square wheels: bumpity bump, and back she comes
      st.last = 'wobble'; rig.classList.add('bumpy');
      slide(rig, 0, 150, 1700, function () { Voice.sfx('nope'); Voice.say('c3_wobble'); back(150, 'c3-wheels'); });
    } else if (S.coach.top === 1) {          // the tall star meets the low branch
      st.last = 'bonk';
      slide(rig, 0, 238, 1500, function () {
        Voice.sfx('nope'); App.sparkle(668, 372, 10); again($('.tree'), 'shake'); var t = $('#c3-coach .coach-top'); if (t) again(t, 'bonk');
        Voice.say('c3_bonk'); back(238, 'c3-tops');
      });
    } else {
      st.last = 'ok'; Voice.sfx('twirl');
      slide(rig, 0, 1150 + App.ex(), 3200, function () { rig.classList.remove('rolling'); });
      App.later(function () { App.sparkle(700, 560, 30); Voice.say('c3_smooth'); finish(); }, 1500);
    }
  }
  function finish() {
    st.done = true; st.phase = 'done'; st.driving = false; st.first = S.c3.done === 0;
    S.c3.done++; Store.save();
    document.getElementById('c3-panel').hidden = true;
    App.later(function () { document.getElementById('c3-next').hidden = false; }, 1700);
  }
  function complete() {
    Voice.sfx('pop');
    if (st.first) App.story('c3_surprise', function () { App.home('c3'); }); else App.home('back');
  }
  function centre(sel) {
    var e = App.scene.querySelector(sel); if (!e) return null;
    var r = e.getBoundingClientRect(), g = document.getElementById('stage').getBoundingClientRect(), k = g.width / 1024;
    return { x: (r.left + r.width / 2 - g.left) / k, y: (r.top + r.height / 2 - g.top) / k };
  }
  /* Murphy helps when she asks: he barks and a hand shows the next thing to try. */
  function help() {
    if (!st) return;
    again($('#c3-murphy'), 'hop'); Voice.sfx('bark');
    if (st.driving) return;
    var p = null;
    if (st.phase === 'wand') p = { x: 400, y: 560 };
    else if (st.phase === 'done') p = centre('#c3-next');
    else if (S.coach.wheels === 2) p = centre('[data-wheels="0"]');
    else if (S.coach.top === 1) p = centre('[data-top="0"]');
    else p = centre('#c3-go');
    if (p) App.point(p.x, p.y, 3200);
  }
  function nudge() {
    if (!st || st.driving) return;
    if (st.phase === 'wand') { again($('#c3-pumpkin'), 'bounce'); return; }
    if (st.phase === 'done') { var n = centre('#c3-next'); if (n) App.point(n.x, n.y, 3000); return; }
    again($('#c3-murphy'), 'hop'); Voice.sfx('bark');
  }

  Cards.c3_story = function () {
    return '<rect width="760" height="440" fill="url(#sky-night)"/>' + Art.stars(40, 760, 260, 9) + Art.moon(90, 80, 40) +
      '<path d="M0,330 Q200,270 400,320 T760,300 V440 H0 Z" fill="#5fa37a"/>' +
      '<g transform="translate(250,50) scale(.8)">' + Art.cinderella(S.gown) + '</g>' +
      '<circle class="glow-pulse" cx="600" cy="230" r="150" fill="url(#glow)" opacity=".7"/>' +
      '<g transform="translate(500,96) scale(1.05)"><g class="float">' + Art.godmother() + '</g></g>' +
      '<g transform="translate(120,300) scale(.7)">' + Art.murphy(App.collar()) + '</g>';
  };
  Cards.c3_surprise = function () {
    return '<rect width="760" height="440" fill="url(#sky-night)"/>' + Art.stars(40, 760, 260, 13) + Art.moon(640, 70, 36) + Art.palace(520, 150, .9) +
      '<path d="M0,330 Q200,290 400,320 T760,310 V440 H0 Z" fill="#5fa37a"/><path d="M0,392 H760" stroke="#f3e2b3" stroke-width="44"/>' +
      '<g transform="translate(60,150) scale(.78)">' + Art.coach(S.coach) + '</g>' +
      '<g transform="translate(330,268) scale(.78)">' + Art.horse() + '</g><g transform="translate(420,272) scale(.78)">' + Art.horse() + '</g>' +
      '<g transform="translate(580,300) scale(.6)">' + Art.murphy(App.collar()) + '</g>';
  };
  window.Ch3 = { enter: enter };
})();

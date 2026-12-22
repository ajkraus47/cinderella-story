/* Screens, the kingdom map, story cards and grown-up controls. */
(function () {
  'use strict';
  var stage = document.getElementById('stage'), scene = document.getElementById('scene'), fx = document.getElementById('fx');
  var S = Store.s;
  var timers = [];

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  /* Full-screen layout. The game is designed on a 1024 x 768 core that always fits inside the visible screen;
     the pictures are drawn wider (and taller) than the core so they reach every edge of the iPad.
     EX and EY are how far, in stage units, the screen extends past the core on each side. */
  var EX = 0, EY = 0;
  /* Held upright there is a lot of room above and below the core. Rooms with many small things use it: the stage gets the class
     "tall", and a room that has to move its people as well asks to be told with layout(fn). */
  var TALL = 230, tall = false, onLayout = null;
  function layout(fn) { onLayout = fn; }
  function viewBox() { return (-EX) + ' ' + (-EY) + ' ' + (1024 + 2 * EX) + ' ' + (768 + 2 * EY); }
  function stretch() {
    scene.querySelectorAll('svg.full').forEach(function (el) { el.setAttribute('viewBox', viewBox()); });
  }
  function fit() {
    var vv = window.visualViewport;
    // Safari's bars change the visible height; visualViewport is the part she can actually see.
    var w = vv ? vv.width : window.innerWidth, h = vv ? vv.height : window.innerHeight;
    var ox = vv ? vv.offsetLeft : 0, oy = vv ? vv.offsetTop : 0;
    if (!(w > 0 && h > 0)) return;
    var k = Math.min(w / 1024, h / 768);
    EX = Math.min(420, Math.max(0, (w / k - 1024) / 2)); EY = Math.min(520, Math.max(0, (h / k - 768) / 2));
    stage.style.left = (ox + w / 2) + 'px'; stage.style.top = (oy + h / 2) + 'px';
    stage.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
    stage.style.setProperty('--ex', EX + 'px'); stage.style.setProperty('--ey', EY + 'px');
    stretch();
    if (tall !== (EY >= TALL)) { tall = EY >= TALL; stage.classList.toggle('tall', tall); if (onLayout) onLayout(); }
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  }
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', function () { fit(); setTimeout(fit, 350); });
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', fit); window.visualViewport.addEventListener('scroll', fit); }
  window.addEventListener('pageshow', fit); fit();

  function svg(inner, cls, vb) { return '<svg class="' + (cls || 'full') + '" viewBox="' + (vb || viewBox()) + '" xmlns="http://www.w3.org/2000/svg">' + Art.defs() + inner + '</svg>'; }
  var showCount = 0;
  /* On a visit from her ball (to paint a gown or make a dance) the round button takes her back to the ball, not to the map. */
  var HOUSE = '<svg viewBox="0 0 60 60"><path d="M10,30 L30,12 L50,30 M16,27 V48 H44 V27" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var visit = '';
  function trip(chapter) { visit = chapter; enterChapter(chapter); }
  function show(name, html) {
    clearTimers(); Voice.stop(); fx.innerHTML = ''; idle(null); onLayout = null; Store.keep();
    stage.dataset.screen = name; scene.innerHTML = html;
    var hb = document.getElementById('btn-home');
    hb.hidden = (name === 'title' || name === 'home'); hb.innerHTML = visit ? '<svg class="std" viewBox="-24 -8 278 244">' + Art.pavilion(S.ball.place) + '</svg>' : HOUSE;
    hb.setAttribute('aria-label', visit ? 'Back to the ball' : 'Back to the kingdom'); delete stage.dataset.show;
    // A second, impatient tap must not land on whatever the new screen puts under her finger.
    var n = ++showCount; stage.classList.add('settling');
    setTimeout(function () { if (n === showCount) stage.classList.remove('settling'); }, name === 'title' ? 0 : (name === 'c1' ? 900 : 450));
  }
  /* Gentle nudge: if nothing is tapped for a while, the screen's own helper runs (and again, less often). */
  var idleFn = null, idleT = null, idleFirst = 12000, idleNext = 20000;
  function armIdle(ms) {
    clearTimeout(idleT);
    if (!idleFn) return;
    idleT = setTimeout(function () {
      if (!idleFn) return;
      if (Voice.busy() || !document.getElementById('parent').hidden) { armIdle(3000); return; }
      idleFn(); armIdle(idleNext);
    }, ms);
  }
  function idle(fn, first, next) { idleFn = fn; idleFirst = first || 12000; idleNext = next || 20000; armIdle(idleFirst); }
  stage.addEventListener('pointerdown', function () { armIdle(idleFirst); }, true);
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  /* Small hands slide while they tap, press for a long time, or rest a thumb on the glass. The browser then sends no click and the
     game seems not to listen. So a finger that goes down and comes up in nearly the same place always counts as a tap. */
  var fingers = {}, clickAt = 0, sentAt = 0;
  document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') fingers[e.pointerId] = { el: e.target, x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  document.addEventListener('pointercancel', function (e) { delete fingers[e.pointerId]; }, true);
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    if (Date.now() - slidAt < 120) { e.stopPropagation(); e.preventDefault(); return; }     // a mouse also clicks where it lets go of what it carried
    if (Date.now() - sentAt < 450) { e.stopPropagation(); e.preventDefault(); return; }     // a late click for a tap that has already been counted
    clickAt = Date.now();
  }, true);
  document.addEventListener('pointerup', function (e) {
    var f = fingers[e.pointerId], up = Date.now(); delete fingers[e.pointerId];
    if (!f || Math.hypot(e.clientX - f.x, e.clientY - f.y) > 44 || up - f.t > 2500) return;
    setTimeout(function () {
      if (clickAt >= up || !f.el.isConnected) return;     // the browser sent its own, however long the answer to it took
      sentAt = Date.now();
      f.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: f.x, clientY: f.y }));
      sentAt = Date.now();
    }, 70);
  }, true);
  /* Everything that can be picked up can be slid as well as tapped. `look` draws a copy that goes along just above her finger (nothing:
     it cannot be picked up now), and `drop(x, y, px, py)` hears where she lets go: her finger, and the middle of the copy. A finger that
     comes up near where it went down was a tap, and the tap answers as always. `take`: the thing itself is gone from its place meanwhile. */
  var LIFT = 34, slidAt = 0;
  function at(x, y) { var r = stage.getBoundingClientRect(), k = r.width / 1024; return { x: (x - r.left) / k, y: (y - r.top) / k, k: k }; }
  function slide(el, wide, look, drop, take) {
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button) return;
      var x0 = e.clientX, y0 = e.clientY, copy = null, over = false;
      function far(ev) { return Math.hypot(ev.clientX - x0, ev.clientY - y0); }
      function move(ev) {
        if (ev.pointerId !== e.pointerId || over) return;
        if (!copy) {
          if (far(ev) < 16) return;
          var inner = look(); if (!inner) { end(ev); return; }
          copy = document.createElement('div'); copy.className = 'carry'; copy.style.width = copy.style.height = wide + 'px'; copy.innerHTML = inner; fx.appendChild(copy);
          if (take) el.style.visibility = 'hidden';
        }
        var p = at(ev.clientX, ev.clientY); copy.style.left = p.x + 'px'; copy.style.top = p.y - LIFT + 'px';
      }
      function end(ev) {
        if (ev.pointerId !== e.pointerId || over) return;
        over = true; document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end);
        if (!copy) return;
        copy.remove(); if (take) el.style.visibility = '';
        if (ev.type !== 'pointerup' || !el.isConnected || far(ev) <= 44) return;
        slidAt = Date.now(); drop(ev.clientX, ev.clientY, ev.clientX, ev.clientY - LIFT * at(0, 0).k);
      }
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    });
  }
  /* A quick double tap on a button that switches something on must not switch it off again. */
  var lastTap = '', lastTapAt = 0;
  function twice(what) {
    var again = what === lastTap && Date.now() - lastTapAt < 450;
    lastTap = what; lastTapAt = Date.now(); return again;
  }
  /* One surprise at a time, but no tap is ever lost. A tap that comes while a surprise is still showing is remembered (the newest one
     counts), cuts that surprise short after a good look at it, and is answered next. */
  function turns() {
    var busy = false, next = null, hurry = null;
    function free() { busy = false; hurry = null; var f = next; next = null; if (f) f(); }
    return {
      busy: function () { return busy; },
      take: function () { busy = true; },
      free: free,
      wait: function (fn) { if (!busy) return false; next = fn; if (hurry) hurry(); return true; },
      /* shows something for ms, or for `least` once she has tapped on; then tidies up */
      show: function (ms, least, tidy) {
        var from = Date.now(), over = false, t = later(end, ms); busy = true;
        function end() { if (over) return; over = true; hurry = null; tidy(); free(); }
        hurry = function () { clearTimeout(t); t = later(end, Math.max(0, from + least - Date.now())); };
        if (next) hurry();
      }
    };
  }
  /* The iPad lets sound start only from a finger, so the very first touch wakes it, whatever kind of tap it was. */
  document.addEventListener('touchend', function wake() { Voice.unlock(); document.removeEventListener('touchend', wake, true); }, true);
  function sparkle(x, y, n) {
    for (var i = 0; i < (n || 10); i++) {
      var d = document.createElement('i'); d.className = 'spark';
      var a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 70;
      d.style.left = x + 'px'; d.style.top = y + 'px';
      d.style.setProperty('--dx', Math.cos(a) * r + 'px'); d.style.setProperty('--dy', Math.sin(a) * r + 'px');
      d.style.animationDelay = (Math.random() * 0.2) + 's';
      fx.appendChild(d); (function (el) { setTimeout(function () { el.remove(); }, 1400); })(d);
    }
  }
  /* A pointing hand that shows where to tap. Only used when help is asked for. */
  function point(x, y, ms, above) {
    var h = document.createElement('div'); h.className = above ? 'hand above' : 'hand'; h.style.left = x + 'px'; h.style.top = y + 'px';
    h.innerHTML = '<svg viewBox="0 0 60 70"><path d="M24,66 C10,60 6,46 12,38 L20,42 L20,10 a6,6 0 0 1 12,0 L32,30 L44,33 a8,8 0 0 1 6,9 L46,60 Q36,70 24,66 Z" fill="#fff" stroke="#4a3f6b" stroke-width="3" stroke-linejoin="round"/></svg>';
    fx.appendChild(h); setTimeout(function () { h.remove(); }, ms || 3000);
  }
  /* The same hand on a button or a picture, wherever this screen has put it. The picture on a button stays visible: the finger
     touches its lower part, or comes from above where the whole hand would not fit on the screen. On a pot of paint, which has
     no picture and hops while the hand is there, it points at the middle: `part` is how far down the finger goes. */
  function pointAt(what, ms, part) {
    var el = typeof what === 'string' ? scene.querySelector(what) : what; if (!el || !el.getClientRects().length) return;      // not there, or not shown yet
    var r = el.getBoundingClientRect(), button = el.tagName === 'BUTTON';
    function on(down) { return at(r.left + r.width / 2, r.top + r.height * (button ? down : .45)); }
    var p = on(part || .74), above = p.y + 78 > 768 + EY; if (above) p = on(.26);
    point(p.x, p.y, ms || 3200, above);
  }
  /* Paw prints from one place to another: Murphy's hint. They begin beside him, not on his face. */
  function trail(a, b, n) {
    for (var i = 1; i <= n; i++) if (i > n - 2 || Math.hypot(b.x - a.x, b.y - a.y) * i / n > 84) (function (i) {
      later(function () {
        var d = document.createElement('div'); d.className = 'paw';
        d.style.left = (a.x + (b.x - a.x) * i / n + (i % 2 ? 10 : -10)) + 'px'; d.style.top = (a.y + (b.y - a.y) * i / n) + 'px';
        d.innerHTML = '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="26" rx="10" ry="8"/><circle cx="8" cy="15" r="4.5"/><circle cx="16" cy="8" r="4.5"/><circle cx="26" cy="8" r="4.5"/><circle cx="33" cy="15" r="4.5"/></svg>';
        fx.appendChild(d); setTimeout(function () { d.remove(); }, 4200);
      }, i * 130);
    })(i);
  }
  function collar() { return S.gown.colors.sash || '#ffd65c'; }

  function act(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }

  // ---------- title ----------
  function title() {
    visit = '';
    show('title', svg(
      Art.wide('title') + Art.stars(70, 1024, 500, 3) +
      Art.moon(900, 300, 56) + Art.palace(640, 300, 1.2) +
      // like the map: each hill is one line from edge to edge
      '<path d="M-440,530 Q-240,632 0,560 Q300,470 600,540 T1024,520 T1464,550 V1310 H-440 Z" fill="#5fa37a"/><path d="M-440,650 Q-300,730 0,660 Q300,590 600,640 T1024,620 T1464,650 V1310 H-440 Z" fill="#74bf86"/>' +
      '<g id="t-cind" class="toy" transform="translate(128.5,229.85) scale(1.05)">' + Art.cinderella(S.gown) + '</g>' +
      '<g id="t-murphy" class="toy" transform="translate(414,520) scale(1.05)">' + Art.murphy(collar()) + '</g>' +
      '<text x="512" y="96" text-anchor="middle" class="title-small">Grace’s</text>' +
      '<text x="512" y="176" text-anchor="middle" class="title-big">Cinderella Story</text>') +
      '<button id="play" class="big-play" aria-label="Play"><svg viewBox="0 0 100 100"><path d="M38,26 L76,50 L38,74 Z" fill="#4a2f00"/></svg></button>');
    document.getElementById('play').onclick = function () { Voice.unlock(); Voice.sfx('magic'); home(); };
    document.getElementById('t-cind').addEventListener('click', function () { act(this, 'spin'); Voice.sfx('twirl'); sparkle(288, 470, 16); });
    document.getElementById('t-murphy').addEventListener('click', function () { act(this, 'hop'); Voice.sfx('bark'); });
  }

  // ---------- kingdom map ----------
  function badge(x, y, inner, done, go, label, state) {
    if (state === 'asleep') return '<g class="place soon badge-asleep" data-soon="' + go + '"><circle cx="' + x + '" cy="' + y + '" r="38" fill="#cfc8ee" stroke="#8f86c9" stroke-width="5"/>' +
      '<g transform="translate(' + (x - 24) + ',' + (y - 24) + ') scale(.8)" opacity=".45">' + inner + '</g><text class="zz" x="' + (x + 30) + '" y="' + (y - 30) + '">z</text></g>';
    return '<g class="place go' + (state === 'next' ? ' next' : '') + '" data-go="' + go + '" role="button" tabindex="0" aria-label="' + label + '">' +
      '<circle class="badge-ring" cx="' + x + '" cy="' + y + '" r="46" fill="#fff6c9" opacity=".35"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="38" fill="#fffbe6" stroke="#e0a72a" stroke-width="5"/>' +
      '<g transform="translate(' + (x - 24) + ',' + (y - 24) + ') scale(.8)">' + inner + '</g>' +
      (done ? '<g transform="translate(' + (x + 30) + ',' + (y - 28) + ')">' + Art.sticker('star') + '</g>' : '') + '</g>';
  }
  var CHAPTERS = ['c1', 'c2', 'c3', 'c4', 'c5'];
  function enterChapter(id) { ({ c1: Ch1, c2: Ch2, c3: Ch3, c4: Ch4, c5: Ch5, dress: Dress, ball: Ball })[id].enter(); }
  function home(arrival) {
    if (visit) { var from = visit; visit = ''; if (from === 'c2') Ch2.back(); Ball.enter(from); return; }
    var flags = { c1done: S.c1.done > 0, c2done: S.c2.done > 0, c3done: S.c3.done > 0, c4done: S.c4.done > 0, c5done: S.c5.done > 0 };
    var next = CHAPTERS.filter(function (c) { return !flags[c + 'done']; })[0] || '';   // the one badge that pulses
    var gownIcon = '<path d="M22,4 h16 l4,14 l14,36 h-52 l14,-36 Z" fill="#f78fb8" stroke="#4a3f6b" stroke-width="2.5" stroke-linejoin="round"/><path d="M19,18 h22" stroke="#ffd65c" stroke-width="5"/>';
    var wandIcon = '<path d="M12,52 L40,20" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><g transform="translate(42,18) scale(1.3)">' + Art.sticker('star') + '</g>';
    var noteIcon = '<path d="M22,46 V14 L46,8 V40" fill="none" stroke="#7a56c9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="15" cy="47" rx="9" ry="7" fill="#7a56c9"/><ellipse cx="39" cy="41" rx="9" ry="7" fill="#7a56c9"/>';
    var slipIcon = '<g transform="translate(-4,10) scale(.82)">' + Art.slipper() + '</g>';
    var where = { c1: [190, 258], c2: [345, 112], c3: [620, 560], c4: [762, 168], c5: [591, 186] };
    var pawIcon = '<g fill="#7a56c9"><ellipse cx="30" cy="40" rx="15" ry="12"/><ellipse cx="11" cy="24" rx="6.5" ry="8"/><ellipse cx="23" cy="13" rx="6.5" ry="8"/><ellipse cx="38" cy="13" rx="6.5" ry="8"/><ellipse cx="50" cy="24" rx="6.5" ry="8"/></g>';
    var cakeIcon = '<g class="std" transform="translate(-3,-27) scale(.44)">' + Art.cake(3, true) + '</g>';
    /* Murphy's dressing room, Grace's ball and the dance studio in the palace are always open too. They call to her only once the
       story is finished and she has not looked inside yet. */
    function calls(room) { return !next && !S.seen[room]; }
    function extra(id, x, y, icon, label) { return badge(x, y, icon, false, id, label, calls(id === 'dress' ? 'murphy' : 'ball') ? 'next' : ''); }
    function b(id, icon, label) { return badge(where[id][0], where[id][1], icon, flags[id + 'done'], id, label, next === id || (id === 'c4' && calls('studio')) ? 'next' : ''); }
    show('home', svg(Art.map(flags) +
      '<rect class="place go" data-go="c1" x="60" y="290" width="225" height="250" fill="transparent"/>' +
      '<rect class="place go" data-go="c2" x="285" y="150" width="120" height="140" fill="transparent"/>' +
      (flags.c3done ? '<g transform="translate(668,452) scale(.3)">' + Art.coach(S.coach) + '</g>' : '') +
      b('c1', Art.item('ribbon'), 'Chapter 1: morning at the chateau') + b('c2', gownIcon, 'Chapter 2: the gown') +
      b('c3', wandIcon, 'Chapter 3: the pumpkin coach') + b('c4', noteIcon, 'Chapter 4: the ball') + b('c5', slipIcon, 'Chapter 5: midnight and the slipper') +
      '<g class="place go" data-go="ball"><g class="std" transform="translate(770,484) scale(.96)">' + Art.pavilion(S.ball.place) + '</g><rect x="752" y="480" width="262" height="226" fill="transparent"/></g>' + extra('ball', 880, 630, cakeIcon, 'Your own ball') +
      '<g class="place go" data-go="dress"><g class="std" transform="translate(168,634)">' + Art.trunk() + '</g><rect x="160" y="630" width="138" height="118" fill="transparent"/></g>' + extra('dress', 178, 616, pawIcon, 'Murphy’s dressing room') +
      '<g id="map-cind" class="toy" transform="translate(436.8,425.7) scale(.44)">' + Art.cinderella(S.gown) + '</g>' +
      '<g id="map-murphy" class="toy" transform="translate(300,560) scale(.62)">' + Art.murphy(collar()) + '</g>' +
      (flags.c1done ? '<g class="map-mouse toy" transform="translate(92,470) scale(.6)">' + Art.mouse('jaq') + '</g>' + (Art.riding(S.murphy) ? '' : '<g class="map-mouse toy" transform="translate(128,480) scale(.6)">' + Art.mouse('gus') + '</g>') : '')));
    S.visits++; Store.save();
    // After a chapter, the narrator points at the next unfinished one (she may have played them in any order).
    var open = { c1: 'home_back', c2: 'home_ch2_open', c3: 'home_ch3_open', c4: 'home_ch4_open', c5: 'home_ch5_open' };
    var arrive = {}; CHAPTERS.forEach(function (c) { arrive[c] = next ? open[next] : 'home_all_done'; });
    var line = arrive[arrival] || (S.visits <= 1 && !flags.c1done ? 'home_first' : (arrival ? null : 'home_back'));
    if (line) later(function () { Voice.say(line); }, 500);
    // A quiet, wordless invitation only: a hand on the next chapter. Every chapter is always open.
    idle(function () { if (next) point(where[next][0], where[next][1] + 42, 3200); else point(880, 672, 3200); }, 20000, 40000);
    if (arrival && arrive[arrival] && next) later(function () { sparkle(where[next][0], where[next][1], 22); Voice.sfx('magic'); }, 600);
    scene.querySelectorAll('.go').forEach(function (el) {
      el.addEventListener('click', function () { Voice.sfx('pop'); enterChapter(el.dataset.go); });
    });
    scene.querySelectorAll('.map-mouse').forEach(function (g) { g.addEventListener('click', function () { g.classList.remove('bounce'); void g.getBoundingClientRect(); g.classList.add('bounce'); Voice.sfx('peek'); }); });
    document.getElementById('map-cind').addEventListener('click', function () { this.classList.remove('spin'); void this.getBoundingClientRect(); this.classList.add('spin'); Voice.sfx('twirl'); sparkle(486, 520, 12); });
    document.getElementById('map-murphy').addEventListener('click', function () { this.classList.remove('hop'); void this.getBoundingClientRect(); this.classList.add('hop'); Voice.sfx('bark'); later(function () { enterChapter('dress'); }, 620); });
  }

  // ---------- story cards ----------
  var CARDS = {
    c1_story: function () {
      return '<rect width="760" height="440" fill="url(#wall)"/><rect y="340" width="760" height="100" fill="url(#wood)"/>' +
        '<g transform="translate(80,40) scale(.82)">' + Art.cinderella(Store.plainGown()) + '</g>' +
        '<g transform="translate(330,300) scale(1.1)">' + Art.mouse('jaq') + '</g><g transform="translate(430,296) scale(1.15)">' + Art.mouse('gus') + '</g>' +
        '<g class="float"><ellipse cx="560" cy="130" rx="170" ry="96" fill="#fff" stroke="#4a3f6b" stroke-width="3"/><circle cx="420" cy="232" r="14" fill="#fff" stroke="#4a3f6b" stroke-width="3"/><circle cx="392" cy="262" r="8" fill="#fff" stroke="#4a3f6b" stroke-width="3"/>' +
        '<g transform="translate(430,96) scale(1.15)">' + Art.item('ribbon') + '</g><g transform="translate(530,96) scale(1.15)">' + Art.item('thread') + '</g><g transform="translate(628,96) scale(1.15)">' + Art.item('pins') + '</g></g>';
    },
    c1_surprise: function () {
      return '<rect width="760" height="440" fill="url(#attic)"/><rect y="360" width="760" height="80" fill="url(#wood)"/>' +
        '<circle class="glow-pulse" cx="380" cy="210" r="210" fill="url(#glow)" opacity=".5"/>' +
        '<g transform="translate(250,20) scale(.86)">' + Art.cinderella(S.gown) + '</g>' +
        '<g transform="translate(120,290) scale(1.2)">' + Art.mouse('jaq') + '</g><g transform="translate(560,286) scale(1.25)">' + Art.mouse('gus') + '</g>' +
        '<g transform="translate(180,230) scale(.9)">' + Art.item('thread') + '</g><g transform="translate(540,220) scale(.9)">' + Art.item('ribbon') + '</g>';
    },
    c2_surprise: function () {
      return '<rect width="760" height="440" fill="url(#sky-night)"/>' + Art.stars(40, 760, 260, 9) + Art.moon(640, 80, 40) +
        '<path d="M0,330 Q200,270 400,320 T760,300 V440 H0 Z" fill="#5fa37a"/>' +
        '<g transform="translate(80,50) scale(.8)">' + Art.cinderella(S.gown) + '</g><g transform="translate(300,290) scale(.75)">' + Art.murphy(collar()) + '</g>' +
        '<circle class="glow-pulse" cx="570" cy="330" r="150" fill="url(#pumpkin-glow)"/>' +
        '<g transform="translate(500,270)" stroke="#b5651d" stroke-width="3" fill="#ffb347"><ellipse cx="70" cy="60" rx="70" ry="54"/><ellipse cx="70" cy="60" rx="38" ry="54"/><ellipse cx="70" cy="60" rx="10" ry="54"/></g>' +
        '<path d="M570,278 q-2,-22 16,-26" fill="none" stroke="#3f8f57" stroke-width="8" stroke-linecap="round"/>';
    }
  };
  function story(id, next) {
    show('story', '<div class="card">' + svg((CARDS[id] || window.Cards[id])(), 'card-art', '0 0 760 440') + '</div>' +
      '<button id="story-next" class="gold-round" aria-label="Go on"><svg viewBox="0 0 100 100"><path d="M30,50 H66 M52,34 L68,50 L52,66" fill="none" stroke="#4a2f00" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></button>');
    Voice.sfx('magic');
    later(function () { Voice.say(id); }, 400);
    var shownAt = Date.now();
    document.getElementById('story-next').onclick = function () { if (Date.now() - shownAt < 1200) return; Voice.sfx('pop'); next(); };
    idle(function () { point(940, 640, 3000); }, 16000, 20000);
  }

  // ---------- HUD and grown-ups ----------
  document.getElementById('btn-home').onclick = function () { Voice.sfx('pop'); home('back'); };

  var parent = document.getElementById('parent'), holdT = null, held = false, pb = document.getElementById('btn-parent');
  function openParent() {
    var have = Object.keys(window.CQ_AUDIO_DATA || {}).length, total = Object.keys(window.CQ_LINES || {}).length;
    document.getElementById('parent-info').textContent = 'Version 9: chapters 1 to 5, Murphy’s dressing room and Grace’s own ball. Narrator recordings built into this file: ' + have + ' of ' + total +
      '. Lines without a recording appear as words on the screen. Progress, gowns, Murphy’s clothes and ball pictures are saved in this browser on this device. The closet holds ' +
      Store.CLOSET_MAX + ' gowns and the album ' + Store.ALBUM_MAX + ' pictures; after that the oldest makes room. Safari may clear a page that nobody has opened for a week. A Home Screen icon keeps what she makes, in a closet of its own.';
    document.getElementById('opt-captions').checked = S.captions; document.getElementById('opt-sound').checked = S.sound; parent.hidden = false; held = true;
  }
  document.addEventListener('pointerdown', function () { held = false; }, true);      // the finger that opened the panel is still down: lifting it closes nothing
  ['pointerdown'].forEach(function (ev) { pb.addEventListener(ev, function () { holdT = setTimeout(openParent, 2000); }); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { pb.addEventListener(ev, function () { clearTimeout(holdT); }); });
  document.getElementById('opt-sound').onchange = function () { S.sound = this.checked; Store.save(); Voice.setSound(S.sound); };
  document.getElementById('opt-captions').onchange = function () { S.captions = this.checked; Store.save(); Voice.setCaptions(S.captions); };
  document.getElementById('parent-ch1').onclick = function () { if (visit === 'c2') Ch2.back(); visit = ''; S.c1.round = 0; S.c1.have = []; Store.save(); closeParent(); Ch1.enter(); };
  var resetBtn = document.getElementById('parent-reset'), resetText = resetBtn.textContent, resetArmed = false;
  function closeParent() { parent.hidden = true; resetArmed = false; resetBtn.textContent = resetText; }
  resetBtn.onclick = function () {      // two taps, so a stray finger cannot wipe the story
    if (!resetArmed) { resetArmed = Date.now(); resetBtn.textContent = 'Tap again to start the whole story over'; return; }
    if (Date.now() - resetArmed < 1000) return;      // a double tap is not a second thought
    Store.restartStory(); closeParent(); title();
  };
  document.getElementById('parent-close').onclick = closeParent;
  parent.addEventListener('click', function (e) { if (e.target === parent && !held) closeParent(); });

  Voice.setSound(S.sound); Voice.setCaptions(S.captions);
  function clearHands() { fx.querySelectorAll('.hand').forEach(function (h) { h.remove(); }); }
  window.App = { trip: trip, visiting: function () { return !!visit; }, clearHands: clearHands, ex: function () { return EX; }, ey: function () { return EY; }, tall: function () { return tall; }, layout: layout,
    twice: twice, slide: slide, at: at, turns: turns, svg: svg, show: show, home: home, story: story, sparkle: sparkle, point: point, pointAt: pointAt, trail: trail, later: later, idle: idle, collar: collar, scene: scene, title: title };
  title();
})();

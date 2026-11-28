/* Chapter 4: the ball. First the bells play a short tune and she plays it back (three times, each lights a chandelier).
   Then she makes her own tune, picks a dance, and Cinderella and the Prince dance to it. */
(function () {
  'use strict';
  var S = Store.s, st = null;
  var ARROW = '<svg viewBox="0 0 100 100"><path d="M30,50 H66 M52,34 L68,50 L52,66" fill="none" stroke="#4a2f00" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NOTE = '<svg viewBox="0 0 100 100"><path d="M40,70 V28 L72,20 V62" fill="none" stroke="#4a2f00" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="31" cy="71" rx="12" ry="9" fill="#4a2f00"/><ellipse cx="63" cy="63" rx="12" ry="9" fill="#4a2f00"/></svg>';
  var BELLS = [
    { c: '#6fb7f2', d: '#2c6fb5', f: 523.25 }, { c: '#f78fb8', d: '#c94f86', f: 659.25 },
    { c: '#ffd65c', d: '#c98a12', f: 783.99 }, { c: '#86dcb4', d: '#3f8f57', f: 1046.5 }
  ];
  var BX = [232, 382, 532, 682], BY = 606, LENGTHS = [2, 3, 3], MAX = 8;
  var STYLES = ['twirl', 'hop', 'sway'];
  function $(q) { return App.scene.querySelector(q); }
  function again(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }

  function styleIcon(i) {
    if (i === 0) return '<svg viewBox="0 0 100 100"><path d="M76,50 A26,26 0 1 1 50,24" fill="none" stroke="#7a56c9" stroke-width="9" stroke-linecap="round"/><path d="M40,10 L56,24 L40,38" fill="none" stroke="#7a56c9" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (i === 1) return '<svg viewBox="0 0 100 100"><path d="M50,82 V26 M30,44 L50,22 L70,44" fill="none" stroke="#c94f86" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M28,88 H72" stroke="#c94f86" stroke-width="7" stroke-linecap="round"/></svg>';
    return '<svg viewBox="0 0 100 100"><path d="M14,50 H86 M30,32 L12,50 L30,68 M70,32 L88,50 L70,68" fill="none" stroke="#2c6fb5" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function enter() { if (S.c4.done === 0) App.story('c4_story', begin); else begin(); }
  function begin() {
    st = { phase: 'echo', round: 0, seq: [], at: 0, turn: false, misses: 0, guided: false, playing: false, done: false, first: false, said: false, token: 0 };
    var s = Art.ballroom();
    [250, 512, 774].forEach(function (x, i) { s += '<g class="ch" data-ch="' + i + '" transform="translate(' + x + ',92)">' + Art.chandelier(false) + '</g>'; });
    s += '<g id="c4-strip" style="display:none"><rect x="312" y="536" width="400" height="54" rx="27" fill="#fffbe6" stroke="#e0a72a" stroke-width="4" opacity=".96"/><g id="c4-dots"></g></g>';
    s += '<g transform="translate(64,470)"><rect x="-6" y="62" width="150" height="34" rx="8" fill="#c9413f" stroke="#8f2c2a" stroke-width="3"/></g>' +
      '<g id="c4-gus" class="toy" transform="translate(70,382) scale(1.7)">' + Art.mouse('gus') + '</g>';
    s += '<g id="dancers"><g class="d d1" transform="translate(322,222) scale(.66)">' + Art.cinderella(S.gown) + '</g><g class="d d2" transform="translate(486,222) scale(.66)">' + Art.prince() + '</g></g>';
    BELLS.forEach(function (b, i) {
      s += '<g class="bell" data-bell="' + i + '" transform="translate(' + BX[i] + ',' + BY + ')"><circle class="bell-glow" cx="60" cy="76" r="84" fill="url(#glow)"/>' + Art.bell(b.c, b.d) + '<rect class="hit" x="-12" y="-6" width="144" height="162" fill="transparent"/></g>';
    });
    s += '<g id="c4-murphy" class="toy" transform="translate(56,620) scale(.6)">' + Art.murphy(App.collar()) + '</g>';
    var styles = STYLES.map(function (n, i) { return '<button class="c4-style" data-style="' + i + '" aria-label="Dance ' + (i + 1) + '">' + styleIcon(i) + '</button>'; }).join('');
    App.show('c4', App.svg(s) +
      '<div id="c4-tools" hidden><button id="c4-undo" class="tool-btn" aria-label="Take the last note away"><svg viewBox="0 0 60 60"><path d="M22,14 L8,28 L22,42 M8,28 H38 a14,14 0 0 1 0,28 H26" fill="none" stroke="#7a56c9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<div id="c4-styles">' + styles + '</div><button id="c4-play" class="gold-round" aria-label="Start the dance">' + NOTE + '</button></div>' +
      '<button id="c4-next" class="gold-round" hidden aria-label="Go on">' + ARROW + '</button>');
    App.scene.querySelectorAll('.bell').forEach(function (g) { g.addEventListener('click', function () { tapBell(Number(g.dataset.bell)); }); });
    App.scene.querySelectorAll('.c4-style').forEach(function (b) { b.addEventListener('click', function () { S.dance = Number(b.dataset.style); Store.save(); Voice.sfx('pop'); marks(); step(1); App.later(function () { step(0); }, 380); }); });
    document.getElementById('c4-undo').onclick = function () { if (st.playing || !S.tune.length) return; S.tune.pop(); Store.save(); Voice.sfx('pop'); dots(-1); };
    document.getElementById('c4-play').onclick = perform;
    document.getElementById('c4-next').onclick = complete;
    $('#c4-murphy').addEventListener('click', help);
    $('#c4-gus').addEventListener('click', function () { again($('#c4-gus'), 'bounce'); if (st.phase === 'echo' && st.turn) playSeq(false); });
    marks(); listening(true);
    App.later(function () { Voice.say('c4_start'); whenQuiet(function () { newSeq(); }); }, 500);
    App.idle(nudge, 20000, 30000);
  }
  function marks() { App.scene.querySelectorAll('.c4-style').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.style) === S.dance); }); }
  /* Run fn once the narrator has finished (never waits more than about eight seconds). */
  function whenQuiet(fn) {
    var tok = ++st.token, n = 0;
    (function wait() {
      if (!st || tok !== st.token) return;
      if (Voice.busy() && n++ < 55) { App.later(wait, 150); return; }
      App.later(function () { if (st && tok === st.token) fn(); }, 350);
    })();
  }
  function ring(i, quiet) {
    var g = $('.bell[data-bell="' + i + '"]'); if (!g) return;
    again(g, 'ring'); if (!quiet) Voice.note(BELLS[i].f, 0.7);
    clearTimeout(g._rt); g._rt = setTimeout(function () { g.classList.remove('ring'); }, 650);   // so it dims again while she is listening
  }
  function newSeq() {
    var n = LENGTHS[st.round], seq = [], last = -1;
    for (var k = 0; k < n; k++) { var v; do { v = Math.floor(Math.random() * 4); } while (v === last); seq.push(v); last = v; }
    st.seq = seq; st.misses = st.guided ? 2 : 0; playSeq(st.guided);
  }
  function playSeq(withHand) {
    st.turn = false; st.at = 0; clearWant(); listening(true);
    var tok = ++st.token;
    again($('#c4-gus'), 'bounce');
    st.seq.forEach(function (b, k) {
      App.later(function () {
        if (!st || tok !== st.token) return; ring(b);
        if (withHand) App.point(BX[b] + 60, BY + 40, 620);
      }, 300 + k * 760);
    });
    App.later(function () { if (!st || tok !== st.token) return; st.turn = true; listening(false); if (st.guided) want(); }, 300 + st.seq.length * 760);
  }
  /* While the bells show the tune they are dimmed, and they brighten when it is her turn: a cue that works without sound. */
  function listening(on) { var v = App.scene.querySelector('svg'); if (v) v.classList.toggle('listen', !!on); }
  function clearWant() { App.scene.querySelectorAll('.bell.want').forEach(function (g) { g.classList.remove('want'); }); }
  function want() { clearWant(); var g = $('.bell[data-bell="' + st.seq[st.at] + '"]'); if (g) g.classList.add('want'); }
  function tapBell(i) {
    if (!st || st.playing) return;
    if (st.phase !== 'echo') {
      ring(i);
      if (S.tune.length < MAX) { S.tune.push(i); Store.save(); dots(S.tune.length - 1); } else again($('#c4-strip'), 'bounce');
      return;
    }
    if (!st.turn) return;           // the bells are still showing her the tune
    ring(i);
    var now = Date.now();
    if (i !== st.seq[st.at] && st.ok && st.ok.i === i && now - st.ok.t < 450) return;   // a double tap on a right bell is not a mistake
    if (i === st.seq[st.at]) {
      st.ok = { i: i, t: now }; st.at++;
      if (st.at < st.seq.length) { if (st.guided) want(); return; }
      st.turn = false; clearWant(); if (st.round + 1 < LENGTHS.length) listening(true);
      var ch = $('.ch[data-ch="' + st.round + '"] .chandelier'); if (ch) ch.classList.add('lit');
      App.later(function () { Voice.sfx('found'); App.sparkle([250, 512, 774][st.round - 1] || 250, 110, 18); }, 350);
      st.round++;
      if (st.round >= LENGTHS.length) { App.later(compose, 1200); return; }
      App.later(function () { Voice.say('c4_echo_good'); whenQuiet(newSeq); }, 500);
    } else {
      st.turn = false; st.misses++; clearWant(); listening(true);
      if (st.misses >= 2) st.guided = true;     // after two tries the bells light up one at a time and wait for her, for the rest of the game
      App.later(function () { Voice.sfx('nope'); Voice.say('c4_echo_try'); whenQuiet(function () { playSeq(st.misses >= 2); }); }, 450);
    }
  }
  function dots(popIndex) {
    var s = '';
    for (var k = 0; k < MAX; k++) {
      var x = 344 + k * 48, n = S.tune[k];
      s += n === undefined ? '<circle cx="' + x + '" cy="563" r="9" fill="#e9defb"/>' :
        '<circle' + (k === popIndex ? ' class="pop"' : '') + ' data-dot="' + k + '" cx="' + x + '" cy="563" r="17" fill="' + BELLS[n].c + '" stroke="' + BELLS[n].d + '" stroke-width="3"/>';
    }
    $('#c4-dots').innerHTML = s;
  }
  function compose() {
    st.phase = 'compose'; st.turn = false; ++st.token; listening(false);
    $('#c4-strip').style.display = ''; dots(-1);
    document.getElementById('c4-tools').hidden = false;
    App.sparkle(512, 300, 30); Voice.sfx('magic');
    Voice.say('c4_compose');
  }
  function step(k) {
    var d = $('#dancers'); if (!d) return;
    d.setAttribute('class', 'dance-' + STYLES[S.dance] + (k % 2 ? ' beat' : ''));
  }
  function perform() {
    if (!st || st.playing || st.phase === 'echo') return;
    if (!S.tune.length) { Voice.sfx('nope'); App.point(BX[1] + 60, BY + 40, 2600); return; }
    st.playing = true; Voice.sfx('pop'); App.clearHands();
    var tune = S.tune.concat(S.tune), tok = ++st.token;
    document.getElementById('c4-tools').classList.add('off');
    tune.forEach(function (b, k) {
      App.later(function () {
        if (!st || tok !== st.token) return;
        ring(b); step(k + 1);
        var dot = $('[data-dot="' + (k % S.tune.length) + '"]'); if (dot) again(dot, 'pop');
        if (k % 3 === 0) App.sparkle(380 + Math.random() * 260, 300 + Math.random() * 160, 6);
      }, 200 + k * 430);
    });
    App.later(function () {
      if (!st || tok !== st.token) return;
      st.playing = false; step(0); document.getElementById('c4-tools').classList.remove('off');
      App.sparkle(512, 330, 34); Voice.sfx('twirl');
      if (!st.said) { st.said = true; Voice.say('c4_dance'); }
      if (!st.done) { st.done = true; st.first = S.c4.done === 0; S.c4.done++; Store.save(); }
      document.getElementById('c4-next').hidden = false;
    }, 400 + tune.length * 430);
  }
  function complete() {
    Voice.sfx('pop');
    if (st.first) App.story('c4_surprise', function () { App.home('c4'); }); else App.home('back');
  }
  /* Murphy helps when she asks. In the echo game he has the bells play again with a hand on each one. */
  function help() {
    if (!st) return;
    again($('#c4-murphy'), 'hop'); Voice.sfx('bark');
    if (st.playing) return;
    if (st.phase === 'echo') { if (st.turn) { st.misses = Math.max(st.misses, 2); st.guided = true; playSeq(true); } return; }   // she asked: the bells now wait for her one at a time
    if (!document.getElementById('c4-next').hidden) { App.point(930, 640, 3000); return; }
    if (!S.tune.length) App.point(BX[1] + 60, BY + 40, 3000); else App.point(934, 470, 3000);
  }
  function nudge() {
    if (!st || st.playing) return;
    if (!document.getElementById('c4-next').hidden) { App.point(930, 640, 3000); return; }
    again($('#c4-murphy'), 'hop'); Voice.sfx('bark');
  }

  Cards.c4_story = function () {
    var s = '<rect width="760" height="300" fill="url(#ballwall)"/><rect y="300" width="760" height="140" fill="url(#ballfloor)"/>';
    [90, 310, 530].forEach(function (x) { s += '<path d="M' + x + ',270 V110 a50,50 0 0 1 100,0 V270 Z" fill="#1c2260" stroke="#ffd65c" stroke-width="5"/>'; });
    return s + '<g transform="translate(250,60) scale(.78)">' + Art.cinderella(S.gown) + '</g><g transform="translate(400,60) scale(.78)">' + Art.prince() + '</g>' +
      '<g transform="translate(40,286) scale(.42)">' + Art.coach(S.coach) + '</g><g transform="translate(640,310) scale(.6)">' + Art.murphy(App.collar()) + '</g>';
  };
  Cards.c4_surprise = function () {
    return '<rect width="760" height="440" fill="url(#sky-night)"/>' + Art.stars(40, 760, 300, 23) +
      '<rect x="270" y="150" width="220" height="290" fill="#cfc8ee" stroke="#8f86c9" stroke-width="4"/><path d="M250,150 L380,40 L510,150 Z" fill="#8c7be0" stroke="#5b4bb5" stroke-width="4"/>' +
      '<circle class="glow-pulse" cx="380" cy="250" r="130" fill="url(#glow)" opacity=".8"/>' +
      '<circle cx="380" cy="250" r="78" fill="#fffbe6" stroke="#c98a12" stroke-width="9"/><g stroke="#4a3f6b" stroke-width="5" stroke-linecap="round"><path d="M380,184 v12 M380,304 v12 M314,250 h12 M434,250 h12"/><path d="M380,250 V196" stroke-width="9"/></g><circle cx="380" cy="250" r="8" fill="#4a3f6b"/>' +
      '<g transform="translate(60,170) scale(.56)">' + Art.cinderella(S.gown) + '</g><g transform="translate(560,300) scale(.6)">' + Art.murphy(App.collar()) + '</g>';
  };
  window.Ch4 = { enter: enter, BELLS: BELLS, _st: function () { return st ? { phase: st.phase, round: st.round, seq: st.seq.slice(), turn: st.turn, guided: st.guided } : null; } };
})();

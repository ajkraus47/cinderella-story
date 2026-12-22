/* Chapter 4: the ball. First the bells play a short tune and she plays it back (three times, each lights a chandelier).
   She may also go straight to composing with the button that shows notes, pairing each note with a dance step. */
(function () {
  'use strict';
  var S = Store.s, st = null, told = false;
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
  function enter() {
    if (App.visiting() || (S.tune.length && S.c4.done)) begin(true);      // coming from her ball, she wants the studio straight away
    else if (!S.c4.done) App.story('c4_story', begin);
    else begin();
  }
  function begin(studio, history) {
    st = { edit: -1, history: history || [], phase: 'echo', round: studio ? 0 : S.c4.lit, seq: [], at: 0, turn: false, misses: 0, guided: false, playing: false, done: false, first: false, said: false, telling: false, full: 0, turns: 0, token: 0 };
    var s = Art.ballroom();
    [250, 512, 774].forEach(function (x, i) { s += '<g class="ch" data-ch="' + i + '" transform="translate(' + x + ',92)">' + Art.chandelier(i < st.round) + '</g>'; });
    s += '<g transform="translate(64,470)"><rect x="-6" y="62" width="150" height="34" rx="8" fill="#c9413f" stroke="#8f2c2a" stroke-width="3"/></g>' +
      '<g id="c4-gus" class="toy" transform="translate(70,382) scale(1.7)">' + Art.mouse('gus') + '</g>';
    s += '<g id="dancers" class="toy"><g class="d d1" transform="translate(331,203) scale(.65)">' + Art.cinderella(S.gown) + '</g><g class="d d2" transform="translate(507,217) scale(.65)">' + Art.prince() + '</g></g>';
    BELLS.forEach(function (b, i) {
      s += '<g class="bell" data-bell="' + i + '" transform="translate(' + BX[i] + ',' + BY + ')"><circle class="bell-glow" cx="60" cy="76" r="84" fill="url(#glow)"/>' + Art.bell(b.c, b.d) + '<rect class="hit" x="-12" y="-6" width="144" height="162" fill="transparent"/></g>';
    });
    s += '<g id="c4-murphy" class="toy" transform="translate(56,620) scale(.6)">' + Art.murphy(App.collar()) + '</g>';
    var styles = STYLES.map(function (n, i) { return '<button class="c4-style" data-style="' + i + '" aria-label="' + n + '">' + styleIcon(i) + '</button>'; }).join('');
    App.show('c4', App.svg(s) +
      '<button id="c4-studio" class="tool-btn" aria-label="Make your own dance">' + NOTE + '</button>' +
      '<button id="c4-echo" class="tool-btn" hidden aria-label="Play the bell memory game"><svg viewBox="0 0 200 165">' +
        '<g transform="translate(0 6) scale(.85)">' + Art.bell(BELLS[0].c, BELLS[0].d) + '</g>' +
        '<g transform="translate(80 12)">' + Art.bell(BELLS[1].c, BELLS[1].d) + '</g></svg></button>' +
      '<div id="c4-tools" hidden><div id="c4-strip" role="group" aria-label="Your dance"></div>' +
      '<button id="c4-undo" class="tool-btn" aria-label="Undo a change or remove the last note"><svg viewBox="0 0 60 60"><path d="M22,14 L8,28 L22,42 M8,28 H38 a14,14 0 0 1 0,28 H26" fill="none" stroke="#7a56c9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<div id="c4-styles">' + styles + '</div><button id="c4-play" class="gold-round" aria-label="Start the dance">' + NOTE + '</button></div>' +
      '<button id="c4-next" class="gold-round" hidden aria-label="Go on">' + ARROW + '</button>');
    App.scene.querySelectorAll('.bell').forEach(function (g) { g.addEventListener('click', function () { tapBell(Number(g.dataset.bell)); }); });
    App.scene.querySelectorAll('.c4-style').forEach(function (b) { b.onclick = function () { chooseStep(Number(b.dataset.style)); }; });
    $('#c4-undo').onclick = undo;
    $('#c4-studio').onclick = function () { begin(true, st.history); };
    $('#c4-echo').onclick = function () { begin(false, st.history); };
    $('#dancers').onclick = function () {
      if (st.phase !== 'echo') { if (!st.playing) perform(); return; }
      cut(); dance($('#dancers'), st.turns++ % 3); if (st.turn) Voice.sfx('pop');      // in the bell game they dance one step, quietly while the bells play, and the game goes on
    };
    $('#c4-strip').onclick = function (event) {
      var beat = event.target.closest('button');
      if (beat && !st.playing) selectBeat(Number(beat.dataset.dot));
    };
    document.getElementById('c4-play').onclick = perform;
    document.getElementById('c4-next').onclick = complete;
    $('#c4-murphy').addEventListener('click', help);
    $('#c4-gus').addEventListener('click', function () { again($('#c4-gus'), 'bounce'); cut(); if (st.phase === 'echo' && st.turn) playSeq(false); });
    if (studio) compose();
    else {
      listening(true);
      // how the game goes is told once. After that the bells begin straight away
      App.later(function () {
        if (!told) { told = st.telling = true; Voice.say('c4_start'); }
        whenQuiet(function () { st.telling = false; newSeq(); });
      }, 500);
    }
    App.idle(nudge, 20000, 30000);
  }
  /* Run fn once the narrator has finished (never waits more than about eight seconds). */
  function whenQuiet(fn) {
    var tok = ++st.token, n = 0;
    (function wait() {
      if (!st || tok !== st.token) return;
      if (Voice.busy() && n++ < 55) { App.later(wait, 150); return; }
      App.later(function () { if (st && tok === st.token) fn(); }, 350);
    })();
  }
  /* While she is being told how the game goes, a touch on anybody or any bell begins it. */
  function cut() { if (st.telling) { st.telling = false; Voice.stop(); } }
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
      App.clearHands(); ring(i);
      var at = st.edit < 0 ? S.tune.length : st.edit;
      if (at === MAX) {          // full: the tune stays as it is and all its beads hop. The second time a hand shows that it can be danced now
        [].forEach.call($('#c4-strip').children, function (el, k) { App.later(function () { if (el.isConnected) again(el, 'pop'); }, k * 60); });
        if (++st.full > 1) App.pointAt('#c4-play', 2600);
        return;
      }
      if (S.tune[at] !== i) {
        remember();
        S.tune[at] = i;
        if (st.edit < 0) S.steps[at] = S.dance;
        Store.save();
      }
      dance($('#dancers'), S.steps[at]);
      st.edit = -1;
      score(at);
      return;
    }
    if (!st.turn) { again($('.bell[data-bell="' + i + '"]'), 'wait'); cut(); return; }      // the bells are still showing her the tune: this one only wiggles
    ring(i);
    var now = Date.now();
    if (i !== st.seq[st.at] && st.ok && st.ok.i === i && now - st.ok.t < 450) return;   // a double tap on a right bell is not a mistake
    if (i === st.seq[st.at]) {
      st.ok = { i: i, t: now }; st.at++;
      if (st.at < st.seq.length) { if (st.guided) want(); return; }
      st.turn = false; clearWant(); if (st.round + 1 < LENGTHS.length) listening(true);
      var ch = $('.ch[data-ch="' + st.round + '"] .chandelier'); if (ch) ch.classList.add('lit');
      App.later(function () { Voice.sfx('found'); App.sparkle([250, 512, 774][st.round - 1] || 250, 110, 18); }, 350);
      S.c4.lit = ++st.round % LENGTHS.length; Store.save();      // what she has lit stays lit, also after a look into the studio, at the map, or tomorrow
      if (st.round >= LENGTHS.length) { App.later(compose, 1200); return; }
      App.later(function () { Voice.say('c4_echo_good'); whenQuiet(newSeq); }, 500);
    } else {
      st.turn = false; st.misses++; clearWant(); listening(true);
      if (st.misses >= 2) st.guided = true;     // after two tries the bells light up one at a time and wait for her, for the rest of the game
      App.later(function () { Voice.sfx('nope'); Voice.say('c4_echo_try'); whenQuiet(function () { playSeq(st.misses >= 2); }); }, 450);
    }
  }
  // Select a bead to hear it and change its step or note. A bell then returns to appending.
  function selectBeat(k) {
    if (App.twice('beat ' + k)) return;
    if (k === S.tune.length) {
      st.edit = -1;
      tapBell(k ? (S.tune[k - 1] + 1) % BELLS.length : 0);
      return;
    }
    st.edit = k === st.edit ? -1 : k;
    ring(S.tune[k]); dance($('#dancers'), S.steps[k]);
    score(k);
  }
  function remember() {
    st.history.push({ notes: S.tune.slice(), steps: S.steps.slice(), style: S.dance });
    if (st.history.length > 48) st.history.shift();
  }
  function undo() {
    if (st.playing) return;
    var before = st.history.pop();
    if (before) { S.tune = before.notes; S.steps = before.steps; S.dance = before.style; }
    else { S.tune.pop(); S.steps.pop(); }
    st.edit = -1;
    Store.save(); Voice.sfx('pop'); score();
  }
  function chooseStep(i) {
    if (st.playing) return;
    if (st.edit < 0 && S.tune.length === MAX) st.edit = MAX - 1;
    if (st.edit >= 0) {
      if (S.steps[st.edit] !== i) { remember(); S.steps[st.edit] = i; }
      ring(S.tune[st.edit]);
    } else { S.dance = i; Voice.sfx('pop'); }
    Store.save(); score(st.edit); dance($('#dancers'), i);
  }
  function marks(style) {
    App.scene.querySelectorAll('.c4-style').forEach(function (b) {
      var on = Number(b.dataset.style) === style;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    });
  }
  function score(popIndex) {
    var strip = $('#c4-strip'), html = '', names = ['Blue', 'Pink', 'Gold', 'Green'];
    for (var k = 0; k < MAX; k++) {
      var n = S.tune[k], picked = st.edit === k;
      if (n !== undefined) {
        html += '<button data-dot="' + k + '" aria-label="' + names[n] + ' bell, ' + STYLES[S.steps[k]] +
          ', beat ' + (k + 1) + '" aria-pressed="' + picked + '" style="background:' + BELLS[n].c + '">' +
          styleIcon(S.steps[k]) + '</button>';
      } else if (k === S.tune.length) {
        html += '<button class="add-beat" data-dot="' + k + '" aria-label="Add another beat">' +
          '<svg viewBox="0 0 60 60"><path d="M30,15 V45 M15,30 H45" fill="none" stroke="#7a56c9" stroke-width="7" stroke-linecap="round"/></svg></button>';
      } else html += '<span></span>';
    }
    strip.innerHTML = html;
    if (popIndex >= 0) again(strip.children[popIndex], 'pop');
    $('#c4-undo').disabled = !(S.tune.length || st.history.length);
    marks(st.edit < 0 ? S.dance : S.steps[st.edit]);
  }
  function compose() {
    st.phase = 'compose'; st.turn = false; ++st.token; listening(false); S.seen.studio = true; Store.save();
    // In the middle of a bell game only the ones she has lit shine, as over there. Otherwise all three do, once she has won them all.
    var won = st.round || S.c4.lit || (S.c4.done ? LENGTHS.length : 0);
    App.scene.querySelectorAll('.chandelier').forEach(function (ch, i) { ch.classList.toggle('lit', i < won); });
    $('#c4-studio').hidden = true; $('#c4-echo').hidden = false;
    $('#c4-tools').hidden = false; score();
    App.sparkle(512, 300, 16);
    var through = st.round >= LENGTHS.length;
    if (S.tune.length >= MAX) { if (through) App.pointAt('#c4-play', 3200); }              // her tune is full: now it can be danced
    else if (!S.tune.length || through) Voice.say('c4_compose');                           // coming back to a tune of hers, she knows how
  }
  function dance(group, i) {
    group.classList.remove('dance-twirl', 'dance-hop', 'dance-sway');
    again(group, 'dance-' + STYLES[i]);
  }
  function perform() {
    if (!st || st.phase === 'echo') return;
    if (App.twice('dance')) return;
    if (st.playing) { stopDance(); return; }
    if (!S.tune.length) { Voice.sfx('nope'); App.point(BX[1] + 60, BY + 40, 2600); return; }
    st.playing = true; st.edit = -1; Voice.stop(); App.clearHands(); score();
    var tune = S.tune.concat(S.tune), tok = ++st.token;
    $('#c4-tools').classList.add('off');
    $('#c4-play').setAttribute('aria-label', 'Stop the dance');
    $('#c4-play').innerHTML = '<svg viewBox="0 0 100 100"><rect x="25" y="25" width="50" height="50" rx="8" fill="#4a2f00"/></svg>';
    if (!st.said) App.later(function () { if (st && tok === st.token) { st.said = true; Voice.say('c4_dance', null, true); } }, 900);      // while they dance, not when they have stopped
    tune.forEach(function (b, k) {
      App.later(function () {
        if (!st || tok !== st.token) return;
        var beat = k % S.tune.length;
        ring(b); dance($('#dancers'), S.steps[beat]); marks(S.steps[beat]);
        var old = $('#c4-strip .sounding'); if (old) old.classList.remove('sounding');
        var dot = $('#c4-strip').children[beat];
        dot.classList.add('sounding'); again(dot, 'pop');
        if (k % 3 === 0) App.sparkle(380 + Math.random() * 260, 300 + Math.random() * 160, 6);
      }, 200 + k * 430);
    });
    App.later(function () {
      if (!st || tok !== st.token) return;
      stopDance();
      App.sparkle(512, 330, 22);
      if (!st.done && !App.visiting()) { st.done = true; st.first = S.c4.done === 0; S.c4.done++; Store.save(); }      // a dance made for her ball does not use up the chapter
      $('#c4-next').hidden = false;
    }, 400 + tune.length * 430);
  }
  function stopDance() {
    st.playing = false; ++st.token;
    $('#c4-tools').classList.remove('off');
    $('#c4-play').setAttribute('aria-label', 'Start the dance');
    $('#c4-play').innerHTML = NOTE;
    score();
  }
  /* The iPad went to sleep, or she opened something else. The dance stops, so that its notes do not all sound at once when she is
     back; a tune the bells were showing her starts again. */
  document.addEventListener('visibilitychange', function () {
    if (!st || !document.getElementById('dancers')) return;
    if (document.hidden) {
      if (st.playing) stopDance();
      st.again = st.phase === 'echo' && !st.turn; if (st.again) ++st.token;
    } else if (st.again) {
      st.again = false;
      whenQuiet(function () { if (st.phase !== 'echo') return; if (st.round >= LENGTHS.length) compose(); else if (st.seq.length && st.at < st.seq.length) playSeq(st.misses >= 2); else newSeq(); });
    }
  });
  function complete() {
    Voice.sfx('pop');
    if (st.first && !App.visiting()) App.story('c4_surprise', function () { App.home('c4'); }); else App.home('back');
  }
  /* Murphy helps when she asks. In the echo game he has the bells play again with a hand on each one. */
  function help() {
    if (!st) return;
    again($('#c4-murphy'), 'hop'); Voice.sfx('bark');
    if (st.playing) return;
    if (st.phase === 'echo') { cut(); if (st.turn) { st.misses = Math.max(st.misses, 2); st.guided = true; playSeq(true); } return; }   // she asked: the bells now wait for her one at a time
    if (!document.getElementById('c4-next').hidden) { App.pointAt('#c4-next', 3000); return; }
    if (!S.tune.length) App.point(BX[1] + 60, BY + 40, 3000); else App.pointAt('#c4-play', 3000);
  }
  function nudge() {
    if (!st || st.playing) return;
    if (!document.getElementById('c4-next').hidden) { App.pointAt('#c4-next', 3000); return; }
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
  window.Ch4 = { enter: enter, BELLS: BELLS, dance: dance, noteIcon: NOTE, _st: function () { return st ? { phase: st.phase, round: st.round, seq: st.seq.slice(), turn: st.turn, guided: st.guided } : null; } };
})();

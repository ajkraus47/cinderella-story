/* Voice and sound for Grace's Cinderella Story.
   Voice: one recorded line at a time, all through ONE shared audio element that is unlocked by the
   first tap (iPad Safari only lets an element play once a finger has started it).
   Instructions, story lines and hints replace whatever is playing. A reaction (short praise) never
   interrupts another kind of line: it waits and plays straight after. Tapping the same thing again
   does not restart a line that is already being spoken.
   If a recording is missing or cannot play, the words are shown as a caption so a grown-up can read them. */
(function () {
  'use strict';
  var LINES = window.CQ_LINES || {};
  var DATA = window.CQ_AUDIO_DATA || {};
  var SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  var el = new Audio(), gen = 0, cur = null, pending = null;
  var soundOn = true, captionsOn = false, missing = {}, capTimer = null, ctx = null, waiting = 0;
  var log = (window.__voiceLog = []);

  function captionEl() { return document.getElementById('caption'); }
  function readTime(text) { return Math.max(3500, text.length * 75); }
  function showCaption(text) {
    var c = captionEl(); if (!c) return;
    c.textContent = text; c.classList.add('on');
    clearTimeout(capTimer);
    capTimer = setTimeout(function () { c.classList.remove('on'); }, readTime(text));
  }
  function hideCaption() { var c = captionEl(); clearTimeout(capTimer); if (c) c.classList.remove('on'); }
  function stop() {
    gen++; cur = null; pending = null;
    try { el.pause(); } catch (e) {}
    hideCaption();
  }
  function finish(g) {
    if (g !== gen || !cur) return;
    var c = cur; cur = null;
    if (c.done) c.done();
    if (!cur && pending) { var p = pending; pending = null; start(p.id, p.done); }
  }
  function start(id, done) {
    var line = LINES[id], g = ++gen;
    try { el.pause(); } catch (e) {}
    if (line.kind !== 'reaction') pending = null;   // a new instruction or hint makes older praise stale
    cur = { id: id, kind: line.kind, done: done };
    log.push(id);
    if (captionsOn || !soundOn || missing[id]) showCaption(line.text);
    if (!soundOn) { setTimeout(function () { finish(g); }, Math.max(1500, line.text.length * 45)); return; }
    function silent() {            // no recording, or the browser refused to play it: show the words instead
      if (g !== gen) return;
      showCaption(line.text);
      setTimeout(function () { finish(g); }, Math.max(1500, line.text.length * 45));
    }
    if (missing[id]) { silent(); return; }
    el.onended = function () { finish(g); };
    el.onerror = function () { if (g === gen && !missing[id]) { missing[id] = true; silent(); } };
    el.src = DATA[id] || ('audio/' + id + '.mp3');
    var p = el.play();
    if (p && p.catch) p.catch(function () { if (g === gen && !missing[id]) { missing[id] = true; silent(); } });
  }
  /* now = true lets a reaction speak at once (used where she has plainly already understood the instruction). */
  function say(id, done, now) {
    var line = LINES[id];
    if (!line) { if (done) done(); return; }
    if (cur && cur.id === id) { if (done) done(); return; }
    if (line.kind === 'reaction' && !now && cur && cur.kind !== 'reaction') { pending = { id: id, done: done }; return; }
    start(id, done);
  }

  function ac() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
    if (ctx && ctx.state !== 'running' && ctx.resume) ctx.resume();
    return ctx;
  }
  /* Called from inside the first tap: wakes both the voice element and the sound effects. */
  function unlock() {
    ac();
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // bells still ring with the iPad's silent switch on
    if (cur) return;
    try { el.src = SILENCE; var p = el.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function tone(freq, start, dur, type, gain) {
    var c = ac(); if (!c || !soundOn) return;
    if (c.state === 'running') waiting = 0; else if (++waiting > 8) return;      // a call or Siri has taken the sound away: do not save up the notes
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    var t = c.currentTime + start;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain || 0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  var SFX = {
    peek: function () { tone(330, 0, 0.12, 'triangle', 0.06); },
    found: function () { tone(660, 0, 0.35); tone(880, 0.12, 0.4); tone(1320, 0.24, 0.6); },
    nope: function () { tone(392, 0, 0.16, 'triangle', 0.06); tone(440, 0.12, 0.2, 'triangle', 0.05); },   // a soft "boop-boop", not a buzzer
    bark: function () { tone(420, 0, 0.09, 'sawtooth', 0.07); tone(520, 0.14, 0.1, 'sawtooth', 0.07); },
    paint: function () { tone(520, 0, 0.14, 'sine', 0.05); },
    pop: function () { tone(880, 0, 0.1, 'sine', 0.06); },
    snap: function () { tone(1700, 0, 0.04, 'square', 0.03); tone(1100, 0.08, 0.06, 'square', 0.03); },   // the camera
    bump: function () { tone(150, 0, 0.12, 'triangle', 0.12); },
    toot: function () { tone(392, 0, 0.16, 'triangle', 0.09); tone(523, 0.18, 0.3, 'triangle', 0.09); },
    munch: function () { tone(240, 0, 0.07, 'triangle', 0.1); tone(190, 0.09, 0.09, 'triangle', 0.1); },
    shake: function () { for (var i = 0; i < 7; i++) tone(i % 2 ? 210 : 250, i * 0.08, 0.07, 'triangle', 0.08); },
    twirl: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.12, 0.7, 'sine', 0.09); }); },
    magic: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, i * 0.09, 0.8, 'sine', 0.07); }); }
  };
  /* The iPad pauses the narrator when the game goes to the background. Coming back, let the game carry on. */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && cur && el.paused) finish(gen);
  });
  window.Voice = {
    say: say, stop: stop,
    busy: function () { return !!cur; },
    setSound: function (on) { soundOn = on; if (!on) stop(); },
    setCaptions: function (on) { captionsOn = on; },
    sfx: function (name) { if (SFX[name]) SFX[name](); },
    /* one bell note, for the ball */
    note: function (f, d) { d = d || 0.7; tone(f, 0, d, 'sine', 0.15); tone(f * 2, 0, d * 0.6, 'sine', 0.045); tone(f * 3, 0, d * 0.3, 'sine', 0.02); },
    /* a soft low note under a dance */
    bass: function (f, d) { tone(f, 0, d || 0.5, 'triangle', 0.05); },
    unlock: unlock,
    missing: missing
  };
})();

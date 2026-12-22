/* Saved progress. New key for version 5; gowns saved by versions 1 to 4 are copied in once and the old save is left untouched.
   Nothing Grace has made is thrown away: a gown goes on a hanger before another one takes its place on the stand. */
(function () {
  'use strict';
  var KEY = 'grace-cinderella-story-v5';
  var OLD_KEY = 'grace-cinderella-quest-v1';
  var KEPT_KEY = 'grace-cinderella-story-v9';   // a second copy of what versions 7 and 8 would drop
  var CLOSET_MAX = 60;

  function plainGown() { return { shape: 0, colors: {}, stickers: [] }; }
  var COACH_COLORS = ['#ffb347', '#6fb7f2', '#f78fb8', '#b592ec', '#86dcb4', '#fbf7ef'];
  function plainCoach() { return { color: COACH_COLORS[0], wheels: 0, top: 0 }; }
  function cleanCoach(c) {
    var o = plainCoach(); if (!c || typeof c !== 'object') return o;
    if (COACH_COLORS.indexOf(c.color) >= 0) o.color = c.color;
    if ([0, 1, 2].indexOf(c.wheels) >= 0) o.wheels = c.wheels;
    if ([0, 1, 2].indexOf(c.top) >= 0) o.top = c.top;
    return o;
  }
  function count(v) { return Math.max(0, Math.floor(Number(v) || 0)); }
  /* Murphy's clothes: one number per place he can wear something (0 = nothing) and the colour she gave each piece. */
  function plainWear() { return { hat: 0, face: 0, neck: 0, back: 0, feet: 0, colors: {} }; }
  function cleanWear(w) {
    var o = plainWear(); if (!w || typeof w !== 'object') return o;
    Art.SLOTS.forEach(function (k) { if (Number.isInteger(w[k]) && Art.WEAR[k][w[k]]) o[k] = w[k]; });
    if (w.colors && typeof w.colors === 'object') Art.SLOTS.concat('collar').forEach(function (k) { if (typeof w.colors[k] === 'string' && /^#[0-9a-f]{6}$/i.test(w.colors[k])) o.colors[k] = w.colors[k]; });
    return o;
  }
  /* Grace's own ball. gown, coach null = the ones from the story. album = the pictures she has taken, newest last. */
  var GUESTS = ['prince', 'murphy', 'frog', 'lucifer', 'snowman', 'godmother'], DANCES = ['own', 'waltz', 'jingle', 'twinkle', 'hop'], POSES = ['still', 'hop', 'twirl', 'left', 'right'];
  var ALBUM_MAX = 60, CAKE_MAX = 5, TUNE_MAX = 8;
  function plainBall() { return { gown: null, coach: null, place: 0, guests: ['prince', 'murphy'], dance: 'waltz', cake: 0, wish: 0, plays: 0, album: [] }; }
  function guestList(v, or) { return Array.isArray(v) ? GUESTS.filter(function (g) { return v.indexOf(g) >= 0; }) : or; }
  function pick(v, n) { return Number.isInteger(v) && v >= 0 && v <= n ? v : 0; }
  /* Her tune is a list of bells, with one dance step for every bell. */
  function cleanTune(tune, steps, or) {
    var out = { tune: [], steps: [] };
    (Array.isArray(tune) ? tune : []).forEach(function (n, i) {
      if (out.tune.length >= TUNE_MAX || [0, 1, 2, 3].indexOf(n) < 0) return;
      out.tune.push(n); out.steps.push(Array.isArray(steps) && [0, 1, 2].indexOf(steps[i]) >= 0 ? steps[i] : or || 0);
    });
    return out;
  }
  function cleanPicture(p) {
    if (!p || typeof p !== 'object') return null;
    var t = cleanTune(p.tune, p.steps);
    var poses = {}; GUESTS.concat('cinderella').forEach(function (g) { if (p.poses && POSES.indexOf(p.poses[g]) > 0) poses[g] = p.poses[g]; });
    return { gown: cleanGown(p.gown), coach: cleanCoach(p.coach), place: pick(p.place, 3), guests: guestList(p.guests, []), wear: cleanWear(p.wear), cake: pick(p.cake, CAKE_MAX),
             dance: DANCES.indexOf(p.dance) >= 0 ? p.dance : 'waltz', collar: typeof p.collar === 'string' && /^#[0-9a-f]{6}$/i.test(p.collar) ? p.collar : '#ffd65c', poses: poses, tune: t.tune, steps: t.steps, fire: p.fire === true };
  }
  function cleanBall(b) {
    var o = plainBall(); if (!b || typeof b !== 'object') return o;
    if (b.gown && typeof b.gown === 'object') o.gown = cleanGown(b.gown);
    if (b.coach && typeof b.coach === 'object') o.coach = cleanCoach(b.coach);
    o.place = pick(b.place, 3); o.guests = guestList(b.guests, o.guests); o.cake = pick(b.cake, CAKE_MAX);
    if (DANCES.indexOf(b.dance) >= 0) o.dance = b.dance;
    o.wish = count(b.wish); o.plays = count(b.plays);
    o.album = (Array.isArray(b.album) ? b.album : []).map(cleanPicture).filter(Boolean).slice(-ALBUM_MAX);
    return o;
  }
  function fresh() {
    return { v: 5, c1: { round: 0, done: 0, have: [] }, c2: { done: 0, wishes: 0, savedSaid: false }, gown: plainGown(), closet: [], closetAt: -1,
             c3: { done: 0 }, c4: { done: 0, lit: 0 }, c5: { done: 0, round: 0 }, coach: plainCoach(), tune: [], steps: [], dance: 0,
             murphy: plainWear(), ball: plainBall(), seen: { murphy: false, ball: false, studio: false },
             sound: true, captions: false, visits: 0, imported: false };
  }
  function cleanGown(g) {
    var out = plainGown();
    if (!g || typeof g !== 'object') return out;
    out.shape = [0, 1, 2].indexOf(g.shape) >= 0 ? g.shape : 0;
    if (g.colors && typeof g.colors === 'object') Art.PARTS.forEach(function (p) {
      if (typeof g.colors[p] === 'string' && /^#[0-9a-f]{6}$/i.test(g.colors[p]) && g.colors[p].toLowerCase() !== Art.PLAIN) out.colors[p] = g.colors[p];
    });
    if (Array.isArray(g.stickers)) out.stickers = g.stickers.filter(function (s) {
      return s && Art.sticker(s.t) && isFinite(s.x) && isFinite(s.y);
    }).slice(0, 40).map(function (s) { return { t: s.t, x: Math.round(s.x), y: Math.round(s.y) }; });
    return out;
  }
  function fromOld(g) {
    var shape = g.silhouette === 'rose_petal' ? 1 : g.silhouette === 'starlight_cascade' ? 2 : 0;
    return cleanGown({ shape: shape, colors: { bodice: g.bodice, sleeves: g.sleeves, skirt: g.overskirt, over: g.peplum, hem: g.hemRuffle, sash: g.sashBow, slippers: g.slippers }, stickers: [] });
  }
  function importOld(s) {
    if (s.imported) return;
    s.imported = true;
    try {
      var raw = localStorage.getItem(OLD_KEY); if (!raw) return;
      var old = JSON.parse(raw);
      var list = (Array.isArray(old.gownGallery) ? old.gownGallery : []).filter(function (g) { return g && g.updatedAt > 0; });
      list.slice(0, CLOSET_MAX).forEach(function (g) { s.closet.push(fromOld(g)); });
    } catch (e) { /* an unreadable old save is simply skipped */ }
  }
  /* Versions 7 and 8 use the same save, and drop whatever they do not know each time they write it. If one of them has been open
     in the meantime (an old page, an old copy), what is new comes back from its own place, and gowns from both are kept. */
  function bringBack(d) {
    var k = null; try { k = JSON.parse(localStorage.getItem(KEPT_KEY) || 'null'); } catch (e) {}
    if (!k || typeof k !== 'object') return;
    d.murphy = k.murphy; d.ball = k.ball; d.seen = k.seen;
    if (!Array.isArray(d.steps) && JSON.stringify(k.tune) === JSON.stringify(d.tune)) d.steps = k.steps;
    var all = (Array.isArray(k.closet) ? k.closet : []).map(cleanGown);
    (Array.isArray(d.closet) ? d.closet : []).map(cleanGown).forEach(function (g) { if (!all.some(function (o) { return sameGown(o, g); })) all.push(g); });
    d.closet = all; d.closetAt = -1;
  }
  function load() {
    var s = fresh();
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && d.v === 5) {
        if (!d.ball) bringBack(d);
        s.c1.round = Math.max(0, Math.floor(Number(d.c1 && d.c1.round) || 0));
        s.c1.done = Math.max(0, Math.floor(Number(d.c1 && d.c1.done) || 0));
        s.c1.have = ['ribbon', 'thread', 'pins'].filter(function (k) { return d.c1 && Array.isArray(d.c1.have) && d.c1.have.indexOf(k) >= 0; });
        s.c2.done = Math.max(0, Math.floor(Number(d.c2 && d.c2.done) || 0));
        s.c2.wishes = Math.min(3, Math.max(0, Math.floor(Number(d.c2 && d.c2.wishes) || 0)));
        s.c2.savedSaid = !!(d.c2 && d.c2.savedSaid);
        s.gown = cleanGown(d.gown);
        s.closet = (Array.isArray(d.closet) ? d.closet : []).slice(-CLOSET_MAX).map(cleanGown);
        s.closetAt = Number.isInteger(d.closetAt) && d.closetAt < s.closet.length ? d.closetAt : -1;
        s.c3.done = count(d.c3 && d.c3.done); s.c4.done = count(d.c4 && d.c4.done); s.c4.lit = count(d.c4 && d.c4.lit) % 3;      // chandeliers she has lit in a bell game that is not finished
        s.c5.done = count(d.c5 && d.c5.done); s.c5.round = count(d.c5 && d.c5.round);
        s.coach = cleanCoach(d.coach);
        // Version 7 had one dance for the whole tune. Keep it on every legacy beat.
        s.dance = [0, 1, 2].indexOf(d.dance) >= 0 ? d.dance : 0;
        var own = cleanTune(d.tune, d.steps, s.dance); s.tune = own.tune; s.steps = own.steps;
        s.murphy = cleanWear(d.murphy); s.ball = cleanBall(d.ball);     // new in version 9; an older save simply has neither
        s.seen = { murphy: !!(d.seen && d.seen.murphy), ball: !!(d.seen && d.seen.ball), studio: !!(d.seen && d.seen.studio) };
        s.sound = d.sound !== false; s.captions = d.captions === true;
        s.visits = Math.max(0, Math.floor(Number(d.visits) || 0)); s.imported = d.imported === true;
      }
    } catch (e) { /* corrupt save: start fresh, nothing is deleted */ }
    importOld(s);
    return s;
  }
  var state = load();
  var mine = null;      // what this page wrote last
  function save() { try { var t = JSON.stringify(state); localStorage.setItem(KEY, t); mine = t; } catch (e) {} }
  /* Another page of the game has saved something since: start from that, instead of writing over it. */
  function fresher() { try { var t = localStorage.getItem(KEY); if (mine !== null && t && t !== mine) location.reload(); } catch (e) {} }
  /* The second copy. Only the page that saved last writes it: an older one would put old things there. */
  function keep() {
    try { if (localStorage.getItem(KEY) === mine) localStorage.setItem(KEPT_KEY, JSON.stringify({ murphy: state.murphy, ball: state.ball, seen: state.seen, tune: state.tune, steps: state.steps, closet: state.closet })); } catch (e) {}
  }
  save(); keep();
  document.addEventListener('visibilitychange', function () { if (document.hidden) keep(); else fresher(); });
  window.addEventListener('pageshow', fresher);
  window.addEventListener('focus', fresher);
  window.addEventListener('pagehide', keep);
  function sameGown(a, b) { return JSON.stringify(cleanGown(a)) === JSON.stringify(cleanGown(b)); }
  /* Puts the gown on the stand on a hanger, unless it is still plain white or already hangs there. Returns its place, or -1 for a plain one. */
  function hang() {
    var g = cleanGown(state.gown); if (sameGown(g, plainGown())) return -1;
    for (var i = 0; i < state.closet.length; i++) if (sameGown(state.closet[i], g)) return i;
    if (state.closet.length >= CLOSET_MAX) state.closet.shift();      // after sixty gowns the very first one makes room
    return state.closet.push(g) - 1;
  }

  window.Store = {
    KEY: KEY, CLOSET_MAX: CLOSET_MAX, COACH_COLORS: COACH_COLORS, cleanCoach: cleanCoach, s: state, save: save, keep: keep, hang: hang, plainGown: plainGown, cleanGown: cleanGown,
    plainWear: plainWear, cleanWear: cleanWear, cleanPicture: cleanPicture, GUESTS: GUESTS, DANCES: DANCES, ALBUM_MAX: ALBUM_MAX, CAKE_MAX: CAKE_MAX,
    sameGown: sameGown,
    restartStory: function () { hang(); state.c1 = { round: 0, done: 0, have: [] }; state.c2.done = 0; state.c2.wishes = 0; state.c2.savedSaid = false; state.gown = plainGown(); state.closetAt = -1; state.visits = 0;
      state.c3 = { done: 0 }; state.c4 = { done: 0, lit: 0 }; state.c5 = { done: 0, round: 0 }; state.coach = plainCoach(); state.tune = []; state.steps = []; state.dance = 0; save(); }
  };
})();

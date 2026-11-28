/* Saved progress. New key for version 5; gowns saved by versions 1 to 4 are copied in once and the old save is left untouched. */
(function () {
  'use strict';
  var KEY = 'grace-cinderella-story-v5';
  var OLD_KEY = 'grace-cinderella-quest-v1';
  var CLOSET_MAX = 6;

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
  function fresh() {
    return { v: 5, c1: { round: 0, done: 0 }, c2: { done: 0, wishes: 0, savedSaid: false }, gown: plainGown(), closet: [], closetAt: -1,
             c3: { done: 0 }, c4: { done: 0 }, c5: { done: 0, round: 0 }, coach: plainCoach(), tune: [], dance: 0,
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
  function load() {
    var s = fresh();
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && d.v === 5) {
        s.c1.round = Math.max(0, Math.floor(Number(d.c1 && d.c1.round) || 0));
        s.c1.done = Math.max(0, Math.floor(Number(d.c1 && d.c1.done) || 0));
        s.c2.done = Math.max(0, Math.floor(Number(d.c2 && d.c2.done) || 0));
        s.c2.wishes = Math.min(3, Math.max(0, Math.floor(Number(d.c2 && d.c2.wishes) || 0)));
        s.c2.savedSaid = !!(d.c2 && d.c2.savedSaid);
        s.gown = cleanGown(d.gown);
        s.closet = (Array.isArray(d.closet) ? d.closet : []).slice(0, CLOSET_MAX).map(cleanGown);
        s.closetAt = Number.isInteger(d.closetAt) && d.closetAt < s.closet.length ? d.closetAt : -1;
        s.c3.done = count(d.c3 && d.c3.done); s.c4.done = count(d.c4 && d.c4.done);
        s.c5.done = count(d.c5 && d.c5.done); s.c5.round = count(d.c5 && d.c5.round);
        s.coach = cleanCoach(d.coach);
        s.tune = (Array.isArray(d.tune) ? d.tune : []).filter(function (n) { return [0, 1, 2, 3].indexOf(n) >= 0; }).slice(0, 8);
        s.dance = [0, 1, 2].indexOf(d.dance) >= 0 ? d.dance : 0;
        s.sound = d.sound !== false; s.captions = d.captions === true;
        s.visits = Math.max(0, Math.floor(Number(d.visits) || 0)); s.imported = d.imported === true;
      }
    } catch (e) { /* corrupt save: start fresh, nothing is deleted */ }
    importOld(s);
    return s;
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  save();

  window.Store = {
    KEY: KEY, CLOSET_MAX: CLOSET_MAX, COACH_COLORS: COACH_COLORS, cleanCoach: cleanCoach, s: state, save: save, plainGown: plainGown, cleanGown: cleanGown,
    sameGown: function (a, b) { return JSON.stringify(cleanGown(a)) === JSON.stringify(cleanGown(b)); },
    restartStory: function () { state.c1 = { round: 0, done: 0 }; state.c2.done = 0; state.c2.wishes = 0; state.c2.savedSaid = false; state.gown = plainGown(); state.closetAt = -1; state.visits = 0;
      state.c3 = { done: 0 }; state.c4 = { done: 0 }; state.c5 = { done: 0, round: 0 }; state.coach = plainCoach(); state.tune = []; state.dance = 0; save(); }
  };
})();

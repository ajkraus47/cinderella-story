/* Grace's own ball. She chooses the gown, the coach, the place, the guests and the dance; everything she picks appears at once.
   The gold button starts the ball: her coach drives up, her guests arrive and everybody dances. Tapping anyone gives them a turn.
   Jaq and Gus are baking: they hold up a picture of something they would like, and each time she makes it true the cake grows.
   The camera keeps a picture of the ball, just as it was. Tapping a picture only shows it; the gold button on it dances that ball
   once more, and afterwards the ball she had set up is there again. Nothing here is locked or timed. */
(function () {
  'use strict';
  var S = Store.s, st = null;
  var PLAY = '<svg viewBox="0 0 100 100"><path d="M38,26 L76,50 L38,74 Z" fill="#4a2f00"/></svg>';
  var CAMERA = '<svg viewBox="0 0 100 100"><path d="M12,34 H30 L38,22 H62 L70,34 H88 V78 H12 Z" fill="#4a2f00" stroke="#4a2f00" stroke-width="6" stroke-linejoin="round"/><circle cx="50" cy="55" r="17" fill="#ffd65c"/><circle cx="50" cy="55" r="9" fill="#4a2f00"/><circle cx="78" cy="43" r="4" fill="#ffd65c"/></svg>';
  var GOWN = '<svg viewBox="-4 -2 68 62"><path d="M22,4 h16 l4,14 l14,36 h-52 l14,-36 Z" fill="#f78fb8" stroke="#4a3f6b" stroke-width="2.5" stroke-linejoin="round"/><path d="M19,18 h22" stroke="#ffd65c" stroke-width="5"/></svg>';
  var MORE = '<svg viewBox="0 0 60 60"><path d="M14,30 H44 M32,17 L45,30 L32,43" fill="none" stroke="#4a3f6b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CAMS = { all: [72, -6, .86], gown: [-2, -92, 1], coach: [234, -290, 1.5], open: [133, -4, .742], show: [0, 0, 1] };
  var UPRIGHT = { all: [0, 0, 1], gown: [0, -40, 1], coach: [234, -230, 1.5], open: [46, -20, .91], show: [0, 0, 1] };      // the drawer is far below the picture
  function $(q) { return App.scene.querySelector(q); }
  function all(q) { return App.scene.querySelectorAll(q); }
  function again(el, cls) { if (!el) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }

  // ---------- who stands where (back to front), in a 1024 x 768 picture ----------
  var CAST = {
    cinderella: { at: [318, 256, .8], mid: [150, 456] }, prince: { at: [470, 256, .8], mid: [150, 456] },
    frog: { at: [236, 660, 1.55], mid: [30, 52] }, lucifer: { at: [430, 650, 1.02], mid: [75, 88] }, snowman: { at: [640, 566, .94], mid: [65, 186] },
    murphy: { at: [30, 572, .96], mid: [100, 174] }, godmother: { at: [830, 498, .83], mid: [100, 294] }
  };
  var ORDER = ['prince', 'cinderella', 'lucifer', 'frog', 'snowman', 'godmother', 'murphy'];
  var ALONE = 394;                 // with no Prince she dances in the middle
  function drawOne(who, look) {
    if (who === 'cinderella') return Art.cinderella(look.gown);
    if (who === 'murphy') return Art.murphy(look.collar, look.wear);
    return Art[who]();
  }
  function spot(who, look) { var a = CAST[who].at; return who === 'cinderella' && look.guests.indexOf('prince') < 0 ? [ALONE, a[1], a[2]] : a; }
  function invited(look) { return ORDER.filter(function (w) { return w === 'cinderella' || look.guests.indexOf(w) >= 0; }); }
  /* A pose drawn standing still, for photographs. */
  function posed(who, pose) {
    var m = CAST[who].mid, up = Math.round(46 / CAST[who].at[2] * .8);
    if (pose === 'hop') return ' transform="translate(0,-' + up + ')" style="--up:' + up + 'px"';
    if (pose === 'twirl') return ' transform="translate(' + m[0] * 2 + ',0) scale(-1,1)"';
    if (pose === 'left' || pose === 'right') return ' transform="rotate(' + (pose === 'left' ? -8 : 8) + ' ' + m[0] + ' ' + m[1] + ')"';
    return '';
  }
  function person(who, look, pose) {
    var a = spot(who, look);
    return '<g class="bc" data-who="' + who + '" transform="translate(' + a[0] + ',' + a[1] + ') scale(' + a[2] + ')"><g class="bc-in"' + posed(who, pose) + '>' + drawOne(who, look) + '</g></g>';
  }
  function rig(look) {
    return '<path d="M150,520 H240" stroke="#c98a12" stroke-width="4"/><g transform="translate(16,384) scale(.58)"><g class="rig-in">' + Art.coach(look.coach) + '</g></g><g transform="translate(206,466) scale(.62)"><g class="rig-in">' + Art.horse() + '</g></g>';
  }
  function bakers(look) {
    var busy = look.guests.indexOf('murphy') >= 0 && Art.riding(look.wear);
    return ['jaq', 'gus'].map(function (m, i) { return m === 'gus' && busy ? '' : '<g class="bm" data-mouse="' + m + '" transform="translate(' + [712, 776][i] + ',' + [470, 468][i] + ') scale(' + [1.05, 1.08][i] + ')"><g class="bc-in">' + Art.mouse(m) + '</g></g>'; }).join('');
  }
  function table(n) { return '<g transform="translate(850,320) scale(.94)">' + Art.cake(n) + '</g>'; }
  /* The whole ball as one still picture. */
  function picture(p) {
    return '<svg class="std" viewBox="-30 96 1084 660" preserveAspectRatio="xMidYMid slice">' + Art.PLACES[p.place].draw() + rig(p) + table(p.cake) + bakers(p) +
      invited(p).map(function (w) { return person(w, p, p.poses[w]); }).join('') + (p.fire ? fireworks(p.gown) : '') + '</svg>';
  }
  /* Fireworks in the colours of the gown. On a photograph they stand still. */
  function fireworks(gown, moving) {
    var cs = ['bodice', 'skirt', 'over', 'sash', 'hem'].map(function (p) { return gown.colors[p]; }).filter(Boolean).concat(['#ffd65c', '#f78fb8', '#86dcb4', '#6fb7f2', '#c9a8ff']);
    return [[160, 150], [860, 170], [512, 96], [330, 210], [700, 230], [90, 290], [930, 300]].map(function (p, i) {
      return '<g transform="translate(' + p[0] + ',' + p[1] + ') scale(1.5)"><g' + (moving ? ' class="b-fire" style="animation-delay:' + (i * .19).toFixed(2) + 's"' : '') + '>' + Art.firework(cs[i % cs.length]) + '</g></g>';
    }).join('');
  }
  /* The ball that is on now: hers, or (st.replay) the one in an old picture. Only choose() and start() change that. */
  function now() { return st && st.replay || S.ball; }
  function gownNow() { return now().gown || S.gown; }
  function coachNow() { return now().coach || S.coach; }
  function look() { var b = now(); return { gown: gownNow(), coach: coachNow(), place: b.place, guests: b.guests, wear: b.wear || S.murphy, cake: b.cake, collar: b.collar || gownNow().colors.sash || '#ffd65c' }; }

  // ---------- ready-made gowns, so there is always something to choose ----------
  var READY = [
    { shape: 0, colors: { band: '#6fb7f2', bodice: '#6fb7f2', skirt: '#6fb7f2', sash: '#ffd65c', slippers: '#6fb7f2' }, stickers: [{ t: 'star', x: 88, y: 372 }, { t: 'star', x: 150, y: 330 }, { t: 'star', x: 212, y: 372 }] },
    { shape: 1, colors: { band: '#ee6a6a', bodice: '#f78fb8', sleeves: '#f78fb8', skirt: '#f78fb8', sash: '#ee6a6a', hem: '#ee6a6a', slippers: '#ee6a6a' }, stickers: [{ t: 'flower', x: 94, y: 372 }, { t: 'flower', x: 150, y: 384 }, { t: 'flower', x: 206, y: 372 }] },
    { shape: 2, colors: { band: '#b592ec', bodice: '#ffd65c', sleeves: '#ffd65c', skirt: '#ffd65c', over: '#b592ec', sash: '#b592ec', hem: '#b592ec', slippers: '#b592ec' }, stickers: [{ t: 'butterfly', x: 206, y: 352 }] },
    { shape: 0, colors: { band: '#86dcb4', bodice: '#3d4f9c', sleeves: '#86dcb4', skirt: '#3d4f9c', over: '#86dcb4', sash: '#86dcb4', slippers: '#86dcb4' }, stickers: [{ t: 'heart', x: 150, y: 320 }, { t: 'star', x: 104, y: 384 }, { t: 'star', x: 196, y: 384 }] }
  ].map(Store.cleanGown);
  function gownList() {
    var out = [], plain = Store.plainGown();
    function add(g, own) { if (!out.some(function (o) { return Store.sameGown(o.gown, g); })) out.push({ gown: g, own: own }); }
    if (!Store.sameGown(S.gown, plain)) add(S.gown, true);
    S.closet.slice().reverse().forEach(function (g) { if (!Store.sameGown(g, plain)) add(g, true); });
    READY.forEach(function (g) { add(g, false); });
    return out;
  }

  // ---------- the dances. Her own comes from the bell studio; the others are old tunes that belong to everyone ----------
  var N = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, A: 880, B: 987.77, c: 1046.5, g: 392, b: 493.88, e: 1318.51 };
  function tune(text, beat, steps, bass) { return { beat: beat, steps: steps, bass: bass, notes: text.split(' ').map(function (n) { var m = n.match(/^([A-Ga-g-])(\d?\.?\d*)$/); return { f: N[m[1]], len: Number(m[2] || 1) }; }) }; }
  var SONGS = {
    waltz: tune('C C E G G2 -1 G G -1 E E2 C C E G G2 -1 G G -1 F F2 b b D A A2 -1 A A -1 F F2 b b D A A2 -1 A A -1 E E2', 250, [0, 2, 2], [261.63, 392, 392]),
    jingle: tune('E E E2 E E E2 E G C1.5 D.5 E3 -1 F F F1.5 F.5 F E E E.5 E.5 G G F D C3 -1', 300, [1, 2], [261.63, 196]),
    twinkle: tune('C C G G A A G2 F F E E D D C2 G G F F E E D2 G G F F E E D2 C C G G A A G2 F F E E D D C2', 330, [2, 2, 0], [261.63, 196]),
    hop: tune('C.5 E.5 G E C.5 E.5 G E F.5 A.5 c A G2 -1 G.5 G.5 A F D G E C G.5 E.5 C -1 C c2 -1', 300, [1], [130.81, 196])
  };
  function song() {
    var b = now(), old = b.tune && b.tune.length, bells = old ? b.tune : S.tune, steps = old ? b.steps : S.steps;
    if (b.dance === 'own' && bells.length) {
      // her tune goes round until it is a real dance: first by itself, then with a low drum under it, then deep, as if Murphy sang it, and with the drum again
      var loops = Math.min(16, Math.ceil(28 / bells.length)), notes = [];
      for (var i = 0; i < loops; i++) bells.forEach(function (n, k) { notes.push({ f: Ch4.BELLS[n].f / (i % 4 === 2 ? 2 : 1), len: 1, step: steps[k], drum: i % 2 === 1 }); });
      return { beat: 430, notes: notes, bass: [130.81, 196], own: true };
    }
    return SONGS[b.dance] || SONGS.waltz;
  }

  // ---------- what the mice would like ----------
  var WISHES = [
    { kind: 'guest', value: 'frog' }, { kind: 'place', value: 2 }, { kind: 'color', value: '#b592ec' }, { kind: 'guest', value: 'snowman' }, { kind: 'top', value: 2 },
    { kind: 'place', value: 1 }, { kind: 'guest', value: 'lucifer' }, { kind: 'wheels', value: 1 }, { kind: 'place', value: 3 }, { kind: 'color', value: '#86dcb4' },
    { kind: 'guest', value: 'godmother' }, { kind: 'top', value: 1 }, { kind: 'color', value: '#f78fb8' }, { kind: 'place', value: 0 }, { kind: 'wheels', value: 2 }
  ];
  var TAB_OF = { guest: 'guests', place: 'place', color: 'coach', top: 'coach', wheels: 'coach' };
  function wish() { return S.ball.cake < Store.CAKE_MAX ? WISHES[S.ball.wish % WISHES.length] : null; }
  function granted(w) {        // always about her own ball, also while an old picture is dancing
    return w.kind === 'guest' ? S.ball.guests.indexOf(w.value) >= 0 : w.kind === 'place' ? S.ball.place === w.value : (S.ball.coach || S.coach)[w.kind] === w.value;
  }
  function nextWish() { for (var i = 0; i < WISHES.length; i++) { S.ball.wish++; if (!granted(wish())) return; } }
  function wishCard() {
    var w = wish(), inner;
    if (!w) return '<g transform="translate(70,48) scale(2)">' + Art.sticker('heart') + '</g>';
    if (w.kind === 'guest') inner = '<svg x="8" y="8" width="124" height="82" viewBox="' + ({ frog: '-6 -4 72 62', snowman: '-14 0 158 192', lucifer: '-6 -6 162 104', godmother: '-6 0 230 300', prince: '30 20 240 250', murphy: '0 0 200 180' })[w.value] + '">' + drawOne(w.value, look()) + '</svg>';
    else if (w.kind === 'place') inner = '<svg x="8" y="8" width="124" height="82" viewBox="0 0 1024 680" preserveAspectRatio="xMidYMid slice">' + Art.PLACES[w.value].draw() + '</svg>';
    else {
      var c = Store.cleanCoach(coachNow()); c[w.kind] = w.value;
      inner = '<svg x="8" y="8" width="124" height="82" viewBox="' + (w.kind === 'top' ? (w.value === 1 ? '50 -118 260 236' : '88 -8 184 122') : w.kind === 'wheels' ? '30 190 300 118' : '20 -20 320 320') + '">' + Art.coach(c) + '</svg>';
    }
    return '<rect width="140" height="98" rx="18" fill="#fff" stroke="#e0a72a" stroke-width="5"/>' + inner;
  }
  function drawWish(pop) {
    var g = $('#b-wish'); if (!g) return;
    g.innerHTML = '<g class="b-card">' + (wish() ? '<path d="M52,96 L46,118 M92,96 L100,118" stroke="#c98a12" stroke-width="6" stroke-linecap="round"/>' : '') + wishCard() + '</g>';
    if (pop) again(g.firstElementChild, 'b-pop');
  }
  /* Runs after every choice she makes. */
  function checkWish() {
    var w = wish(); if (!st || st.wishBusy || st.mode !== 'choose' || !w || !granted(w)) return;
    st.wishBusy = true; S.ball.cake++; if (wish()) nextWish(); else S.ball.wish++;
    Store.save();
    var tok = st.tok;
    App.later(function () {
      if (!st || tok !== st.tok) return;
      Voice.sfx('found'); again($('[data-mouse="jaq"] .bc-in'), 'b-leap'); again($('[data-mouse="gus"] .bc-in'), 'b-leap'); again($('#b-wish .b-card'), 'b-yes');
      cam('all', true); $('#b-cake').innerHTML = table(S.ball.cake); again(topTier(), 'b-pop'); burst(920, 420, 20);
    }, 450);
    App.later(function () { if (!st) return; st.wishBusy = false; if (st.mode === 'choose') { drawWish(true); if (tok === st.tok) cam(); checkWish(); } }, 2300);
  }
  function topTier() { var t = all('#b-cake .tier'); return t[t.length - 1]; }

  // ---------- building the screen ----------
  function enter(from) {
    if (from === 'c4' && S.tune.length) S.ball.dance = 'own';
    if (S.ball.dance === 'own' && !S.tune.length) S.ball.dance = 'waltz';
    st = { mode: 'choose', tab: '', page: 0, tok: 0, wishBusy: false, poses: {}, busy: {}, said: {}, dancing: false, replay: null, photo: null };
    var fresh = !S.seen.ball; S.seen.ball = true; Store.save();
    var l = look();
    App.show('ball', App.svg('<g id="b-world">' +
      '<g id="b-place">' + Art.PLACES[l.place].draw() + '</g><g id="b-bits"></g>' +
      '<g id="b-rig" class="b-tap" data-tap="coach">' + rigTap(l) + '</g>' +
      '<g id="b-cake" class="b-tap" data-tap="cake">' + table(l.cake) + '</g>' +
      '<g id="b-mice" class="b-tap" data-tap="mice">' + bakers(l) + '</g><g id="b-wish" class="b-tap" data-tap="mice" transform="translate(712,356)"></g>' +
      '<g id="b-cast">' + invited(l).map(function (w) { return person(w, l); }).join('') + '</g><g id="b-sky"></g></g>', 'full std') +
      '<button id="b-back" class="b-round" hidden aria-label="Change the ball">' + GOWN + '</button>' +
      '<button id="b-cam" class="gold-round" hidden aria-label="Take a picture">' + CAMERA + '</button>' +
      '<button id="b-again" class="gold-round" hidden aria-label="Dance again">' + Ch4.noteIcon + '</button>' +
      '<div id="b-drawer"><div id="b-opts"></div><div id="b-tabs">' + tabs() + '</div><button id="b-go" class="gold-round" aria-label="Start the ball">' + PLAY + '</button></div>' +
      '<div id="b-flash"></div><button id="b-photo" hidden aria-label="Put the picture away"></button><button id="b-replay" class="gold-round" hidden aria-label="Dance this ball again">' + PLAY + '</button>');
    cam('all', true); drawWish(); tabMarks();
    all('.b-tab').forEach(function (b) { b.onclick = function () { openTab(b.dataset.tab); }; });
    $('#b-go').onclick = function () { start(); }; $('#b-again').onclick = function () { if (st.mode === 'show' && !st.dancing) dance(); }; $('#b-back').onclick = choose; $('#b-cam').onclick = snap;
    $('#b-photo').onclick = closePhoto; $('#b-replay').onclick = function () { var p = st.photo; if (p) start(p); };
    App.layout(function () { cam(); if (st.tab) options(); });
    $('#b-world').addEventListener('click', tapWorld);
    if (from === 'c2') openTab('gown'); else if (from === 'c4') openTab('dance');
    else if (fresh) {                // the very first time the drawers hop, and if she only looks the mice show her what they would like
      App.later(function () { if (st.mode === 'choose' && !st.tab) wave('.b-tab'); }, 1500);
      App.later(function () { if (st.mode === 'choose' && !st.tab && !st.picked) { miceHop(); Voice.sfx('peek'); hint(); } }, 5500);
    }
    App.idle(nudge, 14000, 24000);
    App.later(checkWish, 1200);
  }
  function tabs() {
    var icons = {
      gown: GOWN,
      coach: '<svg class="std" viewBox="20 -8 320 318">' + Art.coach({ color: '#ffb347', wheels: 0, top: 0 }) + '</svg>',
      place: '<svg class="std" viewBox="-54 -46 108 92"><path d="M-48,40 V-14 A48,30 0 0 1 48,-14 V40 Z" fill="#8fd0f7" stroke="#4a3f6b" stroke-width="5" stroke-linejoin="round"/><circle cx="20" cy="-14" r="11" fill="#ffe27a"/><path d="M-48,40 V18 Q-22,-10 2,18 Q22,0 48,22 V40 Z" fill="#74bf86" stroke="#4a3f6b" stroke-width="4" stroke-linejoin="round"/></svg>',
      guests: '<svg class="std" viewBox="0 0 150 92"><g transform="translate(-6,8) scale(.52)">' + Art.murphy('#ffd65c', Store.plainWear()) + '</g><g transform="translate(86,30) scale(1.05)">' + Art.frog() + '</g></svg>',
      dance: '<svg class="std" viewBox="0 0 100 80"><g transform="translate(4,-8)"><path d="M36,70 V28 L70,20 V60" fill="none" stroke="#4a3f6b" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="27" cy="71" rx="14" ry="11" fill="#ffd65c" stroke="#4a3f6b" stroke-width="4"/><ellipse cx="61" cy="62" rx="14" ry="11" fill="#ffd65c" stroke="#4a3f6b" stroke-width="4"/><path d="M36,68 V28 L70,20 V58" fill="none" stroke="#ffd65c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g></svg>',
      album: '<svg viewBox="0 0 100 80"><rect x="8" y="8" width="84" height="64" rx="8" fill="#fff" stroke="#e0a72a" stroke-width="7"/><path d="M18,60 L38,34 L52,50 L64,38 L82,60 Z" fill="#86dcb4"/><circle cx="68" cy="26" r="7" fill="#ffd65c"/></svg>'
    }, names = { gown: 'Her gown', coach: 'Her coach', place: 'The place', guests: 'The guests', dance: 'The dance', album: 'My pictures' };
    return Object.keys(icons).map(function (k) { return '<button class="b-tab" data-tab="' + k + '" aria-label="' + names[k] + '">' + icons[k] + '</button>'; }).join('');
  }
  function rigTap(l) { return rig(l) + '<rect x="10" y="340" width="308" height="222" fill="transparent"/>'; }
  function cam(name, quick) {
    var w = $('#b-world'); if (!w) return;
    if (!name) name = st.mode === 'show' ? 'show' : st.tab === 'gown' ? 'gown' : st.tab === 'coach' ? 'coach' : st.tab ? 'open' : 'all';
    if (name === 'all' && st.tab) name = 'open';
    w.dataset.near = name;       // close to her gown or her coach, whoever would be cut off by the drawer steps aside
    st.cam = (App.tall() ? UPRIGHT : CAMS)[name]; if (quick && !w.style.transform) w.style.transition = 'none';
    w.style.transform = 'translate(' + st.cam[0] + 'px,' + st.cam[1] + 'px) scale(' + st.cam[2] + ')';
    if (w.style.transition === 'none') { void w.getBoundingClientRect(); w.style.transition = ''; }
  }
  function burst(x, y, n) { App.sparkle(st.cam[0] + x * st.cam[2], st.cam[1] + y * st.cam[2], n); }
  function wave(sel) { all(sel).forEach(function (b, i) { App.later(function () { if (b.isConnected) again(b, 'bounce'); }, i * 130); }); }

  // ---------- choosing ----------
  function openTab(t) {
    if (!st || st.mode !== 'choose' || App.twice('tab ' + t)) return;
    closePhoto(); Voice.sfx('pop'); App.clearHands(); st.picked = true;
    st.tab = st.tab === t ? '' : t; st.page = 0;
    if (st.tab === 'gown') gownList().forEach(function (o, i, all) { if (Store.sameGown(o.gown, gownNow())) st.page = Math.floor(i / perPage(all, 12, 1)); });
    tabMarks(); options(); cam();
  }
  /* More gowns or pictures than one row holds: the last place becomes an arrow to the next ones. */
  function perPage(list, room, taken) { return list.length <= room - taken ? room - taken : room - taken - 1; }
  function page(list, room, taken, draw) {
    var n = perPage(list, room, taken), pages = Math.max(1, Math.ceil(list.length / n)); st.page = st.page % pages;
    var here = list.slice(st.page * n, st.page * n + n), gap = '<span class="b-opt o-gap" aria-hidden="true"></span>';       // on the last page gaps keep the arrow where it was
    return here.map(function (o, i) { return draw(o, st.page * n + i); }).join('') + (pages > 1 ? gap.repeat(n - here.length) + cell('o-more', 'more', 'More', MORE) : '');
  }
  function tabMarks() { all('.b-tab').forEach(function (b) { var on = b.dataset.tab === st.tab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); $('#b-drawer').classList.toggle('open', !!st.tab); }
  function cell(cls, key, label, inner, on) { return '<button class="b-opt ' + cls + (on ? ' on' : '') + '" data-key="' + key + '" aria-label="' + label + '" aria-pressed="' + !!on + '">' + inner + '</button>'; }
  var BRUSH = '<svg viewBox="0 0 60 84"><path d="M44,10 L24,42" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/><path d="M27,38 C14,36 10,50 8,64 C22,66 34,60 33,46 Z" fill="#f78fb8" stroke="#c94f86" stroke-width="3" stroke-linejoin="round"/><circle cx="46" cy="64" r="11" fill="#ffc93c"/><path d="M46,58 V70 M40,64 H52" stroke="#4a2f00" stroke-width="4" stroke-linecap="round"/></svg>';
  function beads() {
    return '<svg viewBox="0 0 138 84">' + S.tune.map(function (n, i) { var x = 24 + (i % 4) * 30, y = S.tune.length > 4 ? 26 + Math.floor(i / 4) * 32 : 42; return '<circle cx="' + x + '" cy="' + y + '" r="12.5" fill="' + Ch4.BELLS[n].c + '" stroke="' + Ch4.BELLS[n].d + '" stroke-width="3"/>'; }).join('') + '</svg>';
  }
  function options() {
    var h = '', t = st.tab;
    if (t === 'gown') {
      st.gowns = gownList();
      h = page(st.gowns, 12, 1, function (o, i) { return cell('o-gown' + (o.own ? ' own' : ''), i, o.own ? 'A gown she made' : 'A ready-made gown', '<svg class="std" viewBox="14 0 272 470">' + Art.cinderella(o.gown) + '</svg>', Store.sameGown(o.gown, gownNow())); }) + cell('o-gown o-make', 'make', 'Paint a new gown', BRUSH);
    } else if (t === 'coach') {
      h = Store.COACH_COLORS.map(function (c) { return cell('o-col', 'color:' + c, 'Coach colour', '<i style="background:' + c + '"></i>', coachNow().color === c); }).join('') +
        [0, 1, 2].map(function (i) { return cell('o-part', 'wheels:' + i, 'Wheels ' + (i + 1), '<svg class="std" viewBox="-52 -52 104 104">' + Art.wheel(i) + '</svg>', coachNow().wheels === i); }).join('') +
        [0, 1, 2].map(function (i) { return cell('o-part', 'top:' + i, 'Top ' + (i + 1), '<svg class="std" viewBox="' + (i === 1 ? '110 -100 140 170' : '130 -4 100 80') + '">' + Art.coachTop(i) + '</svg>', coachNow().top === i); }).join('');
    } else if (t === 'place') {
      h = Art.PLACES.map(function (p, i) { return cell('o-place', i, p.id, '<svg class="std" viewBox="0 60 1024 640" preserveAspectRatio="xMidYMid slice">' + p.draw() + '</svg>', S.ball.place === i); }).join('');
    } else if (t === 'guests') {
      var boxes = { prince: '20 20 260 270', murphy: '-14 -48 228 232', frog: '-8 -8 76 68', lucifer: '-6 -8 162 106', snowman: '-14 -4 158 200', godmother: '-6 -4 240 304' };
      h = Store.GUESTS.map(function (g) { return cell('o-guest', g, g, '<svg class="std" viewBox="' + boxes[g] + '">' + drawOne(g, look()) + '</svg>', S.ball.guests.indexOf(g) >= 0); }).join('');
    } else if (t === 'dance') {
      if (S.tune.length) h = cell('o-dance own', 'own', 'Your own dance', beads(), S.ball.dance === 'own');
      h += cell('o-dance o-make', 'make', S.tune.length ? 'Change your dance' : 'Make your own dance', '<svg class="std" viewBox="0 0 138 84"><g transform="translate(8,8) scale(.5)">' + Art.bell('#6fb7f2', '#2c6fb5') + '</g><g transform="translate(46,8) scale(.5)">' + Art.bell('#f78fb8', '#c94f86') + '</g><circle cx="116" cy="42" r="15" fill="#ffc93c"/><path d="M116,34 V50 M108,42 H124" stroke="#4a2f00" stroke-width="5" stroke-linecap="round"/></svg>');
      h += [['waltz', '<path d="M40,56 a22,22 0 1 1 22,16" fill="none" stroke="#7a56c9" stroke-width="7" stroke-linecap="round"/><path d="M98,28 a22,22 0 1 1 -22,-16" fill="none" stroke="#f78fb8" stroke-width="7" stroke-linecap="round"/>'], ['jingle', '<g transform="translate(36,2) scale(.54)">' + Art.bell('#ffd65c', '#c98a12') + '</g><g transform="translate(36,12)">' + Art.sticker('bow') + '</g><g transform="translate(108,30) scale(.9)">' + Art.bit('snow').replace(/#fff/g, '#6fb7f2') + '</g>'], ['twinkle', '<g transform="translate(52,46) scale(2.2)">' + Art.sticker('star') + '</g><g transform="translate(100,26) scale(1.2)">' + Art.sticker('star') + '</g><g transform="translate(102,64) scale(.8)">' + Art.sticker('star') + '</g>'], ['hop', '<g transform="translate(38,18)">' + Art.frog() + '</g><path d="M22,72 V52 M14,60 L22,50 L30,60 M116,72 V52 M108,60 L116,50 L124,60" fill="none" stroke="#3f8f57" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>']]
        .map(function (d) { return cell('o-dance', d[0], d[0], '<svg class="std" viewBox="0 0 138 84">' + d[1] + '</svg>', S.ball.dance === d[0]); }).join('');
    } else if (t === 'album') {
      var n = S.ball.album.length, frames = App.tall() ? 12 : 6;
      h = page(S.ball.album.slice().reverse(), frames, 0, function (p, i) { return cell('o-pic', n - 1 - i, 'Picture ' + (i + 1), picture(p)); });
      for (var i = n; i < frames; i++) {
        h += '<span class="b-opt o-pic empty" aria-hidden="true"><svg viewBox="0 0 100 80"><path d="M24,30 H34 L40,22 H60 L66,30 H76 V58 H24 Z" fill="none" stroke="#cdbbe8" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="44" r="8" fill="none" stroke="#cdbbe8" stroke-width="5"/></svg></span>';
      }
    }
    $('#b-opts').innerHTML = h;
    all('#b-opts button').forEach(function (b) { b.onclick = function () { choice(b.dataset.key); }; });
    all('#b-opts .empty').forEach(function (e) { e.onclick = function () { closePhoto(); again(e, 'b-nod'); Voice.sfx('peek'); App.clearHands(); App.pointAt('#b-go', 2600); }; });      // pictures are taken at the ball
  }
  function choice(key) {
    if (!st || st.mode !== 'choose') return;
    var t = st.tab;
    if (key === 'more') { Voice.sfx('pop'); st.page++; options(); return; }
    if (t === 'gown') {
      if (key === 'make') { Voice.sfx('pop'); App.trip('c2'); return; }
      S.ball.gown = Store.cleanGown(st.gowns[key].gown); redress(); if (!st.said.gown) { st.said.gown = true; Voice.say('c2_twirl'); }
    } else if (t === 'coach') {
      var k = key.split(':'), c = Store.cleanCoach(coachNow()); c[k[0]] = k[0] === 'color' ? k[1] : Number(k[1]); S.ball.coach = c;      // the coach she made in the pumpkin garden stays as it is
      Voice.sfx('paint'); $('#b-rig').innerHTML = rigTap(look()); again($('#b-rig .rig-in'), 'b-nod');
    } else if (t === 'place') { if (S.ball.place !== Number(key)) { S.ball.place = Number(key); newPlace(); } else Voice.sfx('pop'); }
    else if (t === 'guests') { if (App.twice('guest ' + key)) return; toggleGuest(key); }
    else if (t === 'dance') {
      if (key === 'make') { Voice.sfx('pop'); App.trip('c4'); return; }
      S.ball.dance = key; taste();
    } else if (t === 'album') { openPhoto(Number(key)); return; }
    Store.save(); marks(); checkWish();
  }
  function marks() {
    all('#b-opts button').forEach(function (b) {
      var k = b.dataset.key, t = st.tab, on = false; if (k === 'more') return;
      if (t === 'gown') on = k !== 'make' && Store.sameGown(st.gowns[k].gown, gownNow());
      else if (t === 'coach') { var p = k.split(':'); on = String(coachNow()[p[0]]) === p[1]; }
      else if (t === 'place') on = S.ball.place === Number(k);
      else if (t === 'guests') on = S.ball.guests.indexOf(k) >= 0;
      else if (t === 'dance') on = S.ball.dance === k;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    });
  }
  /* Only those who are at the ball. The same people stand still in a photograph that lies on top. */
  function cast(q) { return $('#b-cast').querySelectorAll(q); }
  function inner(who) { return $('.bc[data-who="' + who + '"] .bc-in'); }
  function redress() {
    var l = look(), c = inner('cinderella'); c.innerHTML = drawOne('cinderella', l); again(c, 'b-turn'); Voice.sfx('magic');
    var m = inner('murphy'); if (m) m.innerHTML = drawOne('murphy', l);       // his collar matches her sash
    burst(spot('cinderella', l)[0] + 120, 430, 18);
  }
  function newPlace() {
    var g = $('#b-place'); g.innerHTML = Art.PLACES[S.ball.place].draw(); again(g, 'b-fade'); Voice.sfx('magic'); bits(false);
  }
  function toggleGuest(who) {
    var at = S.ball.guests.indexOf(who), l;
    if (at >= 0) {
      S.ball.guests.splice(at, 1); Voice.sfx('paint');
      var g = $('.bc[data-who="' + who + '"]'); if (g) { g.classList.add('gone'); g.removeAttribute('data-who'); again(g.firstElementChild, 'b-bye'); App.later(function () { g.remove(); }, 380); }
    } else {
      S.ball.guests = Store.GUESTS.filter(function (x) { return x === who || S.ball.guests.indexOf(x) >= 0; });
      l = look(); addPerson(who, l); again(inner(who), 'b-pop'); Voice.sfx('pop');
      if (who === 'frog' && !st.said.frog) { st.said.frog = true; Voice.say('c1_decoy_frog', null, true); }
    }
    if (who === 'murphy') $('#b-mice').innerHTML = bakers(look());
    if (who === 'prince') { l = look(); var c = $('.bc[data-who="cinderella"]'), a = spot('cinderella', l); c.setAttribute('transform', 'translate(' + a[0] + ',' + a[1] + ') scale(' + a[2] + ')'); }
  }
  /* Puts a newcomer into the crowd at the right depth. */
  function addPerson(who, l) {
    var box = $('#b-cast'), holder = document.createElementNS('http://www.w3.org/2000/svg', 'g'); holder.innerHTML = person(who, l);
    var g = holder.firstElementChild, later = ORDER.slice(ORDER.indexOf(who) + 1), before = null;
    box.querySelectorAll('.bc').forEach(function (e) { if (!before && later.indexOf(e.dataset.who) >= 0) before = e; });
    box.insertBefore(g, before);
  }
  /* A little taste of the dance she tapped. */
  function taste() {
    var tok = ++st.tok, s = song(), t = 0;
    s.notes.slice(0, 5).forEach(function (n, k) { (function (at) { App.later(function () { if (!st || tok !== st.tok || st.mode !== 'choose') return; if (n.f) { Voice.note(n.f, .5); step(k, n.step === undefined ? s.steps[k % s.steps.length] : n.step); } }, at); })(t); t += n.len * s.beat; });
  }

  // ---------- tapping people and things ----------
  function tapWorld(e) {
    if (!st) return;
    var p = e.target.closest('.bc'), t = e.target.closest('.b-tap');
    if (p && p.dataset.who) {
      solo(p.dataset.who);
      if (st.mode === 'choose' && !st.tab) openTabSoon(p.dataset.who === 'cinderella' ? 'gown' : 'guests');
      return;
    }
    if (!t) return;
    if (t.dataset.tap === 'coach') { again(t.querySelector('.rig-in'), 'b-nod'); again(all('#b-rig .rig-in')[1], 'b-rear'); Voice.sfx('toot'); if (st.mode === 'choose' && !st.tab) openTabSoon('coach'); }
    else if (t.dataset.tap === 'cake') { again(topTier() || t, now().cake ? 'b-pop' : 'b-nod'); Voice.sfx('pop'); if (!now().cake) hint(); }
    else { miceHop(); Voice.sfx('peek'); hint(); }
  }
  function miceHop() { again($('[data-mouse="jaq"] .bc-in'), 'b-hop'); again($('[data-mouse="gus"] .bc-in'), 'b-hop'); }
  function openTabSoon(t) { var tok = st.tok; App.later(function () { if (st && st.mode === 'choose' && !st.tab && tok === st.tok) openTab(t); }, 520); }
  /* She asked the mice: a hand shows where to find what is on their card. */
  function hint() {
    var w = wish(); if (st.mode !== 'choose' || !w) return;
    again($('#b-wish .b-card'), 'b-nod');
    var tab = TAB_OF[w.kind];
    if (st.tab !== tab) { pointAt('.b-tab[data-tab="' + tab + '"]'); return; }
    pointAt('#b-opts [data-key="' + (w.kind === 'guest' || w.kind === 'place' ? w.value : w.kind + ':' + w.value) + '"]');
  }
  function pointAt(sel) {
    var el = $(sel); if (!el) return; App.clearHands(); again(el, 'bounce'); App.pointAt(el, 3200);
  }
  var TURNS = { cinderella: ['b-turn', 'magic'], prince: ['b-bow', 'pop'], frog: ['b-leap', 'peek'], lucifer: ['b-grump', 'nope'], snowman: ['b-head', 'found'], godmother: ['b-wand', 'magic'] };
  function solo(who) {
    var el = inner(who); if (!el || st.busy[who]) return;
    var t = TURNS[who] || [['b-turn', 'b-leap', 'b-roll'][Math.floor(Math.random() * 3)], 'bark'], a = spot(who, look()), m = CAST[who].mid;
    st.busy[who] = true; clearMoves(el); again(el, t[0]); Voice.sfx(t[1]);
    burst(a[0] + m[0] * a[2], a[1] + m[1] * a[2] * .4, 10);
    st.poses[who] = t[0] === 'b-turn' ? 'twirl' : t[0] === 'b-bow' || t[0] === 'b-grump' ? 'right' : 'hop';
    if (who === 'godmother') for (var i = 0; i < 5; i++) (function (i) { App.later(function () { if (st) burst(160 + i * 170, 330 + (i % 2) * 150, 7); }, 180 + i * 90); })(i);
    App.later(function () { if (!st) return; st.busy[who] = false; if (el.isConnected) clearMoves(el); st.poses[who] = 'still'; }, 1150);
  }
  var MOVES = ['b-turn', 'b-bow', 'b-leap', 'b-grump', 'b-head', 'b-wand', 'b-roll', 'b-twirl', 'b-hop', 'b-sway', 'b-sway2', 'b-pop', 'b-nod'];
  function clearMoves(el) { MOVES.forEach(function (c) { el.classList.remove(c); }); }

  // ---------- the ball itself ----------
  function start(p) {
    if (!st || st.mode !== 'choose') return;
    closePhoto(); App.clearHands();
    if (p) { st.replay = p; redraw(); }
    st.mode = 'show'; st.wishBusy = false; st.dancing = true; var tok = ++st.tok, l = look();
    S.ball.plays++; Store.save(); Voice.stop(); Voice.sfx('magic');
    $('#b-drawer').classList.add('off'); $('#b-wish').classList.add('away'); $('#b-cast').classList.add('away');
    document.getElementById('stage').dataset.show = 'on';
    var g = $('#b-rig'), out = -(360 + App.ex()); cam('show');
    App.later(function () { if (tok === st.tok) g.setAttribute('transform', 'translate(' + out + ',0)'); }, 420); again(g, 'b-leave');
    App.later(function () {
      if (tok !== st.tok) return;
      $('#b-back').hidden = false; $('#b-cam').hidden = false; bits(true);
      g.classList.remove('b-leave'); g.classList.add('rolling'); if (coachNow().wheels === 2) { g.classList.add('bumpy'); for (var i = 0; i < 7; i++) App.later(function () { if (st && tok === st.tok) Voice.sfx('bump'); }, i * 300); }
      if (S.ball.plays % 3 === 1) Voice.say('c3_smooth');        // not at every ball
      var t0 = performance.now(), ms = 2300;
      (function f(now) {
        if (!g.isConnected || !st || tok !== st.tok) { if (g.isConnected) { g.setAttribute('transform', 'translate(0,0)'); g.classList.remove('rolling', 'bumpy'); } return; }
        var k = Math.min(1, ((now || t0) - t0) / ms), e = 1 - Math.pow(1 - k, 2.2);
        g.setAttribute('transform', 'translate(' + (out * (1 - e)).toFixed(1) + ',0)');
        if (k < 1) requestAnimationFrame(f); else { g.classList.remove('rolling', 'bumpy'); arrive(tok, l); }
      })();
    }, 900);
  }
  function arrive(tok, l) {
    burst(120, 470, 14); Voice.sfx('toot');
    cast('.bc').forEach(function (e) { e.classList.add('waiting'); });
    $('#b-cast').classList.remove('away');
    var row = ['cinderella'].concat(Store.GUESTS.filter(function (g) { return l.guests.indexOf(g) >= 0; })), scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    row.forEach(function (w, i) {
      App.later(function () {
        if (!st || tok !== st.tok) return; var g = $('.bc[data-who="' + w + '"]'); if (!g) return;
        g.classList.remove('waiting'); again(g.firstElementChild, 'b-pop'); Voice.note(scale[i], .4); var a = spot(w, l), m = CAST[w].mid; burst(a[0] + m[0] * a[2], a[1] + m[1] * a[2] * .5, w === 'cinderella' ? 22 : 8);
      }, 350 + i * 270);
    });
    App.later(function () { if (st && tok === st.tok) dance(); }, 350 + row.length * 270 + 500);
  }
  function step(k, style) {
    var names = ['b-twirl', 'b-hop', 'b-sway'];
    cast('.bc').forEach(function (g, i) {
      var who = g.dataset.who; if (!who || st.busy[who]) return;
      var el = g.firstElementChild, couple = who === 'cinderella' || who === 'prince', mv = couple ? names[style] : ((i + k) % 2 ? 'b-hop' : 'b-sway');
      if (mv === 'b-sway' && (who === 'prince' || i % 2)) mv = 'b-sway2';
      clearMoves(el); again(el, mv);
      st.poses[who] = mv === 'b-twirl' ? 'twirl' : mv === 'b-hop' ? 'hop' : mv === 'b-sway' ? 'left' : 'right';
    });
    all('#b-mice .bc-in').forEach(function (el, i) { if ((i + k) % 2) { clearMoves(el); again(el, 'b-hop'); } });
  }
  function dance() {
    st.dancing = true; $('#b-again').hidden = true;
    var tok = ++st.tok, s = song(), t = 250, n = 0;
    if (s.own && !st.said.dance) { st.said.dance = true; App.later(function () { if (st && tok === st.tok) Voice.say('c4_dance', null, true); }, 900); }
    s.notes.forEach(function (note, k) {
      (function (at, len) {
        App.later(function () {
          if (!st || tok !== st.tok) return;
          if (note.f) Voice.note(note.f, Math.min(1.1, .32 + len * s.beat / 1000));
          if (s.bass && len >= 1 && (!s.own || note.drum)) Voice.bass(s.bass[n % s.bass.length], .4);
          if (note.f && len >= 1) { step(n, note.step === undefined ? s.steps[n % s.steps.length] : note.step); n++; }
          if (k % 5 === 0) burst(220 + Math.random() * 600, 300 + Math.random() * 220, 5);
        }, at);
      })(t, note.len);
      t += note.len * s.beat;
    });
    App.later(function () { if (st && tok === st.tok) finale(tok); }, t + 200);
  }
  function finale(tok) {
    Voice.sfx('twirl'); $('#b-sky').innerHTML = fireworks(gownNow(), true);
    [0, 1].forEach(function (i) { App.later(function () { if (st && tok === st.tok) all('#b-cast .bc-in, #b-mice .bc-in').forEach(function (el) { clearMoves(el); again(el, 'b-hop'); }); }, 100 + i * 520); });
    var eat = !st.replay && S.ball.cake >= Store.CAKE_MAX;       // the cake in an old picture has been eaten already
    if (eat) App.later(function () { if (st && tok === st.tok) feast(tok); }, 1500);
    App.later(function () {
      if (!st || tok !== st.tok) return;
      $('#b-sky').innerHTML = ''; st.dancing = false; $('#b-again').hidden = false;
    }, eat ? 5200 : 2900);
  }
  /* The finished cake is for eating. Then the mice think of something new. */
  function feast(tok) {
    var n = Store.CAKE_MAX;
    for (var i = 0; i < n; i++) (function (i) {
      App.later(function () {
        if (!st || tok !== st.tok) return;
        S.ball.cake = n - 1 - i; Store.save(); $('#b-cake').innerHTML = table(S.ball.cake); Voice.sfx('munch'); burst(920, 380 + i * 22, 8);
        var who = invited(look())[i % invited(look()).length]; if (!st.busy[who]) { clearMoves(inner(who)); again(inner(who), 'b-hop'); } again($('[data-mouse="' + (i % 2 ? 'jaq' : 'gus') + '"] .bc-in'), 'b-hop');
        if (S.ball.cake === 0) { if (granted(wish())) nextWish(); Store.save(); drawWish(); st.eaten = true; }
      }, i * 620);
    })(i);
  }
  /* Everything that moves comes to rest where it belongs. */
  function settle() {
    ++st.tok; st.dancing = false; st.busy = {}; st.poses = {}; $('#b-sky').innerHTML = '';
    $('#b-rig').setAttribute('transform', 'translate(0,0)'); $('#b-rig').classList.remove('rolling', 'bumpy', 'b-leave');
    $('#b-cast').classList.remove('away'); cast('.bc').forEach(function (g) { g.classList.remove('waiting'); }); all('#b-cast .bc-in, #b-mice .bc-in').forEach(clearMoves);
  }
  /* The iPad went to sleep, or she opened something else. The dance stops, so that its notes do not all sound at once when she is back. */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden || !st || st.mode !== 'show' || !document.getElementById('b-world')) return;
    settle(); $('#b-back').hidden = false; $('#b-cam').hidden = false; $('#b-again').hidden = false;
  });
  function redraw() {
    var l = look(); $('#b-place').innerHTML = Art.PLACES[l.place].draw(); $('#b-rig').innerHTML = rigTap(l); $('#b-mice').innerHTML = bakers(l); $('#b-cake').innerHTML = table(l.cake);
    $('#b-cast').innerHTML = invited(l).map(function (w) { return person(w, l); }).join('');
  }
  /* Back to choosing. Whatever was going on simply stops; after an old picture her own ball is there again. */
  function choose() {
    if (!st || st.mode !== 'show') return;
    settle(); st.mode = 'choose'; if (st.print) st.print.away(); Voice.stop(); Voice.sfx('pop'); App.clearHands();
    if (st.replay) { st.replay = null; redraw(); }
    delete document.getElementById('stage').dataset.show;
    bits(false); $('#b-back').hidden = true; $('#b-cam').hidden = true; $('#b-again').hidden = true;
    $('#b-wish').classList.remove('away'); $('#b-cake').innerHTML = table(S.ball.cake); drawWish();
    $('#b-drawer').classList.remove('off'); options(); tabMarks(); cam(); App.later(checkWish, 900);
    if (st.eaten) { st.eaten = false; App.later(function () { if (st.mode === 'choose' && !st.wishBusy) { drawWish(true); Voice.sfx('peek'); miceHop(); } }, 800); }      // the plate is empty: "and next we would like this"
  }
  function bits(on) {
    var h = '', kind = Art.PLACES[look().place].bits;
    if (on) for (var i = 0; i < 14; i++) h += '<g transform="translate(' + (30 + (i * 397) % 1000) + ',' + (-60 - (i * 131) % 90) + ')"><g class="b-bit" style="animation-duration:' + (6 + (i * 7) % 5) + 's;animation-delay:-' + ((i * 1.37) % 8).toFixed(2) + 's">' + Art.bit(kind, i) + '</g></g>';
    $('#b-bits').innerHTML = h;
  }

  // ---------- the camera and the album ----------
  function snap() {
    if (!st || st.mode !== 'show') return;
    if (st.print) { if (Date.now() - st.print.at < 1200) return; st.print.away(); }        // two quick taps are one picture, a later one takes the next
    var l = look(), poses = {};
    invited(l).forEach(function (w) { poses[w] = $('#b-cast').classList.contains('away') ? 'still' : st.poses[w] || 'still'; });
    var own = now().dance !== 'own' ? {} : now().tune && now().tune.length ? now() : S;         // her own dance is kept with the picture, as it was
    var p = Store.cleanPicture(JSON.parse(JSON.stringify({ gown: l.gown, coach: l.coach, place: l.place, guests: l.guests, wear: l.wear, cake: l.cake, dance: now().dance, tune: own.tune, steps: own.steps, collar: l.collar, poses: poses, fire: !!$('#b-sky').innerHTML })));
    var same = JSON.stringify(p);
    if (!S.ball.album.some(function (o) { return JSON.stringify(o) === same; })) S.ball.album.push(p);       // the same picture twice is one picture
    if (S.ball.album.length > Store.ALBUM_MAX) S.ball.album.shift();                                          // after sixty pictures the very first one makes room
    Store.save(); Voice.sfx('snap'); again($('#b-flash'), 'on');
    var f = document.createElement('div'); f.className = 'b-print'; f.innerHTML = picture(p); App.scene.appendChild(f);
    // It stays long enough to look at. A tap on it, or another picture, sends it to the album at once.
    var mine = st.print = { at: Date.now(), away: function () {
      if (!st || st.print !== mine) return;
      st.print = null; f.classList.add('off'); setTimeout(function () { f.remove(); }, 620); if (st.mode === 'show') call('#b-back');
    } };
    f.onclick = mine.away; App.later(mine.away, 3700);
  }
  /* A picture from the album, seen large. It changes nothing; the gold button on it dances that ball once more. */
  function openPhoto(i) {
    var p = S.ball.album[i], b = $('#b-photo'); if (!p) return;
    Voice.sfx('magic'); st.photo = p;
    b.innerHTML = picture(p); b.hidden = false; again(b, 'in'); $('#b-replay').hidden = false; $('#b-go').hidden = true;      // one gold button at a time
  }
  function closePhoto() { var b = $('#b-photo'); st.photo = null; $('#b-replay').hidden = true; $('#b-go').hidden = false; if (!b.hidden) { b.hidden = true; b.innerHTML = ''; Voice.sfx('pop'); } }

  /* The round buttons high up swell when they call her; a hop would take them off the screen. */
  function call(sel) { var b = $(sel); again(b, 'b-call'); App.later(function () { b.classList.remove('b-call'); }, 1500); }
  function nudge() {
    if (!st) return;
    if (st.mode === 'show') { if (!st.dancing) { call('#b-again'); call('#b-back'); } return; }
    if (st.tab) { wave('#b-opts button'); return; }
    wave('.b-tab');
  }
  window.Ball = { enter: enter, READY: READY, SONGS: SONGS, WISHES: WISHES, picture: picture, _st: function () { return st ? { mode: st.mode, tab: st.tab, dancing: st.dancing, wish: wish(), poses: st.poses, wishBusy: st.wishBusy } : null; } };
})();

// Version 9 checks: Murphy's dressing room, Grace's own ball, and everything the rounds of the five-year-old test found.
// Usage: node new9.js <part> [width] [height]
//   parts: stays | dress | ball | replay | trip | kept | saves | fingers | slides | taps | asleep | closed | answers | turned | screens
//          monkey-dress | monkey-ball | monkey-all
// Needs the built page at CQ_URL (default http://127.0.0.1:8932/) and Playwright on NODE_PATH. CHROME names another browser.
// MOUSE=1 plays with a mouse in a computer window instead of fingers on a tablet (not for the parts fingers and taps).
const pw = require('playwright');
const part = process.argv[2], VW = +(process.argv[3] || 1180), VH = +(process.argv[4] || 820);
const URL = process.env.CQ_URL || 'http://127.0.0.1:8932/';
const KEY = 'grace-cinderella-story-v5', KEPT = 'grace-cinderella-story-v9';
const MOUSE = !!process.env.MOUSE;
let pass = 0, fail = 0, browser, context;
const errors = [];
function check(name, ok, detail) {
  if (ok) { pass++; return; }
  fail++; console.log('FAIL', part, VW + 'x' + VH, name, detail === undefined ? '' : JSON.stringify(detail).slice(0, 400));
}

const COLORS = ['#6fb7f2', '#f78fb8', '#b592ec', '#ffd65c', '#86dcb4', '#ee6a6a', '#3d4f9c'];
/* A different gown for every number up to 48. */
function gown(i) { return { shape: i % 3, colors: { skirt: COLORS[i % 7], bodice: COLORS[Math.floor(i / 7) % 7] }, stickers: [{ t: 'star', x: 150, y: 300 }] }; }
function pictureOf(i) { return { gown: gown(i), coach: { color: '#f78fb8', wheels: 1, top: 1 }, place: i % 4, guests: ['frog'], wear: {}, cake: i % 5, dance: 'waltz', poses: { frog: 'hop' } }; }
/* A finished story, as version 9 saves it. */
function finished(more) {
  return Object.assign({ v: 5, c1: { round: 1, done: 1 }, c2: { done: 1, wishes: 3, savedSaid: true }, c3: { done: 1 }, c4: { done: 1 }, c5: { done: 1, round: 0 },
    gown: gown(0), closet: [gown(0)], closetAt: 0, coach: { color: '#6fb7f2', wheels: 0, top: 0 }, tune: [0, 1, 2], steps: [0, 1, 2], dance: 0,
    murphy: {}, ball: {}, seen: { murphy: true, ball: true, studio: true }, sound: true, visits: 5, imported: true }, more);
}

const press = (page, x, y) => MOUSE ? page.mouse.click(x, y) : page.touchscreen.tap(x, y);
async function open(seed, ctx) {
  const page = await (ctx || context).newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
  if (seed !== undefined) await page.addInitScript(([k, s]) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, s);
  }, [KEY, typeof seed === 'string' ? seed : JSON.stringify(seed)]);
  await page.goto(URL); await page.waitForTimeout(350);
  return page;
}
function hands(page) {
  const wait = ms => page.waitForTimeout(ms);
  const at = sel => page.evaluate(s => {
    const e = document.querySelector(s); if (!e || e.closest('[hidden]')) return null;
    const b = e.getBoundingClientRect(); return b.width ? [b.x + b.width / 2, b.y + b.height / 2] : null;
  }, sel);
  const tap = async (sel, ms) => { const p = await at(sel); if (!p) return false; await press(page, p[0], p[1]); if (ms) await wait(ms); return true; };
  const go = async where => { if (await screen() === 'title') await tap('#play', 650); await tap(`.place[data-go=${where}][role=button]`, 750); };
  const screen = () => page.evaluate(() => document.getElementById('stage').dataset.screen);
  const save = () => page.evaluate(() => JSON.parse(JSON.stringify(Store.s)));
  const ball = () => page.evaluate(() => Ball._st());
  const hide = on => page.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, on);
  const said = id => page.evaluate(id => window.__voiceLog.filter(x => x === id).length, id);
  const hand = () => page.evaluate(() => document.querySelectorAll('#fx .hand').length);
  /* Nothing cropped, nothing too small to hit: 54 stage units is about 9 mm on her iPad. Buttons that pulse or hop are measured at rest. */
  const layout = async name => {
    const bad = await page.evaluate(() => {
      const rest = document.head.appendChild(document.createElement('style')); rest.textContent = '#scene button, #hud button { animation: none !important; }';
      const k = document.getElementById('stage').getBoundingClientRect().width / 1024, out = [], seen = [];
      document.querySelectorAll('#scene button, #hud button').forEach(e => {
        if (e.closest('[hidden], .off') || getComputedStyle(e).visibility === 'hidden') return;
        const r = e.getBoundingClientRect(); if (!r.width || e.id === 'b-photo') return;      // the large picture lies on top on purpose
        const id = e.id || e.className + (e.dataset.key || (e.dataset.slot || '') + (e.dataset.i || ''));
        if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(id + ' off screen');
        if (e.id !== 'btn-parent' && Math.min(r.width, r.height) / k < 54 && Math.min(r.width, r.height) < 44) out.push(id + ' small ' + Math.round(r.width) + 'x' + Math.round(r.height));
        seen.forEach(o => { const w = Math.min(o.r.right, r.right) - Math.max(o.r.left, r.left), h = Math.min(o.r.bottom, r.bottom) - Math.max(o.r.top, r.top); if (w > 6 && h > 6) out.push(id + ' overlaps ' + o.id); });
        seen.push({ id, r });
      });
      rest.remove(); return out;
    });
    check('layout ' + name, !bad.length, bad);
  };
  return { page, wait, at, tap, go, screen, save, ball, hide, layout, said, hand };
}
/* Raw touches, for fingers that slide, rest or come in pairs. */
async function glass(page) {
  if (MOUSE) return { down: async p => { await page.mouse.move(p[0], p[1]); await page.mouse.down(); }, move: p => page.mouse.move(p[0], p[1]), up: () => page.mouse.up() };
  const cdp = await context.newCDPSession(page);
  const send = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p, i) => ({ x: p[0], y: p[1], id: p[2] === undefined ? i + 1 : p[2] })) });
  return { cdp, down: (...p) => send('touchStart', ...p), move: (...p) => send('touchMove', ...p), up: (...p) => send('touchEnd', ...p) };
}
/* One slide of a finger (or of the mouse with its button held) from a to b. */
async function slide(page, g, a, b, halfway) {
  await g.down(a);
  for (let i = 1; i <= 10; i++) { await g.move([a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10]); await page.waitForTimeout(16); if (i === 6 && halfway) await halfway(); }
  await g.up();
}
const sorted = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, k) => (o[k] = sorted(v[k]), o), {}) : v;
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));      // the order of the colours in a gown does not matter

const PARTS = {
  // ---------- Murphy's dressing room ----------
  async dress() {
    const h = hands(await open()), { page, tap, wait, save } = h, SLOTS = ['hat', 'face', 'neck', 'back', 'feet'];
    const cell = (slot, i) => `.d-cell[data-slot=${slot}][data-i="${i}"]`;
    await h.go('dress'); check('opens', await h.screen() === 'dress'); await h.layout('dress'); check('marked as seen', (await save()).seen.murphy);
    check('22 things to wear', await page.evaluate(() => Art.SLOTS.reduce((n, s) => n + Art.WEAR[s].length - 1, 0)) === 22);
    for (const s of SLOTS) await tap(cell(s, 1), 60);
    let s = await save(); check('one of each is on', SLOTS.every(k => s.murphy[k] === 1), s.murphy);
    check('drawn on Murphy', await page.evaluate(() => document.querySelectorAll('#d-murphy .wear').length === 5));
    await tap('.d-col[data-hex="#86dcb4"]', 80); check('colour goes to the last thing', (await save()).murphy.colors.feet === '#86dcb4');
    await tap('#d-murphy .wear[data-slot=hat]', 80); check('tapping his hat paints it', (await save()).murphy.colors.hat === '#86dcb4');
    await tap(cell('hat', 1), 120); await tap(cell('hat', 1), 600); check('an accidental second tap does not count', (await save()).murphy.hat === 0);
    await tap(cell('hat', 1), 90); await tap(cell('hat', 1), 600); check('a double tap puts it on and leaves it on', (await save()).murphy.hat === 1);
    await tap(cell('hat', 1), 80); check('tapping again takes it off', (await save()).murphy.hat === 0);
    await tap('#d-undo', 80); check('undo puts it back', (await save()).murphy.hat === 1);

    const g = await glass(page), from = await h.at(cell('hat', 4)), to = await h.at('#d-murphy'), second = await h.at(cell('neck', 2));
    await g.down(from); for (let i = 1; i <= 8; i++) { await g.move([from[0] + (to[0] - from[0]) * i / 8, from[1] + (to[1] - from[1]) * i / 8]); await wait(16); }
    check('a copy follows her finger', await page.evaluate(() => !!document.querySelector('.d-ghost')));
    await g.up(); await wait(150); check('dragging puts it on', (await save()).murphy.hat === 4);
    check('no copy left behind', await page.evaluate(() => !document.querySelector('.d-ghost')));
    if (!MOUSE) {
      await g.down(from); await g.move([from[0] - 40, from[1] + 30]); await wait(30); await g.down([from[0] - 40, from[1] + 30], second); await wait(60);
      check('a second finger takes the first copy away', await page.evaluate(() => document.querySelectorAll('.d-ghost').length === 0));
      await g.up(); await wait(250); check('and nothing is left over', await page.evaluate(() => !document.querySelector('.d-ghost')));
    }

    await tap('#d-shake', 200); await tap(cell('face', 2), 1000); s = await save();
    check('a shake takes everything off, and what she tapped meanwhile goes on', SLOTS.every(k => s.murphy[k] === (k === 'face' ? 2 : 0)), s.murphy);
    await tap('#d-undo', 80); await tap('#d-undo', 80); check('undo brings it all back', (await save()).murphy.hat === 4);
    await tap('#d-wand', 200); s = await save(); check('the wand always gives a hat and something on his back', s.murphy.hat > 0 && s.murphy.back > 0, s.murphy);
    if ((await save()).murphy.hat !== 7) await tap(cell('hat', 7), 500); check('Gus is only on his head, not on the floor as well', await page.evaluate(() => getComputedStyle(document.getElementById('d-gus')).display === 'none') && (await save()).murphy.hat === 7);
    await tap('#d-show', 2600); check('he says good boy line', await page.evaluate(() => window.__voiceLog.includes('c1_trick')));
    await wait(3600); await tap(cell('hat', 2), 100); check('usable after the show', (await save()).murphy.hat === 2);
    // the tallest hat stays on the screen in all three tricks
    await tap(cell('hat', 4), 200); let top = 999, tricks = {};
    for (let i = 0; i < 4 && Object.keys(tricks).length < 3; i++) {
      await tap('#d-show'); const from = Date.now();
      while (Date.now() - from < 2300) { const r = await page.evaluate(() => { const t = document.querySelector('#d-murphy .trick'), e = document.querySelector('#d-murphy .wear[data-slot=hat]'); return [e.getBoundingClientRect().top, ['d-spin', 'd-jump', 'd-roll'].find(c => t.classList.contains(c)) || '']; }); top = Math.min(top, r[0]); if (r[1]) tricks[r[1]] = 1; await wait(25); }
      await wait(3700);
    }
    check('the wizard hat never leaves the screen', top > -2, [Math.round(top), Object.keys(tricks)]);
    await tap('#btn-home', 700); check('home', await h.screen() === 'home'); check('dressed on the map', await page.evaluate(() => !!document.querySelector('#map-murphy .wear')));
    await tap('#map-murphy', 1500); check('tapping Murphy on the map opens his room', await h.screen() === 'dress');
  },

  // ---------- her own ball ----------
  async ball() {
    const h = hands(await open()), { page, tap, wait, save, ball } = h;
    await h.go('ball'); check('opens', await h.screen() === 'ball'); await h.layout('ball closed');
    for (const k of ['gown', 'coach', 'place', 'guests', 'dance', 'album']) { await tap(`.b-tab[data-tab=${k}]`, 500); check('tab ' + k, (await ball()).tab === k); await h.layout('tab ' + k); }
    const pick = async (tab, key, ms) => { if ((await ball()).tab !== tab) await tap(`.b-tab[data-tab=${tab}]`, 500); check(`option ${tab} ${key}`, await tap(`#b-opts [data-key="${key}"]`, ms || 160)); };
    await tap('.b-tab[data-tab=gown]', 90); await tap('.b-tab[data-tab=gown]', 500); check('a double tap opens a drawer and leaves it open', (await ball()).tab === 'gown');
    await pick('gown', '2'); check('her story gown is untouched', await page.evaluate(() => Store.sameGown(Store.s.gown, Store.plainGown()) && !!Store.s.ball.gown));
    await pick('guests', 'prince', 600); check('the Prince can stay at home', same((await save()).ball.guests, ['murphy']));
    await pick('guests', 'prince', 90); await tap('#b-opts [data-key=prince]', 600); check('a double tap invites him and does not send him away', (await save()).ball.guests.includes('prince'));
    for (const w of [['guests', 'frog'], ['place', '2'], ['coach', 'color:#b592ec'], ['guests', 'snowman'], ['coach', 'top:2']]) {
      const before = (await save()).ball.cake; await pick(w[0], w[1], 2600); check('wish ' + w.join(' ') + ' grows the cake', (await save()).ball.cake === before + 1);
    }
    check('finished cake, no more wishes', (await ball()).wish === null);
    check('her coach in the story stays as it was', (await save()).coach.color === '#ffb347');
    await pick('dance', 'hop', 1700); await tap('#b-go', 1100); await h.layout('show');
    let snaps = 0; const t0 = Date.now(), dancers = ['murphy', 'frog', 'cinderella', 'snowman'];
    while (Date.now() - t0 < 34000) {
      const x = await ball(), t = Date.now() - t0; if (x.mode === 'show' && !x.dancing && t > 9000) break;
      if (!snaps && t > 6000 || snaps === 1 && await page.evaluate(() => !!document.querySelector('#b-sky').innerHTML)) {
        await tap('#b-cam'); snaps++;
        const print = () => page.evaluate(() => { const p = document.querySelector('.b-print'); return p && [p.querySelectorAll('.bc').length, [...p.querySelectorAll('[class]')].map(e => e.getAttribute('class')).join()]; }), a = await print(); await wait(1300); const b = await print(), danced = await page.evaluate(() => !!document.querySelector('#b-cast .b-hop, #b-cast .b-twirl, #b-cast .b-sway, #b-cast .b-sway2'));
        check('picture ' + snaps + ' stands still while they dance on', !!a && a[0] > 0 && same(a, b) && danced, [a && a[0], danced]);
      } else await tap(`.bc[data-who=${dancers[Math.floor(Math.random() * 4)]}]`);
      await wait(450);
    }
    const s = await save(); check('the ball ends', !(await ball()).dancing); check('two pictures kept, one of them with fireworks', s.ball.album.length === 2 && !s.ball.album[0].fire && s.ball.album[1].fire, s.ball.album.map(p => p.fire));
    await wait(1200); await tap('#b-cam', 2300); const n = (await save()).ball.album.length; await tap('#b-cam', 2300); check('exactly the same picture is kept once', (await save()).ball.album.length === n && n <= 3, n);
    check('the cake was eaten and a new wish came', s.ball.cake === 0 && !!(await ball()).wish); check('dance again is offered', await page.evaluate(() => !document.getElementById('b-again').hidden));
    const back = await h.at('#b-back'); await press(page, back[0], back[1]); await wait(130); await press(page, back[0], back[1]); await wait(1200);
    check('"back" goes back, also when she taps it twice', (await ball()).mode === 'choose'); check('the mice hold up something new', await page.evaluate(() => !!document.querySelector('#b-wish .b-card.b-pop')));
    await page.reload(); await wait(400); const again = await save(); check('choices survive a reload', again.ball.place === 2 && again.ball.dance === 'hop' && again.ball.album.length === n, again.ball);
  },

  // ---------- old pictures ----------
  async replay() {
    const h = hands(await open(finished({ closet: [0, 1, 2, 3, 4, 5, 6, 7].map(gown), ball: { gown: gown(5), coach: { color: '#86dcb4', wheels: 1, top: 1 }, place: 1, guests: ['prince', 'godmother'], dance: 'twinkle', album: [0, 1, 2, 3, 4, 5, 6, 7].map(pictureOf) } }))), { page, tap, wait, save, ball } = h;
    await h.go('ball'); const mine = await save(), cast = () => page.evaluate(() => [...document.querySelectorAll('#b-cast .bc')].map(e => e.dataset.who).sort().join());
    await tap('.b-tab[data-tab=album]', 700); await h.layout('album');
    const shown = () => page.evaluate(() => [...document.querySelectorAll('#b-opts .o-pic:not(.empty)')].map(e => e.dataset.key));
    const first = await shown(); check('the newest picture comes first', first[0] === '7', first);
    if (await tap('#b-opts [data-key=more]', 300)) { const second = await shown(); check('the arrow shows the other pictures', second.length && second.every(k => !first.includes(k)) && first.concat(second).length === 8, second); await h.layout('album, second page'); await tap('#b-opts [data-key=more]', 300); } else check('all eight pictures at once', first.length === 8, first);
    await tap('#b-opts [data-key="6"]', 700); check('looking at a picture changes nothing', same((await save()).ball, mine.ball)); await h.layout('picture');
    await tap('#b-photo', 300); check('put away', await page.evaluate(() => document.getElementById('b-photo').hidden && document.getElementById('b-replay').hidden)); check('still her own ball', await cast() === 'cinderella,godmother,prince', await cast());
    await tap('#b-opts [data-key="6"]', 700); await tap('#b-replay', 4600); check('its gold button dances that ball', (await ball()).mode === 'show' && await cast() === 'cinderella,frog', await cast());
    check('her own choices are kept meanwhile', same((await save()).ball.guests, mine.ball.guests) && (await save()).ball.place === 1);
    const tiers = () => page.evaluate(() => document.querySelectorAll('#b-cake .tier').length); check('with the cake it had then', await tiers() === 1 && mine.ball.cake === 0, [await tiers(), mine.ball.cake]);
    await tap('#b-cam', 2300); check('the same picture is not kept twice, a new pose is', (await save()).ball.album.length <= 9);
    await tap('#b-back', 900); check('afterwards her own ball is there again', await cast() === 'cinderella,godmother,prince' && await tiers() === 0, await cast()); const s = await save();
    check('gown, coach, place, guests and dance as before', ['gown', 'coach', 'place', 'guests', 'dance'].every(k => same(s.ball[k], mine.ball[k])) && same(s.coach, mine.coach) && same(s.gown, mine.gown), s.ball);
    await page.evaluate(() => { for (let i = 0; i < 70; i++) Store.s.ball.album.push(Store.cleanPicture({ place: i % 4, guests: ['frog'], coach: {}, gown: {}, cake: i % 5 })); Store.save(); }); await page.reload(); await wait(400);
    check('sixty pictures at most', (await save()).ball.album.length === 60);
    await h.go('ball'); await tap('#b-go', 3200); await tap('#b-cam', 2300); const full = (await save()).ball.album;
    check('the camera makes room for a new one', full.length === 60 && full[59].place === 1 && same(full[59].guests, ['prince', 'godmother']), full[59]);
  },

  // ---------- from the ball to the gown room and the dance studio, and back ----------
  async trip() {
    const old = gown(9), h = hands(await open(finished({ gown: old, closet: [], closetAt: -1, tune: [], steps: [], c4: { done: 0 }, c2: { done: 0, wishes: 0 }, seen: {} }))), { page, tap, wait, save, ball } = h;
    await h.go('ball'); await tap('.b-tab[data-tab=gown]', 500); await tap('#b-opts [data-key=make]', 1000); let s = await save();
    check('to the gown studio', await h.screen() === 'c2'); check('her gown hangs in the closet', s.closet.some(g => same(g.colors, old.colors)), s.closet); check('a fresh white gown is ready', Object.keys(s.gown.colors).length === 0);
    await tap('#btn-home', 900); s = await save(); check('back at the ball', await h.screen() === 'ball'); check('nothing painted: she wears what she wore', same(s.gown.colors, old.colors), s.gown);
    await tap('.b-tab[data-tab=gown]', 500); if ((await ball()).tab !== 'gown') await tap('.b-tab[data-tab=gown]', 500); await tap('#b-opts [data-key=make]', 1000);
    await tap('.swatch[data-hex="#b592ec"]', 100); await tap('#c2-cind .part[data-part=skirt]', 200); await tap('#btn-home', 900);
    check('she wears the new gown', await page.evaluate(() => Store.s.ball.gown === null && document.querySelector('.bc[data-who=cinderella] .part[data-part=skirt]').getAttribute('fill') === '#b592ec')); s = await save();
    check('both gowns exist', s.closet.some(g => same(g.colors, old.colors)) && s.gown.colors.skirt === '#b592ec'); check('chapter 2 still waits for her', s.c2.done === 0);
    await tap('.b-tab[data-tab=dance]', 500); await tap('#b-opts [data-key=make]', 1000); check('to the dance studio, no story card', await h.screen() === 'c4' && await page.evaluate(() => !document.getElementById('c4-tools').hidden));
    for (const n of [0, 2, 3]) await tap(`.bell[data-bell="${n}"]`, 260);
    await tap('#c4-play', 3600); check('chapter 4 still waits for her', (await save()).c4.done === 0);
    const two = await h.at('#btn-home'); await press(page, two[0], two[1]); await wait(160); await press(page, two[0], two[1]); await wait(900);
    check('two taps on "back" stop at the ball', await h.screen() === 'ball'); check('her own dance is chosen', (await save()).ball.dance === 'own');
    const from = Date.now(); await tap('#b-go', 7000); check('her tune is played', await page.evaluate(() => window.__voiceLog.includes('c4_dance')));
    while ((await ball()).dancing && Date.now() - from < 40000) await wait(200);
    check('a tune of three bells still makes a real dance', Date.now() - from > 14000, Date.now() - from); await tap('#btn-home', 700); check('home goes to the map now', await h.screen() === 'home');
  },

  // ---------- nothing she made is ever lost ----------
  async kept() {
    const h = hands(await open()), { page, tap, wait, save } = h; await h.go('c2');
    const palette = COLORS.slice(0, 6), made = [];
    const paint = async hex => { await tap(`.swatch[data-hex="${hex}"]`, 60); await tap('#c2-cind .part[data-part=skirt]', 80); };
    for (const hex of palette) { await paint(hex); await tap('#c2-twirl', 2000); made.push(hex); }
    check('six gowns hang there', (await save()).closet.length === 6); check('the arrow is there', await page.evaluate(() => !document.getElementById('c2-more').hidden)); await h.layout('closet full');
    await paint('#fbf7ef'); await tap('.swatch[data-hex="#3d4f9c"]', 60); await tap('#c2-cind .part[data-part=bodice]', 80); await tap('#c2-twirl', 2000); let s = await save();
    check('a seventh gown pushes none out', s.closet.length === 7 && made.every(m => s.closet.some(g => g.colors.skirt === m)), s.closet.map(g => g.colors.skirt));
    await tap('.swatch[data-hex="#ee6a6a"]', 60); await tap('#c2-cind .part[data-part=hem]', 80); const unsaved = (await save()).gown;
    if (!await tap('#c2-closet .hanger.full', 300)) { await tap('#c2-more', 400); await tap('#c2-closet .hanger.full', 300); }
    s = await save(); check('taking a hanger first hangs up what she wears', s.closet.some(g => same(g, unsaved)), s.closet.length); check('and she wears the other one', !same(s.gown, unsaved));
    await tap('#c2-more', 300); await h.layout('second rail');
    const extra = { shape: 2, colors: { skirt: '#123456' }, stickers: [] };
    // an older version of the game writes the same save and knows nothing of the new parts
    await page.evaluate(([k, e]) => {
      Store.s.murphy = Store.cleanWear({ hat: 3, neck: 1 }); Store.s.ball.album.push(Store.cleanPicture({ place: 2, guests: ['frog'], coach: {}, gown: {}, cake: 2 })); Store.save(); Store.keep();
      const d = JSON.parse(localStorage.getItem(k)); delete d.murphy; delete d.ball; delete d.seen; delete d.steps; d.closet = d.closet.slice(0, 5).concat([e]);
      window.__old = JSON.stringify(d);
    }, [KEY, extra]);
    const text = await page.evaluate(() => window.__old), n = (await save()).closet.length; await page.close();
    const late = await context.newPage(); late.on('pageerror', e => errors.push(e.message));
    await late.addInitScript(([k, t]) => { if (!sessionStorage.getItem('old')) { sessionStorage.setItem('old', '1'); localStorage.setItem(k, t); } }, [KEY, text]); await late.goto(URL); await wait2(late, 400);
    s = await hands(late).save(); check('an older version drops nothing: clothes and pictures are back', s.murphy.hat === 3 && s.ball.album.length === 1, s.ball);
    check('and the gowns of both are there', s.closet.length === n + 1 && s.closet.some(g => g.colors.skirt === '#123456'), [s.closet.length, n]);
    const many = hands(await open(finished({ closet: Array.from({ length: 40 }, (_, i) => gown(i)), closetAt: -1, gown: gown(39) }), await browser.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, isMobile: true })));
    await many.go('c2'); check('forty gowns: the newest rail is open', await many.page.evaluate(() => !!document.querySelector('.hanger.on')));
    const rails = new Set(); for (let i = 0; i < 8; i++) { (await many.page.evaluate(() => [...document.querySelectorAll('.hanger.full')].map(b => b.dataset.i))).forEach(x => rails.add(x)); await many.tap('#c2-more', 250); } check('and the arrow reaches every one of them', rails.size === 40, rails.size);
    await many.page.evaluate(list => { const s = Store.s; s.closet = list.map(Store.cleanGown); Store.save(); }, Array.from({ length: 48 }, (_, i) => gown(i)).concat(Array.from({ length: 12 }, (_, i) => ({ shape: 0, colors: { hem: COLORS[i % 7], sash: COLORS[(i + (i > 6 ? 2 : 1)) % 7] }, stickers: [] }))));
    await many.tap('#btn-home', 800); await many.go('c2'); const oldest = (await many.save()).closet[0]; await many.tap('.swatch[data-hex="#ee6a6a"]', 60); await many.tap('#c2-cind .part[data-part=over]', 90); await many.tap('.swatch[data-hex="#86dcb4"]', 60); await many.tap('#c2-cind .part[data-part=hem]', 90); await many.tap('#c2-twirl', 2100);
    const c60 = await many.save(); check('the 61st gown gets a hanger, and the oldest makes room', c60.closet.length === 60 && same(c60.closet[59], c60.gown) && !c60.closet.some(g => same(g, oldest)), [c60.closet.length, c60.closetAt]);
  },

  // ---------- older and damaged saves ----------
  async saves() {
    const v7 = { v: 5, c1: { round: 3, done: 3 }, c2: { done: 1, wishes: 2, savedSaid: true }, gown: { shape: 1, colors: { skirt: '#f78fb8', sash: '#ffd65c' }, stickers: [{ t: 'heart', x: 150, y: 300 }] }, closet: [{ shape: 2, colors: { bodice: '#3d4f9c' }, stickers: [] }], closetAt: -1, c3: { done: 2 }, c4: { done: 1 }, c5: { done: 1, round: 1 }, coach: { color: '#6fb7f2', wheels: 1, top: 2 }, tune: [0, 1, 2, 3, 3], dance: 1, sound: true, captions: false, visits: 9, imported: true };
    const h = hands(await open(v7)), s = await h.save();
    check('version 7 save: gown, closet, coach and tune kept', s.gown.colors.skirt === '#f78fb8' && s.closet.length === 1 && s.coach.top === 2 && s.tune.length === 5 && s.steps.every(x => x === 1), s);
    check('version 7 save: new parts start fresh', s.murphy.hat === 0 && s.ball.album.length === 0); await h.tap('#play', 900);
    check('finished story: the three new places call to her', await h.page.evaluate(() => ['ball', 'dress', 'c4'].every(p => document.querySelector(`.go.next[data-go=${p}]`)) && document.querySelectorAll('.go.next').length === 3));
    await h.tap('.place[data-go=ball][role=button]', 800); await h.tap('.b-tab[data-tab=gown]', 500); check('her own gowns come first', await h.page.evaluate(() => document.querySelectorAll('.o-gown.own').length === 2)); await h.page.close();
    const damaged = ['{"v":5,"murphy":{"hat":99,"face":"x","colors":{"hat":"red"}},"ball":{"place":7,"guests":["dragon",5],"dance":"rock","cake":-3,"wish":"a","album":[null,5,{"place":"z","poses":{"frog":"fly"},"tune":[9,"x",{}]},{}]},"seen":4,"c1":{"have":"all"}}', '{"v":5,"ball":[],"murphy":[]}', 'not json', '{"v":5,"ball":{"album":"x","gown":7,"coach":3},"closet":[5,null]}'];
    await Promise.all(damaged.map(async text => {
      const c = await browser.newContext({ viewport: { width: VW, height: VH }, hasTouch: true, isMobile: true }), d = hands(await open(text, c)), name = text.slice(0, 24);
      await d.go('ball'); check('damaged save still opens the ball: ' + name, await d.screen() === 'ball'); await d.tap('.b-tab[data-tab=album]', 400); await d.tap('#btn-home', 700);
      await d.go('dress'); check('and the dressing room', await d.screen() === 'dress'); await d.tap('#btn-home', 700); await d.go('c2'); check('and the gowns', await d.screen() === 'c2'); await c.close();
    }));
  },

  // ---------- small hands ----------
  async fingers() {
    const h = hands(await open()), { page, tap, wait, save } = h, g = await glass(page);
    const wobble = async (sel, dx, dy, ms) => { const [x, y] = await h.at(sel); await g.down([x, y]); for (let i = 1; i <= 4; i++) { await g.move([x + dx * i / 4, y + dy * i / 4]); await wait(ms / 4); } await g.up(); await wait(220); };
    const cell = (slot, i) => `.d-cell[data-slot=${slot}][data-i="${i}"]`;
    await wobble('#play', 24, -10, 120); await wait(700); check('a sliding tap starts the game', await h.screen() === 'home');
    await wobble('.place[data-go=dress][role=button]', -22, 12, 160); await wait(800); check('and opens a place', await h.screen() === 'dress');
    await wobble(cell('hat', 2), 18, 8, 140); check('a sliding tap on a hat puts it on once', (await save()).murphy.hat === 2);
    await wobble(cell('neck', 1), 2, 1, 1500); check('a long press counts', (await save()).murphy.neck === 1);
    for (let i = 0; i < 5; i++) await tap(cell('back', 2), 620); check('five calm taps are five taps', (await save()).murphy.back === 2);
    await g.cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    for (let i = 0; i < 4; i++) { await tap(cell('back', 3), 900); check('on a slow iPad one touch still counts once, tap ' + (i + 1), (await save()).murphy.back === (i % 2 ? 0 : 3), (await save()).murphy.back); }
    await g.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const thumb = [6, VH - 8, 1], shoe = await h.at(cell('feet', 1)); await g.down(thumb); await g.down(thumb, [shoe[0], shoe[1], 2]); await wait(90); await g.up(); await wait(250);
    check('a tap counts while a thumb rests on the glass', (await save()).murphy.feet === 1);
    const before = (await save()).murphy, a = await h.at(cell('hat', 5)), z = await page.evaluate(() => { const m = document.querySelector('#d-murphy').getBoundingClientRect(); return [[12, innerHeight - 12], [innerWidth - 12, innerHeight - 12], [12, 200], [innerWidth / 2, innerHeight - 6]].sort((p, q) => Math.hypot(q[0] - m.x - m.width / 2, q[1] - m.y - m.height / 2) - Math.hypot(p[0] - m.x - m.width / 2, p[1] - m.y - m.height / 2))[0]; });
    await g.down(a); for (let i = 1; i <= 6; i++) { await g.move([a[0] + (z[0] - a[0]) * i / 6, a[1] + (z[1] - a[1]) * i / 6]); await wait(16); } await g.up(); await wait(250);
    check('dropping a hat on the floor changes nothing', same((await save()).murphy, before));
    // Chapter 2: a sparkle lands exactly where the finger was, and not where the shape of the sparkle has its box.
    await tap('#btn-home', 800); await h.go('c2'); await wait(400);
    for (const [kind, u, v] of [[0, .5, .62], [1, .42, .74], [0, .5, .13], [1, .6, .8]]) {
      await page.evaluate(i => document.querySelectorAll('#c2-stickers .stick')[i].click(), kind); await wait(120);
      const aim = await page.evaluate(([a, b]) => { const r = document.querySelector('#c2-cind').getBoundingClientRect(); return [Math.round(r.x + r.width * a), Math.round(r.y + r.height * b)]; }, [u, v]), n = (await save()).gown.stickers.length;
      await press(page, aim[0], aim[1]); await wait(260);
      const seen = await page.evaluate(() => { const l = [...document.querySelectorAll('#c2-cind .sticker')], e = l[l.length - 1]; if (!e) return null; const b = e.getBoundingClientRect(); return [l.length, b.x + b.width / 2, b.y + b.height / 2, b.width]; });
      check('a sparkle lands under the finger, ' + [u, v], !!seen && seen[0] === n + 1 && Math.hypot(seen[1] - aim[0], seen[2] - aim[1]) <= 2.2, [aim, seen]);
    }
    // one touch is one touch, also where nothing guards against a double tap: every bell adds one note
    await tap('#btn-home', 800); await page.evaluate(() => { Store.s.c4.done = 1; Store.s.tune = [0]; Store.s.steps = [0]; Store.save(); }); await h.go('c4'); await wait(400);
    for (const b of [1, 2, 3]) await tap(`.bell[data-bell="${b}"] .hit`, 260); await g.cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); await tap('.bell[data-bell="0"] .hit', 900); await wobble('.bell[data-bell="2"] .hit', 16, 9, 160); await wait(700); await g.cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    check('one touch on a bell is one note', same((await save()).tune, [0, 1, 2, 3, 0, 2]), (await save()).tune);
    await tap('#btn-home', 60); const p = await page.evaluate(() => innerWidth / 2); await press(page, p, VH / 2); await wait(800); check('an impatient second tap does not open the next place', await h.screen() === 'home');
  },

  // ---------- whatever she can pick up can also be slid ----------
  async slides() {
    const h = hands(await open(finished({ gown: { shape: 0, colors: {}, stickers: [] }, closet: [], closetAt: -1, c1: { round: 1, done: 1 }, c5: { done: 1, round: 0 } }))), { page, tap, wait, save, said } = h, g = await glass(page);
    const carry = () => page.evaluate(() => { const c = document.querySelectorAll('#fx .carry'), r = c[0] && c[0].getBoundingClientRect(); return [c.length, r && r.x + r.width / 2, r && r.y + r.height / 2]; });
    // the gown room: a sparkle travels with her finger and lands where its picture was, then it can be pushed somewhere else, or off the gown
    await h.go('c2'); await wait(300);
    const on = (u, v) => page.evaluate(([a, b]) => { const r = document.querySelector('#c2-cind').getBoundingClientRect(); return [r.x + r.width * a, r.y + r.height * b]; }, [u, v]);
    const sparkle = () => page.evaluate(() => { const l = document.querySelectorAll('#c2-cind .sticker'); if (!l.length) return [0]; const b = l[l.length - 1].getBoundingClientRect(); return [l.length, b.x + b.width / 2, b.y + b.height / 2]; });
    const near = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]) < 4; let seen = null;
    await slide(page, g, await h.at('.stick[data-t=heart]'), await on(.45, .7)); await wait(150); let s = await save(); check('a sparkle can be slid onto the gown', s.gown.stickers.length === 1 && s.gown.stickers[0].t === 'heart', s.gown.stickers);
    let first = await sparkle(), goal = await on(.6, .85); await g.down([first[1], first[2]]); for (let i = 1; i <= 8; i++) { await g.move([first[1] + (goal[0] - first[1]) * i / 8, first[2] + (goal[1] - first[2]) * i / 8]); await wait(16); } seen = await carry(); await g.up(); await wait(200);
    let second = await sparkle(); check('its picture goes along with her finger', seen[0] === 1); check('a sparkle on the gown can be pushed somewhere else, and stays where its picture was', second[0] === 1 && near(second, seen) && !near(second, first), [first, second, seen]);
    await slide(page, g, [second[1], second[2]], [second[1], VH - 4]); await wait(200); check('or off the gown', (await save()).gown.stickers.length === 0); await tap('#c2-undo', 200); check('undo brings it back', (await save()).gown.stickers.length === 1);
    await slide(page, g, await h.at('.swatch[data-hex="#b592ec"]'), await on(.5, .72)); await wait(200); check('a colour can be slid onto the gown', (await save()).gown.colors.skirt === '#b592ec' || (await save()).gown.colors.over === '#b592ec', (await save()).gown.colors);
    await slide(page, g, await h.at('.stick[data-t=star]'), [VW - 8, 8]); await wait(200); check('dropped beside her it changes nothing, and nothing hangs in the air', (await save()).gown.stickers.length === 1 && (await carry())[0] === 0);

    // the kitchen: the yarn rolls to the cat from wherever she lets it go, and Murphy catches a treat
    await tap('#btn-home', 800); await h.go('c1'); await wait(700); const yarn = await h.at('#yarn'), cat = await h.at('#lucifer'), awake = () => page.evaluate(() => document.querySelector('#lucifer').classList.contains('awake'));
    await slide(page, g, yarn, [(yarn[0] + cat[0]) / 2, cat[1]]); check('the yarn can be slid to the cat', await awake()); await wait(2600);
    const items = await page.evaluate(() => Object.values(Ch1.ROUNDS[1].items)); for (const id of items) await tap(`.spot[data-spot=${id}] .hit`, 2100); await wait(1400);
    await slide(page, g, await h.at('.treat[data-treat=apple]'), await h.at('#murphy')); await wait(120); check('a treat can be slid to Murphy', await page.evaluate(() => document.querySelector('#murphy .trick').classList.contains('roll'))); await wait(1900); check('and the way on is there', !!await h.at('#c1-next'));

    // the wand: magic that is pulled over to the pumpkin counts like a tap, and in the end it is a coach
    await tap('#btn-home', 800); await h.go('c3'); await wait(300); for (let i = 0; i < 3; i++) { await slide(page, g, await h.at('#c3-fg'), await h.at('#c3-pumpkin')); await wait(560); } await wait(800); check('magic can be slid from the wand to the pumpkin', await page.evaluate(() => getComputedStyle(document.getElementById('c3-coach')).display !== 'none' && !document.getElementById('c3-panel').hidden) && (await carry())[0] === 0);
    await slide(page, g, await h.at('#c3-fg'), await h.at('#c3-coach')); check('afterwards there is nothing to pull', (await carry())[0] === 0);

    // the slipper
    await tap('#btn-home', 800); await h.go('c5'); await tap('.spot5[data-spot=bushR] .hit', 2300); await tap('#c5-next', 900); const slip = () => h.at('#c5-slip .hit'), seat = who => h.at(`.seat[data-who=${who}] .hit`), home = await slip();
    const sparks = await page.evaluate(() => document.querySelectorAll('#fx .spark').length); await tap('#c5-slip .hit', 420); check('the slipper sparkles when she touches it, and they all wiggle', await page.evaluate(n => document.querySelectorAll('#fx .spark').length > n && document.querySelectorAll('.seat.wig').length > 0, sparks)); await wait(900);
    const air = await page.evaluate(([x, y]) => [[180, -190], [180, -260], [120, -260], [0, -200]].map(([a, b]) => [x + a, y + b]).find(([a, b]) => !document.elementsFromPoint(a, b).some(e => e.closest('.seat'))), home);      // a point with nobody under it, whatever the size of the screen
    await slide(page, g, home, air); await wait(1000); let now = await slip(); check('let go in the air it goes back to its cushion', Math.hypot(now[0] - home[0], now[1] - home[1]) < 4, [home, now]);
    await slide(page, g, home, await seat('frog')); await wait(950); check('slid to the frog, the frog tries it on', await said('c5_no_frog') === 1); await slide(page, g, await slip(), await seat('gus')); await wait(1900); check('from there it can go straight to the next one', await said('c5_no_gus') === 1);
    await tap('.seat[data-who=frog] .hit', 200); await slide(page, g, await slip(), [home[0], home[1] - 150]); await wait(3200); now = await slip(); check('grabbing it in flight breaks nothing', Math.hypot(now[0] - home[0], now[1] - home[1]) < 4, [home, now]);
    await slide(page, g, now, await seat('cinderella')); await wait(2600); check('slid to Cinderella it fits', await said('c5_fits') === 1 && !!await h.at('#c5-next') && await page.evaluate(() => document.querySelectorAll('.seat[data-who=cinderella] .slipper').length === 2));
  },

  // ---------- quick taps in the story are answered one after another ----------
  async taps() {
    const h = hands(await open(finished({ c1: { round: 0, done: 1 }, c5: { done: 1, round: 0 } }))), { page, tap, wait, save } = h, spot = id => `.spot[data-spot=${id}] .hit`;
    await h.go('c1'); await wait(500); await tap(spot('jar'), 200); await tap(spot('pot'), 2600); check('chapter 1: a tap during a surprise is answered next', same((await save()).c1.have, ['ribbon']), (await save()).c1);
    await tap(spot('basket'), 400); await tap('#btn-home', 800); await h.go('c1'); await wait(700); check('what she found is still on the tray', await page.evaluate(() => [...document.querySelectorAll('.slot.have')].map(e => e.dataset.slot).join()) === 'ribbon,thread');
    await tap('#lucifer', 500); await tap('#yarn', 3000); await tap(spot('cushion'), 3400); check('and the chapter can be finished', await page.evaluate(() => !document.getElementById('treats').hidden)); check('the next round starts empty', (await save()).c1.have.length === 0 && (await save()).c1.round === 1);
    await tap('#btn-home', 800); const star = () => page.evaluate(() => { const g = document.querySelector('.glint'); return !!g && g.style.display !== 'none'; }), stairs = id => `.spot5[data-spot=${id}] .hit`;
    await h.go('c5'); check('chapter 5: no star gives the slipper away', !await star()); await tap(stairs('urnR'), 250); await tap(stairs('bushL'), 2900); check('two looks: still no star', !await star());
    await tap(stairs('rug'), 3000); check('three looks: the star helps', await star()); await tap(stairs('bushR'), 500); await tap(stairs('urnL'), 1700);
    check('after the slipper the other places still answer', await page.evaluate(() => document.querySelector('.spot5[data-spot=urnL]').classList.contains('open')) && await page.evaluate(() => !document.getElementById('c5-next').hidden)); check('the star is gone', !await star());
    await tap('#c5-next', 900); await tap('.seat[data-who=gus] .hit', 300); await tap('.seat[data-who=cinderella] .hit', 3600); check('she may send the slipper on before Gus has finished', await page.evaluate(() => !document.getElementById('c5-next').hidden));
    const feet = await page.evaluate(() => { const c = document.querySelector('.seat[data-who=cinderella]'), hem = c.querySelector('.part[data-part=hem]').getBoundingClientRect(); return [getComputedStyle(document.getElementById('c5-slip')).display, [...c.querySelectorAll('.slipper')].map(e => { const r = e.getBoundingClientRect(); return r.bottom > hem.bottom && r.left > hem.left && r.right < hem.right && r.width / hem.width < .4; })]; });
    check('she wears both glass slippers, and none is left lying about', feet[0] === 'none' && same(feet[1], [true, true]), feet);
  },

  // ---------- the iPad goes to sleep in the middle of a dance ----------
  async asleep() {
    const h = hands(await open(finished())), { page, tap, wait, ball } = h; await page.evaluate(() => { window.__notes = 0; const n = Voice.note; Voice.note = function () { window.__notes++; return n.apply(this, arguments); }; });
    const quiet = async (name, ms) => { await h.hide(true); const n = await page.evaluate(() => window.__notes); await wait(ms); check(name, await page.evaluate(() => window.__notes) === n, [n, await page.evaluate(() => window.__notes)]); await h.hide(false); };
    await h.go('ball'); await tap('#b-go', 6000); check('she is dancing', (await ball()).dancing); await quiet('the ball stops while the page is hidden', 2000); check('dance again is offered', await page.evaluate(() => !document.getElementById('b-again').hidden)); await tap('#b-again', 1500); check('and it works', (await ball()).dancing);
    await tap('#btn-home', 800); await h.go('c4'); await tap('#c4-play', 900); await quiet('the studio dance stops', 1500); await tap('#c4-play', 900); check('and starts again', await page.evaluate(() => document.getElementById('c4-play').getAttribute('aria-label') === 'Stop the dance'));
    // the bell game: asleep while the bells show the tune. Awake again they show it once more, and then it is her turn
    const turn = async () => { for (let i = 0; i < 90; i++) { if (await page.evaluate(() => !document.querySelector('#scene svg').classList.contains('listen'))) return true; await wait(150); } return false; };
    await tap('#c4-play', 400); await tap('#c4-echo', 900); for (let i = 0; i < 60 && !await page.evaluate(() => !!document.querySelector('.bell.ring')); i++) await wait(120);
    await quiet('the bells stop showing their tune', 1500); check('awake again it becomes her turn', await turn());
    await tap('#btn-home', 800); await h.go('c5'); await tap('.spot5[data-spot=bushR] .hit', 2300); await tap('#c5-next', 900); await tap('.seat[data-who=cinderella] .hit', 2800); await tap('#c5-next', 900); check('the last picture', !!await h.at('#c5-replay')); await tap('#c5-replay', 600); await quiet('the last dance stops', 1500);
  },

  // ---------- two pages of the game, a page that is closed at the wrong moment, a call in the middle of a dance ----------
  async closed() {
    const a = hands(await open(finished())); await a.tap('#play', 700);
    const b = hands(await open()); await b.go('c2'); await b.tap('.swatch[data-hex="#ee6a6a"]', 60); await b.tap('#c2-cind .part[data-part=skirt]', 100); await b.tap('#c2-twirl', 2100); await b.tap('#btn-home', 700); const made = (await b.save()); await b.page.close();
    await Promise.all([a.page.waitForNavigation({ timeout: 4000 }).catch(() => {}), a.page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); })]); await a.wait(500);
    let s = await a.save(); check('an older page that is still open starts from what is new', same(s.gown, made.gown) && s.closet.length === made.closet.length, [s.gown, s.closet.length, made.closet.length]);
    await a.tap('#play', 800); check('and writes nothing old over it', same((await a.save()).gown, made.gown) && await a.page.evaluate(([k, n]) => JSON.parse(localStorage.getItem(k)).closet.length === n, [KEPT, made.closet.length]));
    // chosen for the ball, then only a look into the gown room; and a page that is closed during such a visit
    await a.go('ball'); await a.tap('.b-tab[data-tab=gown]', 500); await a.tap('#b-opts .o-gown:not(.own):not(.o-make)', 500); const chosen = (await a.save()).ball.gown;
    await a.tap('#b-opts [data-key=make]', 1000); await a.tap('#btn-home', 900); check('a look into the gown room keeps the gown she chose for the ball', !!chosen && same((await a.save()).ball.gown, chosen));
    await a.tap('.b-tab[data-tab=gown]', 500); if ((await a.ball()).tab !== 'gown') await a.tap('.b-tab[data-tab=gown]', 500); await a.tap('#b-opts [data-key=make]', 1000); check('in the gown room', await a.screen() === 'c2'); await a.page.close();
    const c = hands(await open()); check('closed during such a visit she still has her gown', same((await c.save()).gown, made.gown), (await c.save()).gown);
    // the second copy is written when the page closes, not only when she changes the room
    await c.go('dress'); await c.tap('.d-cell[data-slot=hat][data-i="3"]', 200); await c.page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); check('closing writes the second copy', await c.page.evaluate(k => JSON.parse(localStorage.getItem(k)).murphy.hat === 3, KEPT)); await c.tap('#btn-home', 800);
    // double taps that used to undo themselves
    const twice = async sel => { const p = await c.at(sel); if (p) { await press(c.page, p[0], p[1]); await c.wait(150); await press(c.page, p[0], p[1]); } return !!p; };
    await c.go('c4'); await twice('#c4-play'); await c.wait(500); check('a double tap on the gold button dances', await c.page.evaluate(() => document.getElementById('c4-play').getAttribute('aria-label') === 'Stop the dance')); await c.tap('#c4-play', 600);
    await twice('#c4-strip .add-beat'); await c.wait(300); check('a double tap on "+" adds one note and chooses nothing', await c.page.evaluate(() => Store.s.tune.length === 4 && !document.querySelector('#c4-strip [aria-pressed=true]')), (await c.save()).tune);
    await c.tap('#btn-home', 800); await c.go('c2'); await c.tap('.stick[data-t=heart]', 80); const n = (await c.save()).gown.stickers.length; await twice('#c2-cind .part[data-part=skirt]'); await c.wait(300); check('a double tap puts on one sparkle', (await c.save()).gown.stickers.length === n + 1);
    await c.tap('#btn-home', 800); await c.page.evaluate(() => { document.getElementById('parent').hidden = false; }); await twice('#parent-reset'); await c.wait(300); check('a double tap does not start the whole story over', (await c.save()).c5.done === 1 && (await c.save()).tune.length === 4); await c.tap('#parent-close', 200);
    // while a call has the sound, the notes of a dance are not saved up
    const tones = await c.page.evaluate(() => { let n = 0; const P = BaseAudioContext.prototype, make = P.createOscillator; P.createOscillator = function () { n++; return make.call(this); }; Object.defineProperty(P, 'state', { configurable: true, get: () => 'interrupted' }); for (let i = 0; i < 60; i++) Voice.note(440); return n; });
    check('no pile of notes after a call', tones > 0 && tones <= 8, tones);
  },

  // ---------- everything that looks touchable answers, and everything is said when it happens ----------
  async answers() {
    const h = hands(await open()), { page, tap, wait, save, said, hand } = h; await tap('#play', 700);
    // the grown-ups' panel: held for two seconds it opens, and stays open when the finger is lifted
    const g = await glass(page), dots = await h.at('#btn-parent'), panel = () => page.evaluate(() => !document.getElementById('parent').hidden); await g.down(dots); await wait(1000); check('a short press on the dots opens nothing', !await panel()); await wait(1300); await g.up(); await wait(400); check('the grown-ups\u2019 panel stays open when the finger is lifted', await panel());
    await press(page, 8, VH / 2); await wait(200); check('a tap beside it closes it', !await panel());
    // the ball, the very first time: if she only looks, the mice show her what to touch
    await h.go('ball'); check('no hand at once', await hand() === 0); await wait(5200); check('a first visit: after a while the mice point', await hand() === 1); await wait(3000);
    await tap('.b-tab[data-tab=album]', 700); await tap('#b-opts .empty', 250); check('an empty picture place points at the gold button', await hand() === 1); await tap('#b-go', 1300); check('the first ball is announced', await said('c3_smooth') === 1);
    await tap('#b-back', 1000); await tap('#b-go', 1500); check('the second one is not', await said('c3_smooth') === 1); await tap('#b-back', 900); await tap('#btn-home', 800);
    // the gown room: an empty hanger takes a new gown, and only swings with an old one
    await h.go('c2'); check('a white gown: she is told how to paint', await page.waitForFunction(() => window.__voiceLog.includes('c2_start'), null, { timeout: 2000 }).then(() => true, () => false));
    await tap('.hanger:not(.full)', 150); check('a plain gown is not hung up', (await save()).closet.length === 0 && await page.evaluate(() => !!document.querySelector('.hanger.swing')));
    await tap('.swatch[data-hex="#86dcb4"]', 60); await tap('#c2-cind .part[data-part=skirt]', 120); await tap('.hanger:not(.full)', 300); check('an empty hanger takes a new gown', (await save()).closet.length === 1 && await page.evaluate(() => document.querySelectorAll('.hanger.full.on').length === 1)); await tap('.hanger:not(.full)', 200); check('once', (await save()).closet.length === 1);
    const told = await said('c2_start'); await tap('#btn-home', 800); await h.go('c2'); await wait(900); check('a painted gown needs no telling how', await said('c2_start') === told); await tap('#btn-home', 800);
    // the coach: the sentence comes while she can still see it
    await page.evaluate(() => { const s = Store.s; s.c3.done = s.c4.done = s.c5.done = s.c1.done = 1; s.coach.wheels = 0; s.coach.top = 0; s.tune = []; s.steps = []; Store.save(); }); await h.go('c3'); for (let i = 0; i < 3; i++) await tap('#c3-pumpkin', 560); await wait(900);
    const before = await said('c3_smooth'); await tap('#c3-go', 500); check('"off they go" is said as they go', await said('c3_smooth') === before + 1); await wait(1500); const coach = () => page.evaluate(() => { const r = document.querySelector('#c3-coach .coach').getBoundingClientRect(); return [r.left, r.right, innerWidth]; }), two = await coach(); check('and two seconds later the whole coach is still to be seen', two[1] < two[2], two); await wait(1200); const three = await coach(); check('and a good part of it after more than three', three[0] < three[2] - 60, three); await wait(2200); const gone = await coach(); check('then it has left, and the way on is there', gone[0] >= gone[2] - 2 && !!await h.at('#c3-next'), gone); await tap('#btn-home', 800);
    // the castle: how the game goes is told once, a tap cuts it short, and a full tune is safe
    await h.go('c4'); const quick = async () => { const t = Date.now(); while (Date.now() - t < 9000 && !await page.evaluate(() => !!document.querySelector('.bell.ring'))) await wait(60); return Date.now() - t; };
    await wait(700); check('told how it goes', await said('c4_start') === 1); await tap('.bell[data-bell="2"] .hit', 60); check('a bell touched too early wiggles', await page.evaluate(() => document.querySelector('.bell[data-bell="2"]').classList.contains('wait'))); check('and the tune begins straight away', await quick() < 1300);
    // a touch on the dancers belongs to the game: they dance, and the bells go on
    const game = () => page.evaluate(() => Ch4._st()), turn = async () => { const t = Date.now(); while (Date.now() - t < 9000) { const g = await game(); if (g.phase !== 'echo' || g.turn) return g; await wait(60); } return game(); }, ringing = () => page.evaluate(() => /dance-/.test(document.getElementById('dancers').getAttribute('class')));
    let play = await turn(); await tap(`.bell[data-bell="${play.seq[0]}"] .hit`, 200); await tap(`.bell[data-bell="${play.seq[1]}"] .hit`, 1100); check('one lamp is lit', (await game()).round === 1 && await page.evaluate(() => document.querySelectorAll('.chandelier.lit').length === 1)); await turn();
    await tap('#dancers .cinderella', 90); check('a touch on the dancers makes them dance', await ringing()); await tap('#dancers .prince', 700); const on = await game(); check('and the bell game goes on', on.phase === 'echo' && on.round === 1 && on.turn && await page.evaluate(() => document.querySelectorAll('.chandelier.lit').length === 1 && document.getElementById('c4-tools').hidden), on);
    await tap('#c4-studio', 700); await tap('#c4-echo', 500); check('the second time the bells begin without words', await quick() < 1500 && await said('c4_start') === 1); await tap('#c4-studio', 700); const c = await said('c4_compose'); check('an empty tune: she is told how', c > 0);
    for (let i = 0; i < 8; i++) await tap(`.bell[data-bell="${i % 4}"] .hit`, 170); const tune = (await save()).tune; await tap('.bell[data-bell="3"] .hit', 500); check('a full tune stays as it is', same((await save()).tune, tune) && tune.length === 8 && await hand() === 0); await tap('.bell[data-bell="1"] .hit', 300); check('and the second time a hand shows the way: to the gold button', await hand() === 1 && same((await save()).tune, tune) && await page.evaluate(() => { const h = document.querySelector('#fx .hand').getBoundingClientRect(), b = document.getElementById('c4-play').getBoundingClientRect(); return h.left < b.right && h.right > b.left && h.top < b.bottom && h.top > b.top + b.height * .5; }));
    await tap('#c4-play', 1500); check('"they are dancing" is said while they dance', await said('c4_dance') === 1 && await page.evaluate(() => document.getElementById('c4-play').getAttribute('aria-label') === 'Stop the dance')); const feet = await page.evaluate(() => { const st = document.getElementById('c4-strip').getBoundingClientRect(), p = document.querySelector('#dancers .prince').getBoundingClientRect(); return [Math.round(p.bottom), Math.round(st.top)]; }); await tap('#c4-play', 700); const still = await page.evaluate(() => [document.querySelector('#dancers .prince').getBoundingClientRect().bottom, document.getElementById('c4-strip').getBoundingClientRect().top]); check('the Prince\u2019s shoes are not behind the tune', still[0] <= still[1] + 2, [still, feet]);
    await tap('#btn-home', 800); await h.go('c4'); await wait(800); check('back in the studio nobody repeats it', await said('c4_compose') === c);
    // she wins the bell game while her tune is full: nobody tells her to make one, a hand shows how to dance it
    await tap('#c4-echo', 500); for (let r = 0; r < 3 && (await game()).phase === 'echo'; r++) { const g = await turn(); for (const b of g.seq) await tap(`.bell[data-bell="${b}"] .hit`, 260); await wait(700); } let pointed = 0; for (let i = 0; i < 20 && !pointed; i++) { pointed = await hand(); await wait(120); } check('with a full tune the way on is to dance it', (await game()).phase === 'compose' && pointed === 1 && await said('c4_compose') === c && (await save()).tune.length === 8, [await game(), pointed, await said('c4_compose') - c]); await tap('#btn-home', 800);
    // told how it goes, a touch on anybody begins the game
    await page.evaluate(() => { Store.s.c4.done = 1; Store.s.tune = []; Store.s.steps = []; Store.save(); }); await page.reload(); await wait(500); await tap('#play', 700); await h.go('c4'); await wait(700); const words = await said('c4_start'); await tap('#dancers .prince', 60); check('a touch on the Prince while she is being told begins it', words === 1 && await quick() < 1300, words); await tap('#btn-home', 800);
    // the stairs: the star sits on the hiding place itself, also at the carpet
    await page.evaluate(() => { Store.s.c5.round = 2; Store.save(); }); await h.go('c5'); for (const id of ['urnL', 'urnR', 'bushL']) await tap(`.spot5[data-spot=${id}] .hit`, 2300); await wait(900);
    const does = async (sel, cls, box) => { await tap(sel, 60); return page.evaluate(([b, c]) => document.querySelector(b).classList.contains(c), [box, cls]); };
    check('the lit windows, the clock and the Prince answer', await does('.win5 .pane', 'blink', '.win5') && await does('#clock', 'tick', '#clock') && await does('#c5-prince', 'bounce', '#c5-prince'));
    const star = await h.at('.glint'); check('the star is there', !!star); if (star) await press(page, star[0], star[1]); await wait(600); check('touching the star finds the slipper', await page.evaluate(() => getComputedStyle(document.getElementById('c5-slip')).display !== 'none')); await tap('#btn-home', 800);
    // the kitchen: the way on never covers the sleeping cat
    const round = await page.evaluate(() => { const i = Ch1.ROUNDS.findIndex(r => !Object.values(r.items).includes('cushion')); Store.s.c1.round = i; Store.s.c1.have = []; Store.save(); return Object.values(Ch1.ROUNDS[i].items); });
    await h.go('c1'); await wait(500); for (const id of round) await tap(`.spot[data-spot=${id}] .hit`, 2100); await wait(1300); await tap('.treat', 2100); check('the way on does not lie on the sleeping cat', await page.evaluate(() => { const n = document.getElementById('c1-next').getBoundingClientRect(), c = document.querySelector('#lucifer .cat-body').getBoundingClientRect(); return n.width > 0 && (n.right < c.left || n.left > c.right || n.bottom < c.top || n.top > c.bottom); }));
  },

  // ---------- what she has won stays won, and the pictures say what the narrator says ----------
  async stays() {
    const h = hands(await open(finished({ tune: [], steps: [], c1: { round: 0, done: 1 } }))), { page, tap, wait, save, said, hand, ball } = h, game = () => page.evaluate(() => Ch4._st()), lit = () => page.evaluate(() => document.querySelectorAll('.chandelier.lit').length);
    const box = (sel, q) => page.evaluate(([s, q]) => { const e = document.querySelectorAll(s)[q || 0]; if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, [sel, q]), near = 8 * Math.min(VW / 1024, VH / 768), apart = (a, b) => !!a && !!b && (a.r <= b.l + near || b.r <= a.l + near || a.b <= b.t + near || b.b <= a.t + near), inside = b => !!b && b.l >= -1 && b.t >= -1 && b.r <= VW + 1 && b.b <= VH + 1;
    const turn = async () => { const t = Date.now(); while (Date.now() - t < 9000) { const g = await game(); if (g.phase !== 'echo' || g.turn) return g; await wait(60); } return game(); }, win = async () => { const g = await turn(); for (const b of g.seq) await tap(`.bell[data-bell="${b}"] .hit`, 260); await wait(1300); };
    // the chandeliers
    await h.go('c4'); check('a new bell game is dark', await lit() === 0); await win(); check('one chandelier is lit', await lit() === 1);
    const mouse = await box('#c4-gus'), notes = await box('#c4-studio'); check('the way to the studio is not above the mouse', notes.l > mouse.r + 200 && apart(notes, await box('#dancers .prince')) && apart(notes, await box('.bell', 3)), [notes, mouse]);
    await tap('#c4-studio', 900); check('in the studio the same one shines', await lit() === 1); await tap('#c4-echo', 700); check('a look into the studio puts nothing out', await lit() === 1 && (await game()).round === 1); await tap('#btn-home', 800); await h.go('c4'); check('nor does a look at the map', await lit() === 1);
    await win(); check('the second one is lit', await lit() === 2); await page.reload(); await wait(500); await h.go('c4'); check('nor closing the game', await lit() === 2 && (await game()).round === 2); await win(); await wait(900); check('all three: now she makes her own dance', (await game()).phase === 'compose' && await lit() === 3); await tap('#c4-echo', 700); check('the next bell game begins in the dark', await lit() === 0);
    await win(); await tap('#btn-home', 800); await page.evaluate(() => Store.restartStory()); check('a story from the beginning begins in the dark', (await save()).c4.lit === 0);
    // whoever jumps leaves the shadow on the floor
    await page.evaluate(() => { Store.s.c4.done = Store.s.c5.done = Store.s.c1.done = Store.s.c2.done = 1; Store.s.tune = [0, 1]; Store.s.steps = [1, 1]; Store.save(); }); await h.go('c4'); await wait(500);
    const jump = await page.evaluate(() => { const y = s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top + r.height / 2; }, a = [y('#dancers .prince .shade'), y('#dancers .prince')]; Ch4.dance(document.getElementById('dancers'), 1); document.getAnimations().forEach(n => { if (n.effect.target.closest('#dancers')) { n.pause(); n.currentTime = 205; } }); const b = [y('#dancers .prince .shade'), y('#dancers .prince')]; return [a[0] - b[0], a[1] - b[1]]; }); check('a jump: the Prince goes up, his shadow does not', Math.abs(jump[0]) < 3 && jump[1] > 12, jump); await tap('#btn-home', 800);
    // the map: she turns on the spot, her shadow on the ground, and the mice answer too
    const spun = sel => page.evaluate(s => { const g = document.querySelector(s), c = g.querySelector('.cinderella'), at = q => { const r = c.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, a = [at('.face'), at('.shade')]; let far = 0, lift = 0; g.classList.remove('spin'); void g.getBoundingClientRect(); g.classList.add('spin'); const all = c.getAnimations({ subtree: true }); all.forEach(n => n.pause()); for (let t = 40; t < 1600; t += 40) { all.forEach(n => { n.currentTime = t; }); const b = [at('.face'), at('.shade')]; far = Math.max(far, Math.abs(b[0][0] - a[0][0])); lift = Math.max(lift, Math.abs(b[1][1] - a[1][1])); } g.classList.remove('spin'); return [all.length, far, lift]; }, sel);
    const turned = await spun('#map-cind'); check('on the map she turns on the spot', turned[0] >= 2 && turned[1] < 2 && turned[2] < 2, turned);
    check('the mice on the map answer', await tap('.map-mouse', 60) && await page.evaluate(() => document.querySelector('.map-mouse').classList.contains('bounce')) && await h.screen() === 'home');
    // the stairs: without a word she can see what is missing
    await page.evaluate(() => { Store.s.c5.round = 0; Store.save(); }); await h.go('c5'); await wait(300); const cloud = await box('#think5'); check('the Prince thinks of the slipper from the start', inside(cloud) && await page.evaluate(() => !!document.querySelector('#think5 .slipper')) && apart(cloud, await box('.spot5[data-spot=urnR] .hit')) && apart(cloud, await box('#c5-prince')), cloud);
    await tap('#c5-prince', 60); check('touched, he shows it again', await page.evaluate(() => document.getElementById('think5').classList.contains('bounce'))); await wait(700); const door = await box('#door5'); await press(page, door.l + door.w * .25, door.t + door.h * .4); await wait(60); check('the big door answers', await page.evaluate(() => document.getElementById('door5').classList.contains('knock')));
    await tap('.spot5[data-spot=bushR] .hit', 2600); check('found: he need not think of it any longer', await page.evaluate(() => !document.getElementById('think5')) && !!await h.at('#c5-slip')); await tap('#c5-murphy', 200); const fingers = await box('#fx .hand'), way = await box('#c5-next'); check('a hand on the way on: all of it on the screen, and the arrow stays visible', inside(fingers) && (fingers.b < way.t + way.h * .5 || fingers.t > way.t + way.h * .5), [fingers, way]); await tap('#btn-home', 800);
    const shoes = await page.evaluate(() => { const e = document.createElement('div'); e.innerHTML = Cards.c5_story(); const n = e.querySelectorAll('.cinderella .part[data-part=slippers] ellipse').length; e.innerHTML = Art.cinderella(Store.s.gown); return [n, e.querySelectorAll('.part[data-part=slippers] ellipse').length]; }); check('on the picture of the stairs she has lost one shoe', same(shoes, [1, 2]), shoes);
    await page.evaluate(() => { Store.s.c5.round = 0; Store.save(); }); await h.go('c5'); await wait(300); await tap('.spot5[data-spot=bushR] .hit', 2600); await tap('#c5-next', 1000); check('and she still has only one when the Prince comes with the other', await page.evaluate(() => document.querySelectorAll('.seat[data-who=cinderella] .part[data-part=slippers] ellipse').length) === 1); await tap('#btn-home', 800);
    // the kitchen: the cat keeps the yarn he ran after
    await h.go('c1'); await wait(400); await tap('#yarn', 2900); const yarn = await box('#yarn .yarn-in'), cat = await box('#lucifer .cat-body'); check('the yarn lies beside the cat, not on a hiding place', inside(yarn) && Math.max(0, cat.l - yarn.r) < 40 && Math.abs(yarn.b - cat.b) < 60 && await page.evaluate(() => { const r = document.querySelector('#yarn .yarn-in').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e.closest('#yarn'); }), [yarn, cat]); await tap('#btn-home', 800);
    // the gown room: the wish comes by itself, the hand only when she asks
    await page.evaluate(() => { Store.s.c2.wishes = 0; Store.save(); }); await h.go('c2'); await wait(300); await tap('.swatch[data-hex="#6fb7f2"]', 80); await tap('#c2-cind .part[data-part=skirt]', 200); let hands0 = 0, after = 0; for (let i = 0; i < 100 && after < 6; i++) { hands0 = Math.max(hands0, await hand()); if (await said('c2_wish')) after++; await wait(120); } check('the wish is announced without a hand', hands0 === 0 && after === 6, [hands0, after, await page.evaluate(() => window.__voiceLog.slice(-4))]);
    await tap('#c2-wish', 300); check('a tap on it brings the hand', await hand() === 1); await wait(1700); const finger = await box('#fx .hand'), pot = await page.evaluate(() => { const r = document.querySelector('.swatch.bounce').getBoundingClientRect(); return { t: r.top, h: r.height, x: r.left + r.width / 2 }; }); check('its finger lies in the middle of the pot', !!finger && finger.t + 20 * near / 8 > pot.t && finger.t < pot.t + pot.h * .62 && finger.l < pot.x && finger.r > pot.x, [finger, pot]); await tap('#btn-home', 800);
    // the ball: the hand on the play button, and a photograph on which nobody moves
    await page.evaluate(() => { Store.s.seen.ball = true; Store.s.ball.cake = 5; Store.save(); }); await h.go('ball'); await wait(500); await page.evaluate(() => App.pointAt('#b-go', 3000)); await wait(100); const tip = await box('#fx .hand'), gold = await box('#b-go'); check('the hand at the play button is whole, and the picture on the button too', inside(tip) && (tip.b < gold.t + gold.h * .4 || tip.t > gold.t + gold.h * .6), [tip, gold]);
    await page.evaluate(() => { Store.s.ball.guests = Store.GUESTS.slice(); Store.save(); }); await tap('#btn-home', 800); await h.go('ball'); await wait(300);
    const jumps = await page.evaluate(() => { const y = e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }, bad = []; let n = 0; document.querySelectorAll('#b-cast .bc-in').forEach(e => { const s = e.querySelector('.shade'); if (!s) return; n++; e.setAttribute('class', 'bc-in'); const a = [y(s), e.getBoundingClientRect().top]; for (const [move, at] of [['b-hop', 210], ['b-leap', 450]]) { e.setAttribute('class', 'bc-in ' + move); e.getAnimations({ subtree: true }).forEach(m => { m.pause(); m.currentTime = at; }); const b = [y(s), e.getBoundingClientRect().top]; if (Math.abs(a[0] - b[0]) > 3 || a[1] - b[1] < 15) bad.push([e.parentNode.dataset.who, move, a, b]); } e.setAttribute('class', 'bc-in'); }); return [n, bad]; }); check('everybody at the ball leaves the shadow on the floor in a jump', jumps[0] === 5 && !jumps[1].length, jumps);
    await tap('#b-go', 6200); await tap('#b-cam', 300); check('nobody moves on a photograph', await page.evaluate(() => { const p = document.querySelector('.b-print'); return !!p && !p.getAnimations({ subtree: true }).some(a => a.effect.target !== p); }), await page.evaluate(() => { const p = document.querySelector('.b-print'); return p && p.getAnimations({ subtree: true }).map(a => a.effect.target.getAttribute('class')); })); await wait(2900); check('and there is time to look at it', await page.evaluate(() => { const p = document.querySelector('.b-print'); return !!p && !p.classList.contains('off') && +getComputedStyle(p).opacity > .95; })); await wait(1500); check('then it is in the album', await page.evaluate(() => !document.querySelector('.b-print') && Store.s.ball.album.length === 1));
    await wait(700); await tap('#b-cam', 60); await tap('#b-cam', 500); const held = () => page.evaluate(() => [document.querySelectorAll('.b-print:not(.off)').length, Store.s.ball.album.length]); const two = await held(); check('two quick taps take one picture', two[0] === 1 && two[1] <= 2, two); await tap('.b-print', 900); check('a tap on it puts it away at once', !(await page.evaluate(() => document.querySelectorAll('.b-print').length)) && (await ball()).mode === 'show'); await tap('#b-cam', 400); await tap('#b-back', 900); check('and it does not stay behind when she goes back', !(await page.evaluate(() => document.querySelectorAll('.b-print').length)) && (await ball()).mode === 'choose'); await tap('#btn-home', 800);
    // an iPad held upright shows every room to the edge, without a seam: no row of the picture differs from the rows above and below it by itself
    const seam = async () => { const shot = (await page.screenshot({ type: 'png' })).toString('base64'); return page.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width, off = (x, y, z) => { const p = (y * W + x) * 4, q = (z * W + x) * 4; return Math.max(Math.abs(d[p] - d[q]), Math.abs(d[p + 1] - d[q + 1]), Math.abs(d[p + 2] - d[q + 2])); }, bad = []; for (let y = 1; y < c.height - 1; y++) { let n = 0, m = 0; for (let x = 0; x < W; x += 4) { m++; const a = off(x, y, y - 1), e = off(x, y, y + 1), o = off(x, y - 1, y + 1); if (a >= 2 && a < 12 && e >= 2 && e < 12 && o < 2) n++; } if (n > m * .3) bad.push(y); } return bad; }, shot); };
    if (VH > VW) for (const room of ['c1', 'c2', 'c3', 'c4', 'c5']) { await h.go(room); await wait(500); const rows = await seam(); check('no seam in ' + room, !rows.length, rows); await tap('#btn-home', 800); }
  },

  // ---------- the iPad is turned while something is going on ----------
  async turned() {
    const h = hands(await open(finished({ closet: [0, 1, 2, 3, 4, 5, 6, 7].map(gown), ball: { cake: 3, guests: ['prince', 'murphy', 'frog', 'lucifer', 'snowman', 'godmother'], album: [0, 1, 2, 3, 4, 5, 6, 7].map(pictureOf) } }))), { page, tap, wait, ball } = h;
    const turn = async () => { const v = page.viewportSize(); await page.setViewportSize({ width: v.height, height: v.width }); await wait(1100); }, camera = () => page.evaluate(() => document.getElementById('b-world').style.transform);
    const seen = () => page.evaluate(() => [...document.querySelectorAll('#b-cast .bc')].filter(e => getComputedStyle(e).opacity > .5).map(e => { const r = e.querySelector('.bc-in').firstElementChild.getBoundingClientRect(); return [e.dataset.who, r.left > -45 && r.right < innerWidth + 45 && r.top > -4 && r.bottom < innerHeight + 4]; }).filter(x => !x[1]).map(x => x[0]));
    await h.go('ball');
    for (const t of ['gown', 'coach', 'guests', 'album']) {
      await tap(`.b-tab[data-tab=${t}]`, 900); const a = await camera(), cells = () => page.evaluate(() => document.querySelectorAll('#b-opts > *').length), n = await cells(); await turn(); const b = await camera(); await h.layout('turned, ' + t);
      await tap(`.b-tab[data-tab=${t}]`, 800); await tap(`.b-tab[data-tab=${t}]`, 900); check('turned with ' + t + ' open, the picture follows', await camera() === b && a !== b, [a, b, await camera()]); if (t === 'album') check('and the album uses the room it has', n !== await cells(), [n, await cells()]);
    }
    await tap('.b-tab[data-tab=album]', 700); await tap('#b-go', 6500); check('dancing', (await ball()).dancing); check('everybody is on the screen', !(await seen()).length, await seen()); await turn(); check('turned in the middle of the ball everybody is still there, and still dancing', !(await seen()).length && (await ball()).dancing, await seen()); await h.layout('turned, dancing'); await tap('#b-back', 900); await tap('#btn-home', 800);
    for (const where of ['dress', 'c2', 'c5', 'c4', 'c3', 'c1']) { await h.go(where); await turn(); check('turned in ' + where, await h.screen() === where); await h.layout('turned, ' + where); await tap('#btn-home', 800); }
    await h.go('dress'); await tap('#d-show', 1800); await turn(); await wait(4600); await h.layout('turned during the show'); const mice = await page.evaluate(() => ['d-jaq', 'd-gus'].map(i => { const e = document.getElementById(i); if (getComputedStyle(e).display === 'none') return true; const r = e.getBoundingClientRect(), p = document.getElementById('d-panel').getBoundingClientRect(); return r.bottom < innerHeight + 4 && !(r.right > p.left + 6 && r.left < p.right - 6 && r.bottom > p.top + 6 && r.top < p.bottom - 6); })); check('and the mice are back where they can be seen', mice.every(Boolean), mice);
  },

  // ---------- every new screen, at this size ----------
  async screens() {
    const h = hands(await open(finished({ closet: [0, 1, 2, 3, 4, 5, 6, 7].map(gown), ball: { cake: 3, guests: ['prince', 'murphy', 'frog', 'lucifer', 'snowman', 'godmother'], album: [0, 1, 2].map(pictureOf) } }))), { tap, wait, layout } = h;
    await layout('title'); await tap('#play', 700); await layout('map');
    for (const where of ['c1', 'c2', 'c3', 'c4', 'c5', 'dress', 'ball']) { await h.go(where); await wait(300); check('opens ' + where, await h.screen() === where, await h.screen()); await layout(where); await tap('#btn-home', 800); }
    await h.go('ball'); for (const t of ['gown', 'coach', 'place', 'guests', 'dance', 'album']) { await tap(`.b-tab[data-tab=${t}]`, 900); await layout('ball ' + t); }
  }
};
function wait2(page, ms) { return page.waitForTimeout(ms); }

/* Random taps, like very small hands. `where` is a room, or 'all' for the whole game, where every place is opened in turn. */
async function monkey(where) {
  const h = hands(await open(where === 'all' ? undefined : finished({ closet: [0, 1, 2, 3, 4, 5, 6].map(gown), ball: { album: [0, 1, 2, 3, 4, 5, 6].map(pictureOf) } }))), { page, tap, wait } = h, room = where === 'all' ? 'home' : where;
  let seed = +(process.env.SEED || 7), n = 0, left = 0; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, t0 = Date.now(), visited = {};
  if (where === 'all') await tap('#play', 700); else await h.go(where);
  const places = ['c1', 'dress', 'c2', 'ball', 'c3', 'c4', 'c5'], stay = +(process.env.MS || 40000) / 10; let next = 0, since = Date.now();
  while (Date.now() - t0 < +(process.env.MS || 40000)) {
    const s = await h.screen(); visited[s] = 1;
    if (where === 'all' && s === 'home' && next < places.length) { await tap(`.place[data-go=${places[next++]}][role=button]`, 800); since = Date.now(); continue; }
    if (where === 'all' && Date.now() - since > stay && s !== 'home') { await tap(s === 'story' ? '#story-next' : '#btn-home', 800); continue; }
    if (where !== 'all' && s !== where) {
      left++; if (s === 'title') await tap('#play', 800); else if (s === 'story') await tap('#story-next', 800); else if (s === 'home') await tap(`.place[data-go=${where}][role=button]`, 800); else await tap('#btn-home', 700);
      continue;
    }
    if (random() < .7) {
      const spots = await page.evaluate(() => [...document.querySelectorAll('#scene button, .bc, .bm, .b-tap, #d-murphy, .spot, .bell, .seat, .spot5, .place, .toy')].filter(e => !e.closest('[hidden]')).map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }).filter(r => r[2] && r[0] > 0 && r[1] > 0 && r[0] < innerWidth && r[1] < innerHeight));
      if (spots.length) { const p = spots[Math.floor(random() * spots.length)]; await press(page, p[0], p[1]); }
    } else await press(page, random() * VW, random() * VH);
    n++; await wait(60 + random() * 260);
  }
  const s = await h.save(); check('save is still whole', s.v === 5 && s.ball.album.length <= 60 && s.ball.cake <= 5 && s.closet.length <= 60, s.ball); check('drawn completely', await page.evaluate(() => document.querySelectorAll('#scene svg').length > 0 && !document.querySelector('#scene').innerHTML.includes('NaN') && !document.querySelector('#scene').innerHTML.includes('undefined')));
  if (await h.screen() === 'story') await tap('#story-next', 900); check('still answering after ' + n + ' taps', await tap(await h.screen() === 'home' ? '.place[data-go=ball][role=button]' : await h.screen() === 'title' ? '#play' : '#btn-home'));
  console.log(part, n, 'taps,', where === 'all' ? 'visited ' + Object.keys(visited).join(' ') : 'left the room ' + left + ' times', 'room', room);
}

(async () => {
  browser = await pw.chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--mute-audio'] });
  context = await browser.newContext({ viewport: { width: VW, height: VH }, hasTouch: !MOUSE, isMobile: !MOUSE });
  if (part.startsWith('monkey-')) await monkey(part.slice(7)); else await PARTS[part]();
  check('no page errors', !errors.length, errors.slice(0, 5)); console.log(part, VW + 'x' + VH, pass + ' passed, ' + fail + ' failed'); await browser.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', part, VW + 'x' + VH, e.message.slice(0, 500)); process.exit(2); });

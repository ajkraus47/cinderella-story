// Full play-test for Cinderella v5 chapters 1 and 2. Usage: node full.js <shots dir> [browser] [width] [height]
const pw = require('playwright');
const out = process.argv[2];
const browserName = process.argv[3] || 'chromium';
const VW = Number(process.argv[4] || 1024), VH = Number(process.argv[5] || 768);
const tag = browserName + '-' + VW + 'x' + VH;
const URL = process.env.CQ_URL || 'http://127.0.0.1:8932/index.html';
const results = [];
function check(name, ok, detail) { results.push({ name, ok: !!ok, detail: detail === undefined ? '' : String(detail) }); if (!ok) console.log('FAIL', name, detail === undefined ? '' : detail); }

(async () => {
  const b = await pw[browserName].launch();
  const ctx = await b.newContext({ viewport: { width: VW, height: VH }, hasTouch: true });
  const p = await ctx.newPage();
  const logs = [];
  p.on('console', m => { if (m.type() === 'error' && !/mp3|ERR_FILE|404|Failed to load resource/.test(m.text())) logs.push(m.text()); });
  p.on('pageerror', e => logs.push('pageerror: ' + e.message));
  const W = ms => p.waitForTimeout(ms);
  const center = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; }, sel);
  const tap = async sel => { const r = await center(sel); if (!r) throw new Error('missing ' + sel); await p.touchscreen.tap(r.x, r.y); };
  const shot = n => p.screenshot({ path: out + '/' + tag + '-' + n + '.png' });
  const S = () => p.evaluate(() => JSON.parse(JSON.stringify(Store.s)));
  const screen = () => p.evaluate(() => document.getElementById('stage').dataset.screen);
  const voice = () => p.evaluate(() => window.__voiceLog.slice());
  // Layout audit: every visible button and tap area must sit inside the stage and be big enough for a small finger.
  const audit = async where => {
    const bad = await p.evaluate(() => {
      const st = document.getElementById('stage').getBoundingClientRect(), k = st.width / 1024, out = [];
      document.querySelectorAll('button, .hit, #murphy, #yarn, #lucifer').forEach(e => {
        if (e.closest('[hidden]') || e.hidden) return;
        const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
        const id = e.id || e.className.baseVal || e.className || e.tagName;
        const name = id + (e.dataset && (e.dataset.spot || e.dataset.go || e.dataset.hex || e.dataset.t || e.dataset.shape || e.dataset.treat) || '') + (e.parentNode.dataset && e.parentNode.dataset.spot || '');
        if (e.id !== 'yarn' && e.id !== 'lucifer' && ((e.closest('#hud') ? (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) : (r.left < st.left - 1 || r.top < st.top - 1 || r.right > st.right + 1 || r.bottom > st.bottom + 1)))) out.push(name + (e.closest('#hud') ? ' outside screen' : ' outside stage'));
        if (e.id !== 'btn-parent' && e.id !== 'lucifer' && (r.width / k < 56 || r.height / k < 56)) out.push(name + ' small ' + Math.round(r.width / k) + 'x' + Math.round(r.height / k));
      });
      const de = document.documentElement;
      if (de.scrollWidth > innerWidth + 1 || de.scrollHeight > innerHeight + 1) out.push('page scrolls ' + de.scrollWidth + 'x' + de.scrollHeight);
      if (st.left < -1 || st.top < -1 || st.right > innerWidth + 1 || st.bottom > innerHeight + 1) out.push('stage outside viewport');
      return out;
    });
    check('layout ' + where, bad.length === 0, bad.join('; '));
  };
  // Tap a named gown part: search its box for a point that really lands on that part.
  const partPoint = part => p.evaluate(part => {
    // aim where a child would: the middle of the visible area of that part
    const els = document.querySelectorAll('#c2-cind .part:not(.pad)[data-part="' + part + '"]');
    let best = null;
    for (const el of els) {
      const r = el.getBoundingClientRect(), pts = [];
      for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) {
        const x = r.x + r.width * i / 16, y = r.y + r.height * j / 16, t = document.elementFromPoint(x, y);
        const hit = t && t.closest && t.closest('.part');
        if (hit && hit.dataset.part === part) pts.push({ x, y });
      }
      if (!pts.length) continue;
      const cx = pts.reduce((a, q) => a + q.x, 0) / pts.length, cy = pts.reduce((a, q) => a + q.y, 0) / pts.length;
      pts.sort((a, q) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(q.x - cx, q.y - cy));
      if (!best || pts.length > best.n) best = { x: pts[0].x, y: pts[0].y, n: pts.length };
    }
    return best;
  }, part);
  const tapPart = async part => { const pt = await partPoint(part); if (!pt) return false; await p.touchscreen.tap(pt.x, pt.y); return true; };

  await p.goto(URL);
  await W(600); await audit('title'); await shot('01-title');
  await tap('#play'); await W(1200);
  check('home after play', await screen() === 'home'); await audit('home'); await shot('02-home');

  // version 7: every place on the map is open; nothing is asleep
  check('no sleeping places on the map', await p.evaluate(() => !document.querySelector('.soon') && new Set([...document.querySelectorAll('.go')].map(e => e.dataset.go)).size === 5));
  await W(1500);

  // ---------- chapter 1, three rounds ----------
  const ROUNDS = [
    { order: ['pot', 'basket', 'cushion'], decoys: ['jar', 'boot'], empty: 'teapot' },
    { order: ['cupboard', 'teapot', 'rug'], decoys: ['cushion', 'boot'], empty: 'pot' },
    { order: ['boot', 'cushion', 'jar'], decoys: ['basket', 'rug'], empty: 'cauldron' }
  ];
  for (let r = 0; r < 3; r++) {
    await tap('.go[data-go="c1"]'); await W(1200);
    if (r === 0) { check('first visit shows story', await screen() === 'story'); await audit('c1 story'); await shot('03-c1-story'); await W(600); await tap('#story-next'); await W(1500); }
    check('round ' + (r + 1) + ' is chapter 1', await screen() === 'c1');
    await audit('c1 round ' + (r + 1)); await shot('c1-r' + (r + 1) + '-a-start');
    const R = ROUNDS[r];
    // wrong taps first: empty place and both decoys
    await tap('.spot[data-spot="' + R.empty + '"] .hit'); await W(1700);
    for (const d of R.decoys) {
      if (d === 'cushion') continue; // Lucifer is on it; covered below
      await tap('.spot[data-spot="' + d + '"] .hit'); await W(500); if (d === R.decoys[0] || r === 0) await shot('c1-r' + (r + 1) + '-b-decoy-' + d); await W(1900);
    }
    check('round ' + (r + 1) + ' wrong taps find nothing', (await p.evaluate(() => document.querySelectorAll('.slot.have').length)) === 0);
    // Murphy hint on request
    await tap('#murphy'); await W(1800); await shot('c1-r' + (r + 1) + '-c-murphy-hint'); await W(600);
    let n = 0;
    for (const s of R.order) {
      if (s === 'cushion') {
        await tap('.spot[data-spot="cushion"] .hit'); await W(700); await shot('c1-r' + (r + 1) + '-d-lucifer');
        check('round ' + (r + 1) + ' Lucifer blocks cushion', (await p.evaluate(() => document.querySelectorAll('.slot.have').length)) === n);
        await W(1400); await tap('#yarn'); await W(2600); await shot('c1-r' + (r + 1) + '-e-lucifer-gone');
      }
      await tap('.spot[data-spot="' + s + '"] .hit'); await W(700);
      // an impatient second tap on the same place must not break anything
      await tap('.spot[data-spot="' + s + '"] .hit'); await W(2400); n++;
      check('round ' + (r + 1) + ' found ' + s, (await p.evaluate(() => document.querySelectorAll('.slot.have').length)) === n, 'got ' + (await p.evaluate(() => document.querySelectorAll('.slot.have').length)));
    }
    await W(2600);
    const treats = await p.evaluate(() => { const t = document.getElementById('treats'); return t && !t.hidden; });
    check('round ' + (r + 1) + ' treats appear', treats); await audit('c1 treats ' + (r + 1)); await shot('c1-r' + (r + 1) + '-f-treats');
    await tap('.treat[data-treat="' + ['bone', 'biscuit', 'apple'][r] + '"]'); await W(700); await shot('c1-r' + (r + 1) + '-g-trick'); await W(1500);
    await audit('c1 end ' + (r + 1));
    await tap('#c1-next'); await W(1200);
    if (r === 0) { check('first finish shows surprise', await screen() === 'story'); await shot('c1-surprise'); await W(600); await tap('#story-next'); await W(1500); }
    check('round ' + (r + 1) + ' returns home', await screen() === 'home');
    const s = await S();
    check('round ' + (r + 1) + ' saved', s.c1.done === r + 1 && s.c1.round === (r + 1) % 3, JSON.stringify(s.c1));
    if (r === 0) await shot('04-home-after-c1');
    await W(1800);
  }

  // ---------- chapter 2 ----------
  await tap('.go[data-go="c2"]'); await W(1400);
  check('chapter 2 opens', await screen() === 'c2'); await audit('c2 start'); await shot('c2-a-start');
  // twirl with a plain gown gives help, not a twirl
  await tap('#c2-twirl'); await W(800);
  check('plain gown twirl does not save', (await S()).closet.length === 0); await shot('c2-b-plain-twirl-help'); await W(3200);
  // tapping the gown with the default colour paints it
  check('tap bodice', await tapPart('bodice')); await W(400);
  check('bodice painted with default colour', !!(await S()).gown.colors.bodice);
  // paint every part with a different colour
  const parts = await p.evaluate(() => Art.PARTS.slice()), pal = await p.evaluate(() => Art.PALETTE.map(c => c.hex));
  const unreachable = [];
  for (let i = 0; i < parts.length; i++) {
    const hex = pal[(i + 3) % pal.length];
    await tap('.swatch[data-hex="' + hex + '"]'); await W(200);
    if (!(await tapPart(parts[i]))) { unreachable.push(parts[i]); continue; }
    await W(300);
    const g = (await S()).gown;
    if ((g.colors[parts[i]] || '#fbf7ef') !== hex) unreachable.push(parts[i] + ' (colour not applied)');
  }
  check('every gown part can be painted', unreachable.length === 0, unreachable.join(', ')); await shot('c2-c-all-painted');
  // undo steps back
  const before = JSON.stringify((await S()).gown); await tap('#c2-undo'); await W(300);
  check('undo changes the gown', JSON.stringify((await S()).gown) !== before);
  // Gus's first wish: pink skirt
  await W(2500);
  await tap('#c2-wish'); await W(600); await shot('c2-d-wish');
  await tap('.swatch[data-hex="#f78fb8"]'); await W(200); await tapPart('skirt'); await W(1500);
  let s2 = await S();
  check('wish 1 granted', s2.c2.wishes === 1, s2.c2.wishes);
  check('crown sparkle unlocked', (await p.evaluate(() => !!document.querySelector('.stick[data-t="crown"]')))); await shot('c2-e-wish-done');
  await W(2000);
  await tap('.swatch[data-hex="#ffd65c"]'); await W(200); await tapPart('sash'); await W(2500);
  await tap('.swatch[data-hex="#b592ec"]'); await W(200); await tapPart('sleeves'); await W(2500);
  s2 = await S(); check('all three wishes granted', s2.c2.wishes === 3, s2.c2.wishes); await audit('c2 all wishes'); await shot('c2-f-all-wishes');
  // sparkles: place three, remove one by tapping it
  await tap('.stick[data-t="crown"]'); await W(200); await tapPart('skirt'); await W(250);
  await tap('.stick[data-t="heart"]'); await W(200); await tapPart('bodice'); await W(250);
  await tap('.stick[data-t="star"]'); await W(200); await tapPart('hem'); await W(250);
  check('three sparkles placed', (await S()).gown.stickers.length === 3, (await S()).gown.stickers.length);
  const inside = await p.evaluate(() => { const g = document.querySelector('#c2-cind').getBoundingClientRect(); return [...document.querySelectorAll('#c2-cind .sticker')].every(e => { const r = e.getBoundingClientRect(); return r.left >= g.left - 2 && r.right <= g.right + 2 && r.top >= g.top - 2 && r.bottom <= g.bottom + 2; }); });
  check('sparkles sit on Cinderella', inside); await shot('c2-g-sparkles');
  const sk = await center('#c2-cind .sticker[data-i="0"]'); await p.touchscreen.tap(sk.x, sk.y); await W(300);
  check('tapping a sparkle removes it', (await S()).gown.stickers.length === 2);
  // skirt shapes
  await tap('.shape[data-shape="1"]'); await W(500); check('skirt shape 2', (await S()).gown.shape === 1); await shot('c2-h-shape2');
  await tap('.shape[data-shape="2"]'); await W(500); check('skirt shape 3', (await S()).gown.shape === 2); await shot('c2-i-shape3');
  // twirl saves and shows the way on
  await tap('#c2-twirl'); await W(900); await shot('c2-j-twirl'); await W(1600);
  s2 = await S(); check('twirl saves to closet', s2.closet.length === 1, s2.closet.length);
  check('next button appears after first twirl', await p.evaluate(() => !document.getElementById('c2-next').hidden)); await audit('c2 after twirl'); await shot('c2-k-after-twirl');
  // twirl again with the same gown must not duplicate
  await tap('#c2-twirl'); await W(2600); check('same gown is not saved twice', (await S()).closet.length === 1);
  // a second gown, then wear the first from the closet
  await tap('.swatch[data-hex="' + pal[4] + '"]'); await W(200); await tapPart('skirt'); await W(300);
  await tap('#c2-twirl'); await W(2600); check('second gown saved', (await S()).closet.length === 2);
  await tap('.hanger[data-i="0"]'); await W(500);
  s2 = await S(); check('closet gown worn', JSON.stringify(s2.gown) === JSON.stringify(s2.closet[0])); await shot('c2-l-closet');
  await tap('#c2-next'); await W(1300);
  check('chapter 2 surprise shows', await screen() === 'story'); await audit('c2 surprise'); await shot('c2-m-surprise'); await W(600);
  await tap('#story-next'); await W(1600);
  check('home after chapter 2', await screen() === 'home'); check('chapter 2 saved', (await S()).c2.done === 1); await shot('05-home-after-c2');
  // toys on the map
  await tap('#map-cind'); await W(600); await shot('05b-home-cind-twirl'); await W(1400);

  // ---------- reload keeps everything ----------
  const beforeReload = await S();
  await p.reload(); await W(700);
  const after = await S();
  check('reload keeps progress', after.c1.done === 3 && after.c2.done === 1 && after.c2.wishes === 3 && after.closet.length === 2, JSON.stringify({ c1: after.c1, c2: after.c2, closet: after.closet.length }));
  check('reload keeps gown', JSON.stringify(after.gown) === JSON.stringify(beforeReload.gown));
  await tap('#play'); await W(1200); await shot('06-home-after-reload');
  await tap('.go[data-go="c2"]'); await W(1400);
  check('return to chapter 2 keeps unlocked sparkles', await p.evaluate(() => document.querySelectorAll('.stick').length) === 8); await shot('06b-c2-return');
  // home button
  await tap('#btn-home'); await W(1200); check('home button works', await screen() === 'home');

  // ---------- sound off shows words; grown-ups panel ----------
  const pb = await center('#btn-parent');
  await p.touchscreen.tap(pb.x, pb.y); await W(400);
  check('quick tap does not open grown-ups', await p.evaluate(() => document.getElementById('parent').hidden));
  check('no sound button a child can tap', await p.evaluate(() => !document.getElementById('btn-sound')));
  await p.mouse.move(pb.x, pb.y); await p.mouse.down(); await W(2300); await p.mouse.up(); await W(200);
  check('two-second hold opens grown-ups', await p.evaluate(() => !document.getElementById('parent').hidden)); await shot('08-grownups');
  await p.click('#opt-sound'); await W(200); check('grown-up can turn sound off', (await S()).sound === false);
  await p.click('#parent-close'); await W(200);
  await tap('.go[data-go="c1"]'); await W(1500);
  check('sound off shows caption', await p.evaluate(() => document.getElementById('caption').classList.contains('on'))); await shot('07-sound-off-caption');
  await p.mouse.move(pb.x, pb.y); await p.mouse.down(); await W(2300); await p.mouse.up(); await W(200);
  await p.click('#opt-sound'); await W(200); check('grown-up can turn sound back on', (await S()).sound === true);
  await p.click('#parent-close'); await W(200);

  // ---------- small hands: fast random tapping must never break either chapter ----------
  let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (const ch of ['c1', 'c2']) {
    await tap('#btn-home'); await W(900); await tap('.go[data-go="' + ch + '"]'); await W(900);
    for (let i = 0; i < 150; i++) { await p.touchscreen.tap(20 + rnd() * (VW - 40), 90 + rnd() * (VH - 110)); await W(25); }
    await W(1500); const sc = await screen();
    check('random tapping in ' + ch + ' leaves a working screen', ['c1', 'c2', 'home', 'story'].indexOf(sc) >= 0, sc); await shot('09-mash-' + ch);
    if (sc === 'story') { await tap('#story-next'); await W(1200); }
  }
  check('home button still works after mashing', await (async () => { if (await screen() !== 'home') { await tap('#btn-home'); await W(1000); } return (await screen()) === 'home'; })());

  check('no script errors', logs.length === 0, logs.join(' | '));
  const fails = results.filter(r => !r.ok);
  console.log(JSON.stringify({ run: tag, checks: results.length, failed: fails.length, fails, voice: (await voice()).length }, null, 1));
  require('fs').writeFileSync(out + '/' + tag + '-results.json', JSON.stringify({ run: tag, results, logs, voice: await voice() }, null, 1));
  await b.close();
})().catch(e => { console.log('SCRIPT ERROR', e.message); process.exit(1); });

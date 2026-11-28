// Regression checks for the five-year-old QA findings. Usage: node qa.js <shots dir>
const pw = require('playwright');
const out = process.argv[2];
const URL = process.env.CQ_URL || 'http://127.0.0.1:8932/index.html';
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail: detail === undefined ? '' : String(detail) }); console.log(ok ? 'ok  ' : 'FAIL', name, detail === undefined ? '' : detail); };

(async () => {
  const b = await pw.chromium.launch();
  const errs = [];
  async function fresh(vw, vh, seed) {
    const ctx = await b.newContext({ viewport: { width: vw || 1024, height: vh || 768 }, hasTouch: true });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message));
    if (seed) await p.addInitScript(s => { if (!localStorage.getItem('seeded')) { localStorage.setItem('grace-cinderella-story-v5', JSON.stringify(s)); localStorage.setItem('seeded', '1'); } }, seed);
    await p.goto(URL); await p.waitForTimeout(500);
    p.W = ms => p.waitForTimeout(ms);
    p.center = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
    p.tap = async sel => { const r = await p.center(sel); if (!r) throw new Error('missing ' + sel); await p.touchscreen.tap(r.x, r.y); };
    p.S = () => p.evaluate(() => JSON.parse(JSON.stringify(Store.s)));
    p.screen = () => p.evaluate(() => document.getElementById('stage').dataset.screen);
    p.voice = () => p.evaluate(() => window.__voiceLog.slice());
    p.shot = n => p.screenshot({ path: out + '/qa-' + n + '.png' });
    p.close2 = () => ctx.close();
    return p;
  }
  const base = { v: 5, c1: { round: 0, done: 0 }, c2: { done: 0, wishes: 0 }, gown: { shape: 0, colors: {}, stickers: [] }, closet: [], closetAt: -1, sound: true, captions: false, visits: 0, imported: true };
  const partPoint = (p, part) => p.evaluate(part => {
    let best = null;
    for (const el of document.querySelectorAll('#c2-cind .part:not(.pad)[data-part="' + part + '"]')) {
      const r = el.getBoundingClientRect(), pts = [];
      for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) { const x = r.x + r.width * i / 16, y = r.y + r.height * j / 16, t = document.elementFromPoint(x, y); const h = t && t.closest && t.closest('.part'); if (h && h.dataset.part === part) pts.push({ x, y }); }
      if (!pts.length) continue;
      const cx = pts.reduce((a, q) => a + q.x, 0) / pts.length, cy = pts.reduce((a, q) => a + q.y, 0) / pts.length;
      pts.sort((a, q) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(q.x - cx, q.y - cy));
      if (!best || pts.length > best.n) best = { x: pts[0].x, y: pts[0].y, n: pts.length };
    }
    return best;
  }, part);

  // ---- 1. first visit: the gown chapter is asleep until chapter 1 is done; only the house pulses
  let p = await fresh();
  await p.tap('#play'); await p.W(1000);
  check('both chapters are open from the first visit', await p.evaluate(() => !!document.querySelector('.go[data-go="c1"]') && !!document.querySelector('.go[data-go="c2"]') && !document.querySelector('.badge-asleep')));
  check('only the chapter 1 badge pulses', await p.evaluate(() => document.querySelectorAll('.go.next').length === 1 && document.querySelector('.go.next').dataset.go === 'c1'));
  await p.shot('01-home-first');
  // idle on the map: a hand shows the house, without words
  await p.W(20500);
  check('map nudges after a quiet while', await p.evaluate(() => !!document.querySelector('#fx .hand'))); await p.shot('02-home-nudge');
  // repeated taps do not restart a line
  await p.tap('#map-murphy'); await p.W(150); await p.tap('#map-murphy'); await p.W(150); await p.tap('#map-murphy'); await p.W(300);
  
  await p.W(4000); await p.tap('#map-murphy'); await p.W(6000);
  check('a line said twice does not leave the voice stuck', await p.evaluate(() => !Voice.busy()));
  // ---- 2. chapter 1: fast taps on the story arrow do not poke the kitchen
  await p.tap('.go[data-go="c1"]'); await p.W(400);
  for (let i = 0; i < 5; i++) { await p.tap('#story-next'); await p.W(120); }
  check('early taps on the story arrow are ignored', await p.screen() === 'story');
  await p.W(900); await p.tap('#story-next'); await p.W(300); await p.touchscreen.tap(930, 650); await p.W(1200);
  let v = await p.voice(); check('impatient second tap does not wake the cat', await p.screen() === 'c1' && v.indexOf('c1_lucifer') < 0, v.join(','));
  // idle in the kitchen: Murphy only invites a tap; he does not give the answer unasked
  await p.W(20500);
  check('quiet kitchen: Murphy hops but gives no answer', await p.evaluate(() => document.getElementById('murphy').classList.contains('hop') && !document.querySelector('.hint-ring') && !document.querySelector('#fx .paw'))); await p.shot('03-c1-murphy-invites');
  v = await p.voice(); check('no hint line unless she asks', v.indexOf('c1_murphy_hint') < 0, v.join(','));
  await p.tap('#murphy'); await p.W(1300);
  check('tapping Murphy gives the paw prints and the glow', await p.evaluate(() => !!document.querySelector('.hint-ring'))); await p.shot('03b-c1-hint-on-request');
  await p.W(1500);
  // the cat: two taps and the yarn calls her
  await p.tap('.spot[data-spot="pot"] .hit'); await p.W(2600); await p.tap('.spot[data-spot="basket"] .hit'); await p.W(2600);
  await p.tap('#lucifer'); await p.W(500);
  check('first cat tap: yarn not yet calling', await p.evaluate(() => !document.getElementById('yarn').classList.contains('call')));
  await p.W(2500); await p.tap('.spot[data-spot="cushion"] .hit'); await p.W(600);
  check('second cat tap: yarn bounces and a hand points at it', await p.evaluate(() => document.getElementById('yarn').classList.contains('call') && !!document.querySelector('#fx .hand'))); await p.shot('04-c1-yarn-call');
  await p.close2();
  // Murphy tapped when only the cat's cushion is left: he sends her to the yarn, not the cat
  p = await fresh();
  await p.tap('#play'); await p.W(900); await p.tap('.go[data-go="c1"]'); await p.W(1500); await p.tap('#story-next'); await p.W(1200);
  await p.tap('.spot[data-spot="pot"] .hit'); await p.W(2600); await p.tap('.spot[data-spot="basket"] .hit'); await p.W(2600);
  await p.tap('#murphy'); await p.W(1400);
  check('Murphy points to the yarn when the cat is in the way', await p.evaluate(() => document.getElementById('yarn').classList.contains('call') && !document.querySelector('.hint-ring'))); await p.shot('05-c1-murphy-yarn');
  await p.tap('#yarn'); await p.W(2600); await p.tap('.spot[data-spot="cushion"] .hit'); await p.W(3400);
  check('treats appear', await p.evaluate(() => !document.getElementById('treats').hidden));
  check('credit is saved as soon as everything is found', (await p.S()).c1.done === 1);
  // treat tray must not cover Murphy
  const over = await p.evaluate(() => { const t = document.getElementById('treats').getBoundingClientRect(), m = document.getElementById('murphy').getBoundingClientRect(); return !(t.right < m.left || t.left > m.right || t.bottom < m.top - 60 || t.top > m.bottom); });
  check('treat tray leaves room for the trick', !over);
  await p.tap('.treat[data-treat="biscuit"]'); await p.W(450); await p.shot('06-c1-trick-jump'); await p.W(1400);
  // double tap on the arrow must not skip the surprise card
  await p.tap('#c1-next'); await p.W(250); await p.touchscreen.tap(930, 650); await p.W(900);
  check('double tap does not skip the ending card', await p.screen() === 'story'); await p.shot('07-c1-surprise');
  await p.W(600); await p.tap('#story-next'); await p.W(1200);
  check('after chapter 1 the gown badge is the one that pulses', await p.evaluate(() => !!document.querySelector('.go.next[data-go="c2"]'))); await p.shot('08-home-c2-open');
  await p.close2();
  // leaving by the home button after finding everything keeps the star
  p = await fresh();
  await p.tap('#play'); await p.W(900); await p.tap('.go[data-go="c1"]'); await p.W(1500); await p.tap('#story-next'); await p.W(1200);
  await p.tap('.spot[data-spot="pot"] .hit'); await p.W(2600); await p.tap('.spot[data-spot="basket"] .hit'); await p.W(2600); await p.tap('#yarn'); await p.W(2600); await p.tap('.spot[data-spot="cushion"] .hit'); await p.W(2600);
  await p.tap('#btn-home'); await p.W(1000);
  check('home button after finding everything keeps the star', (await p.S()).c1.done === 1 && await p.evaluate(() => !!document.querySelector('.go[data-go="c2"]')));
  await p.close2();

  // ---- 3. chapter 2
  // a wish that is already true when she arrives is granted, not missed
  p = await fresh(1024, 768, Object.assign({}, base, { c1: { round: 1, done: 1 }, gown: { shape: 0, colors: { skirt: '#f78fb8', sash: '#ffd65c' }, stickers: [] } }));
  await p.evaluate(() => Ch2.enter()); await p.W(5600);
  check('wishes already true are granted on arrival (2)', (await p.S()).c2.wishes === 2, (await p.S()).c2.wishes); await p.shot('09-c2-wish3-card');
  // tapping the wish card shows it three ways
  await p.tap('#c2-wish'); await p.W(500);
  check('wish shown on the gown, the swatch and by a hand', await p.evaluate(() => !!document.querySelector('#c2-cind .part.want[data-part="sleeves"]') && !!document.querySelector('#fx .hand'))); await p.shot('10-c2-wish-announce');
  await p.close2();
  p = await fresh(1024, 768, Object.assign({}, base, { c1: { round: 1, done: 1 } }));
  await p.evaluate(() => Ch2.enter()); await p.W(900); await p.shot('11-c2-wish1-card');
  // white paint on a plain gown stays plain; twirl still gives help
  await p.tap('.swatch[data-hex="#fbf7ef"]'); await p.W(150); let pt = await partPoint(p, 'bodice'); await p.touchscreen.tap(pt.x, pt.y); await p.W(300);
  await p.tap('#c2-twirl'); await p.W(600);
  check('white on white is still a plain gown', (await p.S()).closet.length === 0 && Object.keys((await p.S()).gown.colors).length === 0);
  // drag a colour onto the skirt
  const sw = await p.center('.swatch[data-hex="#86dbb2"]') || await p.center('.swatch:nth-child(5)');
  pt = await partPoint(p, 'skirt');
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sw.x, y: sw.y }] });
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: sw.x + (pt.x - sw.x) * i / 8, y: sw.y + (pt.y - sw.y) * i / 8 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.W(400);
  const dragged = (await p.S()).gown.colors.skirt;
  check('dragging a colour onto the skirt paints it', !!dragged, dragged); await p.shot('12-c2-dragged');
  // sparkle lands under the finger when the stage is scaled (checked again below at other sizes)
  await p.close2();
  for (const [vw, vh] of [[1180, 820], [820, 1180], [1366, 1024]]) {
    p = await fresh(vw, vh, Object.assign({}, base, { c1: { round: 1, done: 1 } }));
    await p.evaluate(() => Ch2.enter()); await p.W(900);
    await p.tap('.stick[data-t="heart"]'); await p.W(150); pt = await partPoint(p, 'skirt'); await p.touchscreen.tap(pt.x + 30, pt.y + 40); await p.W(300);
    const c = await p.center('#c2-cind .sticker[data-i="0"]');
    const d = c ? Math.hypot(c.x - (pt.x + 30), c.y - (pt.y + 40)) : 999;
    const k = Math.min(vw / 1024, vh / 768); check('sparkle lands under the finger at ' + vw + 'x' + vh, d < 6 * Math.max(1, k), d.toFixed(1) + 'px at scale ' + k.toFixed(2));
    await p.close2();
  }
  // closet full: the oldest gown makes room, favourites worn and edited are not overwritten
  const six = ['#6fb7f2', '#f78fb8', '#b592ec', '#ffd65c', '#86dbb2', '#ee6b6b'].map(h => ({ shape: 0, colors: { bodice: h }, stickers: [] }));
  p = await fresh(1024, 768, Object.assign({}, base, { c1: { round: 1, done: 1 }, c2: { done: 1, wishes: 3 }, closet: six, closetAt: -1 }));
  await p.evaluate(() => Ch2.enter()); await p.W(900);
  await p.tap('.hanger[data-i="5"]'); await p.W(300);
  await p.tap('.swatch[data-hex="#3d4c9a"]').catch(() => {});
  const navy = await p.evaluate(() => Art.PALETTE[7].hex);
  await p.tap('.swatch[data-hex="' + navy + '"]'); await p.W(150); pt = await partPoint(p, 'skirt'); await p.touchscreen.tap(pt.x, pt.y); await p.W(300);
  await p.tap('#c2-twirl'); await p.W(2600);
  let s = await p.S();
  check('full closet: favourite she edited is kept', s.closet.length === 6 && s.closet.some(g => g.colors.bodice === '#ee6b6b' && !g.colors.skirt), JSON.stringify(s.closet.map(g => g.colors)));
  check('full closet: the oldest gown made room', !s.closet.some(g => g.colors.bodice === '#6fb7f2') && s.closetAt === 5);
  await p.shot('13-c2-closet-full');
  // undo after wearing a closet gown also moves the highlight
  await p.tap('.hanger[data-i="0"]'); await p.W(300); await p.tap('#c2-undo'); await p.W(300);
  s = await p.S(); check('undo restores the closet highlight', s.closetAt === 5, s.closetAt);
  await p.close2();
  // after the first twirl the arrow is the clear way on; star calms; pumpkin has its own line
  p = await fresh(1024, 768, Object.assign({}, base, { c1: { round: 1, done: 1 } }));
  await p.evaluate(() => Ch2.enter()); await p.W(900);
  pt = await partPoint(p, 'skirt'); await p.touchscreen.tap(pt.x, pt.y); await p.W(300);
  await p.tap('#c2-help'); await p.W(300); await p.tap('#c2-twirl'); await p.W(2400);
  check('arrow shows and the star calms after the first twirl', await p.evaluate(() => !document.getElementById('c2-next').hidden && document.getElementById('c2-twirl').classList.contains('calm')));
  const sizes = await p.evaluate(() => [document.getElementById('c2-next').getBoundingClientRect().width, document.getElementById('c2-twirl').getBoundingClientRect().width]);
  check('arrow is bigger than the star', sizes[0] > sizes[1], sizes.map(Math.round).join(' vs ')); await p.shot('14-c2-after-twirl');
  await p.W(5500);
  v = await p.voice(); check('twirl praise and closet line are both said even after a hint', v.indexOf('c2_twirl') >= 0 && v.indexOf('c2_saved') > v.indexOf('c2_twirl'), v.join(','));
  await p.W(13000);
  check('quiet while after twirl: a hand shows the arrow', await p.evaluate(() => !!document.querySelector('#fx .hand'))); await p.shot('15-c2-nudge-arrow');
  await p.tap('#c2-next'); await p.W(1900); await p.tap('#story-next'); await p.W(1400);
  // start over: plain gown again, closet kept
  const closetBefore = (await p.S()).closet.length;
  await p.evaluate(() => { document.getElementById('parent').hidden = false; document.getElementById('parent-reset').click(); }); await p.W(300);
  check('one tap on start-over does nothing yet', (await p.S()).c1.done === 1);
  await p.evaluate(() => { document.getElementById('parent-reset').click(); }); await p.W(500);
  s = await p.S(); check('start over gives a plain gown and keeps the closet', Object.keys(s.gown.colors).length === 0 && s.closet.length === closetBefore && s.c1.done === 0);
  await p.close2();
  // no paw prints or captions leak onto the map
  p = await fresh();
  await p.tap('#play'); await p.W(900); await p.tap('.go[data-go="c1"]'); await p.W(1500); await p.tap('#story-next'); await p.W(1200);
  await p.tap('#murphy'); await p.W(250); await p.tap('#btn-home'); await p.W(1500);
  check('no paw prints follow her to the map', await p.evaluate(() => document.querySelectorAll('#fx .paw').length === 0)); await p.shot('17-home-clean');
  await p.close2();

  check('no script errors', errs.length === 0, errs.join(' | '));
  const fails = results.filter(r => !r.ok);
  console.log(JSON.stringify({ checks: results.length, failed: fails.length }));
  require('fs').writeFileSync(out + '/qa-results.json', JSON.stringify(results, null, 1));
  await b.close();
})().catch(e => { console.log('SCRIPT ERROR', e.message); process.exit(1); });

// Extra checks: old-save import, corrupt save, single-file build opened from disk. Usage: node extra.js <shots dir> <path to standalone html>
const pw = require('playwright');
const out = process.argv[2], standalone = process.argv[3];
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok: !!ok, detail: detail === undefined ? '' : String(detail) }); console.log(ok ? 'ok  ' : 'FAIL', name, detail === undefined ? '' : detail); };
(async () => {
  const b = await pw.chromium.launch();
  // 1. old save from versions 1-4 is imported once and left untouched
  let ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  let p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const old = { gownGallery: [
    { updatedAt: 5, silhouette: 'rose_petal', bodice: '#f78fb8', sleeves: '#b592ec', overskirt: '#6fb7f2', peplum: '#ffd65c', hemRuffle: '#ffffff', sashBow: '#ee6b6b', slippers: '#3d4c9a', stamps: [{ x: 1 }] },
    { updatedAt: 0, silhouette: 'ball', bodice: '#111111' },
    { updatedAt: 9, silhouette: 'starlight_cascade', bodice: 'not-a-colour', overskirt: '#86dbb2' }
  ] };
  await p.addInitScript(o => { if (!localStorage.getItem('seeded')) { localStorage.setItem('grace-cinderella-quest-v1', JSON.stringify(o)); localStorage.setItem('seeded', '1'); } }, old);
  await p.goto('http://127.0.0.1:8932/index.html'); await p.waitForTimeout(500);
  let s = await p.evaluate(() => JSON.parse(JSON.stringify(Store.s)));
  check('old gowns imported (2 of 3, unsaved slot skipped)', s.closet.length === 2, s.closet.length);
  check('old gown colours mapped', s.closet[0].shape === 1 && s.closet[0].colors.skirt === '#6fb7f2' && s.closet[0].colors.over === '#ffd65c' && s.closet[0].colors.sash === '#ee6b6b', JSON.stringify(s.closet[0]));
  check('bad colour dropped, good kept', !s.closet[1].colors.bodice && s.closet[1].colors.skirt === '#86dbb2' && s.closet[1].shape === 2, JSON.stringify(s.closet[1]));
  check('old save left untouched', await p.evaluate(o => localStorage.getItem('grace-cinderella-quest-v1') === JSON.stringify(o), old));
  await p.reload(); await p.waitForTimeout(400);
  s = await p.evaluate(() => JSON.parse(JSON.stringify(Store.s)));
  check('import happens only once', s.closet.length === 2, s.closet.length);
  await p.evaluate(() => { Ch2.enter(); }); await p.waitForTimeout(900);
  await p.screenshot({ path: out + '/extra-imported-closet.png' });
  check('imported gowns show in closet', await p.evaluate(() => document.querySelectorAll('button.hanger.full').length) === 2);
  check('no errors with old save', errs.length === 0, errs.join('|'));
  await ctx.close();
  // 2. corrupt v5 save starts fresh without errors
  ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true }); p = await ctx.newPage(); const errs2 = []; p.on('pageerror', e => errs2.push(e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('seeded')) { localStorage.setItem('grace-cinderella-story-v5', '{broken'); localStorage.setItem('seeded', '1'); } });
  await p.goto('http://127.0.0.1:8932/index.html'); await p.waitForTimeout(500);
  check('corrupt save starts fresh', await p.evaluate(() => Store.s.c1.done === 0 && Store.s.closet.length === 0) && errs2.length === 0, errs2.join('|'));
  await ctx.close();
  // 3. the single file, opened straight from disk, plays
  ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true }); p = await ctx.newPage(); const errs3 = []; const reqs = [];
  p.on('pageerror', e => errs3.push(e.message)); p.on('request', r => { if (!r.url().startsWith('file://' + standalone) && !r.url().startsWith('data:')) reqs.push(r.url()); });
  await p.goto('file://' + standalone); await p.waitForTimeout(600);
  const tap = async sel => { const r = await p.evaluate(s => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, sel); await p.touchscreen.tap(r.x, r.y); };
  await tap('#play'); await p.waitForTimeout(1000); await tap('.go[data-go="c1"]'); await p.waitForTimeout(1600); await tap('#story-next'); await p.waitForTimeout(1200);
  await tap('.spot[data-spot="pot"] .hit'); await p.waitForTimeout(2600);
  check('single file plays chapter 1', await p.evaluate(() => document.querySelectorAll('.slot.have').length) === 1);
  await p.screenshot({ path: out + '/extra-standalone-c1.png' });
  const other = reqs.filter(u => !/audio\/.*\.mp3$/.test(u));
  check('single file needs no other files (apart from missing voice clips)', other.length === 0, other.join(' '));
  check('single file has no script errors', errs3.length === 0, errs3.join('|'));
  console.log('voice clip requests from single file:', reqs.length - other.length);
  require('fs').writeFileSync(out + '/extra-results.json', JSON.stringify(results, null, 1));
  await b.close();
})().catch(e => { console.log('SCRIPT ERROR', e.message); process.exit(1); });

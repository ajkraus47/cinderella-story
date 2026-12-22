/* Murphy's dressing room. Tap something to put it on him (tap it again to take it off), or drag it onto him.
   A colour paints whatever she touched last; with a colour chosen, tapping a piece on Murphy paints that piece, just like the gown.
   He keeps his clothes on everywhere else in the story. */
(function () {
  'use strict';
  var S = Store.s, st = null;
  var HOME = { x: 45, y: 276, k: 2.0 }, STAGE = { x: 300, y: 264, k: 2.12 };      // on the rug, and in the middle of the light
  var ROWS = [['hat'], ['face', 'feet'], ['neck'], ['back']];
  /* Where the mice watch from, and where they stand during the show. Held upright they are at Murphy's feet, because the clothes need their side. */
  var SHOW = { jaq: { x: 170, y: 628, k: 1.35 }, gus: { x: 760, y: 624, k: 1.4 } };
  function mice() { return App.tall() ? { jaq: { x: 34, y: 690, k: 1.2 }, gus: { x: 362, y: 686, k: 1.25 } } : { jaq: { x: 520, y: 650, k: 1.2 }, gus: { x: 630, y: 646, k: 1.25 } }; }
  function $(q) { return App.scene.querySelector(q); }
  function again(el, cls) { if (!el) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
  function place(p) { return 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ') scale(' + p.k.toFixed(3) + ')'; }
  function glide(el, a, b, ms, done) {
    var t0 = performance.now();
    (function f(now) {
      if (!el.isConnected) return;
      var k = Math.min(1, ((now || t0) - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      el.setAttribute('transform', place({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, k: a.k + (b.k - a.k) * e }));
      if (k < 1) requestAnimationFrame(f); else if (done) done();
    })();
  }
  function bare() { return !Art.SLOTS.some(function (k) { return S.murphy[k]; }); }

  function enter() {
    st = { active: '', color: '', undo: [], busy: false, drag: null, trick: -1 }; var at = mice();
    S.seen.murphy = true; Store.save();
    var cells = ROWS.map(function (slots, r) {
      return '<div class="d-row d-r' + r + '">' + slots.map(function (slot, n) {
        return (n ? '<span class="d-gap"></span>' : '') + Art.WEAR[slot].map(function (w, i) {
          return w ? '<button class="d-cell" data-slot="' + slot + '" data-i="' + i + '" aria-label="' + w.id + '"></button>' : '';
        }).join('');
      }).join('') + '</div>';
    }).join('');
    var colours = Art.PALETTE.map(function (c) { return '<button class="d-col" data-hex="' + c.hex + '" style="background:' + c.hex + '" aria-label="' + c.id + '"></button>'; }).join('');
    App.show('dress', App.svg(Art.dressingRoom() +
      '<g id="d-spot" opacity="0"><path d="M430,-560 L250,620 H778 L600,-560 Z" fill="#fff6c9" opacity=".34"/><ellipse cx="514" cy="640" rx="270" ry="48" fill="#fff6c9" opacity=".8"/></g>' +
      '<g id="d-murphy" class="toy" transform="' + place(HOME) + '"><g class="trick"></g></g>' +
      '<g id="d-jaq" class="toy" transform="' + place(at.jaq) + '"><g>' + Art.mouse('jaq') + '</g></g><g id="d-gus" class="toy" transform="' + place(at.gus) + '"><g>' + Art.mouse('gus') + '</g></g>', 'full std') +
      '<div id="d-panel">' + cells +
        '<div id="d-tools">' +
          '<button id="d-undo" class="tool-btn" aria-label="Undo"><svg viewBox="0 0 60 60"><path d="M22,14 L10,26 L22,38 M10,26 H36 a12,12 0 0 1 0,24 H24" fill="none" stroke="#4a3f6b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
          '<button id="d-wand" class="tool-btn" aria-label="Surprise clothes"><svg class="std" viewBox="0 0 60 60"><path d="M10,52 L36,24" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><g transform="translate(39,20) scale(1.25)">' + Art.sticker('star') + '</g><g fill="#c9a8ff"><circle cx="14" cy="18" r="4"/><circle cx="50" cy="46" r="4"/><circle cx="24" cy="8" r="3"/></g></svg></button>' +
          '<button id="d-shake" class="tool-btn" aria-label="Shake everything off"><svg class="std" viewBox="-14 0 228 180">' + shakeIcon() + '</svg></button>' +
        '</div>' +
        '<div id="d-cols" class="d-row">' + colours + '</div>' +
      '</div>' +
      '<button id="d-show" class="gold-round" aria-label="Show time"><svg class="std" viewBox="-20 -20 40 40"><g transform="scale(1.2)">' + Art.sticker('star') + '</g></svg></button>');
    App.scene.querySelectorAll('.d-cell').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { letGo(); st.drag = { slot: b.dataset.slot, i: Number(b.dataset.i), x: e.clientX, y: e.clientY, ghost: null }; });
      b.onclick = function () { toggle(b.dataset.slot, Number(b.dataset.i)); };
    });
    App.scene.querySelectorAll('.d-col').forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { letGo(); st.drag = { hex: b.dataset.hex, x: e.clientX, y: e.clientY, ghost: null }; });
      b.onclick = function () { paint(b.dataset.hex); };
    });
    $('#d-undo').onclick = undo; $('#d-wand').onclick = surprise; $('#d-shake').onclick = shake; $('#d-show').onclick = strut;
    $('#d-murphy').addEventListener('click', tapMurphy);
    ['jaq', 'gus'].forEach(function (m) { $('#d-' + m).addEventListener('click', function () { again($('#d-' + m), 'bounce'); Voice.sfx('peek'); }); });
    App.layout(function () { if (!st.busy) ['jaq', 'gus'].forEach(function (m) { $('#d-' + m).setAttribute('transform', place(mice()[m])); }); });
    draw(); App.idle(nudge, 14000, 26000);
  }
  /* A second finger took hold of something else: what the first one was carrying goes away. */
  function letGo() { if (st.drag && st.drag.ghost) st.drag.ghost.remove(); st.drag = null; }
  function shakeIcon() {
    return Art.murphy('#ffd65c', Store.plainWear()) + '<path d="M22,18 Q2,44 14,78 M-4,30 Q-14,50 -6,70 M178,18 Q198,44 186,78 M204,30 Q214,50 206,70" fill="none" stroke="#6fb7f2" stroke-width="9" stroke-linecap="round"/>';
  }
  /* ---------- drawing ---------- */
  function draw(pop) {
    $('#d-murphy .trick').innerHTML = Art.murphy(App.collar()) + '<rect class="hit" x="16" y="-8" width="168" height="186" fill="transparent" pointer-events="none"/>';
    if (pop) App.scene.querySelectorAll('#d-murphy .wear[data-slot="' + pop + '"]').forEach(function (g) { again(g, 'd-pop'); });
    App.scene.querySelectorAll('.d-cell').forEach(function (b) {
      var slot = b.dataset.slot, i = Number(b.dataset.i), on = S.murphy[slot] === i, color = on ? Art.pieceColor(S.murphy, slot) : Art.WEAR[slot][i].color;
      if (b.dataset.drawn !== String(color)) { b.innerHTML = Art.wearIcon(slot, i, color); b.dataset.drawn = String(color); }
      b.classList.toggle('on', on); b.classList.toggle('active', on && st.active === slot); b.setAttribute('aria-pressed', String(on));
    });
    var now = st.active && S.murphy[st.active] && Art.WEAR[st.active][S.murphy[st.active]].color ? Art.pieceColor(S.murphy, st.active) : (st.active ? '' : (S.murphy.colors.collar || ''));
    App.scene.querySelectorAll('.d-col').forEach(function (b) { b.classList.toggle('on', b.dataset.hex === now); });
    $('#d-undo').disabled = !st.undo.length;
    $('#d-gus').style.display = Art.riding(S.murphy) ? 'none' : '';
  }
  function change(fn, pop) {
    st.undo.push(JSON.stringify(S.murphy)); if (st.undo.length > 40) st.undo.shift();
    fn(S.murphy); Store.save(); draw(pop);
  }
  /* ---------- putting things on ---------- */
  function wear(slot, i) {
    st.active = slot;
    if (S.murphy[slot] === i) { draw(slot); return; }
    change(function (m) { m[slot] = i; delete m.colors[slot]; }, slot);
    Voice.sfx(slot === 'hat' && i === 7 ? 'peek' : 'pop'); again($('#d-murphy'), 'd-nod');
  }
  function toggle(slot, i) {
    if (st.busy) { st.next = function () { toggle(slot, i); }; return; }       // he is still shaking himself or on his stage: that one goes on straight after
    if (st.dropped) { st.dropped = false; return; }        // the same finger has just dragged it on
    if (App.twice('wear ' + slot + i)) return;
    if (S.murphy[slot] !== i) { wear(slot, i); return; }
    change(function (m) { m[slot] = 0; delete m.colors[slot]; });
    if (st.active === slot) st.active = ''; draw(); Voice.sfx('paint');
  }
  function tint(slot, hex) {
    var p = slot === 'collar' ? { color: 1 } : Art.WEAR[slot][S.murphy[slot]];
    if (!p) return;
    if (!p.color) { App.scene.querySelectorAll('#d-murphy .wear[data-slot="' + slot + '"]').forEach(function (g) { again(g, 'd-pop'); }); Voice.sfx('nope'); return; }   // Gus and the glass slippers stay as they are
    if ((slot === 'collar' ? S.murphy.colors.collar : Art.pieceColor(S.murphy, slot)) !== hex) change(function (m) { m.colors[slot] = hex; }, slot); else draw(slot);
    Voice.sfx('paint');
  }
  function paint(hex) {
    if (st.busy) return;
    if (st.dropped) { st.dropped = false; return; }
    st.color = hex;
    tint(st.active && S.murphy[st.active] ? st.active : 'collar', hex);
  }
  function slotAt(x, y) {
    var els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
    for (var i = 0; i < els.length; i++) { var w = els[i] && els[i].closest && els[i].closest('#d-murphy .wear'); if (w) return w.dataset.slot; }
    return '';
  }
  function tapMurphy(e) {
    if (st.busy) { Voice.sfx('bark'); return; }
    var slot = slotAt(e.clientX, e.clientY);
    if (slot) { st.active = slot; if (st.color) tint(slot, st.color); else { draw(slot); Voice.sfx('pop'); } return; }
    again($('#d-murphy'), 'd-hop'); Voice.sfx('bark');
  }
  /* Dragging: a copy follows her finger; letting go over Murphy puts it on (or paints what is under the finger). */
  function overMurphy(x, y) { var r = $('#d-murphy').getBoundingClientRect(); return x > r.left - 30 && x < r.right + 20 && y > r.top - 40 && y < r.bottom + 40; }
  document.addEventListener('pointermove', function (e) {
    if (!st || !st.drag || !document.getElementById('d-panel')) return;
    var d = st.drag; if (!d.ghost && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 16) return;
    var r = document.getElementById('stage').getBoundingClientRect(), k = r.width / 1024;
    if (!d.ghost) {
      d.ghost = document.createElement('div'); d.ghost.className = 'd-ghost' + (d.hex ? ' paint' : '');
      if (d.hex) d.ghost.style.background = d.hex; else d.ghost.innerHTML = Art.wearIcon(d.slot, d.i, S.murphy[d.slot] === d.i ? Art.pieceColor(S.murphy, d.slot) : null);
      document.getElementById('fx').appendChild(d.ghost);
    }
    d.ghost.style.left = (e.clientX - r.left) / k + 'px'; d.ghost.style.top = (e.clientY - r.top) / k + 'px';
  });
  function drop(e, cancelled) {
    if (!st || !st.drag) return;
    var d = st.drag; st.drag = null; if (!d.ghost) return;
    d.ghost.remove();
    if (cancelled || st.busy || !document.getElementById('d-panel')) return;
    if (!overMurphy(e.clientX, e.clientY)) return;
    st.dropped = true; setTimeout(function () { if (st) st.dropped = false; }, 160);   // the button may still send its own click
    if (d.hex) { var slot = slotAt(e.clientX, e.clientY) || 'collar'; st.color = d.hex; st.active = slot === 'collar' ? '' : slot; tint(slot, d.hex); }
    else wear(d.slot, d.i);
  }
  document.addEventListener('pointerup', function (e) { drop(e, false); });
  document.addEventListener('pointercancel', function (e) { drop(e, true); });

  function undo() {
    var prev = !st.busy && st.undo.pop(); if (!prev) return;
    S.murphy = Store.cleanWear(JSON.parse(prev)); if (st.active && !S.murphy[st.active]) st.active = '';
    Store.save(); Voice.sfx('pop'); draw();
  }
  /* The magic wand: a whole surprise outfit. */
  function surprise() {
    if (st.busy) return;
    function any(n) { return Math.floor(Math.random() * n); }
    change(function (m) {
      m.colors = m.colors.collar ? { collar: m.colors.collar } : {};
      Art.SLOTS.forEach(function (k) {
        var n = Art.WEAR[k].length - 1; m[k] = k === 'hat' || k === 'back' || Math.random() < .6 ? 1 + any(n) : 0;
        if (m[k]) m.colors[k] = Art.PALETTE[any(6)].hex;
      });
    });
    st.active = ''; draw(); Voice.sfx('magic'); App.sparkle(245, 430, 26); App.scene.querySelectorAll('#d-murphy .wear').forEach(function (g) { again(g, 'd-pop'); });
  }
  /* He can listen again. Something she tapped in the meantime goes on straight away. */
  function ready() { st.busy = false; var f = st.next; st.next = null; if (f) f(); }
  /* A good wet-dog shake: everything flies off. Undo brings it all back. */
  function shake() {
    if (st.busy) return;
    st.busy = true; Voice.sfx('shake'); again($('#d-murphy'), 'd-shake');
    if (bare()) { App.later(ready, 760); return; }
    App.scene.querySelectorAll('#d-murphy .wear').forEach(function (g, i) {
      var a = -2.7 + i * 1.05 + Math.random() * .5; g.style.setProperty('--fx', Math.round(Math.cos(a) * 190) + 'px'); g.style.setProperty('--fy', Math.round(Math.sin(a) * 150 - 40) + 'px'); g.style.setProperty('--fr', (i % 2 ? 320 : -320) + 'deg');
      g.classList.add('d-fly');
    });
    App.later(function () { st.active = ''; change(function (m) { Art.SLOTS.forEach(function (k) { m[k] = 0; delete m.colors[k]; }); }); ready(); }, 820);
  }
  /* Show time: the panel slides away, a spotlight comes on and Murphy does a trick for the mice. */
  function strut() {
    if (st.busy) return;
    st.busy = true; st.active = ''; Voice.sfx('magic'); App.clearHands();
    var m = $('#d-murphy'), panel = $('#d-panel'), go = $('#d-show'), t = $('#d-murphy .trick'), all = ['spin', 'jump', 'roll'];
    panel.classList.add('off'); go.classList.add('off'); $('#d-spot').setAttribute('opacity', '1');
    st.trick = (st.trick + 1 + Math.floor(Math.random() * 2)) % 3;
    glide($('#d-jaq'), mice().jaq, SHOW.jaq, 700); glide($('#d-gus'), mice().gus, SHOW.gus, 700);
    glide(m, HOME, STAGE, 900, function () {
      t.classList.remove('d-spin', 'd-jump', 'd-roll'); again(t, 'd-' + all[st.trick]); Voice.sfx('bark');
      App.later(function () { Voice.sfx('found'); Voice.say('c1_trick'); App.sparkle(514, 418, 34); again($('#d-jaq'), 'bounce'); again($('#d-gus'), 'bounce'); hearts(); }, 1150);
      App.later(function () { again(m, 'd-hop'); again($('#d-jaq'), 'bounce'); again($('#d-gus'), 'bounce'); }, 2300);
      App.later(function () {
        t.classList.remove('d-spin', 'd-jump', 'd-roll'); $('#d-spot').setAttribute('opacity', '0');
        glide($('#d-jaq'), SHOW.jaq, mice().jaq, 700); glide($('#d-gus'), SHOW.gus, mice().gus, 700);
        glide(m, STAGE, HOME, 800, function () { panel.classList.remove('off'); go.classList.remove('off'); ['jaq', 'gus'].forEach(function (n) { $('#d-' + n).setAttribute('transform', place(mice()[n])); }); ready(); });      // the iPad may have been turned on the way
      }, 3500);
    });
  }
  function hearts() {
    for (var i = 0; i < 9; i++) {
      var d = document.createElement('div'); d.className = 'd-heart'; d.style.left = (230 + i * 70) + 'px'; d.style.top = (660 - (i % 3) * 40) + 'px'; d.style.animationDelay = (i % 4) * .16 + 's';
      d.innerHTML = '<svg viewBox="-17 -17 34 34">' + Art.sticker(i % 3 === 1 ? 'flower' : 'heart') + '</svg>'; document.getElementById('fx').appendChild(d);
      (function (el) { setTimeout(function () { el.remove(); }, 2600); })(d);
    }
  }
  /* After a quiet while the clothes wiggle, one after another: "try us on". */
  function nudge() {
    if (!st || st.busy) return;
    if (!bare()) { again($('#d-show'), 'bounce'); return; }
    App.scene.querySelectorAll('.d-r0 .d-cell').forEach(function (b, i) { App.later(function () { again(b, 'bounce'); }, i * 130); });
  }
  window.Dress = { enter: enter };
})();

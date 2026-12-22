/* Pictures for chapters 3 to 5: the coach, the Fairy Godmother, the Prince, the ballroom, the palace stairs. Original drawings. */
(function () {
  'use strict';
  var INK = Art.INK;

  function wheel(type) {
    var s = '<g class="wheel-in">';
    if (type === 2) {            // square wheels: the funny, wobbly ones
      s += '<rect x="-40" y="-40" width="80" height="80" rx="12" fill="#ffe27a" stroke="#c98a12" stroke-width="6"/>' +
           '<path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke="#c98a12" stroke-width="5"/>';
    } else if (type === 1) {     // flower wheels
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += '<circle cx="' + (Math.cos(a) * 30).toFixed(1) + '" cy="' + (Math.sin(a) * 30).toFixed(1) + '" r="15" fill="#ff9ec4" stroke="#c94f86" stroke-width="3"/>'; }
      s += '<circle r="22" fill="#fff6c9" stroke="#c98a12" stroke-width="4"/>';
    } else {                     // round gold wheels
      s += '<circle r="43" fill="#fff6c9" stroke="#c98a12" stroke-width="8"/>';
      for (var j = 0; j < 4; j++) s += '<path d="M-41,0 H41" stroke="#c98a12" stroke-width="5" transform="rotate(' + j * 45 + ')"/>';
    }
    return s + '<circle r="9" fill="#c98a12"/></g>';
  }
  function coachTop(t) {
    if (t === 1) return '<g class="coach-top"><path d="M180,60 V-52" stroke="#c98a12" stroke-width="8" stroke-linecap="round"/><g class="std" transform="translate(180,-58) scale(1.9)">' + Art.sticker('star') + '</g><path d="M150,62 Q180,30 210,62 Z" fill="#ffd65c" stroke="#c98a12" stroke-width="3"/></g>';
    if (t === 2) return '<g class="coach-top"><g class="std" transform="translate(180,36) scale(2.1)">' + Art.sticker('heart') + '</g></g>';
    return '<g class="coach-top"><g class="std" transform="translate(180,40) scale(1.9)">' + Art.sticker('crown') + '</g></g>';
  }
  /* The coach in a 360 x 300 box, wheels on the ground at y = 300. c = {color, wheels, top} */
  function coach(c) {
    c = c || {}; var col = c.color || '#ffb347';
    return '<g class="coach">' +
      '<ellipse cx="180" cy="298" rx="150" ry="9" fill="#000" opacity=".16"/>' +
      coachTop(c.top || 0) +
      '<path d="M70,236 Q60,262 90,254 M290,236 Q300,262 270,254" fill="none" stroke="#c98a12" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M90,254 H270" stroke="#c98a12" stroke-width="9" stroke-linecap="round"/>' +
      '<g class="coach-body"><ellipse cx="180" cy="150" rx="132" ry="96" fill="' + col + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="180" cy="150" rx="84" ry="96" fill="none" stroke="' + INK + '" stroke-opacity=".25" stroke-width="3"/>' +
      '<ellipse cx="180" cy="150" rx="132" ry="96" fill="url(#gloss)" pointer-events="none"/>' +
      '<path d="M54,178 Q180,214 306,178" fill="none" stroke="#ffd65c" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M136,196 V112 a44,44 0 0 1 88,0 V196 Z" fill="#fff6c9" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M140,112 a40,40 0 0 1 80,0 Q200,128 180,112 Q160,128 140,112 Z" fill="#f78fb8" stroke="#c94f86" stroke-width="2.5"/>' +
      '<circle cx="212" cy="166" r="5" fill="#c98a12"/></g>' +
      '<g class="wheel" transform="translate(90,254)">' + wheel(c.wheels || 0) + '</g>' +
      '<g class="wheel" transform="translate(270,254)">' + wheel(c.wheels || 0) + '</g>' +
      '</g>';
  }
  /* A white horse in a 170 x 150 box, facing right. */
  function horse() {
    return '<g class="horse">' +
      '<ellipse cx="80" cy="146" rx="62" ry="6" fill="#000" opacity=".14"/>' +
      '<path d="M30,70 C8,74 6,104 18,118" fill="none" stroke="#c9a8ff" stroke-width="10" stroke-linecap="round"/>' +
      '<g class="legs" fill="#fff" stroke="' + INK + '" stroke-width="3"><rect x="40" y="92" width="14" height="50" rx="6"/><rect x="60" y="94" width="14" height="50" rx="6"/><rect x="96" y="94" width="14" height="50" rx="6"/><rect x="114" y="92" width="14" height="50" rx="6"/></g>' +
      '<ellipse cx="82" cy="80" rx="54" ry="30" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M112,70 L128,24 Q150,10 162,34 L160,50 Q146,56 138,50 L132,86 Z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M128,24 L124,6 L138,18 Z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M112,70 Q104,40 124,22" fill="none" stroke="#c9a8ff" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="146" cy="32" r="4" fill="#221"/><path d="M152,46 q5,2 8,-2" fill="none" stroke="#221" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M60,58 Q84,70 106,58" fill="none" stroke="#ffd65c" stroke-width="6" stroke-linecap="round"/>' +
      '</g>';
  }
  /* Fairy Godmother in a 200 x 300 box, wand in her raised right hand. */
  function godmother() {
    return '<g class="godmother">' +
      '<ellipse class="shade" cx="100" cy="294" rx="74" ry="8" fill="#000" opacity=".14"/>' +
      '<path d="M100,92 C40,100 22,220 14,288 Q100,304 186,288 C178,220 160,100 100,92 Z" fill="#b9a4ec" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M100,96 C84,150 84,230 88,292 M100,96 C116,150 116,230 112,292" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>' +
      '<g class="wand-arm"><path d="M140,130 Q168,112 176,80" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/><path d="M140,130 Q168,112 176,80" fill="none" stroke="#b9a4ec" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="177" cy="76" r="8" fill="#f8d7c0" stroke="' + INK + '" stroke-width="2"/><path d="M178,74 L196,22" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>' +
      '<g transform="translate(198,16) scale(1.5)">' + Art.sticker('star') + '</g></g>' +
      '<path d="M52,84 C40,20 160,20 148,84 C150,110 128,122 100,122 C72,122 50,110 52,84 Z" fill="#8f7bd8" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="100" cy="76" r="36" fill="#f8d7c0" stroke="#d9a98c" stroke-width="1.8"/>' +
      '<path d="M66,70 C70,40 130,40 134,70 C120,54 80,54 66,70 Z" fill="#f4f1fb" stroke="#bdb6d6" stroke-width="1.8"/>' +
      '<ellipse cx="87" cy="80" rx="4" ry="5.5" fill="#3b3560"/><ellipse cx="113" cy="80" rx="4" ry="5.5" fill="#3b3560"/>' +
      '<circle cx="78" cy="92" r="7" fill="#ff9fb3" opacity=".5"/><circle cx="122" cy="92" r="7" fill="#ff9fb3" opacity=".5"/>' +
      '<path d="M90,95 Q100,104 110,95" fill="none" stroke="#c8506a" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g transform="translate(100,128) scale(1.1)">' + Art.sticker('bow') + '</g>' +
      '</g>';
  }
  /* The Prince in a 300 x 470 box, drawn to stand beside Cinderella at the same scale. */
  function prince() {
    return '<g class="prince">' +
      '<ellipse class="shade" cx="150" cy="456" rx="90" ry="10" fill="#000" opacity=".14"/>' +
      '<g fill="#2c2640" stroke="' + INK + '" stroke-width="2"><path d="M108,430 h40 v24 h-52 q0,-16 12,-24 Z"/><path d="M152,430 h40 q12,8 12,24 h-52 Z"/></g>' +
      '<g fill="#c9413f" stroke="' + INK + '" stroke-width="2.2"><path d="M112,270 h38 v164 h-36 Z"/><path d="M150,270 h38 l-2,164 h-36 Z"/></g>' +
      '<path d="M96,166 Q76,210 84,250 M204,166 Q224,210 216,250" fill="none" stroke="' + INK + '" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="M96,166 Q76,210 84,250 M204,166 Q224,210 216,250" fill="none" stroke="#fbf7ef" stroke-width="15" stroke-linecap="round"/>' +
      '<ellipse cx="84" cy="256" rx="9" ry="10" fill="#f8d7c0" stroke="' + INK + '" stroke-width="2"/><ellipse cx="216" cy="256" rx="9" ry="10" fill="#f8d7c0" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M140,112 h20 v22 h-20 Z" fill="#f8d7c0" stroke="#d9a98c" stroke-width="1.5"/>' +
      '<path d="M104,142 Q150,128 196,142 L190,280 Q150,290 110,280 Z" fill="#fbf7ef" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M112,150 L186,272" stroke="#6fb7f2" stroke-width="12" stroke-linecap="round"/>' +
      '<g fill="#ffd65c" stroke="#c98a12" stroke-width="1.6"><circle cx="150" cy="170" r="5"/><circle cx="150" cy="196" r="5"/><circle cx="150" cy="222" r="5"/><ellipse cx="102" cy="148" rx="18" ry="9"/><ellipse cx="198" cy="148" rx="18" ry="9"/></g>' +
      '<path d="M110,262 h80 v16 h-80 Z" fill="#ffd65c" stroke="#c98a12" stroke-width="2"/>' +
      '<circle cx="150" cy="84" r="41" fill="#f8d7c0" stroke="#d9a98c" stroke-width="1.8"/>' +
      '<path d="M108,84 C104,34 196,34 192,84 C184,60 166,54 150,58 C134,54 116,60 108,84 Z" fill="#7a4a24" stroke="#4f2e13" stroke-width="1.8"/>' +
      '<ellipse cx="135" cy="90" rx="5" ry="6.5" fill="#4a3320"/><ellipse cx="165" cy="90" rx="5" ry="6.5" fill="#4a3320"/>' +
      '<circle cx="136.5" cy="88" r="1.8" fill="#fff"/><circle cx="166.5" cy="88" r="1.8" fill="#fff"/>' +
      '<path d="M140,106 Q150,115 160,106" fill="none" stroke="#b5534f" stroke-width="2.6" stroke-linecap="round"/>' +
      '</g>';
  }
  /* A hand bell in a 120 x 150 box. */
  function bell(color, dark) {
    return '<g class="bell-in"><path d="M48,26 a12,12 0 1 1 24,0" fill="none" stroke="#8a5a2b" stroke-width="8"/>' +
      '<path d="M60,24 C26,30 26,84 12,112 Q60,132 108,112 C94,84 94,30 60,24 Z" fill="' + color + '" stroke="' + dark + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M34,58 Q40,36 56,32" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M12,112 Q60,132 108,112" fill="none" stroke="' + dark + '" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="60" cy="130" r="11" fill="#ffd65c" stroke="#c98a12" stroke-width="3"/></g>';
  }
  /* The glass slipper in an 80 x 50 box. */
  function slipper() {
    return '<g class="slipper"><path d="M4,38 Q2,24 18,20 Q40,16 52,6 Q66,-2 74,10 Q80,26 74,44 L60,44 L58,30 Q40,44 18,44 Q6,44 4,38 Z" fill="#d6f1ff" fill-opacity=".85" stroke="#6fb7f2" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M12,34 Q26,26 40,26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g transform="translate(62,10) scale(.6)">' + Art.sticker('star') + '</g></g>';
  }

  function garden() {
    var s = Art.wide('garden') + Art.stars(50, 1024, 420, 17) + Art.moon(150, 110, 46) +
      '<path d="M0,500 Q260,440 520,490 T1024,500 V740 H0 Z" fill="#4f8f6c"/>' +
      '<path d="M0,600 Q300,570 600,596 T1024,600 V768 H0 Z" fill="#5fa37a"/>' +
      '<path d="M-440,668 H1464" stroke="#f3e2b3" stroke-width="64" opacity=".92"/><path d="M-440,668 H1464" stroke="#d9c38a" stroke-width="3" stroke-dasharray="6 22"/>';
    // far pumpkins and a fence, beside the godmother and not behind her
    s += '<g stroke="#b5651d" stroke-width="2" fill="#d98a3a"><ellipse cx="252" cy="552" rx="17" ry="13"/><ellipse cx="722" cy="556" rx="16" ry="12"/><ellipse cx="770" cy="566" rx="22" ry="17"/></g>';
    s += '<g stroke="#e9defb" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M300,520 V480 M360,516 V476 M420,514 V474 M480,514 V474 M280,496 H500"/></g>';
    // the old tree with one low branch across the road
    s += '<g class="tree"><path d="M908,650 C900,520 930,420 916,300 L972,300 C960,420 990,520 986,650 Z" fill="#7a5230" stroke="#4f3219" stroke-width="4"/>' +
      '<path id="branch" d="M930,360 C860,330 760,344 656,352 L650,374 C760,376 860,372 936,400 Z" fill="#7a5230" stroke="#4f3219" stroke-width="4" stroke-linejoin="round"/>' +
      '<g fill="#3f8f57" stroke="#2c6b3f" stroke-width="3"><circle cx="880" cy="240" r="70"/><circle cx="980" cy="230" r="76"/><circle cx="930" cy="170" r="72"/><circle cx="1010" cy="300" r="50"/><circle cx="668" cy="350" r="26"/><circle cx="700" cy="336" r="22"/></g></g>';
    return s;
  }
  function ballroom() {
    var s = Art.wide('ballroom') + '<rect width="1024" height="484" fill="url(#ballwall)"/><rect y="484" width="1024" height="284" fill="url(#ballfloor)"/>';
    for (var i = -3; i < 9; i++) {      // tall windows, drawn past the core so a wide screen still has them
      var x = 60 + i * 226;
      s += '<g><path d="M' + x + ',470 V190 a70,70 0 0 1 140,0 V470 Z" fill="#1c2260" stroke="#ffd65c" stroke-width="7"/>' +
        '<g transform="translate(' + (x + 10) + ',130)">' + Art.stars(9, 120, 300, 3 + i) + '</g>' +
        '<path d="M' + (x - 14) + ',110 q-18,190 6,360 q34,-60 24,-360 Z M' + (x + 154) + ',110 q18,190 -6,360 q-34,-60 -24,-360 Z" fill="#c9413f" stroke="#8f2c2a" stroke-width="3"/></g>';
    }
    s += '<path d="M-440,484 H1464" stroke="#8a5a2b" stroke-width="6"/>';
    // the boards run on to the lower edge of an upright iPad
    for (var j = -9; j < 20; j++) s += '<path d="M' + (j * 110) + ',484 l' + (j * 60 - 330) * 2.9 + ',824" stroke="#a8773c" stroke-width="2" opacity=".5"/>';
    s += '<path d="M-440,528 H1464 M-440,600 H1464 M-440,690 H1464 M-440,800 H1464 M-440,930 H1464 M-440,1080 H1464" stroke="#a8773c" stroke-width="2" opacity=".4"/>';
    return s;
  }
  function chandelier(lit) {
    return '<g class="chandelier' + (lit ? ' lit' : '') + '"><path d="M0,-900 V0" stroke="#c98a12" stroke-width="5"/>' +
      '<circle class="ch-glow" r="70" cy="24" fill="url(#glow)"/>' +
      '<path d="M-52,10 Q0,54 52,10" fill="none" stroke="#c98a12" stroke-width="7" stroke-linecap="round"/>' +
      '<g class="candles"><rect x="-56" y="-14" width="10" height="24" fill="#fffbe6" stroke="#c98a12" stroke-width="2"/><rect x="-5" y="2" width="10" height="24" fill="#fffbe6" stroke="#c98a12" stroke-width="2"/><rect x="46" y="-14" width="10" height="24" fill="#fffbe6" stroke="#c98a12" stroke-width="2"/></g>' +
      '<g class="flames" fill="#ffd65c" stroke="#ff9a3c" stroke-width="2"><path d="M-51,-16 q-7,-12 0,-22 q7,10 0,22 Z"/><path d="M0,0 q-7,-12 0,-22 q7,10 0,22 Z"/><path d="M51,-16 q-7,-12 0,-22 q7,10 0,22 Z"/></g></g>';
  }
  function stairs() {
    var s = Art.wide('stairs') + Art.stars(40, 1024, 300, 29) + Art.moon(110, 96, 40) +
      '<rect x="150" y="40" width="724" height="530" fill="#cfc8ee" stroke="#8f86c9" stroke-width="4"/>' +
      '<path d="M130,40 L512,-80 L894,40 Z" fill="#8c7be0" stroke="#5b4bb5" stroke-width="4"/>' +
      [200, 764].map(function (x) { return '<g class="win5 toy"><rect class="pane" x="' + x + '" y="210" width="60" height="110" rx="30" fill="#ffe9a0" stroke="#8f86c9" stroke-width="3"/><rect x="' + (x - 22) + '" y="190" width="104" height="150" fill="transparent"/></g>'; }).join('') +
      '<g id="door5" class="toy"><path d="M392,560 V300 a120,120 0 0 1 240,0 V560 Z" fill="#6b4423" stroke="#4f2e13" stroke-width="5"/><path d="M512,184 V560" stroke="#4f2e13" stroke-width="4"/><path class="gap" d="M512,190 V556" stroke="#ffe27a" stroke-width="16" opacity="0"/><circle cx="494" cy="400" r="7" fill="#ffd65c"/><circle cx="530" cy="400" r="7" fill="#ffd65c"/></g>' +
      '<g id="clock" class="toy"><circle cx="512" cy="104" r="62" fill="#fffbe6" stroke="#c98a12" stroke-width="8"/><g stroke="#4a3f6b" stroke-width="4" stroke-linecap="round"><path d="M512,52 v10 M512,146 v10 M460,104 h10 M554,104 h10"/></g>' +
      '<path class="clock-hands" d="M512,104 V60 M512,104 V70" stroke="#4a3f6b" stroke-width="7" stroke-linecap="round"/><circle cx="512" cy="104" r="6" fill="#4a3f6b"/></g>' +
      '<rect x="-440" y="560" width="1904" height="748" fill="#4b4a86"/>';
    for (var i = 0; i < 6; i++) {
      var y = 548 + i * 36, half = 190 + i * 52;
      s += '<rect x="' + (512 - half) + '" y="' + y + '" width="' + (half * 2) + '" height="38" fill="' + (i % 2 ? '#e3def6' : '#f4f1fb') + '" stroke="#8f86c9" stroke-width="3"/>';
    }
    s += '<path d="M452,548 L372,768 H652 L572,548 Z" fill="#d9716a" stroke="#a5453f" stroke-width="3"/><path d="M468,548 L398,768 M556,548 L626,768" stroke="#ffd65c" stroke-width="4"/>';
    return s;
  }
  function parlour() {
    var s = Art.wide('parlour') + '<rect width="1024" height="600" fill="url(#parlour)"/><rect y="600" width="1024" height="168" fill="url(#wood)"/><path d="M-440,600 H1464" stroke="#8a5a2b" stroke-width="5"/>';
    for (var i = -3; i < 10; i++) s += '<path d="M' + (i * 150 + 40) + ',40 q14,-22 28,0 q-14,22 -28,0 Z" fill="#fff" opacity=".45"/><path d="M' + (i * 150 + 115) + ',220 q14,-22 28,0 q-14,22 -28,0 Z" fill="#fff" opacity=".45"/><path d="M' + (i * 150 + 40) + ',400 q14,-22 28,0 q-14,22 -28,0 Z" fill="#fff" opacity=".45"/>';
    s += '<g><path d="M420,330 V150 a92,92 0 0 1 184,0 V330 Z" fill="url(#sky-day)" stroke="#8a5a2b" stroke-width="9"/><path d="M512,60 V330 M420,200 H604" stroke="#8a5a2b" stroke-width="6"/>' +
      '<rect x="400" y="326" width="224" height="18" rx="6" fill="#b98652" stroke="#8a5a2b" stroke-width="3"/></g>' +
      '<ellipse cx="512" cy="700" rx="420" ry="44" fill="#b592ec" stroke="#7a56c9" stroke-width="3"/><ellipse cx="512" cy="700" rx="380" ry="32" fill="none" stroke="#ffd65c" stroke-width="3" stroke-dasharray="4 12"/>';
    return s;
  }
  function stool(color) {
    return '<g><rect x="14" y="26" width="10" height="44" fill="#8a5a2b"/><rect x="96" y="26" width="10" height="44" fill="#8a5a2b"/><rect x="0" y="0" width="120" height="30" rx="14" fill="' + color + '" stroke="' + INK + '" stroke-width="3"/></g>';
  }
  function firework(color) {
    var s = '<g class="firework" stroke="' + color + '" stroke-width="5" stroke-linecap="round">';
    for (var i = 0; i < 10; i++) s += '<path d="M0,-16 V-46" transform="rotate(' + i * 36 + ')"/>';
    return s + '<circle r="6" fill="#fff" stroke="none"/></g>';
  }

  window.Cards = {};   // story-card pictures for chapters 3 to 5 are added by each chapter's file
  Art.wheel = wheel; Art.coachTop = coachTop; Art.coach = coach; Art.horse = horse; Art.godmother = godmother; Art.prince = prince;
  Art.bell = bell; Art.slipper = slipper; Art.garden = garden; Art.ballroom = ballroom; Art.chandelier = chandelier;
  Art.stairs = stairs; Art.parlour = parlour; Art.stool = stool; Art.firework = firework;
})();

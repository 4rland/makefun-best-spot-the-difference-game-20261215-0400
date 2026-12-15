// Twin Postcards — the three hand-drawn postcard scenes.
// Every scene is drawn twice from the same code: variant 0 is the original,
// variant 1 is the twin, where each listed difference quietly changes one
// detail. Difference coordinates live beside the drawing that creates them,
// so a marker always lands exactly on the thing that changed.

const TAU = Math.PI * 2;

// Deterministic texture scatter (grass, stars, leaves) — same on both twins.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill();
}
function poly(c, pts, fill) {
  c.fillStyle = fill; c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function text(c, str, x, y, size, fill, align = 'center', weight = 900) {
  c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle';
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.fillText(str, x, y);
}
function cloud(c, x, y, s, fill = '#ffffff') {
  ell(c, x, y, 42 * s, 20 * s, fill); ell(c, x - 30 * s, y + 6 * s, 30 * s, 15 * s, fill);
  ell(c, x + 32 * s, y + 6 * s, 32 * s, 16 * s, fill); ell(c, x + 2 * s, y - 13 * s, 28 * s, 17 * s, fill);
}
function gull(c, x, y, s = 1) {
  c.strokeStyle = '#33566b'; c.lineWidth = 3.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function leafCluster(c, x, y, r, seed, greens = ['#2e8b57', '#3aa655', '#57b96a', '#1f7a4d']) {
  const rand = rng(seed);
  for (let i = 0; i < 26; i++) {
    const a = rand() * TAU, d = rand() * r;
    ell(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.78, 7 + rand() * 9, 4 + rand() * 5,
      greens[(rand() * greens.length) | 0], a);
  }
}
function flower(c, x, y, petal, center = '#ffcf56', s = 1) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    ell(c, x + Math.cos(a) * 8 * s, y + Math.sin(a) * 8 * s, 7 * s, 5 * s, petal, a);
  }
  circ(c, x, y, 4.6 * s, center);
}
function pot(c, x, y, w, h, body, rim) {
  poly(c, [[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 7, y + h], [x - w / 2 + 7, y + h]], body);
  rect(c, x - w / 2 - 3, y - 9, w + 6, 12, rim);
}

/* ------------------------------------------------------------------ */
/* Scene 1 — Harbor Morning (7 differences, gentle)                    */
/* ------------------------------------------------------------------ */
function drawHarbor(c, v) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#8fd8f2'); sky.addColorStop(0.7, '#cdeffd'); sky.addColorStop(1, '#fff3cf');
  rect(c, 0, 0, 600, 300, sky);

  // Sun — on the twin it is wearing shades.
  c.strokeStyle = '#ffb703'; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.2;
    line(c, 82 + Math.cos(a) * 42, 74 + Math.sin(a) * 42, 82 + Math.cos(a) * 56, 74 + Math.sin(a) * 56, '#ffb703', 6);
  }
  circ(c, 82, 74, 38, '#ffd23f'); circ(c, 82, 74, 38, 'rgba(255,255,255,0)');
  if (v === 1) {
    rect(c, 52, 62, 26, 15, '#173f4a'); rect(c, 86, 62, 26, 15, '#173f4a');
    line(c, 78, 67, 86, 67, '#173f4a', 5);
    c.strokeStyle = '#b97a06'; c.lineWidth = 3.4;
    c.beginPath(); c.arc(82, 84, 13, 0.25, Math.PI - 0.25); c.stroke();
  } else {
    circ(c, 69, 69, 4, '#8a5a00'); circ(c, 95, 69, 4, '#8a5a00');
    c.strokeStyle = '#b97a06'; c.lineWidth = 3.4;
    c.beginPath(); c.arc(82, 80, 14, 0.3, Math.PI - 0.3); c.stroke();
    ell(c, 60, 84, 7, 4.5, '#ffb59d'); ell(c, 104, 84, 7, 4.5, '#ffb59d');
  }

  cloud(c, 215, 58, 0.95); cloud(c, 385, 42, 0.75); cloud(c, 470, 108, 0.6, '#f4fbff');
  gull(c, 300, 96); gull(c, 345, 128, 0.8);
  if (v === 0) gull(c, 408, 92, 1.05); // this gull flies off on the twin

  // Distant headland + cottages on the left shore.
  poly(c, [[0, 268], [120, 212], [235, 252], [300, 286], [0, 300]], '#7fb069');
  poly(c, [[0, 286], [170, 248], [300, 292], [0, 312]], '#5d9c59');
  const cottage = (x, y, wall, roof, litWindow) => {
    rect(c, x, y, 76, 62, wall);
    poly(c, [[x - 8, y + 2], [x + 38, y - 34], [x + 84, y + 2]], roof);
    rect(c, x + 52, y - 30, 13, 24, '#9c6644');
    rect(c, x + 10, y + 14, 24, 24, litWindow ? '#ffe66d' : '#33566b');
    line(c, x + 22, y + 14, x + 22, y + 38, '#7a4a21', 3);
    line(c, x + 10, y + 26, x + 34, y + 26, '#7a4a21', 3);
    rect(c, x + 46, y + 26, 20, 36, '#7a4a21'); circ(c, x + 61, y + 45, 2.6, '#ffcf56');
  };
  cottage(26, 222, '#fff3d6', '#e4572e', v === 0); // window lit / dark
  cottage(118, 240, '#ffe0ec', '#2a9d8f', true);

  // Sea.
  const sea = c.createLinearGradient(0, 288, 0, 450);
  sea.addColorStop(0, '#2a9d8f'); sea.addColorStop(1, '#17616b');
  rect(c, 0, 288, 600, 162, sea);
  const rand = rng(41);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.6; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rand() * 580 + 8, y = 300 + rand() * 128, w = 12 + rand() * 26;
    c.beginPath(); c.arc(x, y, w / 2, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  }
  ell(c, 82, 316, 52, 7, 'rgba(255,210,63,.5)');

  // Fishing boat with a striped sail.
  line(c, 292, 196, 292, 338, '#7a4a21', 6);
  poly(c, [[300, 206], [300, 318], [368, 318]], '#ffffff');
  poly(c, [[300, 252], [300, 282], [340, 282], [326, 252]], v === 0 ? '#e4572e' : '#2a9d8f');
  poly(c, [[284, 222], [284, 318], [238, 318]], '#fff3d6');
  poly(c, [[292, 196], [292, 214], [318, 205]], '#ffcf56');
  poly(c, [[222, 336], [382, 336], [356, 374], [248, 374]], '#b5541e');
  rect(c, 222, 330, 160, 12, '#8a3d12');
  circ(c, 272, 356, 9, '#fff3d6'); circ(c, 272, 356, 5, '#33566b');
  circ(c, 322, 356, 9, '#fff3d6'); circ(c, 322, 356, 5, '#33566b');
  text(c, 'SS POSTCARD', 302, 342, 11, '#ffe9bd');
  ell(c, 302, 388, 92, 9, 'rgba(255,255,255,.35)');

  // Buoy — orange on the original, green on the twin.
  poly(c, [[428, 368], [448, 368], [442, 338], [434, 338]], v === 0 ? '#f4841e' : '#3aa655');
  rect(c, 431, 350, 14, 8, '#ffffff');
  circ(c, 438, 332, 6, '#e4572e');
  ell(c, 438, 374, 30, 6, 'rgba(255,255,255,.4)');

  // Lighthouse on the rocks; its middle band changes colour.
  poly(c, [[452, 450], [478, 356], [548, 344], [600, 392], [600, 450]], '#6b7c8c');
  poly(c, [[478, 356], [548, 344], [566, 384], [492, 396]], '#8496a8');
  const bands = ['#ffffff', '#e4572e', '#ffffff', v === 0 ? '#e4572e' : '#7b5ea7', '#ffffff'];
  bands.forEach((col, i) => {
    const y = 168 + i * 36, wTop = 25 - i * 1.6, wBot = 25 - (i + 1) * 1.6;
    poly(c, [[520 - wTop, y], [520 + wTop, y], [520 + wBot, y + 36], [520 - wBot, y + 36]], col);
  });
  rect(c, 494, 150, 52, 20, '#33566b');
  rect(c, 506, 122, 28, 30, '#ffe66d'); line(c, 520, 122, 520, 152, '#33566b', 3);
  poly(c, [[500, 124], [520, 100], [540, 124]], '#e4572e');
  circ(c, 520, 96, 5, '#ffcf56');
  rect(c, 510, 306, 20, 40, '#33566b'); circ(c, 525, 327, 2.6, '#ffcf56');

  // Dock with a crate of apples — two apples vanish on the twin.
  rect(c, 0, 398, 250, 52, '#9c6644');
  for (let x = 8; x < 250; x += 34) line(c, x, 398, x - 8, 450, '#7a4a21', 3);
  rect(c, 0, 398, 250, 8, '#b07d4f');
  rect(c, 58, 356, 92, 44, '#c98a4b');
  line(c, 58, 370, 150, 370, '#9c6644', 4); line(c, 58, 386, 150, 386, '#9c6644', 4);
  const apples = v === 0 ? [[76, 350], [98, 344], [120, 350], [87, 358], [110, 358]]
    : [[76, 350], [120, 350], [98, 358]];
  apples.forEach(([x, y]) => { circ(c, x, y, 11, '#d62828'); ell(c, x + 5, y - 11, 6, 3.4, '#3aa655', -0.5); });
  rect(c, 168, 362, 40, 38, '#2a9d8f');
  line(c, 168, 374, 208, 374, '#17616b', 4); line(c, 168, 388, 208, 388, '#17616b', 4);
  ell(c, 188, 362, 20, 6, '#57b8a9');
  line(c, 28, 398, 28, 336, '#33566b', 5);
  circ(c, 28, 330, 11, '#ffe66d'); circ(c, 28, 330, 17, 'rgba(255,230,109,.3)');
  poly(c, [[14, 322], [28, 308], [42, 322]], '#33566b');
}

/* ------------------------------------------------------------------ */
/* Scene 2 — The Clockmaker's Greenhouse (9 differences)              */
/* ------------------------------------------------------------------ */
function drawGreenhouse(c, v) {
  const bg = c.createLinearGradient(0, 0, 0, 450);
  bg.addColorStop(0, '#dff5e1'); bg.addColorStop(1, '#b7e4c7');
  rect(c, 0, 0, 600, 450, bg);
  // Glass panes + arched roof.
  c.strokeStyle = 'rgba(23,97,107,.35)'; c.lineWidth = 4;
  for (let x = 0; x <= 600; x += 100) line(c, x, 0, x, 450, 'rgba(23,97,107,.3)', 4);
  for (let y = 60; y <= 450; y += 86) line(c, 0, y, 600, y, 'rgba(23,97,107,.3)', 4);
  c.beginPath(); c.arc(300, 470, 430, Math.PI * 1.18, Math.PI * 1.82);
  c.strokeStyle = '#17616b'; c.lineWidth = 9; c.stroke();
  ell(c, 520, 60, 90, 60, 'rgba(255,240,170,.55)');
  // A cracked pane appears on the twin (top right).
  if (v === 1) {
    c.strokeStyle = 'rgba(51,86,107,.85)'; c.lineWidth = 2.2;
    [[520, 82, 500, 58], [520, 82, 544, 62], [520, 82, 548, 96], [520, 82, 502, 104], [520, 82, 520, 54]]
      .forEach(([a, b, d, e]) => line(c, a, b, d, e, 'rgba(51,86,107,.85)', 2.2));
    circ(c, 520, 82, 3, '#33566b');
  }
  // Floor tiles.
  rect(c, 0, 404, 600, 46, '#e9c46a');
  for (let x = 0; x < 600; x += 60) line(c, x, 404, x - 18, 450, '#c99b3f', 3);

  // Wall clock — it tells a different time on the twin.
  circ(c, 300, 74, 34, '#fff7e8'); circ(c, 300, 74, 34, 'rgba(0,0,0,0)');
  c.strokeStyle = '#7a4a21'; c.lineWidth = 6;
  c.beginPath(); c.arc(300, 74, 34, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    circ(c, 300 + Math.sin(a) * 26, 74 - Math.cos(a) * 26, 2.4, '#33566b');
  }
  const hands = v === 0 ? [[-0.9, 17], [0.95, 24]] : [[2.2, 17], [-2.6, 24]];
  hands.forEach(([a, len]) => line(c, 300, 74, 300 + Math.sin(a) * len, 74 - Math.cos(a) * len, '#173f4a', 4.6));
  circ(c, 300, 74, 4, '#e4572e');

  // Hanging plants; the left pot changes colour.
  const hanging = (x, potCol, seed) => {
    line(c, x, 0, x, 66, '#7a4a21', 3);
    leafCluster(c, x, 92, 34, seed);
    pot(c, x, 104, 46, 30, potCol, potCol);
    for (let i = -2; i <= 2; i++) {
      c.strokeStyle = '#2e8b57'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x + i * 12, 118);
      c.quadraticCurveTo(x + i * 16, 146, x + i * 11, 162 + Math.abs(i) * -6); c.stroke();
      ell(c, x + i * 11, 164 - Math.abs(i) * 6, 7, 4, '#57b96a', i * 0.5);
    }
  };
  hanging(108, v === 0 ? '#c96f3b' : '#3a86c8', 7);
  hanging(492, '#c96f3b', 19);

  // Butterfly — only visits the original.
  if (v === 0) {
    ell(c, 352, 112, 15, 10, '#f4841e', -0.6); ell(c, 378, 112, 15, 10, '#f4841e', 0.6);
    ell(c, 355, 128, 11, 8, '#ffb703', 0.5); ell(c, 375, 128, 11, 8, '#ffb703', -0.5);
    ell(c, 365, 120, 4, 13, '#5b3a1e');
    circ(c, 356, 108, 3, '#5b3a1e'); circ(c, 374, 108, 3, '#5b3a1e');
  }

  // Tall sunflower — pink petals on the original, yellow on the twin.
  line(c, 486, 404, 486, 196, '#2e8b57', 7);
  ell(c, 462, 300, 24, 11, '#3aa655', -0.6); ell(c, 512, 262, 24, 11, '#57b96a', 0.6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ell(c, 486 + Math.cos(a) * 30, 164 + Math.sin(a) * 30, 17, 9,
      v === 0 ? '#ef6aa5' : '#ffd23f', a);
  }
  circ(c, 486, 164, 23, '#7a4a21');
  const sr = rng(9);
  for (let i = 0; i < 22; i++) circ(c, 486 + (sr() - 0.5) * 34, 164 + (sr() - 0.5) * 34, 2.4, '#5b3a1e');
  pot(c, 486, 404, 62, 44, '#c96f3b', '#a8552a');

  // Two shelves of potted plants.
  const shelf = (y, seedBase) => {
    rect(c, 36, y, 330, 10, '#9c6644');
    line(c, 60, y + 10, 60, y + 30, '#7a4a21', 5); line(c, 342, y + 10, 342, y + 30, '#7a4a21', 5);
  };
  shelf(246); shelf(348);
  const shelfPlant = (x, y, seed, blooms) => {
    leafCluster(c, x, y - 34, 26, seed);
    blooms.forEach(([dx, dy, col]) => flower(c, x + dx, y - 34 + dy, col, '#ffcf56', 0.9));
    pot(c, x, y - 14, 44, 30, '#c96f3b', '#a8552a');
  };
  shelfPlant(86, 246, 31, [[-14, -8, '#ef6aa5'], [12, -16, '#ffffff']]);
  shelfPlant(168, 246, 47, [[0, -18, '#e4572e'], [16, 2, '#ffd23f']]);
  // Middle pot: its sprout is missing on the twin.
  if (v === 0) {
    line(c, 252, 232, 252, 202, '#2e8b57', 5);
    ell(c, 238, 198, 14, 7, '#57b96a', -0.6); ell(c, 266, 198, 14, 7, '#3aa655', 0.6);
    ell(c, 252, 186, 8, 13, '#7ed492');
  }
  pot(c, 252, 232, 44, 30, '#3a86c8', '#2c6aa5');
  ell(c, 252, 226, 20, 5, '#5b3a1e');
  shelfPlant(332, 246, 63, [[-12, -14, '#b388eb'], [14, -6, '#ef6aa5']]);
  shelfPlant(86, 348, 71, [[10, -16, '#ffd23f']]);
  shelfPlant(332, 348, 83, [[-14, -10, '#ffffff'], [12, -18, '#e4572e']]);

  // Seed packet on the lower shelf — tomato becomes carrot.
  rect(c, 196, 292, 52, 58, '#fff7e8');
  rect(c, 196, 292, 52, 16, v === 0 ? '#d62828' : '#f4841e');
  text(c, v === 0 ? 'SEEDS' : 'SEEDS', 222, 300, 11, '#ffffff');
  if (v === 0) {
    circ(c, 222, 328, 14, '#d62828');
    poly(c, [[212, 318], [222, 308], [232, 318], [222, 322]], '#2e8b57');
  } else {
    poly(c, [[212, 316], [232, 316], [222, 344]], '#f4841e');
    line(c, 222, 316, 214, 304, '#2e8b57', 4); line(c, 222, 316, 230, 304, '#2e8b57', 4);
  }

  // Watering can — green on the original, red on the twin.
  const canCol = v === 0 ? '#2a9d8f' : '#d62828';
  ell(c, 128, 392, 34, 24, canCol);
  poly(c, [[98, 384], [64, 362], [72, 352], [104, 372]], canCol);
  ell(c, 66, 356, 12, 7, canCol, -0.7);
  c.strokeStyle = canCol; c.lineWidth = 7;
  c.beginPath(); c.arc(158, 386, 17, -1.2, 1.2); c.stroke();
  rect(c, 116, 362, 24, 12, canCol);
  [[52, 372], [44, 388], [58, 396]].forEach(([x, y]) => ell(c, x, y, 3.4, 6, '#5bc0de'));

  // Sleeping cat on a cushion — eyes open on the twin.
  ell(c, 452, 424, 74, 17, '#ef6aa5');
  ell(c, 452, 424, 74, 17, 'rgba(255,255,255,.15)');
  ell(c, 446, 398, 56, 27, '#f4a259');
  circ(c, 402, 386, 24, '#f4a259');
  poly(c, [[386, 370], [392, 350], [404, 366]], '#f4a259');
  poly(c, [[404, 364], [418, 350], [420, 370]], '#f4a259');
  poly(c, [[390, 366], [394, 356], [400, 364]], '#ef6aa5');
  if (v === 0) {
    c.strokeStyle = '#7a4a21'; c.lineWidth = 3;
    c.beginPath(); c.arc(394, 386, 6, 0.2, Math.PI - 0.2); c.stroke();
    c.beginPath(); c.arc(412, 386, 6, 0.2, Math.PI - 0.2); c.stroke();
    text(c, 'z z', 368, 348, 19, '#5b7a8c');
  } else {
    circ(c, 394, 386, 4.4, '#173f4a'); circ(c, 412, 386, 4.4, '#173f4a');
    circ(c, 395.5, 384.5, 1.5, '#ffffff'); circ(c, 413.5, 384.5, 1.5, '#ffffff');
  }
  ell(c, 403, 396, 4, 3, '#d62828');
  c.strokeStyle = '#e07b39'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(498, 404); c.quadraticCurveTo(536, 396, 528, 366); c.stroke();
  line(c, 528, 374, 518, 378, '#7a4a21', 5);
  [428, 452, 476].forEach((x) => line(c, x, 378, x - 4, 394, '#e07b39', 6));
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Moon Bakery at Dusk (11 differences, subtle)             */
/* ------------------------------------------------------------------ */
function drawBakery(c, v) {
  const sky = c.createLinearGradient(0, 0, 0, 450);
  sky.addColorStop(0, '#2b2a5e'); sky.addColorStop(0.55, '#6a4a8c'); sky.addColorStop(1, '#c86b7a');
  rect(c, 0, 0, 600, 450, sky);
  const rand = rng(123);
  for (let i = 0; i < 70; i++) circ(c, rand() * 600, rand() * 190, rand() * 1.9 + 0.7, 'rgba(255,255,255,.85)');

  // Moon — crescent on the original, full on the twin.
  circ(c, 72, 68, 32, '#ffeeb0');
  if (v === 0) circ(c, 92, 58, 28, '#33316b');
  circ(c, 60, 80, 5, 'rgba(214,178,94,.7)'); circ(c, 82, 52, 4, 'rgba(214,178,94,.6)');

  // Chimney smoke — one puff fewer on the twin.
  const puffs = v === 0 ? [[522, 92, 13], [540, 68, 17], [562, 42, 22]] : [[522, 92, 13], [544, 62, 19]];
  puffs.forEach(([x, y, r]) => circ(c, x, y, r, 'rgba(240,238,255,.8)'));

  // The bakery building.
  rect(c, 120, 128, 360, 282, '#f7e3c3');
  rect(c, 120, 128, 360, 282, 'rgba(255,255,255,0)');
  c.strokeStyle = 'rgba(176,125,79,.35)'; c.lineWidth = 2;
  for (let y = 150; y < 410; y += 26) line(c, 120, y, 480, y, 'rgba(176,125,79,.3)', 2);
  poly(c, [[104, 132], [300, 58], [496, 132]], '#8c3b54');
  poly(c, [[104, 132], [300, 58], [496, 132], [480, 132], [300, 74], [120, 132]], '#a34a66');
  rect(c, 500, 84, 34, 62, '#9c6644'); rect(c, 494, 76, 46, 12, '#7a4a21');
  circ(c, 300, 104, 17, '#ffe66d');
  c.strokeStyle = '#7a4a21'; c.lineWidth = 4;
  c.beginPath(); c.arc(300, 104, 17, 0, TAU); c.stroke();
  line(c, 300, 87, 300, 121, '#7a4a21', 3); line(c, 283, 104, 317, 104, '#7a4a21', 3);

  // Sign — the croissant vanishes from the twin's sign.
  rect(c, 168, 140, 264, 46, '#173f4a');
  rect(c, 168, 140, 264, 46, 'rgba(255,255,255,0)');
  c.strokeStyle = '#ffcf56'; c.lineWidth = 3; c.strokeRect(174, 146, 252, 34);
  text(c, 'MOON BAKERY', 312, 164, 30, '#ffe9bd');
  if (v === 0) {
    ell(c, 196, 164, 15, 9, '#e8a04c', -0.4);
    ell(c, 188, 158, 9, 6, '#c97e2c', -0.7); ell(c, 204, 158, 9, 6, '#c97e2c', 0.1);
    line(c, 192, 156, 194, 172, '#a86a1e', 2.6); line(c, 202, 156, 200, 172, '#a86a1e', 2.6);
  }

  // Striped awning — one stripe swaps colour on the twin.
  for (let i = 0; i < 9; i++) {
    const x = 140 + i * 36;
    let col = i % 2 ? '#fff7e8' : '#e4572e';
    if (v === 1 && i === 4) col = '#2a9d8f';
    poly(c, [[x, 196], [x + 36, 196], [x + 30, 232], [x + 6, 232]], col);
    ell(c, x + 18, 232, 15, 8, col);
  }
  rect(c, 140, 190, 324, 8, '#7a4a21');

  // Display window with cakes.
  rect(c, 148, 246, 218, 128, '#5b3a4a');
  rect(c, 156, 254, 202, 112, '#ffe9c9');
  const glow = c.createRadialGradient(257, 310, 20, 257, 310, 150);
  glow.addColorStop(0, 'rgba(255,214,120,.75)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
  rect(c, 156, 254, 202, 112, glow);
  rect(c, 156, 316, 202, 7, '#9c6644'); rect(c, 156, 358, 202, 7, '#9c6644');
  const cake = (x, y, body, icing, cherries) => {
    rect(c, x - 26, y - 24, 52, 24, body);
    rect(c, x - 26, y - 30, 52, 10, icing);
    for (let i = 0; i < cherries; i++) circ(c, x - 14 + i * 14, y - 34, 5, '#d62828');
    ell(c, x, y + 2, 34, 5, '#ffffff');
  };
  cake(196, 316, '#8c5a2b', '#5b3a1e', 3);
  // Top cake changes flavour (pink -> mint) on the twin.
  cake(268, 316, v === 0 ? '#f7a8c4' : '#9fe8c9', '#ffffff', 2);
  cake(332, 316, '#f7e3c3', '#e4572e', 3);
  // Croissants + bread on the lower shelf.
  [186, 232, 278].forEach((x) => {
    ell(c, x, 348, 17, 9, '#e8a04c', -0.25);
    line(c, x - 6, 340, x - 4, 354, '#a86a1e', 2.6); line(c, x + 5, 340, x + 3, 354, '#a86a1e', 2.6);
  });
  ell(c, 332, 346, 24, 13, '#c97e2c');
  line(c, 320, 338, 326, 348, '#8a5a1e', 3); line(c, 334, 336, 340, 346, '#8a5a1e', 3);
  // Price tag — 5 becomes 9.
  rect(c, 300, 330, 30, 22, '#ffffff');
  text(c, v === 0 ? '5' : '9', 315, 342, 17, '#d62828');
  // Cat in the window corner — tail up on the original, curled on the twin.
  ell(c, 176, 356, 20, 12, '#4a4a6a');
  circ(c, 162, 344, 11, '#4a4a6a');
  poly(c, [[154, 336], [156, 326], [162, 334]], '#4a4a6a');
  poly(c, [[164, 334], [170, 326], [171, 336]], '#4a4a6a');
  circ(c, 159, 344, 2, '#ffe66d'); circ(c, 167, 344, 2, '#ffe66d');
  c.strokeStyle = '#4a4a6a'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath();
  if (v === 0) { c.moveTo(194, 356); c.quadraticCurveTo(210, 344, 204, 324); }
  else { c.moveTo(194, 360); c.quadraticCurveTo(212, 364, 208, 350); }
  c.stroke();

  // Door with a wreath — the bow is missing on the twin.
  rect(c, 398, 246, 66, 164, '#2a7d8f');
  rect(c, 408, 258, 46, 58, '#bfe6ef');
  line(c, 431, 258, 431, 316, '#2a7d8f', 4);
  circ(c, 452, 338, 4.4, '#ffcf56');
  c.strokeStyle = '#2e8b57'; c.lineWidth = 9;
  c.beginPath(); c.arc(431, 286, 19, 0, TAU); c.stroke();
  const wr = rng(5);
  for (let i = 0; i < 9; i++) {
    const a = wr() * TAU;
    circ(c, 431 + Math.cos(a) * 19, 286 + Math.sin(a) * 19, 3.4, '#d62828');
  }
  if (v === 0) {
    poly(c, [[431, 306], [416, 296], [418, 314]], '#e4572e');
    poly(c, [[431, 306], [446, 296], [444, 314]], '#e4572e');
    circ(c, 431, 306, 4.6, '#b93a1a');
  }
  text(c, 'OPEN', 431, 352, 14, '#ffe9bd');

  // String lights across the front — one bulb is out on the twin.
  c.strokeStyle = 'rgba(255,247,232,.65)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(96, 196); c.quadraticCurveTo(300, 248, 512, 196); c.stroke();
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const x = 96 + t * 416;
    const y = 196 + Math.sin(t * Math.PI) * 30;
    const out = v === 1 && i === 8;
    if (!out) circ(c, x, y + 8, 11, 'rgba(255,214,120,.35)');
    circ(c, x, y + 8, 5.6, out ? '#6b6b8c' : '#ffd76a');
  }

  // Street + lamp posts; the right lamp is dark on the twin.
  rect(c, 0, 410, 600, 40, '#4a3a5e');
  for (let x = 20; x < 600; x += 74) ell(c, x, 430, 26, 6, 'rgba(255,255,255,.14)');
  const lamp = (x, on) => {
    line(c, x, 410, x, 292, '#2b2a4a', 6);
    if (on) circ(c, x, 282, 30, 'rgba(255,214,120,.32)');
    circ(c, x, 282, 13, on ? '#ffe66d' : '#8c8ca8');
    poly(c, [[x - 17, 274], [x, 256], [x + 17, 274]], '#2b2a4a');
  };
  lamp(58, true);
  lamp(548, v === 0);

  // Bicycle with a basket of flowers — flowers gone on the twin.
  c.strokeStyle = '#e8e3f5'; c.lineWidth = 4;
  [96, 158].forEach((x) => { c.beginPath(); c.arc(x, 402, 21, 0, TAU); c.stroke(); });
  line(c, 96, 402, 122, 372, '#e4572e', 5); line(c, 122, 372, 158, 402, '#e4572e', 5);
  line(c, 122, 372, 116, 402, '#e4572e', 5); line(c, 116, 402, 96, 402, '#e4572e', 4);
  line(c, 150, 368, 158, 402, '#e4572e', 5); line(c, 142, 364, 158, 364, '#e8e3f5', 4);
  line(c, 114, 366, 130, 366, '#5b3a1e', 6);
  poly(c, [[158, 368], [188, 368], [182, 392], [162, 392]], '#c98a4b');
  if (v === 0) {
    flower(c, 166, 362, '#ef6aa5', '#ffcf56', 1.05);
    flower(c, 180, 358, '#ffd23f', '#e4572e', 1.05);
    flower(c, 174, 350, '#ffffff', '#ffcf56', 0.95);
  }
  // Bread crates by the door.
  rect(c, 478, 378, 54, 32, '#9c6644');
  ell(c, 494, 376, 15, 9, '#e8a04c'); ell(c, 516, 376, 15, 9, '#c97e2c');
}

export const SCENES = [
  {
    id: 'harbor', title: 'Harbor Morning', time: 180, draw: drawHarbor,
    blurb: 'A sunny harbor postcard. Seven details changed on the twin.',
    diffs: [
      { x: 82, y: 74, r: 46, label: 'The sun put on shades!' },
      { x: 48, y: 248, r: 32, label: 'The cottage window went dark.' },
      { x: 408, y: 92, r: 34, label: 'A seagull flew away.' },
      { x: 318, y: 267, r: 38, label: 'The sail stripe changed colour.' },
      { x: 520, y: 294, r: 34, label: 'A lighthouse band turned purple.' },
      { x: 438, y: 352, r: 32, label: 'The buoy turned green.' },
      { x: 104, y: 352, r: 40, label: 'Two apples are missing.' },
    ],
  },
  {
    id: 'greenhouse', title: "The Clockmaker's Greenhouse", time: 210, draw: drawGreenhouse,
    blurb: 'Nine changes hide among the leaves — and the clock lies.',
    diffs: [
      { x: 108, y: 118, r: 40, label: 'The hanging pot turned blue.' },
      { x: 300, y: 74, r: 42, label: 'The clock tells a different time.' },
      { x: 520, y: 82, r: 40, label: 'A glass pane cracked.' },
      { x: 365, y: 118, r: 38, label: 'The butterfly left.' },
      { x: 486, y: 164, r: 52, label: 'The sunflower changed petals.' },
      { x: 252, y: 206, r: 38, label: 'A sprout is missing.' },
      { x: 222, y: 320, r: 38, label: 'Tomato seeds became carrot seeds.' },
      { x: 112, y: 380, r: 52, label: 'The watering can turned red.' },
      { x: 403, y: 380, r: 42, label: 'The cat woke up!' },
    ],
  },
  {
    id: 'bakery', title: 'Moon Bakery at Dusk', time: 240, draw: drawBakery,
    blurb: 'Eleven subtle changes under the string lights. Good luck!',
    diffs: [
      { x: 72, y: 68, r: 44, label: 'The crescent moon is full.' },
      { x: 544, y: 58, r: 44, label: 'A smoke puff is missing.' },
      { x: 196, y: 164, r: 34, label: 'The sign lost its croissant.' },
      { x: 302, y: 214, r: 36, label: 'One awning stripe changed.' },
      { x: 432, y: 228, r: 34, label: 'A string light went out.' },
      { x: 268, y: 296, r: 40, label: 'The pink cake turned mint.' },
      { x: 315, y: 341, r: 30, label: 'The price tag says 9 now.' },
      { x: 186, y: 342, r: 38, label: 'The window cat curled its tail.' },
      { x: 431, y: 298, r: 40, label: 'The wreath lost its bow.' },
      { x: 548, y: 282, r: 40, label: 'The street lamp went dark.' },
      { x: 174, y: 360, r: 38, label: 'The bicycle basket lost its flowers.' },
    ],
  },
];

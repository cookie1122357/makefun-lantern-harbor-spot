// The harbor scene painter. One rich, hand-placed picture, painted twice;
// the right panel switches on the level's named variants, nothing else moves.
import { PANEL_W, PANEL_H } from './levels.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const rr = (c, x, y, w, h, r) => {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
};
const circ = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const poly = (c, pts, fill) => {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
};
const line = (c, x1, y1, x2, y2, col, w) => {
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
};

function paintSky(c, v, rand) {
  const g = c.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, '#1b2a6b'); g.addColorStop(0.45, '#4a3a8c');
  g.addColorStop(0.75, '#c65d7b'); g.addColorStop(1, '#f2a65a');
  c.fillStyle = g; c.fillRect(0, 0, PANEL_W, 320);
  for (let i = 0; i < 130; i++) {
    const x = rand() * PANEL_W, y = rand() * 190, r = rand() * 1.6 + 0.4;
    circ(c, x, y, r, `rgba(255,244,214,${0.35 + rand() * 0.6})`);
  }
  // clouds: layered dusk puffs
  for (const [x, y, s, col] of [[90, 52, 1, '#5a4a9e'], [250, 34, 0.8, '#6b539f'],
    [410, 78, 1.15, '#54438f'], [540, 128, 0.7, '#7a4f8e'], [160, 108, 0.65, '#8a557f']]) {
    c.fillStyle = col;
    for (const [dx, dy, r] of [[0, 0, 26], [30, 6, 20], [-30, 8, 18], [8, -12, 18]]) {
      c.beginPath(); c.ellipse(x + dx * s, y + dy * s, r * s * 1.5, r * s * 0.62, 0, 0, 7); c.fill();
    }
  }
  // moon (difference: crescent vs full)
  circ(c, 508, 62, 44, 'rgba(255,230,160,0.18)');
  circ(c, 508, 62, 30, '#ffe9b0');
  if (v.has('moon')) {
    circ(c, 522, 52, 26, '#3c3484');
  } else {
    circ(c, 498, 54, 5, '#ecd28f'); circ(c, 516, 72, 4, '#ecd28f'); circ(c, 506, 66, 3, '#e3c67e');
  }
  // birds
  c.strokeStyle = '#241d4d'; c.lineWidth = 2.4;
  for (const [x, y, s] of [[330, 70, 1], [368, 88, 0.8], [300, 96, 0.7], [440, 44, 0.9], [196, 62, 0.75]]) {
    c.beginPath(); c.moveTo(x - 9 * s, y); c.quadraticCurveTo(x - 3 * s, y - 6 * s, x, y);
    c.quadraticCurveTo(x + 3 * s, y - 6 * s, x + 9 * s, y); c.stroke();
  }
  // far mountains + pagoda silhouette
  poly(c, [[0, 250], [90, 168], [170, 232], [250, 150], [340, 238], [430, 172], [520, 240], [600, 186], [600, 320], [0, 320]], '#3a2f6e');
  poly(c, [[0, 286], [120, 216], [230, 278], [360, 208], [480, 282], [600, 230], [600, 330], [0, 330]], '#2c2458');
  c.fillStyle = '#241d4d';
  for (let i = 0; i < 4; i++) {
    const w = 44 - i * 9, y = 196 - i * 17;
    poly(c, [[248 - w / 2 - 6, y], [248 + w / 2 + 6, y], [248 + w / 2 - 4, y - 9], [248 - w / 2 + 4, y - 9]], '#241d4d');
    c.fillRect(248 - w / 2 + 5, y, w - 10, 15);
  }
  line(c, 248, 128, 248, 112, '#241d4d', 3); circ(c, 248, 110, 3, '#ffd166');
}

function paintLighthouse(c, v) {
  // beam first, under the tower (difference: beam on/off)
  if (!v.has('beam')) {
    const g = c.createLinearGradient(84, 128, 330, 90);
    g.addColorStop(0, 'rgba(255,236,170,0.75)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    poly(c, [[84, 118], [340, 62], [340, 150], [84, 140]], g);
  }
  poly(c, [[30, 330], [140, 330], [118, 268], [52, 268]], '#4a3b63'); // rock
  for (let i = 0; i < 5; i++) { // striped tower
    c.fillStyle = i % 2 ? '#e4572e' : '#f6ead8';
    const y = 268 - i * 26, w = 40 - i * 3;
    c.fillRect(84 - w / 2, y - 26, w, 26);
  }
  c.fillStyle = '#2b2350'; c.fillRect(66, 112, 36, 26); // lamp room
  circ(c, 84, 125, 9, v.has('beam') ? '#8d86b8' : '#ffe9a3');
  if (!v.has('beam')) circ(c, 84, 125, 17, 'rgba(255,233,163,0.35)');
  poly(c, [[60, 112], [108, 112], [84, 90]], '#c0392b');
  c.fillStyle = '#f6ead8'; c.font = 'bold 11px Georgia'; c.textAlign = 'center';
  c.fillText('HARBOR', 84, 252);
  circ(c, 84, 205, 5, '#ffd166'); circ(c, 84, 168, 5, '#ffd166');
}

function building(c, x, y, w, h, wall, roof, rand, v) {
  c.fillStyle = wall; c.fillRect(x, y, w, h);
  poly(c, [[x - 8, y], [x + w + 8, y], [x + w - 6, y - 26], [x + 6, y - 26]], roof);
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.4;
  for (let i = 1; i < 6; i++) line(c, x + 4 + i * (w - 8) / 6, y - 3, x + 8 + i * (w - 16) / 6, y - 23, 'rgba(0,0,0,0.22)', 1.4);
  const cols = Math.max(2, Math.floor(w / 30)), rows = Math.max(2, Math.floor(h / 42));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const wx = x + 10 + i * (w - 20) / cols, wy = y + 14 + j * (h - 24) / rows;
    const special = Math.abs(wx + 8 - 150) < 14 && Math.abs(wy + 10 - 222) < 16;
    const lit = special ? !v.has('window') : rand() > 0.32;
    c.fillStyle = lit ? '#ffd98a' : '#33305e';
    c.fillRect(wx, wy, 15, 20);
    c.strokeStyle = '#5a4030'; c.lineWidth = 2; c.strokeRect(wx, wy, 15, 20);
    line(c, wx + 7.5, wy, wx + 7.5, wy + 20, '#5a4030', 1.4);
    if (lit && rand() > 0.5) { c.fillStyle = 'rgba(180,80,60,0.8)'; c.fillRect(wx, wy, 5, 20); }
  }
}

function paintTown(c, v, rand) {
  building(c, 118, 196, 96, 138, '#e8b04b', '#8e44ad', rand, v);
  building(c, 222, 176, 104, 158, '#e2725b', '#6c3483', rand, v);
  building(c, 334, 206, 88, 128, '#48a9a6', '#7d3c5e', rand, v);
  building(c, 428, 186, 92, 148, '#f2d492', '#935116', rand, v);
  // clock tower (difference: the hour hand jumps)
  c.fillStyle = '#7d5ba6'; c.fillRect(516, 196, 48, 138);
  poly(c, [[510, 196], [570, 196], [540, 158]], '#4a2c6d');
  circ(c, 540, 210, 21, '#fdf3d8'); circ(c, 540, 210, 21, 'rgba(0,0,0,0)');
  c.strokeStyle = '#4a2c6d'; c.lineWidth = 3;
  c.beginPath(); c.arc(540, 210, 21, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, 540 + Math.sin(a) * 16, 210 - Math.cos(a) * 16, 540 + Math.sin(a) * 19, 210 - Math.cos(a) * 19, '#4a2c6d', 2);
  }
  const hourA = (v.has('clock') ? 9 : 7) * Math.PI / 6;
  line(c, 540, 210, 540 + Math.sin(hourA) * 11, 210 - Math.cos(hourA) * 11, '#c0392b', 3.4);
  line(c, 540, 210, 540 + 13, 210 - 6, '#2b2350', 2.4);
  circ(c, 540, 210, 2.6, '#2b2350');
  // roof cat (difference: present/absent)
  if (!v.has('cat')) {
    c.fillStyle = '#241d33';
    c.beginPath(); c.ellipse(300, 168, 17, 9, 0, 0, 7); c.fill();
    circ(c, 315, 160, 8, '#241d33');
    poly(c, [[309, 155], [311, 146], [315, 154]], '#241d33');
    poly(c, [[317, 154], [321, 146], [323, 155]], '#241d33');
    c.strokeStyle = '#241d33'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(284, 166); c.quadraticCurveTo(272, 150, 280, 140); c.stroke();
    circ(c, 313, 160, 1.6, '#ffd166'); circ(c, 318, 160, 1.6, '#ffd166');
  }
  // laundry lines between rooftops
  for (const [x1, y1, x2, y2] of [[214, 210, 222, 196], [326, 196, 334, 216], [422, 216, 428, 200]]) {
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 10, x2, y2); c.stroke();
  }
  for (const [x, y, col] of [[216, 208, '#ff6b9d'], [330, 208, '#4ecdc4'], [425, 210, '#ffe66d']]) {
    c.fillStyle = col; c.fillRect(x - 5, y, 10, 13);
  }
}

function lanternString(c, x1, y1, x2, y2, sag, n, v, specialAt) {
  c.strokeStyle = 'rgba(30,20,50,0.8)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); c.stroke();
  const cols = ['#ff5d5d', '#ffb84d', '#ff8fab', '#ffd166', '#ff7b54'];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const isSpecial = specialAt === i;
    const col = isSpecial && v.has('lantern') ? '#2ec4b6' : cols[i % cols.length];
    circ(c, x, y + 11, 13, 'rgba(255,190,90,0.22)');
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y + 11, 8.5, 10.5, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(120,40,20,0.55)'; c.lineWidth = 1;
    for (const dx of [-5, 0, 5]) { c.beginPath(); c.ellipse(x + dx * 0.6, y + 11, 3.4, 10, 0, 0, 7); c.stroke(); }
    c.fillStyle = '#8e2f1c'; c.fillRect(x - 4, y - 1, 8, 3); c.fillRect(x - 4, y + 20, 8, 3);
    line(c, x, y + 23, x, y + 30, '#ffd166', 1.6);
  }
}

function stall(c, x, y, w, awnA, awnB, goods, rand) {
  c.fillStyle = '#6e4a2f'; c.fillRect(x, y + 44, w, 52);
  c.fillStyle = '#8a5a36'; c.fillRect(x - 4, y + 40, w + 8, 8);
  line(c, x + 4, y + 44, x + 4, y - 6, '#5a3a22', 5);
  line(c, x + w - 4, y + 44, x + w - 4, y - 6, '#5a3a22', 5);
  for (let i = 0; i < 8; i++) { // striped awning with scalloped edge
    c.fillStyle = i % 2 ? awnA : awnB;
    const ax = x - 8 + i * (w + 16) / 8;
    poly(c, [[ax, y - 26], [ax + (w + 16) / 8, y - 26], [ax + (w + 16) / 8 - 4, y - 2], [ax + 4, y - 2]], c.fillStyle);
    c.beginPath(); c.arc(ax + (w + 16) / 16, y - 2, (w + 16) / 16, 0, Math.PI); c.fill();
  }
  // goods: heaped crates of round things
  for (let pile = 0; pile < 3; pile++) {
    const gx = x + 14 + pile * (w - 24) / 3;
    c.fillStyle = '#a9713f'; c.fillRect(gx - 13, y + 30, 28, 12);
    for (let i = 0; i < 7; i++) {
      circ(c, gx - 8 + (i % 4) * 7 + rand() * 2, y + 28 - Math.floor(i / 4) * 7, 4.6, goods[(pile + i) % goods.length]);
    }
  }
  circ(c, x + w / 2, y + 14, 15, 'rgba(255,200,100,0.20)');
  circ(c, x + w / 2, y + 14, 5, '#ffdf9e'); // hanging bulb
}

function person(c, x, y, s, coat, skin, hat) {
  c.fillStyle = coat;
  c.beginPath(); c.ellipse(x, y, 9 * s, 15 * s, 0, 0, 7); c.fill();
  circ(c, x, y - 19 * s, 7 * s, skin);
  if (hat) { c.fillStyle = hat; c.beginPath(); c.ellipse(x, y - 24 * s, 11 * s, 3.4 * s, 0, 0, 7); c.fill();
    c.fillRect(x - 6 * s, y - 31 * s, 12 * s, 7 * s); }
  line(c, x - 8 * s, y - 4 * s, x - 14 * s, y + 8 * s, coat, 4.4 * s);
  line(c, x + 8 * s, y - 4 * s, x + 14 * s, y + 6 * s, coat, 4.4 * s);
}

function paintMarket(c, v, rand) {
  c.fillStyle = '#57406b'; c.fillRect(0, 330, PANEL_W, 132); // quay plaza
  c.fillStyle = '#66507c';
  for (let i = 0; i < 9; i++) c.fillRect(0, 336 + i * 15, PANEL_W, 2);
  for (let i = 0; i < 14; i++) c.fillRect(i * 46 + (i % 2) * 20, 330, 2, 132);
  lanternString(c, 108, 226, 300, 210, 44, 7, v, -1);
  lanternString(c, 300, 210, 520, 228, 52, 8, v, 2); // special lantern near x=356
  lanternString(c, 40, 292, 250, 282, 36, 6, v, -1);
  stall(c, 140, 330, 112, '#e4572e', '#fdf3d8', ['#ff9f1c', '#e4572e', '#ffd166'], rand);
  stall(c, 272, 336, 104, '#2a9d8f', '#fdf3d8', ['#8ac926', '#ffca3a', '#ff595e'], rand);
  stall(c, 392, 330, 100, '#9b5de5', '#fdf3d8', ['#f15bb5', '#fee440', '#00bbf9'], rand);
  // noodle sign (difference: OPEN vs CLOSED)
  c.save(); c.translate(196, 300); c.rotate(-0.03);
  rr(c, -46, -20, 92, 40, 7); c.fillStyle = v.has('sign') ? '#5a4a6e' : '#c0392b'; c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 2.4; rr(c, -46, -20, 92, 40, 7); c.stroke();
  c.fillStyle = '#fff3d6'; c.font = 'bold 17px Georgia'; c.textAlign = 'center';
  c.fillText(v.has('sign') ? 'CLOSED' : 'NOODLES', 0, 1);
  c.font = 'bold 10px Georgia'; c.fillStyle = '#ffd166';
  c.fillText(v.has('sign') ? 'see you tomorrow' : 'hot · fresh · open', 0, 15);
  c.restore();
  // parasol (difference: colour)
  line(c, 500, 398, 500, 330, '#5a3a22', 4);
  const umb = v.has('umbrella') ? '#2ec4b6' : '#ff5d8f';
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? umb : '#fdf3d8';
    const a1 = Math.PI + i * Math.PI / 6, a2 = Math.PI + (i + 1) * Math.PI / 6;
    poly(c, [[500, 330], [500 + Math.cos(a1) * 52, 330 + Math.sin(a1) * 30],
      [500 + Math.cos(a2) * 52, 330 + Math.sin(a2) * 30]], c.fillStyle);
  }
  circ(c, 500, 326, 4, '#ffd166');
  // balloon seller (difference: one balloon gone)
  const balloons = [[96, 322, '#ff5d5d'], [76, 336, '#4ecdc4'], [116, 336, '#ffd166'],
    [86, 310, '#f15bb5'], [108, 312, '#8ac926']];
  balloons.forEach(([x, y, col], i) => {
    if (v.has('balloons') && i === 3) return;
    line(c, 96, 392, x, y + 16, 'rgba(255,255,255,0.75)', 1.2);
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 13, 16, 0, 0, 7); c.fill();
    circ(c, x - 4, y - 6, 3.6, 'rgba(255,255,255,0.65)');
  });
  person(c, 96, 404, 1, '#3a86ff', '#f2c49b', '#ffd166');
  // crowd
  const folks = [[160, 428, '#e4572e', '#c68642', null], [228, 438, '#2a9d8f', '#f2c49b', '#264653'],
    [318, 430, '#9b5de5', '#8d5524', null], [382, 440, '#ff8fab', '#f2c49b', '#c0392b'],
    [452, 432, '#4361ee', '#c68642', null], [536, 438, '#f77f00', '#f2c49b', '#2a9d8f'],
    [52, 440, '#6a4c93', '#8d5524', null], [566, 416, '#1982c4', '#f2c49b', null]];
  for (const [x, y, coat, skin, hat] of folks) person(c, x, y, 0.92 + rand() * 0.14, coat, skin, hat);
  // crates, barrels, a dog
  for (const [x, y] of [[24, 428], [44, 428], [34, 410], [556, 452]]) {
    c.fillStyle = '#a9713f'; c.fillRect(x, y, 20, 18);
    c.strokeStyle = '#7c4f27'; c.lineWidth = 2; c.strokeRect(x, y, 20, 18);
    line(c, x, y, x + 20, y + 18, '#7c4f27', 1.6); line(c, x + 20, y, x, y + 18, '#7c4f27', 1.6);
  }
  c.fillStyle = '#7c4f27'; c.beginPath(); c.ellipse(262, 448, 11, 14, 0, 0, 7); c.fill();
  c.strokeStyle = '#4a2f16'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(262, 448, 11, 14, 0, 0, 7); c.stroke();
  c.fillStyle = '#3b2d4d';
  c.beginPath(); c.ellipse(410, 456, 14, 7, 0, 0, 7); c.fill();
  circ(c, 423, 450, 6, '#3b2d4d');
  poly(c, [[419, 446], [421, 438], [425, 445]], '#3b2d4d');
  line(c, 397, 452, 390, 442, '#3b2d4d', 3.4);
}

function boat(c, x, y, s, hull, v, big) {
  line(c, x, y - 74 * s, x, y, '#4a2f16', 3.4 * s);
  // sail (difference on the big boat: stripe present/absent)
  poly(c, [[x + 3 * s, y - 72 * s], [x + 3 * s, y - 8 * s], [x + 52 * s, y - 8 * s]], '#fdf3d8');
  if (!(big && v.has('sail'))) {
    c.save(); c.beginPath();
    c.moveTo(x + 3 * s, y - 72 * s); c.lineTo(x + 3 * s, y - 8 * s); c.lineTo(x + 52 * s, y - 8 * s);
    c.closePath(); c.clip();
    c.fillStyle = '#e4572e'; c.fillRect(x, y - 44 * s, 56 * s, 13 * s);
    c.fillStyle = '#2a9d8f'; c.fillRect(x, y - 24 * s, 56 * s, 9 * s);
    c.restore();
  }
  poly(c, [[x - 3 * s, y - 66 * s], [x - 3 * s, y - 8 * s], [x - 34 * s, y - 8 * s]], '#f6d8a8');
  poly(c, [[x, y - 78 * s], [x + 20 * s, y - 72 * s], [x, y - 66 * s]], '#ff5d5d');
  poly(c, [[x - 46 * s, y], [x + 58 * s, y], [x + 42 * s, y + 20 * s], [x - 30 * s, y + 20 * s]], hull);
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = `bold ${Math.round(10 * s)}px Georgia`;
  c.textAlign = 'center'; if (big) c.fillText('SS LANTERN', x + 6 * s, y + 14 * s);
  circ(c, x - 18 * s, y + 9 * s, 3.4 * s, '#ffd166');
  circ(c, x + 28 * s, y + 9 * s, 3.4 * s, '#ffd166');
}

function paintWater(c, v, rand) {
  const g = c.createLinearGradient(0, 462, 0, PANEL_H);
  g.addColorStop(0, '#27407c'); g.addColorStop(1, '#14264f');
  c.fillStyle = g; c.fillRect(0, 462, PANEL_W, PANEL_H - 462);
  c.fillStyle = '#3d2b52'; c.fillRect(0, 456, PANEL_W, 8); // quay edge
  for (let i = 0; i < 26; i++) circ(c, 12 + i * 23, 460, 2.2, '#ffd166');
  // reflections: wobbly light columns
  for (let i = 0; i < 90; i++) {
    const x = rand() * PANEL_W, y = 470 + rand() * 82, w = 8 + rand() * 30;
    c.fillStyle = ['rgba(255,180,90,0.35)', 'rgba(255,120,140,0.28)', 'rgba(120,200,255,0.30)',
      'rgba(255,230,170,0.4)'][i % 4];
    c.fillRect(x, y, w, 2.4);
  }
  boat(c, 150, 500, 0.72, '#6c3483', v, false);
  boat(c, 452, 486, 1.06, '#c0392b', v, true);
  boat(c, 300, 522, 0.55, '#1d7874', v, false);
  // buoys + splashes
  for (const [x, y] of [[64, 528], [548, 536], [382, 546]]) {
    circ(c, x, y, 8, '#ff5d5d'); c.fillStyle = '#fdf3d8'; c.fillRect(x - 8, y - 2.4, 16, 4.8);
    c.strokeStyle = 'rgba(180,220,255,0.6)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(x, y + 8, 16, 4, 0, 0, 7); c.stroke();
  }
}

export function paintScene(c, variantIds) {
  const v = new Set(variantIds);
  const rand = rng(20261215); // same seed both panels: only variants differ
  c.clearRect(0, 0, PANEL_W, PANEL_H);
  paintSky(c, v, rand);
  paintLighthouse(c, v);
  paintTown(c, v, rand);
  paintMarket(c, v, rand);
  paintWater(c, v, rand);
  // soft vignette frame inside the panel
  c.strokeStyle = 'rgba(20,12,40,0.55)'; c.lineWidth = 3;
  c.strokeRect(1.5, 1.5, PANEL_W - 3, PANEL_H - 3);
}

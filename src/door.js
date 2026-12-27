/* نقوش الباب النجدي والسدو والجص، تُرسم بالكود وتُستعمل في المشهد وفي أبواب المواقع معًا */
const rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const INK = '#1a0d07', RED = '#a32c20', GOLD = '#d79b36', BONE = '#ead9b8', GREEN = '#2c6a58';
const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tri = (g, x, y, w, h, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w / 2, y + h); g.fill(); };
const dia = (g, x, y, w, h, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x, y + h); g.lineTo(x - w, y); g.fill(); };

function rosette(g, x, y, r, a, b) {
  g.fillStyle = INK; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = a; g.beginPath(); g.arc(x, y, r * .93, 0, 7); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(x, y, r * .80, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { g.save(); g.translate(x, y); g.rotate(i * Math.PI / 6); g.fillStyle = i % 2 ? b : BONE; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .21, -r * .40, 0, -r * .76); g.quadraticCurveTo(-r * .21, -r * .40, 0, 0); g.fill(); g.restore(); }
  g.fillStyle = INK; g.beginPath(); g.arc(x, y, r * .15, 0, 7); g.fill(); g.fillStyle = GOLD; g.beginPath(); g.arc(x, y, r * .09, 0, 7); g.fill();
}

/* مصراع واحد: ألواح أثل، وعوارض مسمّرة، ونقوش بينها */
export function leaf() {
  const W = 512, H = 1800, [c, g] = make(W, H);
  for (let i = 0; i < 4; i++) { const l = 27 + rnd(i) * 8; g.fillStyle = `hsl(${20 + rnd(i + 9) * 5} 48% ${l}%)`; g.fillRect(i * W / 4, 0, W / 4, H); }
  for (let i = 0; i < 1500; i++) { const x = rnd(i) * W, y = rnd(i + .3) * H, l = 60 + rnd(i + .7) * 340; g.strokeStyle = i % 3 ? `rgba(20,8,3,${.05 + rnd(i + .1) * .16})` : `rgba(255,190,130,${rnd(i + .2) * .10})`; g.lineWidth = 1 + rnd(i + .5) * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(i + .4) * 8 - 4, y + l / 2, x, y + l); g.stroke(); }
  g.fillStyle = INK; for (let i = 1; i < 4; i++) g.fillRect(i * W / 4 - 3, 0, 6, H);
  const bars = 6, bh = 78, gap = (H - bh) / (bars - 1);
  for (let i = 0; i < bars - 1; i++) {
    const y0 = i * gap + bh, h = gap - bh, cy = y0 + h / 2;
    if (i % 2 === 0) {
      rosette(g, W / 2, cy, 112, i === 2 ? GOLD : RED, i === 2 ? RED : GREEN);
      for (const [x, y] of [[62, y0 + 48], [W - 62, y0 + 48], [62, y0 + h - 48], [W - 62, y0 + h - 48]]) { dia(g, x, y, 36, 36, INK); dia(g, x, y, 25, 25, GOLD); dia(g, x, y, 11, 11, RED); }
    } else {
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = W / 8 + k * W / 4, y = y0 + h * (r + .5) / 3; dia(g, x, y, 60, h / 6.4, INK); dia(g, x, y, 47, h / 8.4, (r + k) % 2 ? RED : BONE); dia(g, x, y, 22, h / 17, (r + k) % 2 ? GOLD : GREEN); }
    }
  }
  for (let i = 0; i < bars; i++) {
    const y = i * gap; g.fillStyle = INK; g.fillRect(0, y - 6, W, bh + 12); g.fillStyle = '#7d4b2a'; g.fillRect(0, y, W, bh);
    const s = g.createLinearGradient(0, y, 0, y + bh); s.addColorStop(0, '#ffd9a840'); s.addColorStop(.3, '#0000'); s.addColorStop(1, '#0008'); g.fillStyle = s; g.fillRect(0, y, W, bh);
    for (let k = 0; k < 16; k++) { tri(g, k * 32, y + 6, 32, 20, k % 2 ? GOLD : INK); g.save(); g.translate(0, 2 * y + bh); g.scale(1, -1); tri(g, k * 32, y + 6, 32, 20, k % 2 ? INK : RED); g.restore(); }
    for (let k = 0; k < 4; k++) { const x = W / 8 + k * W / 4; g.fillStyle = '#0c0705'; g.beginPath(); g.arc(x + 2, y + bh / 2 + 3, 15, 0, 7); g.fill(); g.fillStyle = '#6d5a4c'; g.beginPath(); g.arc(x, y + bh / 2, 13, 0, 7); g.fill(); g.fillStyle = '#d8c1a6'; g.beginPath(); g.arc(x - 4, y + bh / 2 - 4, 4, 0, 7); g.fill(); }
  }
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(0, 0, W, H);
  return c;
}

/* الجص المحفور حول الباب: وحدة تتكرّر */
export function plaster() {
  const [c, g] = make(256, 256); g.fillStyle = '#d8c8ac'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? '255,246,226' : '90,66,44'},${rnd(i + .6) * .12})`; g.fillRect(rnd(i + .1) * 256, rnd(i + .2) * 256, 3 + rnd(i + .3) * 9, 2 + rnd(i + .4) * 5); }
  const D = '#5e432e'; g.fillStyle = D; g.fillRect(0, 0, 256, 7); g.fillRect(0, 249, 256, 7); g.fillRect(0, 0, 7, 256); g.fillRect(249, 0, 7, 256);
  dia(g, 128, 128, 104, 104, D); dia(g, 128, 128, 90, 90, '#e2d4ba'); 
  for (let i = 0; i < 8; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 4); g.fillStyle = D; g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(15, -34, 0, -60); g.quadraticCurveTo(-15, -34, 0, -8); g.fill(); g.restore(); }
  for (const [x, y, a] of [[0, 0, 0], [256, 0, 1], [256, 256, 2], [0, 256, 3]]) { g.save(); g.translate(x, y); g.rotate(a * Math.PI / 2); g.fillStyle = D; g.beginPath(); g.moveTo(20, 20); g.lineTo(84, 20); g.lineTo(20, 84); g.fill(); g.restore(); }
  return c;
}

/* بساط سدو يمتد من الباب */
export function sadu() {
  const W = 512, H = 2048, [c, g] = make(W, H); g.fillStyle = '#8c1c1f'; g.fillRect(0, 0, W, H);
  const L = 128; for (let r = 0; r * L < H; r++) { const y = r * L, k = r % 4;
    if (k === 0) for (let i = 0; i < 8; i++) { dia(g, 32 + i * 64, y + 64, 32, 58, '#150a0a'); dia(g, 32 + i * 64, y + 64, 21, 38, BONE); dia(g, 32 + i * 64, y + 64, 10, 18, '#8c1c1f'); }
    if (k === 1 || k === 3) { g.fillStyle = '#150a0a'; g.fillRect(0, y + 14, W, 100); g.fillStyle = k === 1 ? GOLD : BONE; g.fillRect(0, y + 22, W, 5); g.fillRect(0, y + 101, W, 5); for (let i = 0; i < 16; i++) { tri(g, i * 32, y + 36, 32, 26, BONE); tri(g, i * 32, y + 92, 32, -26, '#c23a2c'); } }
    if (k === 2) for (let i = 0; i < 4; i++) { dia(g, 64 + i * 128, y + 64, 62, 60, '#150a0a'); dia(g, 64 + i * 128, y + 64, 48, 46, GOLD); dia(g, 64 + i * 128, y + 64, 33, 32, '#8c1c1f'); dia(g, 64 + i * 128, y + 64, 14, 14, BONE); }
  }
  for (const x of [0, W - 58]) { g.fillStyle = '#150a0a'; g.fillRect(x, 0, 58, H); for (let i = 0; i < H / 32; i++) dia(g, x + 29, i * 32 + 16, 17, 14, i % 2 ? BONE : '#c23a2c'); }
  g.globalAlpha = .22; g.fillStyle = '#000'; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.6); g.globalAlpha = 1;
  return c;
}

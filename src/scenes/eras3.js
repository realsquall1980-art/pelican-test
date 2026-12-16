// 15–20：装饰艺术、抽象表现主义、波普艺术、像素艺术、故障艺术、AI 时代
import { W, H, TAU, clamp, lerp, smooth, sstep, fract, hash, rng, DEG, easeOut, easeInOutCubic, rgba, hexRGB } from '../config.js';
import { poly, rrect, circ, seg, text, spacedText, grainOverlay, vignette, FONTS } from '../kit.js';
import { poseAt, drawRider, RIG, R } from '../rig.js';
import { vtext, softBlob, meander, seal, halftone, sunburst } from './util.js';

const GY = 892;

// ———————————————————— 15 装饰艺术 Art Deco ————————————————————
export function era15(ctx, u, t) {
  ctx.fillStyle = '#0e0c09'; ctx.fillRect(0, 0, W, H);
  const gold = '#c9a227', gold2 = '#e8cd7a';

  // 顶部放射线
  const g = ctx.createRadialGradient(960, -40, 40, 960, -40, 900);
  g.addColorStop(0, 'rgba(232,205,122,.35)'); g.addColorStop(1, 'rgba(232,205,122,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 900);
  sunburst(ctx, 960, -60, 140, 1250, 40, 'rgba(201,162,39,.55)', 3, 0, Math.PI);

  // 同心弧
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = `rgba(201,162,39,${0.5 - i * 0.07})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(960, 760, 300 + i * 56, Math.PI, 0); ctx.stroke();
  }

  // 两侧摩天楼（对称阶梯剪影）
  const tower = (dir) => {
    ctx.save(); ctx.translate(dir < 0 ? 0 : W, 0); ctx.scale(dir, 1);
    ctx.fillStyle = '#0e0c09'; ctx.strokeStyle = gold; ctx.lineWidth = 3;
    const steps = [[0, 1080, 170, 300], [20, 780, 130, 300], [50, 600, 80, 200], [68, 470, 44, 140]];
    for (const [x, y, w, h] of steps) { ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); }
    ctx.beginPath(); ctx.moveTo(90, 470); ctx.lineTo(90, 380); ctx.stroke();
    // 竖线窗
    ctx.strokeStyle = 'rgba(201,162,39,.5)'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(30 + i * 30, 800); ctx.lineTo(30 + i * 30, 1080); ctx.stroke(); }
    ctx.restore();
  };
  tower(-1); tower(1);

  // 上下饰带（V 形人字纹）
  for (const y of [0, H - 46]) {
    ctx.fillStyle = '#0e0c09'; ctx.fillRect(0, y, W, 46);
    ctx.strokeStyle = gold; ctx.lineWidth = 2.5;
    for (let i = -1; i < 40; i++) {
      ctx.beginPath(); ctx.moveTo(i * 52, y + 44); ctx.lineTo(i * 52 + 26, y + 4); ctx.lineTo(i * 52 + 52, y + 44); ctx.stroke();
    }
  }

  // 鹈鹕（金线黑底）
  const P = poseAt(t, 0);
  drawRider(ctx, 960, GY, 0.95, P, {
    color: { tire: '#e8cd7a', rim: gold, frame: gold, frameDark: '#8a6e1a', saddle: gold, chain: gold, crank: gold2, basket: gold, basketDark: '#8a6e1a', body: '#0e0c09', bodyShade: '#0e0c09', outline: '#d9b23a', beak: '#0e0c09', beakTop: gold, pouch: gold, pouchShade: '#8a6e1a', eye: '#e8cd7a', cap: '#0e0c09', capDark: gold, scarf: gold, scarfLight: gold2, leg: gold, legDark: '#8a6e1a', foot: gold },
    lw: 5, featherColor: 'rgba(201,162,39,.55)',
  });

  // 字体装饰
  spacedText(ctx, 'PELICAN', 960, 236, { size: 54, spacing: 26, font: 'serif', weight: 700, color: '#e8cd7a', align: 'center' });
  ctx.strokeStyle = 'rgba(201,162,39,.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(660, 262); ctx.lineTo(1260, 262); ctx.stroke();

  grainOverlay(ctx, W, H, 35, 0.07, 'overlay');
  vignette(ctx, W, H, 0.42, '0,0,0');
}

// ———————————————————— 16 抽象表现主义 ————————————————————
export function era16(ctx, u, t) {
  ctx.fillStyle = '#e6dcc6'; ctx.fillRect(0, 0, W, H);
  // 画布布纹
  const rg = rng(1616);
  ctx.strokeStyle = 'rgba(120,100,70,.10)'; ctx.lineWidth = 1;
  for (let i = 0; i < 80; i++) { const y = rg() * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  const cols = ['#17161a', '#f4efe0', '#c0392b', '#e8b32a', '#2e6fa3', '#2f7d5a', '#d36a8a'];
  const r = rng(444);

  // 大笔触
  for (let i = 0; i < 13; i++) {
    const x1 = r() * W, y1 = r() * H, x2 = x1 + (r() - 0.5) * 900, y2 = y1 + (r() - 0.5) * 520;
    const cx1 = x1 + (r() - 0.5) * 400, cy1 = y1 + (r() - 0.5) * 400;
    const wd = 16 + r() * 46;
    ctx.strokeStyle = cols[Math.floor(r() * cols.length)];
    ctx.globalAlpha = 0.88; ctx.lineWidth = wd; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx1, cy1, x2, y2); ctx.stroke();
    ctx.globalAlpha = 1;
    // 滴流
    if (r() < 0.6) {
      ctx.strokeStyle = ctx.strokeStyle; ctx.lineWidth = 4 + r() * 5;
      const dy = 80 + r() * 220;
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 + (r() - 0.5) * 10, y2 + dy); ctx.stroke();
      ctx.beginPath(); ctx.arc(x2, y2 + dy, 5 + r() * 5, 0, TAU); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
    }
  }
  // 飞溅
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = cols[Math.floor(r() * cols.length)];
    ctx.globalAlpha = 0.5 + r() * 0.4;
    ctx.beginPath(); ctx.arc(r() * W, r() * H, 1.5 + r() * 6, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 骑手（粗黑线速写）
  const P = poseAt(t, 0);
  drawRider(ctx, 960, GY, 0.95, P, {
    color: { tire: '#17161a', rim: '#17161a', frame: '#17161a', frameDark: '#17161a', saddle: '#17161a', chain: '#17161a', crank: '#17161a', basket: '#17161a', basketDark: '#17161a', body: '#e6dcc6', bodyShade: '#e6dcc6', outline: '#17161a', beak: '#c0392b', beakTop: '#c0392b', pouch: '#e8b32a', pouchShade: '#e8b32a', eye: '#17161a', cap: '#2e6fa3', capDark: '#2e6fa3', scarf: '#c0392b', scarfLight: '#c0392b', leg: '#17161a', legDark: '#17161a', foot: '#17161a' },
    lw: 9, featherColor: 'rgba(23,22,26,.35)',
  });
  // 车轮滴下的颜料
  ctx.strokeStyle = '#17161a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const dx of [-238, 238]) {
    ctx.beginPath(); ctx.moveTo(960 + dx, GY + 2); ctx.lineTo(960 + dx + 2, GY + 40 + 18 * Math.abs(Math.sin(t * 2 + dx))); ctx.stroke();
  }

  grainOverlay(ctx, W, H, 36, 0.06, 'multiply');
  vignette(ctx, W, H, 0.2, '60,50,30');
}

// ———————————————————— 17 波普艺术 ————————————————————
export function era17(ctx, u, t) {
  const schemes = [
    { bg: '#ff2e88', ink: '#141414', body: '#fff4d6', beak: '#ffd400', cap: '#00c2e0', frame: '#141414', dot: '#141414' },
    { bg: '#ffd400', ink: '#141414', body: '#ff2e88', beak: '#00c2e0', cap: '#141414', frame: '#141414', dot: '#ff2e88' },
    { bg: '#00c2e0', ink: '#141414', body: '#ffd400', beak: '#ff2e88', cap: '#141414', frame: '#141414', dot: '#141414' },
    { bg: '#f4efe0', ink: '#141414', body: '#00c2e0', beak: '#ff2e88', cap: '#141414', frame: '#141414', dot: '#00c2e0' },
  ];
  const pw = 960, ph = 540;
  for (let k = 0; k < 4; k++) {
    const col = k % 2, row = Math.floor(k / 2);
    const x0 = col * pw, y0 = row * ph;
    const s = schemes[k];
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, pw, ph); ctx.clip();
    ctx.fillStyle = s.bg; ctx.fillRect(x0, y0, pw, ph);
    // 网点
    halftone(ctx, x0, y0, pw, ph, 18, 5.5, s.dot);
    // 骑手
    const P = poseAt(t, 0);
    ctx.save(); ctx.translate(x0 + pw / 2, y0 + ph / 2); ctx.scale(0.66, 0.66);
    drawRider(ctx, 0, 196, 0.95, P, {
      color: { tire: s.ink, rim: s.ink, frame: s.frame, frameDark: s.ink, saddle: s.ink, chain: s.ink, crank: s.ink, basket: s.beak, basketDark: s.ink, body: s.body, bodyShade: s.body, outline: s.ink, beak: s.beak, beakTop: s.beak, pouch: s.beak, pouchShade: s.beak, eye: s.ink, cap: s.cap, capDark: s.cap, scarf: s.ink, scarfLight: s.ink, leg: s.beak, legDark: s.beak, foot: s.beak },
      lw: 8,
    });
    ctx.restore();
    ctx.restore();
  }
  // 分割线
  ctx.strokeStyle = '#141414'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(pw, 0); ctx.lineTo(pw, H); ctx.moveTo(0, ph); ctx.lineTo(W, ph); ctx.stroke();
  ctx.strokeRect(0, 0, W, H);

  // 漫画爆炸框
  const bx = 1560, by = 220 + Math.sin(t * 3) * 6;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.16);
  ctx.fillStyle = '#ffd400'; ctx.strokeStyle = '#141414'; ctx.lineWidth = 6;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU; const rad = i % 2 ? 150 : 92;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad * 0.72;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#141414'; ctx.font = `900 54px ${FONTS.sans}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('PELICAN!', 0, 2);
  ctx.restore();

  grainOverlay(ctx, W, H, 37, 0.05, 'overlay');
}

// ———————————————————— 18 像素艺术 ————————————————————
let _pix = null;
export function era18(ctx, u, t) {
  const SC = 6; // 320×180 → 1920×1080
  if (!_pix) { _pix = document.createElement('canvas'); _pix.width = 1920 / SC; _pix.height = 1080 / SC; }
  const g = _pix.getContext('2d');
  const PW = 320, PH = 180;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, PW, PH);
  g.save(); g.scale(PW / 1920, PH / 1080);

  // 天空
  g.fillStyle = '#2e7bd6'; g.fillRect(0, 0, 1920, 1080);
  // 云（块状）
  const cloud = (x, y, s) => { g.fillStyle = '#ffffff'; for (const [dx, dy, w2, h2] of [[0, 0, 150, 46], [46, -30, 90, 46], [-30, 20, 60, 34], [120, 20, 70, 34]]) g.fillRect(x + dx * s, y + dy * s, w2 * s, h2 * s); };
  cloud(320 - (u * 60) % 400, 150, 1.6); cloud(1180 - (u * 52) % 500, 260, 1.3); cloud(1600, 120, 1.0);

  // 山丘
  g.fillStyle = '#2e9b4a';
  g.beginPath(); g.moveTo(0, 780); g.quadraticCurveTo(300, 640, 700, 780); g.quadraticCurveTo(1200, 880, 1600, 760); g.lineTo(1920, 780); g.lineTo(1920, 900); g.lineTo(0, 900); g.closePath(); g.fill();
  g.fillStyle = '#59d36a';
  g.beginPath(); g.moveTo(0, 800); g.quadraticCurveTo(500, 720, 960, 800); g.quadraticCurveTo(1400, 860, 1920, 800); g.lineTo(1920, 900); g.lineTo(0, 900); g.closePath(); g.fill();

  // 地面
  g.fillStyle = '#59d36a'; g.fillRect(0, 860, 1920, 220);
  g.fillStyle = '#2e9b4a'; g.fillRect(0, 860, 1920, 16);
  g.fillStyle = '#145a2e';
  for (let i = 0; i < 32; i++) g.fillRect(i * 60 + 8, 930, 34, 16);
  // 坑洞
  g.fillStyle = '#0b1030'; g.fillRect(1180, 880, 200, 200);

  // 砖块
  g.fillStyle = '#c9853a'; g.fillRect(160, 640, 64, 64); g.fillStyle = '#f5b83a'; g.fillRect(176, 656, 32, 32);
  g.fillStyle = '#c9853a'; g.fillRect(700, 520, 64, 64); g.fillStyle = '#f5b83a'; g.fillRect(716, 536, 32, 32);
  // 金币
  const cy = 700 + Math.sin(t * 3) * 14;
  g.fillStyle = '#f8e26a'; g.fillRect(1320, cy, 30, 30);
  g.fillStyle = '#f5b83a'; g.fillRect(1326, cy + 6, 18, 18);
  g.fillStyle = '#f8e26a'; g.fillRect(1332, cy + 12, 6, 6);

  // 骑手：起跳（跳过坑洞）
  const jump = (u > 2.1 && u < 3.3) ? Math.sin(Math.PI * (u - 2.1) / 1.2) : 0;
  const P = poseAt(t, 0);
  g.save(); g.translate(0, -jump * 170);
  drawRider(g, 960, GY, 0.95, P, {
    color: { tire: '#141414', rim: '#ffffff', frame: '#e85c3c', frameDark: '#a83a22', saddle: '#141414', chain: '#141414', crank: '#ffffff', basket: '#f5b83a', basketDark: '#a86a1a', body: '#ffffff', bodyShade: '#c8d6e8', outline: '#141414', beak: '#f5b83a', beakTop: '#e89a2a', pouch: '#f8e26a', pouchShade: '#c8932a', eye: '#141414', cap: '#e85c3c', capDark: '#a83a22', scarf: '#ff9bd2', scarfLight: '#ffd0ea', leg: '#e89a2a', legDark: '#a86a1a', foot: '#e89a2a' },
    lw: 4.5,
  });
  g.restore();

  // 金币被吃 → 1UP
  if (u > 2.5) {
    const k = clamp((u - 2.5) / 0.3);
    g.fillStyle = '#f8e26a'; g.font = `700 60px "Courier New", monospace`; g.textAlign = 'left';
    g.fillText('1UP', 1320, 600 - k * 40);
    g.fillStyle = '#ffffff'; g.font = `700 30px "Courier New", monospace`;
    g.fillText('+100', 1320, 640 - k * 40);
  }

  // HUD
  g.fillStyle = '#ffffff'; g.font = `700 34px "Courier New", monospace`; g.textAlign = 'left';
  g.fillText('SCORE 001337', 60, 60);
  g.fillText('WORLD 1-1', 1280, 60);
  g.textAlign = 'right'; g.fillText('TIME 137', 1860, 60);
  g.textAlign = 'left'; g.fillStyle = '#ffd400'; g.font = `700 30px "Courier New", monospace`;
  g.fillText('PELICAN ★ TEST', 60, 106);

  g.restore();

  // 硬边像素化
  const img = g.getImageData(0, 0, PW, PH);
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] > 110 ? 255 : 0;
  g.putImageData(img, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(_pix, 0, 0, W, H);
  ctx.restore();
  // 扫描线
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1.5);
}

// ———————————————————— 19 故障艺术 ————————————————————
export function era19(ctx, u, t) {
  // 底色：深夜蓝黑 + 网格
  ctx.fillStyle = '#07080f'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,220,255,.08)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  // 霓虹骑手
  const P = poseAt(t, 0);
  const glowOn = 0.9 + 0.1 * Math.sin(t * 8);
  ctx.save();
  ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 30 * glowOn;
  drawRider(ctx, 960, GY, 0.95, P, {
    color: { tire: '#00e5ff', rim: '#00e5ff', frame: '#ff2bd6', frameDark: '#ff2bd6', saddle: '#00e5ff', chain: '#00e5ff', crank: '#00e5ff', basket: '#ff2bd6', basketDark: '#ff2bd6', body: '#07080f', bodyShade: '#07080f', outline: '#00e5ff', beak: '#ff2bd6', beakTop: '#ff2bd6', pouch: '#ff2bd6', pouchShade: '#a01a8a', eye: '#ffffff', cap: '#00e5ff', capDark: '#00e5ff', scarf: '#ff2bd6', scarfLight: '#ff8de8', leg: '#00e5ff', legDark: '#00a8bb', foot: '#00e5ff' },
    lw: 5, featherColor: 'rgba(0,229,255,.4)',
  });
  ctx.restore();

  // 故障：横向切片错位（从画布自身取样）
  const r = rng(Math.floor(t * 12) + 7);
  const cv = ctx.canvas;
  const slices = 14;
  for (let i = 0; i < slices; i++) {
    const y = Math.floor(r() * H), sh = 6 + Math.floor(r() * 46);
    const dx = Math.round((r() - 0.5) * 220);
    ctx.drawImage(cv, 0, y, W, sh, dx, y, W, sh);
  }
  // 色散条
  for (let i = 0; i < 8; i++) {
    const y = Math.floor(r() * H), sh = 2 + Math.floor(r() * 6);
    ctx.fillStyle = i % 2 ? 'rgba(255,0,180,.35)' : 'rgba(0,230,255,.35)';
    ctx.fillRect(0, y, W, sh);
  }
  // 错误块
  ctx.fillStyle = 'rgba(255,43,214,.8)'; ctx.fillRect(1310, 220, 240, 26);
  ctx.fillStyle = '#07080f'; ctx.font = `700 22px ${FONTS.mono}`; ctx.fillText('ERR 0x0P3L1C4N', 1322, 240);

  // 扫描线
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.4);

  // 加载条
  const pct = 62 + Math.floor(Math.abs(Math.sin(t * 1.7)) * 30);
  ctx.fillStyle = 'rgba(0,229,255,.85)'; ctx.font = `700 30px ${FONTS.mono}`;
  ctx.fillText(`PELICAN.EXE  LOADING ${pct}%`, 90, 1010);
  ctx.strokeStyle = 'rgba(0,229,255,.6)'; ctx.lineWidth = 3; ctx.strokeRect(90, 1030, 520, 22);
  ctx.fillStyle = 'rgba(0,229,255,.85)'; ctx.fillRect(93, 1033, 514 * pct / 100, 16);

  grainOverlay(ctx, W, H, 39, 0.12, 'overlay');
  vignette(ctx, W, H, 0.5, '0,0,10');
}

// ———————————————————— 20 AI 时代 ————————————————————
export function era20(ctx, u, t) {
  ctx.fillStyle = '#f4efe0'; ctx.fillRect(0, 0, W, H);
  // 点阵
  ctx.fillStyle = 'rgba(30,25,15,.13)';
  for (let x = 40; x < W; x += 48) for (let y = 40; y < H; y += 48) ctx.fillRect(x, y, 3, 3);

  // 顶部提示词条
  const px = 250, py = 70, pw = W - 500, ph = 88;
  ctx.fillStyle = '#17150f'; rrect(ctx, px, py, pw, ph, 44); ctx.fill();
  const prompt = 'prompt: 一只鹈鹕骑着自行车，艺术通史风格，超清，杰作，4K';
  const nShow = Math.floor(clamp((u - 0.15) / 1.5) * [...prompt].length);
  const shown = [...prompt].slice(0, nShow).join('');
  ctx.fillStyle = '#8ef0b0'; ctx.font = `700 34px ${FONTS.mono}`; ctx.textBaseline = 'middle';
  ctx.fillText(shown + ((Math.floor(t * 3) % 2) ? '▌' : ''), px + 44, py + ph / 2 + 2);

  // 主生成卡
  const cx = 960, cy = 470;
  const cardW = 800, cardH = 540;
  ctx.save();
  ctx.fillStyle = 'rgba(40,30,15,.16)'; rrect(ctx, cx - cardW / 2 + 10, cy - cardH / 2 + 12, cardW, cardH, 26); ctx.fill();
  const cg = ctx.createLinearGradient(cx - cardW / 2, cy - cardH / 2, cx + cardW / 2, cy + cardH / 2);
  cg.addColorStop(0, '#dfe8ff'); cg.addColorStop(0.5, '#ffe6f0'); cg.addColorStop(1, '#fff3c9');
  ctx.fillStyle = cg; rrect(ctx, cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(30,25,15,.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();

  // 卡内：骑手（干净现代矢量）
  const P = poseAt(t, 0);
  ctx.save();
  ctx.beginPath(); rrect(ctx, cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26); ctx.clip();
  const rg2 = ctx.createRadialGradient(cx, cy, 30, cx, cy, 420);
  rg2.addColorStop(0, 'rgba(255,255,255,.7)'); rg2.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rg2; ctx.fillRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH);
  drawRider(ctx, cx, cy + 252, 0.60, P, {
    color: { tire: '#21202a', rim: '#9aa2b8', frame: '#5b6cff', frameDark: '#3a48b8', saddle: '#21202a', chain: '#21202a', crank: '#9aa2b8', basket: '#ffb84d', basketDark: '#c98422', body: '#ffffff', bodyShade: '#e6e8f4', outline: '#21202a', beak: '#ff9f43', beakTop: '#ff8a20', pouch: '#ffb860', pouchShade: '#e08a2a', eye: '#21202a', cap: '#5b6cff', capDark: '#3a48b8', scarf: '#ff5fa2', scarfLight: '#ff9bc6', leg: '#ff8a20', legDark: '#c96a12', foot: '#ff8a20' },
    lw: 4.5,
  });
  // 生成中的噪点（衰减）
  const noise = 1 - clamp((u - 0.6) / 2.4);
  if (noise > 0) {
    const rr = rng(2020);
    ctx.globalAlpha = noise * 0.5;
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = ['#21202a', '#ffffff', '#5b6cff', '#ffb84d', '#ff5fa2'][i % 5];
      ctx.fillRect(cx - cardW / 2 + rr() * cardW, cy - cardH / 2 + rr() * cardH, 6 + rr() * 18, 6 + rr() * 18);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // 卡片角标
  ctx.fillStyle = '#17150f'; rrect(ctx, cx - cardW / 2 + 22, cy - cardH / 2 + 22, 176, 44, 22); ctx.fill();
  ctx.fillStyle = '#8ef0b0'; ctx.font = `700 22px ${FONTS.mono}`; ctx.textBaseline = 'middle';
  ctx.fillText(u < 4.0 ? '生成中…' : '完成 ✓', cx - cardW / 2 + 42, cy - cardH / 2 + 46);

  // 进度条
  const prog = clamp((u - 0.4) / 3.6);
  ctx.fillStyle = 'rgba(30,25,15,.16)'; rrect(ctx, 560, 760, 800, 14, 7); ctx.fill();
  ctx.fillStyle = '#2a9d8f'; rrect(ctx, 560, 760, 800 * prog, 14, 7); ctx.fill();
  ctx.fillStyle = 'rgba(30,22,12,.55)'; ctx.font = `500 22px ${FONTS.mono}`; ctx.textBaseline = 'alphabetic';
  ctx.fillText(`step ${Math.round(prog * 50)}/50 · seed 2024 · cfg 7.5`, 560, 806);
  ctx.textAlign = 'right'; ctx.fillText(`${Math.round(prog * 100)}%`, 1360, 806); ctx.textAlign = 'left';

  // 右侧候选缩略
  for (let i = 0; i < 4; i++) {
    const tx = 1560, ty = 240 + i * 138;
    ctx.fillStyle = 'rgba(23,21,15,.08)'; rrect(ctx, tx, ty, 240, 122, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(23,21,15,.35)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.beginPath(); rrect(ctx, tx, ty, 240, 122, 12); ctx.clip();
    ctx.fillStyle = ['#ffd9ec', '#d9e7ff', '#fff0c2', '#d9ffe7'][i]; ctx.fillRect(tx, ty, 240, 122);
    drawRider(ctx, tx + 120, ty + 114, 0.145, poseAt(t, i * 0.4), {
      color: { tire: '#21202a', rim: '#9aa2b8', frame: ['#ff5fa2', '#5b6cff', '#ff9f43', '#2a9d8f'][i], frameDark: '#333', saddle: '#21202a', chain: '#21202a', crank: '#9aa2b8', basket: '#ffb84d', basketDark: '#c98422', body: '#ffffff', bodyShade: '#e6e8f4', outline: '#21202a', beak: '#ff9f43', beakTop: '#ff8a20', pouch: '#ffb860', pouchShade: '#e08a2a', eye: '#21202a', cap: ['#ff5fa2', '#5b6cff', '#ff9f43', '#2a9d8f'][i], capDark: '#333', scarf: '#ff5fa2', scarfLight: '#ff9bc6', leg: '#ff8a20', legDark: '#c96a12', foot: '#ff8a20' },
      lw: 6,
    });
    ctx.restore();
    ctx.fillStyle = 'rgba(23,21,15,.8)'; ctx.font = `600 18px ${FONTS.mono}`; ctx.fillText('v' + (i + 1), tx + 8, ty + 20);
  }

  grainOverlay(ctx, W, H, 40, 0.04, 'multiply');
}

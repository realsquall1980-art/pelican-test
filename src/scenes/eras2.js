// 8–14：荷兰黄金时代、浮世绘、印象派、后印象派、新艺术运动、立体主义、包豪斯
import { W, H, TAU, clamp, lerp, smooth, sstep, fract, hash, rng, DEG, easeOut, easeInOutCubic, rgba, mixHex } from '../config.js';
import { poly, rrect, circ, seg, text, spacedText, grainOverlay, vignette, FONTS } from '../kit.js';
import { poseAt, drawRider, RIG, R } from '../rig.js';
import { vtext, softBlob, meander, seal, halftone, sunburst } from './util.js';

const GY = 892;

// ———————————————————— 08 荷兰黄金时代 ————————————————————
export function era8(ctx, u, t) {
  ctx.fillStyle = '#17120d'; ctx.fillRect(0, 0, W, H);

  // 左上的窗（窗光）
  const wx = 150, wy = 90, ww = 330, wh = 460;
  const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  g.addColorStop(0, '#fbf3dc'); g.addColorStop(1, '#e8d4a4');
  ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = '#231710'; ctx.lineWidth = 10;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();

  // 光束
  ctx.save();
  const beam = ctx.createLinearGradient(wx, wy, wx + 1100, wy + 700);
  beam.addColorStop(0, 'rgba(255,236,180,.30)'); beam.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(wx + 20, wy + 10); ctx.lineTo(wx + ww - 10, wy + 20); ctx.lineTo(wx + ww + 760, 980); ctx.lineTo(wx + 220, 980); ctx.closePath(); ctx.fill();
  ctx.restore();

  // 墙面地图
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#c5b48e'; ctx.fillRect(1280, 110, 380, 260);
  ctx.strokeStyle = '#3a2c1a'; ctx.lineWidth = 3; ctx.strokeRect(1280, 110, 380, 260);
  ctx.strokeStyle = 'rgba(60,40,20,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1320, 180); ctx.quadraticCurveTo(1440, 140, 1500, 230); ctx.quadraticCurveTo(1560, 300, 1620, 250); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1380, 320); ctx.quadraticCurveTo(1480, 270, 1560, 330); ctx.stroke();
  ctx.restore();

  // 地面：代尔夫特瓷砖（透视棋盘）
  const fy0 = 760;
  for (let r2 = 0; r2 < 4; r2++) {
    const y0 = fy0 + r2 * 82 + r2 * r2 * 4;
    for (let c2 = -4; c2 < 14; c2++) {
      const x0 = 960 + (c2 * 150) * (1 + r2 * 0.32) - 4 * 150 * r2 * 0.32;
      ctx.fillStyle = (r2 + c2) % 2 ? '#254a74' : '#e8dcc2';
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(x0 + r2 * 20, y0); ctx.lineTo(x0 + 150 + r2 * 24, y0);
      ctx.lineTo(x0 + 150 + r2 * 24 + 40, y0 + 82); ctx.lineTo(x0 + r2 * 20 - 30, y0 + 82); ctx.closePath(); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // 右侧的桌子和代尔夫特蓝陶壶
  ctx.fillStyle = '#3a2a17'; ctx.fillRect(1450, 560, 470, 40);
  ctx.fillStyle = '#241708'; ctx.fillRect(1470, 600, 40, 330); ctx.fillRect(1860, 600, 40, 330);
  // 壶
  ctx.save(); ctx.translate(1650, 560);
  ctx.fillStyle = '#eeeadb';
  ctx.beginPath(); ctx.moveTo(-42, 0); ctx.quadraticCurveTo(-70, -60, -38, -130); ctx.lineTo(-28, -160); ctx.lineTo(28, -160); ctx.lineTo(38, -130); ctx.quadraticCurveTo(70, -60, 42, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#254a74'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -80, 24, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, -40); ctx.quadraticCurveTo(0, -28, 20, -40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(46, -100); ctx.quadraticCurveTo(86, -84, 44, -40); ctx.stroke();
  ctx.restore();
  // 柠檬
  ctx.fillStyle = '#d9b433'; ctx.beginPath(); ctx.ellipse(1810, 540, 26, 20, 0, 0, TAU); ctx.fill();

  // 聚光下的鹈鹕
  softBlob(ctx, 900, 520, 520, 'rgba(255,222,150,.20)', 2.4);
  const P = poseAt(t, 0);
  drawRider(ctx, 900, GY, 0.95, P, {
    color: { tire: '#15110c', rim: '#8a7a5a', frame: '#3a2a1a', frameDark: '#241708', saddle: '#1a120b', chain: '#1a120b', crank: '#8a7a5a', basket: '#b98a3e', basketDark: '#6e4e22', body: '#f4e9cf', bodyShade: '#d8c59c', outline: '#1c140c', beak: '#d9932f', beakTop: '#c8821f', pouch: '#e0a845', pouchShade: '#a2742a', eye: '#120c06', cap: '#2a3f66', capDark: '#1d2c48', scarf: '#7a2a20', scarfLight: '#a8533f', leg: '#c8821f', legDark: '#8a5318', foot: '#c8821f' },
    lw: 4.5,
  });

  // 暗角（浓）
  const vg = ctx.createRadialGradient(900, 500, 260, 900, 500, 1150);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.62)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  grainOverlay(ctx, W, H, 28, 0.08, 'overlay');
}

// ———————————————————— 09 浮世绘 ————————————————————
export function era9(ctx, u, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#17365e'); g.addColorStop(0.3, '#3f6f9c'); g.addColorStop(0.62, '#cfd6c2'); g.addColorStop(1, '#e6d9b8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // 和纸纤维
  const r = rng(909);
  ctx.strokeStyle = 'rgba(255,250,235,.07)'; ctx.lineWidth = 1;
  for (let i = 0; i < 90; i++) { const y = r() * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (r() - 0.5) * 8); ctx.stroke(); }

  // 富士山
  ctx.fillStyle = '#eee6cc';
  ctx.beginPath(); ctx.moveTo(1280, 640); ctx.lineTo(1460, 470); ctx.lineTo(1640, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7f1de';
  ctx.beginPath(); ctx.moveTo(1412, 528); ctx.lineTo(1460, 470); ctx.lineTo(1510, 530); ctx.lineTo(1470, 540); ctx.lineTo(1448, 526); ctx.lineTo(1428, 544); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1b2c44'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1280, 640); ctx.lineTo(1460, 470); ctx.lineTo(1640, 640); ctx.stroke();

  // 大浪
  const wob = Math.sin(t * 1.4) * 10;
  ctx.fillStyle = '#1f486f';
  ctx.beginPath();
  ctx.moveTo(-40, H);
  ctx.lineTo(-40, 400);
  ctx.bezierCurveTo(120, 330, 300, 300 + wob, 420, 360);
  ctx.bezierCurveTo(520, 410, 480 + wob, 520, 560, 560);
  ctx.bezierCurveTo(640, 600, 700, 600, 760, 640);
  ctx.lineTo(760, H); ctx.closePath(); ctx.fill();
  // 浪尖白沫（爪形）
  ctx.fillStyle = '#f2ead2';
  for (let i = 0; i < 6; i++) {
    const bx = 330 + i * 34, by = 352 + i * 18 + Math.sin(t * 2 + i) * 6;
    ctx.beginPath(); ctx.ellipse(bx, by, 22, 9, -0.5 + i * 0.14, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = '#1b3b60'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(60 + i * 60, 500 + i * 34); ctx.quadraticCurveTo(140 + i * 56, 470 + i * 34, 230 + i * 52, 520 + i * 34); ctx.stroke();
  }
  // 小舟
  ctx.fillStyle = '#e6d9b8'; ctx.beginPath(); ctx.moveTo(600, 700); ctx.quadraticCurveTo(700, 736, 800, 700); ctx.lineTo(780, 726); ctx.quadraticCurveTo(700, 752, 620, 726); ctx.closePath(); ctx.fill();

  // 霞云
  for (const [cx, cy, w2] of [[1500, 300, 300], [1000, 260, 260], [1660, 390, 190]]) {
    ctx.fillStyle = 'rgba(232,220,192,.92)';
    rrect(ctx, cx - w2 / 2, cy, w2, 22, 11); ctx.fill();
    rrect(ctx, cx - w2 / 2 + 30, cy + 20, w2 - 60, 16, 8); ctx.fill();
  }

  // 前景路面（桥）
  ctx.fillStyle = '#c9a76a'; ctx.fillRect(0, 870, W, 210);
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 870); ctx.lineTo(W, 870); ctx.stroke();
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 170, 870); ctx.lineTo(i * 170 - 40, 1080); ctx.stroke(); }

  const P = poseAt(t, 0);
  drawRider(ctx, 980, GY, 0.95, P, {
    color: { tire: '#11140f', rim: '#1b2c44', frame: '#b83a2a', frameDark: '#7a2418', saddle: '#1a1a1a', chain: '#1a1a1a', crank: '#1b2c44', basket: '#d9b06a', basketDark: '#6e4e22', body: '#f7f1de', bodyShade: '#dcd2b6', outline: '#11140f', beak: '#e19a2a', beakTop: '#d18a1c', pouch: '#e8aa3d', pouchShade: '#b07a22', eye: '#11140f', cap: '#b83a2a', capDark: '#7a2418', scarf: '#1b3b60', scarfLight: '#4a79a8', leg: '#e19a2a', legDark: '#b07a22', foot: '#e19a2a' },
    lw: 5.5,
  });

  // 题签（右上角，红框竖排）
  ctx.save();
  ctx.fillStyle = '#f4ecd6'; ctx.fillRect(1690, 120, 120, 390);
  ctx.strokeStyle = '#b83a2a'; ctx.lineWidth = 6; ctx.strokeRect(1690, 120, 120, 390);
  vtext(ctx, '鹈鹕道中', 1750, 172, 44, 8, { color: '#1a1410', weight: 700 });
  seal(ctx, 1722, 470, 56, '测', '#b83a2a');
  ctx.restore();
  // 落款
  vtext(ctx, '骑行图', 1640, 590, 26, 6, { color: 'rgba(26,20,16,.7)', weight: 400 });

  grainOverlay(ctx, W, H, 29, 0.07, 'overlay');
  vignette(ctx, W, H, 0.28, '20,25,35');
}

// ———————————————————— 10 印象派 ————————————————————
export function era10(ctx, u, t) {
  // 天空 / 水面底色
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#c9dbe4'); sky.addColorStop(0.55, '#efe0c8'); sky.addColorStop(1, '#f4c794');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 620);
  const wat = ctx.createLinearGradient(0, 620, 0, H);
  wat.addColorStop(0, '#cbb49c'); wat.addColorStop(0.35, '#8fa9bd'); wat.addColorStop(1, '#6f8ea8');
  ctx.fillStyle = wat; ctx.fillRect(0, 620, W, H - 620);

  const r = rng(1010);
  const dab = (x, y, len, ang, wd, col, al = 0.5) => {
    ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke(); ctx.restore();
  };
  // 天空笔触
  for (let i = 0; i < 520; i++) {
    const y = r() * 620;
    dab(r() * W, y, 26 + r() * 60, (r() - 0.5) * 0.35 + (y < 300 ? 0.08 : -0.06), 8 + r() * 14,
      ['#e8d2b4', '#d3dfe6', '#f2cf9e', '#b9cbd8', '#e8c3a0', '#9fbdd2', '#f6dcb0'][Math.floor(r() * 7)], 0.35 + r() * 0.25);
  }
  // 太阳
  softBlob(ctx, 420, 300, 230, 'rgba(255,170,70,.45)', 0.9);
  ctx.fillStyle = '#f47c20'; circ(ctx, 420, 300, 52); ctx.fill();
  softBlob(ctx, 420, 300, 90, 'rgba(255,220,150,.5)', 1);
  // 水面笔触
  for (let i = 0; i < 420; i++) {
    const y = 630 + r() * 440;
    dab(r() * W, y, 30 + r() * 70, (r() - 0.5) * 0.15, 7 + r() * 12,
      ['#7ea6bd', '#a5c1cc', '#5d84a0', '#d6b98a', '#f1c07a', '#9db9c8'][Math.floor(r() * 6)], 0.35 + r() * 0.25);
  }
  // 太阳倒影
  for (let i = 0; i < 26; i++) dab(420 + (r() - 0.5) * 200, 640 + i * 14, 36 + r() * 44, 0, 7, '#f5902f', 0.6);
  // 小舟
  ctx.fillStyle = 'rgba(30,42,60,.72)';
  for (const [bx, by, bs] of [[600, 640, 1], [1250, 660, 0.8], [1420, 630, 0.55]]) {
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + 60 * bs, by + 22 * bs, bx + 120 * bs, by); ctx.closePath(); ctx.fill();
    ctx.fillRect(bx + 50 * bs, by - 30 * bs, 4, 30 * bs);
  }

  // 鹈鹕：印象派的碎笔触
  const P = poseAt(t, 0);
  drawRider(ctx, 960, GY, 0.95, P, {
    color: { tire: '#3a4a5c', rim: '#b9c4cc', frame: '#5a6f9c', frameDark: '#3f5277', saddle: '#3a3a4a', chain: '#3a4a5c', crank: '#b9c4cc', basket: '#c9a76a', basketDark: '#8a6a44', body: '#f7eddb', bodyShade: '#d6cfe0', outline: '#55638a', beak: '#f0a04a', beakTop: '#e88a30', pouch: '#f6b35a', pouchShade: '#d98a3c', eye: '#3a3a5c', cap: '#7a6fa8', capDark: '#5c5288', scarf: '#8a6fb0', scarfLight: '#b7a0d8', leg: '#e89040', legDark: '#c07030', foot: '#e89040' },
    lw: 3.5,
  });
  // 再叠一层碎笔触打破轮廓
  for (let i = 0; i < 260; i++) {
    const a = r() * TAU, rad = 60 + r() * 330;
    const x = 960 + Math.cos(a) * rad * 1.25, y = 620 + Math.sin(a) * rad * 0.95;
    dab(x, y, 12 + r() * 22, r() * TAU, 4 + r() * 5, ['#f7eddb', '#b9c4cc', '#e8b85a', '#8a8fc4', '#f0a04a'][Math.floor(r() * 5)], 0.42);
  }

  grainOverlay(ctx, W, H, 30, 0.05, 'overlay');
  vignette(ctx, W, H, 0.16, '60,60,80');
}

// ———————————————————— 11 后印象派 ————————————————————
export function era11(ctx, u, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#14294f'); g.addColorStop(0.55, '#22508f'); g.addColorStop(1, '#2c6a9e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // 漩涡
  const swirl = (cx, cy, r0, r1, turns, col, lw, dir = 1, seed = 1) => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.globalAlpha = 0.75;
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath();
      const n = 48;
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        const a = arm * TAU / 3 + dir * k * turns * TAU + seed;
        const rad = lerp(r0, r1, k);
        const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad * 0.8;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  };
  swirl(400, 280, 30, 300, 1.6, '#3f6bb0', 12, 1, 0.3);
  swirl(1560, 260, 24, 250, 1.4, '#5a86c8', 11, -1, 1.2);
  swirl(1260, 470, 20, 170, 1.3, '#3f6bb0', 9, 1, 2.1);
  swirl(760, 160, 16, 130, 1.2, '#6a94d4', 8, 1, 0.8);

  // 星星
  for (const [sx, sy, sr] of [[260, 160, 16], [640, 110, 12], [980, 120, 14], [1780, 330, 15], [1180, 240, 9], [140, 420, 10], [1620, 130, 8]]) {
    softBlob(ctx, sx, sy, sr * 4.5, 'rgba(250,220,110,.6)', 0.8);
    ctx.fillStyle = '#f7d64a'; circ(ctx, sx, sy, sr); ctx.fill();
  }
  // 月牙
  ctx.fillStyle = '#f7d64a'; circ(ctx, 1760, 180, 62); ctx.fill();
  ctx.fillStyle = '#1a3a70'; circ(ctx, 1736, 164, 54); ctx.fill();

  // 柏树
  ctx.fillStyle = '#12301f';
  ctx.beginPath();
  ctx.moveTo(170, 1080); ctx.quadraticCurveTo(120, 700, 210, 420); ctx.quadraticCurveTo(250, 700, 300, 1080); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c4630';
  ctx.beginPath(); ctx.moveTo(190, 1080); ctx.quadraticCurveTo(150, 720, 215, 470); ctx.quadraticCurveTo(240, 760, 262, 1080); ctx.closePath(); ctx.fill();

  // 村庄剪影
  ctx.fillStyle = '#16264a';
  for (let i = 0; i < 11; i++) {
    const bx = 420 + i * 120, bh = 60 + hash(i * 3.3) * 90;
    ctx.fillRect(bx, 860 - bh, 96, bh + 12);
    ctx.beginPath(); ctx.moveTo(bx - 8, 860 - bh); ctx.lineTo(bx + 48, 860 - bh - 46); ctx.lineTo(bx + 104, 860 - bh); ctx.closePath(); ctx.fill();
  }
  ctx.fillRect(1180, 560, 30, 300);
  ctx.beginPath(); ctx.moveTo(1180, 560); ctx.lineTo(1195, 470); ctx.lineTo(1210, 560); ctx.closePath(); ctx.fill();

  // 厚涂笔触（短弧叠在天空上）
  const r = rng(1111);
  for (let i = 0; i < 260; i++) {
    const x = r() * W, y = r() * 620;
    const a = r() * TAU;
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = ['#5b87c9', '#7ba2dc', '#345f9f', '#94b7ea'][i % 4]; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26 - 8, x + Math.cos(a + 0.5) * 42, y + Math.sin(a + 0.5) * 42); ctx.stroke();
    ctx.restore();
  }

  const P = poseAt(t, 0);
  drawRider(ctx, 980, GY, 0.95, P, {
    color: { tire: '#0f1e3d', rim: '#f2c94c', frame: '#f2c94c', frameDark: '#b8912a', saddle: '#0f1e3d', chain: '#0f1e3d', crank: '#f2c94c', basket: '#d9a33b', basketDark: '#8a6520', body: '#f6e7b8', bodyShade: '#d9c07a', outline: '#122a54', beak: '#f2b23c', beakTop: '#e89a2a', pouch: '#f6c95a', pouchShade: '#c08a2a', eye: '#0f1e3d', cap: '#2a4f9a', capDark: '#1a2f66', scarf: '#f2c94c', scarfLight: '#fff0b0', leg: '#e89a2a', legDark: '#b07a22', foot: '#e89a2a' },
    lw: 5.5, featherColor: 'rgba(20,40,90,.45)',
  });

  grainOverlay(ctx, W, H, 31, 0.07, 'overlay');
  vignette(ctx, W, H, 0.34, '0,10,30');
}

// ———————————————————— 12 新艺术运动 ————————————————————
export function era12(ctx, u, t) {
  ctx.fillStyle = '#eee2c4'; ctx.fillRect(0, 0, W, H);
  // 装饰边框：藤蔓曲线 + 花
  const ink = '#4a3520', gold = '#c9a227', sage = '#7d9a72', rose = '#d69a90';

  // 大光环（马赛克圆盘）
  const hx = 960, hy = 470;
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = ['#e7cf9c', '#d9b97a', '#efe0bb', '#c9a227', '#e7cf9c', '#d9b97a', '#f4ead0'][i];
    ctx.beginPath(); ctx.arc(hx, hy, 372 - i * 36, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(74,53,32,.55)'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.fillStyle = '#f4ead0'; ctx.beginPath(); ctx.arc(hx, hy, 372 - 6 * 36, 0, TAU); ctx.fill();

  // 四角藤蔓
  const vine = (sx, sy, flipx, flipy, sc) => {
    ctx.save(); ctx.translate(sx, sy); ctx.scale(flipx * sc, flipy * sc);
    ctx.strokeStyle = ink; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(150, -50, 200, 120, 380, 40); ctx.bezierCurveTo(300, 100, 250, 210, 380, 230); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const lx = 90 + i * 62, ly = 30 + Math.sin(i * 1.3) * 70;
      ctx.save(); ctx.translate(lx, ly + 30); ctx.rotate(-0.6 + i * 0.42);
      ctx.fillStyle = sage; ctx.beginPath(); ctx.ellipse(0, 0, 36, 14, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    }
    // 花
    ctx.save(); ctx.translate(380, 40); ctx.fillStyle = rose;
    for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.ellipse(0, -22, 12, 24, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = gold; circ(ctx, 0, 0, 10); ctx.fill(); ctx.restore();
    ctx.restore();
  };
  vine(30, 100, 1, 1, 1.0);
  vine(W - 30, 100, -1, 1, 1.0);
  vine(30, H - 60, 1, -1, 0.9);
  vine(W - 30, H - 60, -1, -1, 0.9);

  // 底部植物
  for (let i = 0; i < 9; i++) {
    const x = 200 + i * 200;
    ctx.strokeStyle = ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, H); ctx.quadraticCurveTo(x - 20, 990, x + 10, 930); ctx.stroke();
    ctx.fillStyle = sage; ctx.beginPath(); ctx.ellipse(x + 30, 946, 40, 14, 0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = rose; circ(ctx, x + 6, 920, 16); ctx.fill();
  }

  const P = poseAt(t, 0);
  drawRider(ctx, 960, GY, 0.95, P, {
    color: { tire: '#3a2a1a', rim: '#c9a227', frame: '#7d9a72', frameDark: '#587050', saddle: '#4a3520', chain: '#4a3520', crank: '#c9a227', basket: '#c9a227', basketDark: '#8a6a1a', body: '#fbf3e4', bodyShade: '#e3cfae', outline: '#4a3520', beak: '#d9a33b', beakTop: '#c98f26', pouch: '#e8b85a', pouchShade: '#b8892f', eye: '#3a2a1a', cap: '#c9a227', capDark: '#9a7a1a', scarf: '#d69a90', scarfLight: '#edc3bb', leg: '#d9a33b', legDark: '#a87824', foot: '#d9a33b' },
    lw: 6,
  });

  // 装饰性标题绶带
  ctx.save();
  ctx.fillStyle = 'rgba(238,226,196,.92)';
  ctx.beginPath(); ctx.moveTo(470, 940); ctx.quadraticCurveTo(960, 990, 1450, 940); ctx.lineTo(1410, 1004); ctx.quadraticCurveTo(960, 1044, 510, 1004); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
  spacedText(ctx, '鹈鹕与自行车 · PELICAN & BICYCLETTE', 960, 1000, { size: 30, spacing: 4, font: 'song', color: '#4a3520', align: 'center' });
  ctx.restore();

  grainOverlay(ctx, W, H, 32, 0.05, 'multiply');
  vignette(ctx, W, H, 0.2, '70,50,20');
}

// ———————————————————— 13 立体主义 ————————————————————
export function era13(ctx, u, t) {
  const pal = ['#d8c08a', '#b8a47c', '#a9a299', '#c5cfdc', '#efe3c4', '#cdbb8c', '#9aa6b6', '#d2b678'];
  const r = rng(1313);
  // 背景切面
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = pal[Math.floor(r() * pal.length)];
    const cx = r() * W, cy = r() * H, sz = 180 + r() * 320, n = 3 + Math.floor(r() * 2);
    ctx.beginPath();
    for (let k = 0; k < n; k++) { const a = k / n * TAU + r() * 0.9; const rad = sz * (0.5 + r() * 0.8); const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(30,28,30,.4)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // 报纸拼贴的感觉
  ctx.save(); ctx.translate(240, 820); ctx.rotate(-0.06);
  ctx.fillStyle = 'rgba(232,223,200,.85)'; ctx.fillRect(0, 0, 320, 150);
  text(ctx, 'LE JOURNAL', 16, 34, { size: 26, font: 'serif', weight: 700, color: '#2a2622' });
  text(ctx, 'LE PELICAN', 16, 68, { size: 22, font: 'serif', color: '#2a2622' });
  text(ctx, 'sur son bicyclette', 16, 100, { size: 18, font: 'serif', italic: true, color: '#4a433c' });
  ctx.restore();

  // 骑手：多视角并置（两个视角各裁一半）
  const P = poseAt(t, 0);
  const wob = Math.sin(t * 2.2) * 4;
  // 视角 A（左半）
  ctx.save(); ctx.beginPath(); ctx.rect(600, 180, 620, 900); ctx.clip();
  drawRider(ctx, 940, GY, 0.95, P, { color: { frame: '#5a4a36', rim: '#d9c79c', body: '#e4d3ae', bodyShade: '#c8b58a', outline: '#2e2a26', beak: '#b58a3a', beakTop: '#a6792c', pouch: '#c39a46', pouchShade: '#8a6622', cap: '#3c4458', capDark: '#2a3040', scarf: '#4e5a6c', scarfLight: '#8a98ac', leg: '#a6792c', legDark: '#7a5a1e', foot: '#a6792c', tire: '#2a2622', saddle: '#2a2622', chain: '#2a2622', crank: '#8a7a5a', basket: '#b89a62', basketDark: '#6e5a36' }, lw: 4.5 });
  ctx.restore();
  // 视角 B（右半，错位 & 倾斜）
  ctx.save(); ctx.beginPath(); ctx.rect(1180, 100, 640, 900); ctx.clip();
  ctx.translate(1080, 480); ctx.rotate(0.06 + wob * 0.002); ctx.translate(-1080, -480);
  drawRider(ctx, 1010 + wob, GY - 6, 0.95, P, { color: { frame: '#6f6a63', rim: '#c8c0a8', body: '#cbb892', bodyShade: '#b09c78', outline: '#3a3530', beak: '#a6792c', beakTop: '#96702a', pouch: '#b58a3a', pouchShade: '#7a5a1e', cap: '#4e5a6c', capDark: '#3a4452', scarf: '#6f6a63', scarfLight: '#9a958c', leg: '#96702a', legDark: '#6e5018', foot: '#96702a', tire: '#262320', saddle: '#262320', chain: '#262320', crank: '#7a705c', basket: '#a88e58', basketDark: '#5e4c2c', eye: '#1e1a16' }, lw: 4.5 });
  ctx.restore();
  // 切面线
  ctx.strokeStyle = 'rgba(26,22,20,.55)'; ctx.lineWidth = 3;
  for (const [x1, y1, x2, y2] of [[600, 300, 1500, 760], [900, 160, 760, 950], [1260, 200, 1560, 880], [520, 620, 1420, 420]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  grainOverlay(ctx, W, H, 33, 0.05, 'multiply');
  vignette(ctx, W, H, 0.2, '40,30,15');
}

// ———————————————————— 14 包豪斯 ————————————————————
export function era14(ctx, u, t) {
  ctx.fillStyle = '#efe8d6'; ctx.fillRect(0, 0, W, H);
  // 网格
  ctx.strokeStyle = 'rgba(20,20,20,.10)'; ctx.lineWidth = 1.5;
  for (let x = 0; x <= W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 120) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  const red = '#d03a26', blue = '#1c5ea8', yellow = '#f0b724', black = '#161616';
  const rot = Math.sin(t * 0.9) * 0.05;

  // 大几何
  ctx.save(); ctx.translate(1520, 380 + Math.sin(t * 0.8) * 8); ctx.rotate(rot);
  ctx.fillStyle = red; circ(ctx, 0, 0, 270); ctx.fill();
  ctx.fillStyle = '#efe8d6'; circ(ctx, 0, 0, 120); ctx.fill();
  ctx.fillStyle = blue; circ(ctx, 0, 0, 62); ctx.fill();
  ctx.restore();

  ctx.fillStyle = yellow;
  ctx.beginPath(); ctx.moveTo(120, 840); ctx.lineTo(420, 840); ctx.lineTo(120, 560); ctx.closePath(); ctx.fill();
  ctx.fillStyle = blue; ctx.fillRect(1180, 760, 240, 150);
  ctx.fillStyle = black; ctx.fillRect(520, 120, 300, 16);
  ctx.save(); ctx.translate(420, 300); ctx.rotate(-0.5); ctx.fillStyle = black; ctx.fillRect(-160, -8, 380, 16); ctx.restore();
  ctx.strokeStyle = black; ctx.lineWidth = 8; circ(ctx, 300, 300, 90); ctx.stroke();

  // 字体
  ctx.fillStyle = black;
  ctx.font = `800 150px ${FONTS.sans}`; ctx.textBaseline = 'alphabetic';
  ctx.fillText('bauhaus', 92, 232);
  ctx.font = `700 42px ${FONTS.sans}`;
  ctx.fillText('PELIKAN · 1923', 96, 290);
  ctx.fillStyle = red; ctx.font = `800 54px ${FONTS.sans}`;
  ctx.fillText('form folgt funktion', 1100, 880);

  // 几何鹈鹕 + 自行车
  const P = poseAt(t, 0);
  drawRider(ctx, 900, GY, 0.95, P, {
    color: { tire: black, rim: black, frame: red, frameDark: red, saddle: black, chain: black, crank: black, basket: yellow, basketDark: black, body: '#fbf7ea', bodyShade: '#e8e0cc', outline: black, beak: yellow, beakTop: yellow, pouch: yellow, pouchShade: '#c8931a', eye: black, cap: blue, capDark: blue, scarf: red, scarfLight: red, leg: black, legDark: black, foot: black },
    lw: 7,
  });

  grainOverlay(ctx, W, H, 34, 0.05, 'multiply');
  vignette(ctx, W, H, 0.12, '60,40,20');
}

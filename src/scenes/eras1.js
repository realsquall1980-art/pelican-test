// 1–7：撒哈拉岩画、古埃及、古希腊黑绘、汉画像石、敦煌、宋代山水、文艺复兴
import { W, H, TAU, clamp, lerp, smooth, sstep, fract, hash, rng, DEG, easeOut, easeInOutCubic, rgba, mixHex } from '../config.js';
import { poly, rrect, circ, seg, text, spacedText, grainOverlay, vignette, FONTS } from '../kit.js';
import { poseAt, drawRider, RIG, R } from '../rig.js';
import { vtext, softBlob, meander, seal, halftone } from './util.js';

const GY = 892;

// ———————————————————— 01 撒哈拉岩画 ————————————————————
export function era1(ctx, u, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#c99c69'); g.addColorStop(0.5, '#bb8a55'); g.addColorStop(1, '#a5753f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // 岩面色斑
  const r = rng(101);
  for (let i = 0; i < 34; i++) {
    const x = r() * W, y = r() * H, rad = 80 + r() * 260;
    softBlob(ctx, x, y, rad, r() < 0.5 ? 'rgba(255,225,180,.20)' : 'rgba(92,52,22,.22)', 0.7);
  }
  // 地层线
  ctx.strokeStyle = 'rgba(70,40,18,.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 15; i++) {
    const y = 120 + i * 62 + hash(i) * 30;
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 120) ctx.lineTo(x, y + (hash(i * 9 + x) - 0.5) * 14);
    ctx.stroke();
  }

  // 太阳（同心圆）
  const sx = 1520, sy = 236, flick = 1 + 0.02 * Math.sin(t * 2.2);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(flick, flick);
  ctx.strokeStyle = '#7e2f18'; ctx.lineWidth = 7;
  circ(ctx, 0, 0, 96); ctx.stroke();
  ctx.lineWidth = 4; circ(ctx, 0, 0, 70); ctx.stroke();
  ctx.fillStyle = 'rgba(160,60,25,.55)'; circ(ctx, 0, 0, 34); ctx.fill();
  ctx.strokeStyle = '#7e2f18'; ctx.lineWidth = 5;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + t * 0.05;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 112, Math.sin(a) * 112); ctx.lineTo(Math.cos(a) * 142, Math.sin(a) * 142); ctx.stroke();
  }
  ctx.restore();

  // 牛群剪影
  const cowCol = 'rgba(92,40,18,.86)';
  const cows = [[330, 690, 1.1], [470, 706, 0.9], [1480, 700, 1.05], [1610, 712, 0.86], [1722, 688, 0.95]];
  cows.forEach(([x, y, s], i) => drawCow(ctx, x + Math.sin(t * 0.7 + i) * 4, y, s, cowCol));
  // 牧人（火柴人）
  drawStickMan(ctx, 196, 760, 1.25, '#5c2a14', Math.sin(t * 1.4) * 0.1);
  drawStickMan(ctx, 1700, 772, 1.1, '#5c2a14', Math.sin(t * 1.4 + 1) * 0.1);

  // 手印
  drawHand(ctx, 250, 350, 0.9, 'rgba(150,52,22,.55)', -0.2);
  drawHand(ctx, 390, 420, 0.7, 'rgba(150,52,22,.45)', 0.15);
  drawHand(ctx, 1340, 520, 0.75, 'rgba(235,215,180,.55)', -0.1);

  // 地面沙丘
  ctx.fillStyle = '#9a6b3a';
  ctx.beginPath(); ctx.moveTo(0, 880);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, 880 + Math.sin(x * 0.004 + 1.2) * 8);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(60,35,15,.25)';
  for (let i = 0; i < 45; i++) { const x = hash(i * 3.1) * W, y = 905 + hash(i * 5.7) * 150; ctx.beginPath(); ctx.ellipse(x, y, 4 + hash(i) * 6, 2.4, 0, 0, TAU); ctx.fill(); }

  // 鹈鹕 + 自行车（赭石）
  const P = poseAt(t, 0);
  ctx.save();
  ctx.fillStyle = 'rgba(50,25,8,.22)';
  ctx.beginPath(); ctx.ellipse(982, GY + 6, 300, 16, 0, 0, TAU); ctx.fill();
  drawRider(ctx, 960, GY, 0.95, P, {
    color: { tire: '#3b2413', rim: '#7e2f18', frame: '#7e2f18', frameDark: '#5c2210', saddle: '#3b2413', chain: '#5c2210', crank: '#7e2f18', basket: '#b0733f', basketDark: '#7e2f18', body: '#f0dfbe', bodyShade: '#d8c39a', outline: '#3a2312', beak: '#b44a21', beakTop: '#a13f1a', pouch: '#c85d2a', pouchShade: '#8f3414', eye: '#231409', cap: '#8a3a1c', capDark: '#6b2a12', scarf: '#8a3a1c', scarfLight: '#b4582c', leg: '#8a3a1c', legDark: '#6b2a12', foot: '#8a3a1c' },
    lw: 6.5,
  });
  ctx.restore();

  // 岩面裂纹（压在画面上）
  ctx.strokeStyle = 'rgba(56,30,12,.30)'; ctx.lineWidth = 2.4;
  let cx0 = 760, cy0 = 120;
  ctx.beginPath(); ctx.moveTo(cx0, cy0);
  for (let i = 0; i < 26; i++) { cx0 += 20 + hash(i * 2.2) * 46; cy0 += (hash(i * 4.1) - 0.44) * 60; ctx.lineTo(cx0, cy0); }
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(260, 560); for (let i = 0; i < 14; i++) ctx.lineTo(260 + i * 34, 560 + hash(i + 77) * 80); ctx.stroke();

  grainOverlay(ctx, W, H, 21, 0.075, 'overlay');
  vignette(ctx, W, H, 0.34, '40,20,5');
}

function drawCow(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, -34, 46, 24, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(30, -46); ctx.quadraticCurveTo(62, -58, 66, -78); ctx.lineTo(52, -80); ctx.quadraticCurveTo(44, -58, 26, -42); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(64, -84, 17, 11, 0.25, 0, TAU); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(58, -92); ctx.quadraticCurveTo(50, -112, 36, -114); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(68, -94); ctx.quadraticCurveTo(80, -114, 94, -110); ctx.stroke();
  ctx.fillStyle = col;
  for (const lx of [-30, -8, 18, 36]) { ctx.fillRect(lx, -16, 7, 26); }
  ctx.restore();
}
function drawStickMan(ctx, x, y, s, col, lean) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(lean);
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  circ(ctx, 0, -70, 11); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(24, -70); ctx.stroke();  // 举矛的手臂
  ctx.beginPath(); ctx.moveTo(24, -70); ctx.lineTo(40, -138); ctx.stroke(); // 矛
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(-20, -22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(-14, 12); ctx.moveTo(0, -18); ctx.lineTo(14, 12); ctx.stroke();
  ctx.restore();
}
function drawHand(ctx, x, y, s, col, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, 10, 26, 30, 0, 0, TAU); ctx.fill();
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(i * 12, -26 - (2 - Math.abs(i)) * 6, 6.5, 22 - Math.abs(i) * 4, i * 0.16, 0, TAU); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(-32, 22, 8, 18, -0.9, 0, TAU); ctx.fill();
  ctx.restore();
}

// ———————————————————— 02 古埃及墓室壁画 ————————————————————
export function era2(ctx, u, t) {
  ctx.fillStyle = '#e4c98e'; ctx.fillRect(0, 0, W, H);
  // 纸莎草底纹
  const r = rng(202);
  ctx.strokeStyle = 'rgba(140,105,50,.10)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 60; i++) { const y = r() * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (r() - 0.5) * 10); ctx.stroke(); }

  // 顶部饰带：色块方格
  const cols = ['#1f5f8c', '#b04a2a', '#d3a33a', '#3c7a5b', '#b04a2a', '#1f5f8c'];
  for (let i = 0; i < 64; i++) {
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(i * 30, 0, 30, 26);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(i * 30, 26, 30, 2);
  }
  ctx.fillStyle = '#1a1410'; ctx.fillRect(0, 28, W, 4);

  // 象形文字行的「格子」（画成小图画）
  const gy = 66;
  for (let i = 0; i < 16; i++) {
    const gx = 430 + i * 86;
    ctx.strokeStyle = 'rgba(60,40,20,.35)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(gx, gy, 74, 74);
    drawGlyph(ctx, i, gx + 37, gy + 37);
  }

  // 带翼的太阳圆盘（顶部中央）
  const wx = 1262, wy = 196;
  ctx.save(); ctx.translate(wx, wy);
  ctx.fillStyle = '#b04a2a';
  ctx.beginPath(); ctx.ellipse(0, 0, 46, 46, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#d3a33a'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 30, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1f5f8c';
  for (const dir of [-1, 1]) {
    ctx.save(); ctx.scale(dir, 1);
    ctx.beginPath(); ctx.moveTo(46, -4);
    ctx.quadraticCurveTo(130, -44, 232, -10); ctx.quadraticCurveTo(140, 8, 60, 22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(46, -4); ctx.quadraticCurveTo(130, -44, 232, -10); ctx.stroke();
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(92 + k * 30, -6 - k * 2); ctx.lineTo(96 + k * 30, 12 + k * 0.5); ctx.strokeStyle = 'rgba(233,213,170,.5)'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();

  // 分栏线
  ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 170); ctx.lineTo(W, 170); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 180); ctx.lineTo(W, 180); ctx.stroke();

  // 地面：水波纹
  ctx.fillStyle = '#d8b97a'; ctx.fillRect(0, 880, W, 200);
  ctx.strokeStyle = '#1f5f8c'; ctx.lineWidth = 4;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 906 + row * 26 + Math.sin(x * 0.05 + row) * 4);
    ctx.stroke();
  }
  // 莲花
  for (const [lx, ly] of [[210, 860], [1716, 856]]) {
    ctx.strokeStyle = '#3c7a5b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(lx, 900); ctx.quadraticCurveTo(lx + 8, 840, lx, ly); ctx.stroke();
    ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(lx, ly); ctx.rotate(i * 0.32); ctx.beginPath(); ctx.ellipse(0, -30, 8, 30, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }

  // 椭圆名框（cartouche）
  ctx.save();
  ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 5;
  rrect(ctx, 96, 300, 124, 340, 60); ctx.stroke();
  ctx.lineWidth = 2; rrect(ctx, 108, 312, 100, 316, 50); ctx.stroke();
  vtext(ctx, '鹈鹕测试', 158, 356, 42, 8, { color: '#1a1410', weight: 700 });
  ctx.restore();

  // 鹈鹕 + 自行车
  const P = poseAt(t, 0);
  ctx.save();
  ctx.fillStyle = 'rgba(70,45,10,.18)'; ctx.beginPath(); ctx.ellipse(990, GY + 6, 300, 15, 0, 0, TAU); ctx.fill();
  drawRider(ctx, 1000, GY, 0.94, P, {
    color: { tire: '#1a1410', rim: '#d3a33a', frame: '#d3a33a', frameDark: '#9a6d1c', saddle: '#5a3a1a', chain: '#5a3a1a', crank: '#d3a33a', basket: '#b98a3e', basketDark: '#7a5a22', body: '#f7f0df', bodyShade: '#e2d3ae', outline: '#1a1410', beak: '#c9922a', beakTop: '#ba821f', pouch: '#d9a33b', pouchShade: '#a8731d', eye: '#111', cap: '#1f5f8c', capDark: '#d3a33a', scarf: '#b04a2a', scarfLight: '#d97a54', leg: '#b04a2a', legDark: '#8a3520', foot: '#b04a2a' },
    lw: 5.5,
  });
  ctx.restore();

  // 一个持扇的侍从（简笔埃及小鹈鹕）
  drawAttendant(ctx, 320, GY + 4, 0.8, t);

  grainOverlay(ctx, W, H, 22, 0.06, 'multiply');
  vignette(ctx, W, H, 0.22, '70,45,10');
}

function drawGlyph(ctx, i, x, y) {
  ctx.save(); ctx.translate(x, y);
  const ink = '#3a2412';
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const kind = i % 9;
  if (kind === 0) { // 太阳
    circ(ctx, 0, 0, 16); ctx.stroke(); circ(ctx, 0, 0, 4); ctx.fill();
  } else if (kind === 1) { // 水波
    ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(-8, -6); ctx.lineTo(-8, 8); ctx.lineTo(8, 8); ctx.lineTo(8, -6); ctx.lineTo(22, -6); ctx.stroke();
  } else if (kind === 2) { // 眼
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(0, -20, 22, 0); ctx.quadraticCurveTo(0, 12, -22, 0); ctx.stroke(); circ(ctx, 0, -2, 5); ctx.fill();
  } else if (kind === 3) { // 鸟（鹈鹕小像）
    ctx.beginPath(); ctx.ellipse(-4, 4, 12, 8, -0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(24, 2); ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(-6, 20); ctx.moveTo(2, 12); ctx.lineTo(4, 20); ctx.stroke();
  } else if (kind === 4) { // 安卡
    ctx.beginPath(); ctx.ellipse(0, -10, 8, 11, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, 20); ctx.moveTo(-10, 8); ctx.lineTo(10, 8); ctx.stroke();
  } else if (kind === 5) { // 面包
    ctx.beginPath(); ctx.arc(0, 10, 13, Math.PI, 0); ctx.fill();
  } else if (kind === 6) { // 自行车（梗）
    circ(ctx, -12, 4, 10); ctx.stroke(); circ(ctx, 12, 4, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(-2, -8); ctx.lineTo(10, -8); ctx.lineTo(12, 4); ctx.moveTo(-2, -8); ctx.lineTo(0, 4); ctx.stroke();
  } else if (kind === 7) { // 芦苇
    ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -14); ctx.moveTo(0, -14); ctx.lineTo(8, -22); ctx.moveTo(0, -8); ctx.lineTo(-8, -16); ctx.stroke();
  } else { // 太阳圆盘+蛇
    ctx.beginPath(); ctx.arc(0, -4, 11, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(0, 22, 14, 10); ctx.stroke();
  }
  ctx.restore();
}

function drawAttendant(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin(t * 2) * 3;
  // 身体：侧身人形
  ctx.fillStyle = '#b04a2a'; ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-22, -150 + bob); ctx.lineTo(22, -150 + bob); ctx.lineTo(30, -30); ctx.lineTo(-24, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 头
  ctx.fillStyle = '#5a3a1a'; circ(ctx, 0, -182 + bob, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f7f0df'; circ(ctx, 8, -186 + bob, 5); ctx.fill();
  ctx.fillStyle = '#111'; circ(ctx, 9, -186 + bob, 2.4); ctx.fill();
  // 长杖
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(40, -250 + bob); ctx.lineTo(40, 4); ctx.stroke();
  // 腿
  ctx.strokeStyle = '#8a3520'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-12, 4); ctx.moveTo(10, -30); ctx.lineTo(12, 4); ctx.stroke();
  ctx.restore();
}

// ———————————————————— 03 古希腊黑绘陶瓶 ————————————————————
export function era3(ctx, u, t) {
  // 陶土底色 + 圆柱明暗（左右边缘暗）
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#8f3f1a'); g.addColorStop(0.18, '#b85a26'); g.addColorStop(0.5, '#d3702f');
  g.addColorStop(0.82, '#b85a26'); g.addColorStop(1, '#8f3f1a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const g2 = ctx.createLinearGradient(0, 0, 0, H);
  g2.addColorStop(0, 'rgba(0,0,0,.20)'); g2.addColorStop(0.18, 'rgba(0,0,0,0)');
  g2.addColorStop(0.82, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.28)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

  // 上缘黑带 + 回纹
  ctx.fillStyle = '#14100c'; ctx.fillRect(0, 0, W, 26);
  meander(ctx, 40, 40, W - 80, 26, '#14100c', 5.5);
  ctx.fillStyle = '#14100c'; ctx.fillRect(0, 98, W, 8);
  // 下缘
  ctx.fillStyle = '#14100c'; ctx.fillRect(0, H - 34, W, 34);
  meander(ctx, 30, H - 100, W - 60, 26, '#14100c', 5.5);
  ctx.fillStyle = '#14100c'; ctx.fillRect(0, H - 120, W, 8);

  // 饰带：棕榈叶
  for (let i = 0; i < 14; i++) {
    const x = 90 + i * 128;
    ctx.strokeStyle = '#14100c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, 170); ctx.quadraticCurveTo(x + 10, 140, x, 112); ctx.stroke();
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, 170); ctx.quadraticCurveTo(x + k * 16, 150, x + k * 22, 120); ctx.stroke(); }
  }

  // 黑绘鹈鹕 + 自行车
  const P = poseAt(t, 0);
  const k = '#14100c';
  drawRider(ctx, 960, GY, 0.95, P, {
    color: { tire: k, rim: '#e4c79b', frame: k, frameDark: k, saddle: k, chain: k, crank: k, basket: k, basketDark: '#e4c79b', body: k, bodyShade: '#14100c', outline: '#14100c', beak: k, beakTop: k, pouch: k, pouchShade: '#e4c79b', eye: '#e4c79b', cap: k, capDark: '#e4c79b', scarf: k, scarfLight: '#e4c79b', leg: k, legDark: k, foot: k },
    lw: 4.5, featherColor: 'rgba(232,214,180,.75)',
  });
  // 刻线高光（白线）
  ctx.strokeStyle = '#ecd9b6'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(884, 430); ctx.quadraticCurveTo(930, 470, 1002, 464); ctx.stroke();  // 翅膀弧线
  ctx.beginPath(); ctx.moveTo(1146, 232); ctx.lineTo(1372, 280); ctx.stroke();                 // 喙分界
  ctx.beginPath(); ctx.moveTo(1150, 300); ctx.quadraticCurveTo(1232, 368, 1330, 330); ctx.stroke(); // 喉囊弧
  // 铭文
  ctx.font = `700 46px ${FONTS.serif}`; ctx.fillStyle = '#14100c';
  ctx.fillText('ΠΕΛΕΚΑΝ ΚΑΛΟΣ', 132, 700);
  ctx.font = `italic 26px ${FONTS.serif}`; ctx.fillStyle = 'rgba(20,16,12,.75)';
  ctx.fillText('PELICAN · KALOS', 136, 738);
  ctx.font = `700 40px ${FONTS.serif}`; ctx.fillStyle = '#14100c';
  ctx.textAlign = 'right'; ctx.fillText('ΑΘΗΝΑΙ', W - 120, 760); ctx.textAlign = 'left';

  grainOverlay(ctx, W, H, 23, 0.07, 'overlay');
  vignette(ctx, W, H, 0.3, '30,10,0');
}

// ———————————————————— 04 汉画像石拓片 ————————————————————
export function era4(ctx, u, t) {
  ctx.fillStyle = '#17140f'; ctx.fillRect(0, 0, W, H);
  // 拓片墨底噪点
  const r = rng(404);
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = `rgba(230,220,200,${0.02 + r() * 0.05})`;
    ctx.fillRect(r() * W, r() * H, 2 + r() * 30, 1 + r() * 2);
  }
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  for (let i = 0; i < 80; i++) { ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 30 + r() * 90, 12 + r() * 30, r() * 3, 0, TAU); ctx.fill(); }

  const ink = '#e7dfc8';
  // 边框
  ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.strokeRect(44, 44, W - 88, H - 88);
  ctx.lineWidth = 2; ctx.strokeRect(58, 58, W - 116, H - 116);
  // 边角装饰
  for (const [cx, cy] of [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]]) {
    ctx.strokeStyle = ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 12, 0, TAU); ctx.stroke();
  }

  // 云气纹
  drawCloud(ctx, 230, 190, 1.0, ink, t);
  drawCloud(ctx, 620, 150, 0.7, ink, t);
  drawCloud(ctx, 1500, 200, 0.9, ink, t);

  // 行进队列：马 + 车
  drawHanHorse(ctx, 420 + Math.sin(t * 1.1) * 10, 760, 1.0, ink);
  drawHanChariot(ctx, 300, 760, 1.0, ink);

  // 鹈鹕 + 自行车（白线拓片）
  const P = poseAt(t, 0);
  drawRider(ctx, 1080, GY, 0.95, P, {
    color: { tire: ink, rim: ink, frame: ink, frameDark: ink, saddle: ink, chain: ink, crank: ink, basket: ink, basketDark: ink, body: ink, bodyShade: ink, outline: ink, beak: ink, beakTop: ink, pouch: ink, pouchShade: 'rgba(20,18,14,.55)', eye: '#17140f', cap: ink, capDark: ink, scarf: ink, scarfLight: 'rgba(20,18,14,.55)', leg: ink, legDark: ink, foot: ink },
    lw: 4.5, featherColor: 'rgba(20,18,14,.7)',
  });
  // 白描细节
  ctx.strokeStyle = '#17140f'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(1044, 330); ctx.quadraticCurveTo(1092, 368, 1150, 358); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1290, 262); ctx.lineTo(1510, 306); ctx.stroke();
  ctx.beginPath(); ctx.arc(1196, 268, 16, 0, TAU); ctx.stroke(); // 眼

  // 榜题（汉隶感，竖排）
  ctx.save();
  ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.strokeRect(1666, 360, 150, 400);
  vtext(ctx, '鹈鹕测试', 1741, 416, 46, 10, { color: ink, weight: 700 });
  ctx.restore();

  grainOverlay(ctx, W, H, 24, 0.08, 'overlay');
  vignette(ctx, W, H, 0.4, '0,0,0');
}

function drawCloud(ctx, x, y, s, col, t) {
  ctx.save(); ctx.translate(x + Math.sin(t * 0.5) * 10, y); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-140, 20); ctx.bezierCurveTo(-100, 20, -96, -18, -58, -18);
  ctx.bezierCurveTo(-58, -50, -6, -56, 6, -24);
  ctx.bezierCurveTo(40, -44, 74, -22, 62, 4);
  ctx.bezierCurveTo(96, 0, 106, 22, 140, 20);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-70, 34); ctx.quadraticCurveTo(-10, 8, 30, 34); ctx.quadraticCurveTo(64, 20, 92, 36); ctx.stroke();
  ctx.restore();
}
function drawHanHorse(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.fillStyle = col;
  // 身
  ctx.beginPath(); ctx.ellipse(0, -120, 74, 32, 0, 0, TAU); ctx.stroke();
  // 颈+头
  ctx.beginPath(); ctx.moveTo(56, -140); ctx.quadraticCurveTo(94, -190, 118, -206); ctx.lineTo(146, -196); ctx.quadraticCurveTo(150, -170, 120, -160); ctx.stroke();
  // 耳
  ctx.beginPath(); ctx.moveTo(122, -208); ctx.lineTo(128, -226); ctx.stroke();
  // 四腿（奔跑）
  ctx.beginPath(); ctx.moveTo(-46, -96); ctx.lineTo(-90, 0); ctx.moveTo(-22, -96); ctx.lineTo(14, -6);
  ctx.moveTo(36, -96); ctx.lineTo(82, -8); ctx.moveTo(56, -98); ctx.lineTo(112, -44); ctx.stroke();
  // 尾
  ctx.beginPath(); ctx.moveTo(-72, -128); ctx.quadraticCurveTo(-118, -120, -140, -166); ctx.stroke();
  ctx.restore();
}
function drawHanChariot(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, -108, 58, 14, 0, 0, TAU); ctx.stroke(); // 车身
  ctx.beginPath(); ctx.arc(0, -44, 44, 0, TAU); ctx.stroke(); // 轮
  ctx.strokeStyle = 'rgba(231,223,200,.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, -44 + Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 42, -44 + Math.sin(a) * 42); ctx.stroke(); }
  ctx.strokeStyle = col; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(54, -100); ctx.lineTo(124, -110); ctx.stroke();
  ctx.restore();
}

// ———————————————————— 05 敦煌壁画 ————————————————————
export function era5(ctx, u, t) {
  ctx.fillStyle = '#9c4630'; ctx.fillRect(0, 0, W, H);
  // 剥落斑驳
  const r = rng(505);
  for (let i = 0; i < 26; i++) softBlob(ctx, r() * W, r() * H, 80 + r() * 220, i % 2 ? 'rgba(233,214,183,.22)' : 'rgba(60,26,16,.20)', 0.7);

  // 藻井顶带
  for (let i = 0; i < 16; i++) {
    const x = i * 120;
    ctx.fillStyle = i % 2 ? '#2e5d8c' : '#3f8a6e'; ctx.fillRect(x, 0, 120, 54);
    ctx.strokeStyle = '#e2b04a'; ctx.lineWidth = 3; ctx.strokeRect(x + 6, 6, 108, 42);
    ctx.beginPath(); ctx.moveTo(x + 60, 8); ctx.lineTo(x + 108, 27); ctx.lineTo(x + 60, 46); ctx.lineTo(x + 12, 27); ctx.closePath(); ctx.stroke();
  }

  // 大圆光环（佛光式）
  const hx = 980, hy = 520;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ['#3f8a6e', '#2e5d8c', '#d2a24c', '#7d2f1c'][i];
    ctx.beginPath(); ctx.arc(hx, hy, 360 - i * 56, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(246,236,214,.55)'; ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.restore();

  // 祥云
  drawAuspiciousCloud(ctx, 260, 250, 1.0, '#e8d4ac', t);
  drawAuspiciousCloud(ctx, 1600, 320, 0.9, '#e8d4ac', t + 1);
  drawAuspiciousCloud(ctx, 420, 640, 0.7, '#2e5d8c', t + 2);

  // 飞天（简笔）
  drawApsara(ctx, 300, 330, 0.8, t, '#e8d4ac');
  drawApsara(ctx, 1670, 250, 0.7, t + 1, '#e8d4ac');

  // 飘带（从鹈鹕肩后飘出）
  ctx.save();
  ctx.strokeStyle = '#3f8a6e'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(960, 420);
  ctx.bezierCurveTo(800, 420 + 40 * Math.sin(t * 3), 690, 330 + 40 * Math.sin(t * 3 + 1), 520, 360 + 30 * Math.sin(t * 3 + 2));
  ctx.stroke();
  ctx.strokeStyle = '#2e5d8c'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(960, 450);
  ctx.bezierCurveTo(800, 480 + 40 * Math.sin(t * 3 + 0.5), 700, 420 + 40 * Math.sin(t * 3 + 1.5), 480, 452 + 30 * Math.sin(t * 3 + 2.5));
  ctx.stroke();
  ctx.restore();

  // 鹈鹕 + 自行车
  const P = poseAt(t, 0);
  drawRider(ctx, 980, GY, 0.95, P, {
    color: { tire: '#3a1f14', rim: '#d2a24c', frame: '#d2a24c', frameDark: '#9b7226', saddle: '#4a2414', chain: '#4a2414', crank: '#d2a24c', basket: '#b98a3e', basketDark: '#7a5a22', body: '#f3e6c8', bodyShade: '#e0c9a0', outline: '#3a1f14', beak: '#e0a437', beakTop: '#d8932a', pouch: '#e8b34a', pouchShade: '#b07a22', eye: '#1a1210', cap: '#7d2f1c', capDark: '#5a1f10', scarf: '#3f8a6e', scarfLight: '#7fc0a4', leg: '#c0522a', legDark: '#8f3a1c', foot: '#c0522a' },
    lw: 5,
  });

  // 莲花座
  ctx.fillStyle = '#e8d4ac';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.ellipse(980 + i * 46, 940, 30, 46, i * 0.2, 0, TAU); ctx.fill();
  }

  // 裂纹
  ctx.strokeStyle = 'rgba(40,20,10,.25)'; ctx.lineWidth = 2;
  const rr = rng(88);
  for (let i = 0; i < 10; i++) {
    let x = rr() * W, y = rr() * H * 0.4; ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 8; k++) { x += (rr() - 0.5) * 60; y += 30 + rr() * 40; ctx.lineTo(x, y); }
    ctx.stroke();
  }

  grainOverlay(ctx, W, H, 25, 0.08, 'overlay');
  vignette(ctx, W, H, 0.32, '30,10,0');
}

function drawAuspiciousCloud(ctx, x, y, s, col, t) {
  ctx.save(); ctx.translate(x + Math.sin(t) * 12, y); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-120, 10); ctx.bezierCurveTo(-120, -30, -70, -34, -66, -6);
  ctx.bezierCurveTo(-66, -44, -6, -50, -2, -14);
  ctx.bezierCurveTo(10, -48, 64, -40, 62, -4);
  ctx.bezierCurveTo(100, -24, 126, 0, 120, 12);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-70, 26); ctx.quadraticCurveTo(-10, 6, 36, 28); ctx.quadraticCurveTo(70, 12, 104, 30); ctx.stroke();
  ctx.restore();
}
function drawApsara(ctx, x, y, s, t, col) {
  ctx.save(); ctx.translate(x + Math.sin(t * 1.2) * 14, y + Math.cos(t * 1.5) * 8); ctx.scale(s, s); ctx.rotate(-0.3);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -60, 96, -40); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 16, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, 10); ctx.quadraticCurveTo(-70, 40, -130, 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, 4); ctx.quadraticCurveTo(-64, 10, -110, -20); ctx.stroke();
  ctx.restore();
}

// ———————————————————— 06 宋代山水 ————————————————————
export function era6(ctx, u, t) {
  ctx.fillStyle = '#ddceaa'; ctx.fillRect(0, 0, W, H);
  // 绢纹
  const r = rng(606);
  ctx.strokeStyle = 'rgba(120,100,60,.08)'; ctx.lineWidth = 1;
  for (let i = 0; i < 70; i++) { const y = r() * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (r() - 0.5) * 6); ctx.stroke(); }

  // 镜头：先远景，再推近找鹈鹕
  const zk = sstep(1.9, 3.4, u) * (1 - sstep(4.7, 5.6, u));
  const z = 1 + zk * 0.55;
  const rx = 560, ry = 830;   // 鹈鹕所在点（缩放中心）
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(z, z);
  ctx.translate(-lerp(W / 2, rx, zk), -lerp(H / 2, ry, zk));

  // 远山（三层）
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = ['#c3b58f', '#a89c78', '#7f775e'][layer];
    ctx.beginPath();
    const base = 600 - layer * 40;
    ctx.moveTo(-300, base + 200);
    for (let x = -300; x <= W + 300; x += 40) {
      const hgt = 60 + layer * 60 + Math.sin(x * 0.004 + layer * 2.1) * 34 * (layer + 1) + hash(x * 0.01 + layer) * 22;
      ctx.lineTo(x, base - hgt);
    }
    ctx.lineTo(W + 300, 900); ctx.lineTo(-300, 900); ctx.closePath(); ctx.fill();
  }
  // 主峰（巨碑式）
  ctx.fillStyle = '#5b5546';
  ctx.beginPath();
  ctx.moveTo(760, 760); ctx.lineTo(900, 330); ctx.lineTo(1000, 230); ctx.lineTo(1080, 280); ctx.lineTo(1150, 220);
  ctx.lineTo(1250, 320); ctx.lineTo(1360, 760); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(30,28,22,.35)';
  ctx.beginPath(); ctx.moveTo(1000, 230); ctx.lineTo(1080, 280); ctx.lineTo(1150, 220); ctx.lineTo(1120, 420); ctx.lineTo(1010, 380); ctx.closePath(); ctx.fill();
  // 皴法（短竖线）
  ctx.strokeStyle = 'rgba(30,28,20,.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 150; i++) {
    const x = 800 + hash(i * 3.3) * 520, y = 300 + hash(i * 7.1) * 380;
    if (y < 760 && x > 800 && x < 1350) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (hash(i) - 0.5) * 16, y + 26 + hash(i + 9) * 30); ctx.stroke(); }
  }
  // 云雾
  for (const [cx, cy, ww] of [[700, 640, 900], [1300, 520, 760], [980, 760, 1200]]) softBlob(ctx, cx, cy, ww * 0.55, 'rgba(236,227,205,.85)', 0.6);

  // 瀑布
  ctx.strokeStyle = 'rgba(245,240,225,.8)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(1210, 470); ctx.lineTo(1210, 700); ctx.stroke();

  // 松树
  drawPine(ctx, 330, 800, 1.0, '#2e2a20');
  drawPine(ctx, 1580, 810, 0.86, '#2e2a20');

  // 拱桥
  ctx.strokeStyle = '#3a3428'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(440, 856); ctx.quadraticCurveTo(560, 806, 680, 856); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(452, 878); ctx.quadraticCurveTo(560, 832, 668, 878); ctx.stroke();

  // 鹈鹕：很小
  const P = poseAt(t, 0);
  drawRider(ctx, rx, ry, 0.42, P, {
    color: { tire: '#2a251c', rim: '#5a4f3a', frame: '#5a4f3a', frameDark: '#3a3226', saddle: '#2a251c', chain: '#2a251c', crank: '#5a4f3a', basket: '#b59c6a', basketDark: '#6e5a38', body: '#f1e8d2', bodyShade: '#ddceaa', outline: '#2a251c', beak: '#c98a2e', beakTop: '#b8781f', pouch: '#d9a33b', pouchShade: '#a8731d', eye: '#1a1410', cap: '#3a2a1c', capDark: '#24180f', scarf: '#8c3a2a', scarfLight: '#b9644c', leg: '#c98a2e', legDark: '#9a6a1f', foot: '#c98a2e' },
    lw: 5,
  });
  ctx.restore();

  // 近景留白雾气（不随缩放）
  const m = ctx.createLinearGradient(0, 0, 0, 260);
  m.addColorStop(0, 'rgba(236,227,205,1)'); m.addColorStop(1, 'rgba(236,227,205,0)');
  ctx.fillStyle = m; ctx.fillRect(0, 0, W, 260);

  // 题款 + 印
  ctx.save();
  ctx.globalAlpha = 1 - zk * 0.5;
  vtext(ctx, '鹈鹕测试', 1700, 250, 62, 10, { color: '#2a251c', weight: 700 });
  vtext(ctx, '溪山行旅', 1616, 420, 30, 8, { color: 'rgba(42,37,28,.8)', weight: 400 });
  seal(ctx, 1690, 600, 52, '测', '#a8321f');
  ctx.restore();

  grainOverlay(ctx, W, H, 26, 0.06, 'multiply');
  vignette(ctx, W, H, 0.2, '60,50,25');
}

function drawPine(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.fillStyle = col;
  ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(20, -120, -14, -240); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    const yy = -200 + i * 44, dir = i % 2 ? 1 : -1;
    ctx.beginPath(); ctx.moveTo(-6, yy); ctx.quadraticCurveTo(dir * 74, yy - 12, dir * 96, yy + 6); ctx.stroke();
    for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(dir * (24 + k * 12), yy - 4 + k * 0.5); ctx.lineTo(dir * (30 + k * 12), yy - 26 - k * 2); ctx.stroke(); }
  }
  ctx.restore();
}

// ———————————————————— 07 文艺复兴 ————————————————————
export function era7(ctx, u, t) {
  ctx.fillStyle = '#e3d2ac'; ctx.fillRect(0, 0, W, H);
  const r = rng(707);
  for (let i = 0; i < 26; i++) softBlob(ctx, r() * W, r() * H, 100 + r() * 240, 'rgba(160,130,80,.12)', 0.7);

  const sep = '#4a3524';
  // 远景：雾中的佛罗伦萨穹顶
  ctx.fillStyle = 'rgba(120,100,70,.35)';
  ctx.beginPath(); ctx.moveTo(1400, 700); ctx.lineTo(1400, 560); ctx.quadraticCurveTo(1480, 430, 1560, 560); ctx.lineTo(1560, 700); ctx.closePath(); ctx.fill();
  ctx.fillRect(1380, 620, 210, 80);
  ctx.fillStyle = 'rgba(120,100,70,.22)';
  ctx.beginPath(); ctx.moveTo(500, 700); ctx.lineTo(560, 520); ctx.lineTo(600, 600); ctx.lineTo(660, 500); ctx.lineTo(700, 700); ctx.closePath(); ctx.fill();

  // 维特鲁威式圆+方（几何手稿）
  ctx.strokeStyle = 'rgba(74,53,36,.55)'; ctx.lineWidth = 2.2;
  circ(ctx, 960, 520, 360); ctx.stroke();
  ctx.strokeRect(960 - 318, 520 - 318, 636, 636);
  ctx.strokeStyle = 'rgba(74,53,36,.3)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(960, 130); ctx.lineTo(960, 910); ctx.moveTo(590, 520); ctx.lineTo(1330, 520); ctx.stroke();
  // 圆周刻度
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ctx.beginPath(); ctx.moveTo(960 + Math.cos(a) * 352, 520 + Math.sin(a) * 352); ctx.lineTo(960 + Math.cos(a) * 368, 520 + Math.sin(a) * 368); ctx.stroke(); }

  // 达芬奇式镜像字（左下，避开标题）
  ctx.save(); ctx.translate(470, 700); ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(74,53,36,.78)'; ctx.textAlign = 'left';
  ctx.font = `italic 26px ${FONTS.serif}`;
  ctx.fillText('Studi del pellicano in bicicletta', 0, 0);
  ctx.fillText('proportioni del moto e del becco', 0, 36);
  ctx.fillText('fatto a Firenze, l\'anno 1490', 0, 72);
  ctx.restore();
  ctx.save(); ctx.translate(430, 836); ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(74,53,36,.65)'; ctx.font = `italic 22px ${FONTS.serif}`;
  ctx.fillText('la macchina volante', 0, 0); ctx.restore();

  // 飞行器小草图（右上）
  ctx.strokeStyle = 'rgba(74,53,36,.6)'; ctx.lineWidth = 2.4;
  ctx.save(); ctx.translate(1560, 250); ctx.rotate(-0.2);
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.quadraticCurveTo(0, -44, 70, 0); ctx.quadraticCurveTo(0, 22, -70, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 44); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 44, 14, 0, TAU); ctx.stroke();
  ctx.restore();

  // 地面：透视砖缝
  ctx.strokeStyle = 'rgba(74,53,36,.28)'; ctx.lineWidth = 1.6;
  for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(960 + i * 60, 800); ctx.lineTo(960 + i * 240, H); ctx.stroke(); }
  for (let k = 0; k < 6; k++) { const y = 820 + k * k * 12 + k * 26; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  const P = poseAt(t, 0);
  drawRider(ctx, 960, GY + 8, 0.93, P, {
    color: { tire: '#3a2817', rim: '#8a6a3a', frame: '#7a4a22', frameDark: '#5a3417', saddle: '#3a2817', chain: '#3a2817', crank: '#8a6a3a', basket: '#b98a3e', basketDark: '#7a5a22', body: '#f2e6c9', bodyShade: '#d8c39a', outline: '#3e2c19', beak: '#c4852f', beakTop: '#b06f22', pouch: '#d8a244', pouchShade: '#a2742a', eye: '#22170c', cap: '#7a2d1f', capDark: '#5a1f14', scarf: '#7a2d1f', scarfLight: '#a85742', leg: '#b06f22', legDark: '#8a5318', foot: '#b06f22' },
    lw: 4,
  });

  // 阴影排线（右下）
  ctx.strokeStyle = 'rgba(74,53,36,.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(1320 + i * 14, 900); ctx.lineTo(1380 + i * 14, 860); ctx.stroke(); }

  grainOverlay(ctx, W, H, 27, 0.065, 'multiply');
  vignette(ctx, W, H, 0.26, '50,35,10');
}

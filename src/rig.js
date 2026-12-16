// rig.js — 共用骨架：同一只鹈鹕、同一辆自行车，每个时代用自己的笔法重画。
// 坐标系：原点 = 两轮接地点中点，y 向下为正（画布坐标）。
import { TAU, clamp, lerp, rgba } from './config.js';
import { circ, rrect, poly } from './kit.js';

export const R = 92;
export const GEAR = 1.9;

export const RIG = {
  R,
  rearHub: { x: -238, y: -R },
  frontHub: { x: 238, y: -R },
  bb: { x: -14, y: -106 },
  crankLen: 48,
  seatTop: { x: -132, y: -352 },
  saddle: { x: -146, y: -374 },
  headTop: { x: 150, y: -428 },
  headBot: { x: 168, y: -330 },
  stemTop: { x: 150, y: -452 },
  grip: { x: 214, y: -472 },
  grip2: { x: 176, y: -468 },
  hip: { x: -120, y: -400 },
  thigh: 172,
  shin: 208,
  body: { x: -34, y: -470, rx: 168, ry: 116, rot: -0.12 },
  head: { x: 152, y: -702, r: 52 },
  eye: { x: 170, y: -722, r: 13 },
  basket: { x: 142, y: -552, w: 132, h: 86 },
  rack: { x: -300, y: -302, w: 130, h: 14 },
};

// 两段骨骼 IK：hip → foot，膝朝前（+x）
export function solveLeg(hip, foot, L1, L2) {
  const dx = foot.x - hip.x, dy = foot.y - hip.y;
  let d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(L1 - L2) + 0.01, L1 + L2 - 0.01);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / Math.hypot(dx, dy || 1e-6), uy = dy / Math.hypot(dx, dy || 1e-6);
  // 垂直方向选膝朝前（右侧）
  const nx = uy, ny = -ux;
  return { x: hip.x + ux * a + nx * h, y: hip.y + uy * a + ny * h };
}

// 每帧骨架参数
export function poseAt(t, phase = 0) {
  const crank = TAU * (t + phase) * 1.0;      // 1 圈 / 秒 = 2 拍
  const wheelAng = crank * GEAR;
  const bob = Math.sin(crank * 2) * 3.2;
  const sway = Math.sin(crank) * 0.012;
  const pN = { x: RIG.bb.x + Math.cos(crank) * RIG.crankLen, y: RIG.bb.y + Math.sin(crank) * RIG.crankLen };
  const pF = { x: RIG.bb.x + Math.cos(crank + Math.PI) * RIG.crankLen, y: RIG.bb.y + Math.sin(crank + Math.PI) * RIG.crankLen };
  const hipN = { x: RIG.hip.x + 4, y: RIG.hip.y + bob };
  const hipF = { x: RIG.hip.x - 10, y: RIG.hip.y + bob };
  const footN = { x: pN.x + 2, y: pN.y - 10 };
  const footF = { x: pF.x - 2, y: pF.y - 10 };
  const kneeN = solveLeg(hipN, footN, RIG.thigh, RIG.shin);
  const kneeF = solveLeg(hipF, footF, RIG.thigh, RIG.shin);
  const speed = R * GEAR * TAU; // px/s at scale 1
  return { t, crank, wheelAng, bob, sway, pN, pF, hipN, hipF, footN, footF, kneeN, kneeF, speed };
}

// —— 默认配色（各时代可以覆写）——
export const COL = {
  tire: '#1c1c1e', rim: '#c8ccd0', frame: '#d94f3d', frameDark: '#a8382a', saddle: '#2c2622',
  chain: '#3a3a3a', crank: '#7a7a7a', basket: '#c99a5b', basketDark: '#8a6236',
  body: '#fbf8ef', bodyShade: '#e9e1cc', outline: '#1d222b', outline2: '#2c313b',
  beak: '#f7a83c', beakTop: '#f0912a', pouch: '#f8bc5a', pouchShade: '#e79a2c',
  eye: '#111418', cap: '#4b2f86', capDark: '#34206a', scarf: '#6a3fa0', scarfLight: '#9a6fd0',
  leg: '#e08a28', legDark: '#b86a1c', foot: '#e08a28',
};

function tube(ctx, a, b, lw, color) {
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
  ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke();
}

export function drawWheel(ctx, hub, ang, o) {
  const col = { ...COL, ...(o.color || o) };
  ctx.save();
  // tire
  ctx.lineWidth = o.tireW ?? 11; ctx.strokeStyle = col.tire;
  ctx.beginPath(); ctx.arc(hub.x, hub.y, R - (o.tireW ?? 11) / 2, 0, TAU); ctx.stroke();
  // rim
  ctx.lineWidth = 4; ctx.strokeStyle = col.rim;
  ctx.beginPath(); ctx.arc(hub.x, hub.y, R - 16, 0, TAU); ctx.stroke();
  // spokes
  ctx.lineWidth = 2.2; ctx.strokeStyle = col.rim;
  const n = o.spokes ?? 12;
  for (let i = 0; i < n; i++) {
    const a = ang + (i / n) * TAU;
    ctx.beginPath();
    ctx.moveTo(hub.x + Math.cos(a) * 10, hub.y + Math.sin(a) * 10);
    ctx.lineTo(hub.x + Math.cos(a) * (R - 18), hub.y + Math.sin(a) * (R - 18));
    ctx.stroke();
  }
  ctx.fillStyle = col.rim; circ(ctx, hub.x, hub.y, 9); ctx.fill();
  ctx.fillStyle = col.tire; circ(ctx, hub.x, hub.y, 4); ctx.fill();
  ctx.restore();
}

// 自行车（不含骑手）
export function drawBike(ctx, P, o = {}) {
  const col = { ...COL, ...(o.color || o) };
  const lw = o.frameW ?? 11;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 后轮、前轮
  drawWheel(ctx, RIG.rearHub, P.wheelAng, o);
  drawWheel(ctx, RIG.frontHub, P.wheelAng, o);

  // 链条
  if (!o.noChain) {
    ctx.strokeStyle = col.chain; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(RIG.bb.x, RIG.bb.y - 26); ctx.lineTo(RIG.rearHub.x, RIG.rearHub.y - 16);
    ctx.moveTo(RIG.bb.x, RIG.bb.y + 26); ctx.lineTo(RIG.rearHub.x, RIG.rearHub.y + 16);
    ctx.stroke();
  }
  // 车架
  const f = col.frame;
  tube(ctx, RIG.seatTop, RIG.bb, lw, f);
  tube(ctx, RIG.seatTop, RIG.headTop, lw, f);
  tube(ctx, RIG.bb, RIG.headBot, lw, f);
  tube(ctx, RIG.headTop, RIG.headBot, lw, f);
  tube(ctx, RIG.seatTop, RIG.rearHub, lw * 0.85, f);
  tube(ctx, RIG.bb, RIG.rearHub, lw * 0.85, f);
  tube(ctx, RIG.headBot, RIG.frontHub, lw * 0.85, f);
  // 座杆 + 鞍座
  tube(ctx, RIG.seatTop, RIG.saddle, lw * 0.7, col.rim);
  ctx.fillStyle = col.saddle;
  ctx.beginPath();
  ctx.ellipse(RIG.saddle.x - 6, RIG.saddle.y, 56, 12, -0.06, 0, TAU); ctx.fill();
  // 车把
  ctx.strokeStyle = col.rim; ctx.lineWidth = lw * 0.75;
  ctx.beginPath();
  ctx.moveTo(RIG.headTop.x, RIG.headTop.y);
  ctx.lineTo(RIG.stemTop.x, RIG.stemTop.y);
  ctx.quadraticCurveTo(196, -474, RIG.grip.x, RIG.grip.y);
  ctx.stroke();
  ctx.fillStyle = col.saddle;
  circ(ctx, RIG.grip.x, RIG.grip.y, 7); ctx.fill();
  // 链轮
  ctx.strokeStyle = col.crank; ctx.lineWidth = 5;
  circ(ctx, RIG.bb.x, RIG.bb.y, 25); ctx.stroke();
  // 曲柄 + 踏板（先远后近）
  for (const [p, isFar] of [[P.pF, true], [P.pN, false]]) {
    ctx.strokeStyle = isFar ? col.frameDark : col.crank; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(RIG.bb.x, RIG.bb.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.fillStyle = col.saddle;
    rrect(ctx, p.x - 17, p.y - 5, 34, 9, 4); ctx.fill();
  }
  // 车筐（可选）
  if (!o.noBasket) {
    const b = RIG.basket;
    ctx.fillStyle = col.basket; ctx.strokeStyle = col.basketDark; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + b.w, b.y);
    ctx.lineTo(b.x + b.w - 10, b.y + b.h); ctx.lineTo(b.x + 10, b.y + b.h); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2; ctx.globalAlpha = 0.55;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(b.x + i * 24, b.y + 4); ctx.lineTo(b.x + 14 + i * 21, b.y + b.h - 4); ctx.stroke(); }
    for (let j = 1; j < 3; j++) { ctx.beginPath(); ctx.moveTo(b.x + 6, b.y + j * 26); ctx.lineTo(b.x + b.w - 6, b.y + j * 26); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// 鹈鹕（坐在车上）
export function drawPelican(ctx, P, o = {}) {
  const c = { ...COL, ...o.color };
  const out = o.outline === false ? null : (c.outline);
  const lw = o.lw ?? 4.5;
  const bb = P.bob;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  // —— 远侧腿 ——
  ctx.strokeStyle = c.legDark; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(P.hipF.x, P.hipF.y); ctx.lineTo(P.kneeF.x, P.kneeF.y); ctx.lineTo(P.footF.x, P.footF.y); ctx.stroke();
  // 远脚掌
  ctx.fillStyle = c.legDark;
  ctx.beginPath(); ctx.ellipse(P.footF.x + 12, P.footF.y + 2, 24, 8, 0.08, 0, TAU); ctx.fill();

  // —— 尾羽 ——
  ctx.fillStyle = c.body; if (out) { ctx.strokeStyle = out; ctx.lineWidth = lw; }
  ctx.beginPath();
  ctx.moveTo(RIG.body.x - 120, RIG.body.y - 10 + bb);
  ctx.lineTo(RIG.body.x - 268, RIG.body.y - 40 + bb);
  ctx.lineTo(RIG.body.x - 224, RIG.body.y + 4 + bb);
  ctx.lineTo(RIG.body.x - 272, RIG.body.y + 22 + bb);
  ctx.lineTo(RIG.body.x - 210, RIG.body.y + 34 + bb);
  ctx.lineTo(RIG.body.x - 238, RIG.body.y + 62 + bb);
  ctx.lineTo(RIG.body.x - 130, RIG.body.y + 60 + bb);
  ctx.closePath();
  ctx.fill(); if (out) ctx.stroke();

  // —— 躯干 ——
  ctx.beginPath();
  ctx.ellipse(RIG.body.x, RIG.body.y + bb, RIG.body.rx, RIG.body.ry, RIG.body.rot, 0, TAU);
  ctx.fillStyle = c.body; ctx.fill(); if (out) ctx.stroke();
  // 腹部阴影
  ctx.save();
  ctx.beginPath(); ctx.ellipse(RIG.body.x, RIG.body.y + bb, RIG.body.rx - 4, RIG.body.ry - 4, RIG.body.rot, 0, TAU); ctx.clip();
  ctx.fillStyle = c.bodyShade; ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.ellipse(RIG.body.x - 30, RIG.body.y + 94 + bb, 150, 62, RIG.body.rot, 0, TAU); ctx.fill();
  ctx.restore();

  // —— 翅膀（折叠，在体侧）——
  ctx.fillStyle = o.wingColor ?? c.body;
  ctx.beginPath();
  ctx.moveTo(RIG.body.x + 52, RIG.body.y - 46 + bb);
  ctx.quadraticCurveTo(RIG.body.x - 60, RIG.body.y - 82 + bb, RIG.body.x - 172, RIG.body.y - 26 + bb);
  ctx.quadraticCurveTo(RIG.body.x - 232, RIG.body.y + 18 + bb, RIG.body.x - 148, RIG.body.y + 58 + bb);
  ctx.quadraticCurveTo(RIG.body.x - 52, RIG.body.y + 70 + bb, RIG.body.x + 36, RIG.body.y + 30 + bb);
  ctx.closePath(); ctx.fill(); if (out) ctx.stroke();
  // 羽毛线
  ctx.strokeStyle = o.featherColor ?? 'rgba(60,60,70,.28)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(RIG.body.x - 30 - i * 22, RIG.body.y + 6 + i * 8 + bb);
    ctx.quadraticCurveTo(RIG.body.x - 90 - i * 22, RIG.body.y + 20 + i * 9 + bb, RIG.body.x - 138 - i * 16, RIG.body.y + 40 + i * 7 + bb);
    ctx.stroke();
  }

  // —— 脖子 ——
  const neck = () => {
    ctx.beginPath();
    ctx.moveTo(RIG.body.x + 62, RIG.body.y - 30 + bb);
    ctx.bezierCurveTo(RIG.body.x + 118, RIG.body.y - 90 + bb, 118, -648 + bb * 0.5, 150, -676 + bb * 0.5);
  };
  if (out) { neck(); ctx.lineWidth = 64; ctx.strokeStyle = out; ctx.stroke(); }
  neck(); ctx.lineWidth = 54; ctx.strokeStyle = c.body; ctx.stroke();

  // —— 头 ——
  const hx = RIG.head.x, hy = RIG.head.y + bb * 0.5;
  ctx.fillStyle = c.body; if (out) { ctx.strokeStyle = out; ctx.lineWidth = lw; }
  circ(ctx, hx, hy, RIG.head.r); ctx.fill(); if (out) ctx.stroke();

  // 冠羽（后脑 3 根小翘羽）
  ctx.strokeStyle = out ?? c.body; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(hx - 36 + i * 6, hy - 36 + i * 4);
    ctx.quadraticCurveTo(hx - 62 - i * 10, hy - 56 - i * 8, hx - 76 - i * 12, hy - 40 - i * 6);
    ctx.stroke();
  }

  // —— 喙（上）+ 喉囊（下）——
  const bx = hx + 34, by = hy - 6;
  // 上喙
  ctx.beginPath();
  ctx.moveTo(bx, by - 10);
  ctx.quadraticCurveTo(bx + 150, by - 26, bx + 322, by + 30);
  ctx.quadraticCurveTo(bx + 340, by + 40, bx + 320, by + 50);
  ctx.quadraticCurveTo(bx + 150, by + 6, bx + 2, by + 22);
  ctx.closePath();
  ctx.fillStyle = c.beakTop; ctx.fill(); if (out) ctx.stroke();
  // 喉囊
  ctx.beginPath();
  ctx.moveTo(bx + 4, by + 20);
  ctx.bezierCurveTo(bx + 70, by + 160, bx + 250, by + 120, bx + 322, by + 46);
  ctx.quadraticCurveTo(bx + 150, by + 8, bx + 4, by + 20);
  ctx.closePath();
  ctx.fillStyle = c.pouch; ctx.fill(); if (out) ctx.stroke();
  // 喉囊褶子
  ctx.strokeStyle = rgba(c.pouchShade, 0.85); ctx.lineWidth = 2.2;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(bx + 30 + i * 20, by + 30 + i * 12);
    ctx.quadraticCurveTo(bx + 90 + i * 20, by + 96 - i * 6, bx + 172 + i * 30, by + 82 - i * 4);
    ctx.stroke();
  }

  // —— 眼 ——
  ctx.fillStyle = c.body; if (out) { ctx.strokeStyle = out; ctx.lineWidth = lw * 0.8; }
  circ(ctx, RIG.eye.x, RIG.eye.y + bb * 0.5, RIG.eye.r); ctx.fill(); if (out) ctx.stroke();
  ctx.fillStyle = c.eye; circ(ctx, RIG.eye.x + 3, RIG.eye.y + bb * 0.5, 7); ctx.fill();
  ctx.fillStyle = '#fff'; circ(ctx, RIG.eye.x + 6, RIG.eye.y - 3 + bb * 0.5, 2.4); ctx.fill();
  // 眉（一撇，显得很认真）
  ctx.strokeStyle = out ?? c.eye; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(RIG.eye.x - 18, RIG.eye.y - 16 + bb * 0.5); ctx.quadraticCurveTo(RIG.eye.x + 2, RIG.eye.y - 26 + bb * 0.5, RIG.eye.x + 20, RIG.eye.y - 18 + bb * 0.5); ctx.stroke();

  // —— 头盔 / 帽子 ——
  if (o.cap !== false) {
    const hc = c.cap, hcd = c.capDark;
    ctx.fillStyle = hc; ctx.strokeStyle = out ?? '#1a1a1a'; ctx.lineWidth = lw * 0.8;
    ctx.beginPath();
    ctx.arc(hx, hy - 8, RIG.head.r + 8, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(hx + 30, hy - 58, hx + 6, hy - 58);
    ctx.closePath(); ctx.fill(); if (out) ctx.stroke();
    // 帽檐
    ctx.beginPath();
    ctx.moveTo(hx + 22, hy - 46); ctx.quadraticCurveTo(hx + 92, hy - 44, hx + 88, hy - 28);
    ctx.quadraticCurveTo(hx + 56, hy - 30, hx + 22, hy - 34); ctx.closePath();
    ctx.fillStyle = hcd; ctx.fill(); if (out) ctx.stroke();
    // 条纹
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx - 34, hy - 50); ctx.quadraticCurveTo(hx, hy - 64, hx + 34, hy - 50); ctx.stroke();
  }

  // —— 围巾（紫色，自由之紫）——
  if (o.scarf !== false) {
    const t = P.t, sx = 96, sy = -612 + bb * 0.5;
    ctx.strokeStyle = c.scarf; ctx.lineWidth = 20; ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    for (let i = 1; i <= 14; i++) {
      const k = i / 14;
      const x = sx - k * 330;
      const y = sy + 26 * Math.sin(k * 5.4 - t * 7.5) * (0.25 + k) + k * 32;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = c.scarfLight; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 5);
    for (let i = 1; i <= 14; i++) {
      const k = i / 14;
      ctx.lineTo(sx - k * 330, sy - 5 + 26 * Math.sin(k * 5.4 - t * 7.5) * (0.25 + k) + k * 32);
    }
    ctx.stroke();
    // 脖子上的结
    ctx.fillStyle = c.scarf; ctx.strokeStyle = out ?? c.scarf; ctx.lineWidth = lw * 0.6;
    ctx.beginPath(); ctx.ellipse(90, -614 + bb * 0.5, 30, 14, -0.35, 0, TAU); ctx.fill(); if (out) ctx.stroke();
  }

  // —— 近侧腿 ——
  ctx.strokeStyle = c.leg; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(P.hipN.x, P.hipN.y); ctx.lineTo(P.kneeN.x, P.kneeN.y); ctx.lineTo(P.footN.x, P.footN.y); ctx.stroke();
  ctx.fillStyle = c.foot;
  ctx.beginPath(); ctx.ellipse(P.footN.x + 14, P.footN.y + 2, 27, 9, 0.08, 0, TAU); ctx.fill();

  // —— 扶着车把的翅膀（手）——
  ctx.strokeStyle = out ?? c.body; ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(RIG.body.x + 120, RIG.body.y - 46 + bb);
  ctx.quadraticCurveTo(132, -500 + bb, RIG.grip2.x, RIG.grip2.y);
  ctx.stroke();
  ctx.strokeStyle = c.body; ctx.lineWidth = 22; ctx.stroke();
  ctx.fillStyle = c.beak; circ(ctx, RIG.grip2.x, RIG.grip2.y, 14); ctx.fill();
  ctx.restore();
}

// 整车 + 骑手：放在 (cx, gy) 地面点
export function drawRider(ctx, cx, gy, s, P, o = {}) {
  ctx.save();
  ctx.translate(cx, gy);
  ctx.scale(s, s);
  if (o.lean) ctx.rotate(o.lean);
  if (o.noBike !== true) drawBike(ctx, P, o);
  drawPelican(ctx, P, o);
  ctx.restore();
}

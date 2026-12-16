// kit.js — 共用绘图工具包（Canvas 2D，纯函数、确定性）
export { TAU, clamp, lerp, smooth, sstep, fract, hash, rng, DEG, easeInOutCubic, easeOut, easeOutBack, easeIn, hexRGB, rgba, mixHex } from './config.js';
import { TAU, clamp, lerp, smooth, sstep, fract, hash, rng, DEG, easeOut, easeOutBack, easeIn, easeInOutCubic, rgba } from './config.js';

export const FONTS = {
  song: '"Songti SC", "STSong", "Noto Serif CJK SC", "Noto Serif SC", "SimSun", serif',
  hei: '"PingFang SC", "Hiragino Sans GB", "Heiti SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif',
  kai: '"Kaiti SC", "STKaiti", "KaiTi", "BiauKai", "Songti SC", serif',
  serif: '"Baskerville", "Didot", "Times New Roman", Georgia, serif',
  sans: '"Helvetica Neue", "Avenir Next", "Arial", sans-serif',
  mono: '"SF Mono", "Menlo", "Courier New", monospace',
};

// ---------- 路径 ----------
export function poly(ctx, pts, close = true) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  if (close) ctx.closePath();
}
export function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
export function seg(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
export function blobPts(cx, cy, rx, ry, n = 16, wob = 0, seed = 1, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rot;
    const k = 1 + wob * (hash(seed * 13.1 + i * 7.7) - 0.5) * 2;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}
export function smoothPath(ctx, pts, close = true) {
  // Catmull-Rom-ish quadratic path through points
  const n = pts.length;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % n];
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
    ctx.quadraticCurveTo(p0[0], p0[1], mx, my);
  }
  if (close) ctx.closePath();
}

// ---------- 文字 ----------
export function text(ctx, str, x, y, o = {}) {
  const { size = 32, color = '#111', font = 'song', weight = '400', italic = false, align = 'left', baseline = 'alphabetic', spacing = 0, alpha = 1, shadow = null } = o;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha *= alpha;
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${FONTS[font] || font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillStyle = color;
  if (spacing) ctx.letterSpacing = spacing + 'px';
  if (shadow) { ctx.shadowColor = shadow.color || 'rgba(0,0,0,.5)'; ctx.shadowBlur = shadow.blur ?? 8; ctx.shadowOffsetY = shadow.y ?? 2; ctx.shadowOffsetX = shadow.x ?? 0; }
  ctx.fillText(str, x, y);
  if (spacing) ctx.letterSpacing = '0px';
  ctx.restore();
}

// 逐字排版（无 letterSpacing 兼容 fallback）；返回总宽
export function spacedText(ctx, str, x, y, o = {}) {
  const { spacing = 2 } = o;
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${FONTS[o.font || 'serif'] || o.font}`;
  ctx.fillStyle = o.color || '#111';
  ctx.textBaseline = o.baseline || 'alphabetic';
  ctx.textAlign = 'left';
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  const chars = [...str];
  let total = 0;
  const widths = chars.map((c) => { const w = ctx.measureText(c).width; total += w + spacing; return w; });
  total -= spacing;
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i] + spacing; });
  ctx.restore();
  return total;
}

export function measureText(ctx, str, o = {}) {
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${FONTS[o.font || 'serif'] || o.font}`;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

export function wrapText(ctx, str, x, y, maxW, lineH, o = {}) {
  ctx.save();
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${o.size || 32}px ${FONTS[o.font || 'serif'] || o.font}`;
  const words = [...str];
  let line = '', yy = y;
  for (const ch of words) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillStyle = o.color || '#111';
      ctx.fillText(line, x, yy);
      line = ch; yy += lineH;
    } else line = test;
  }
  if (line) { ctx.fillStyle = o.color || '#111'; ctx.fillText(line, x, yy); }
  ctx.restore();
  return yy + lineH;
}

// ---------- 纹理 / 颗粒 ----------
const _tiles = new Map();
export function grainTile(seed = 1, size = 256, mode = 'overlay') {
  const key = seed + ':' + size + ':' + mode;
  if (_tiles.has(key)) return _tiles.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const r = rng(seed * 7919 + 13);
  for (let i = 0; i < size * size; i++) {
    const v = mode === 'multiply' ? Math.floor(255 * (1 - 0.22 * r())) : Math.floor(r() * 255);
    img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  _tiles.set(key, c);
  return c;
}

// 整屏叠加噪点（alpha 很低）
export function grainOverlay(ctx, W, H, seed = 1, alpha = 0.06, mode = 'overlay') {
  const tile = grainTile(seed, 256, mode);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = mode;
  const pat = ctx.createPattern(tile, 'repeat');
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// 纸纹：底色 + 细纤维 + 斑点
export function paperBg(ctx, W, H, base = '#f2e8d5', seed = 3, opt = {}) {
  ctx.save();
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  const r = rng(seed);
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = '#6a5a44';
  ctx.lineWidth = 1;
  for (let i = 0; i < 110; i++) {
    const y = r() * H, x = r() * W, len = 30 + r() * 160, ang = (r() - 0.5) * 0.1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke();
  }
  ctx.globalAlpha = 0.035;
  ctx.fillStyle = '#4a3c28';
  for (let i = 0; i < 380; i++) {
    const x = r() * W, y = r() * H, rr = 0.5 + r() * 2.2;
    ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// 暗角
export function vignette(ctx, W, H, strength = 0.35, color = '0,0,0') {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.98);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(1, `rgba(${color},${strength})`);
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// 墨线抖动：在两点之间画一条手绘感的线
export function shakyLine(ctx, x1, y1, x2, y2, seed = 1, amp = 2, n = 6) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const nx = x1 + (x2 - x1) * t, ny = y1 + (y2 - y1) * t;
    const jx = (hash(seed + i * 3.1) - 0.5) * amp, jy = (hash(seed * 1.7 + i * 5.3) - 0.5) * amp;
    pts.push([nx + jx, ny + jy]);
  }
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.stroke();
}

// 画一个「画框」（过框转场用）：金色画框 + 内衬
export function pictureFrame(ctx, x, y, w, h, t = 0, accent = '#c9a227') {
  ctx.save();
  ctx.lineWidth = 10;
  ctx.strokeStyle = accent;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(0,0,0,.55)';
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
  ctx.restore();
}

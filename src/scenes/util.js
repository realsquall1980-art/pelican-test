// scenes/util.js — 场景公用小工具
import { TAU, clamp, lerp, hash, rng } from '../config.js';
import { text, spacedText, FONTS } from '../kit.js';

export function vtext(ctx, str, x, y, size = 40, gap = 6, o = {}) {
  const chars = [...str];
  let yy = y;
  for (const ch of chars) {
    ctx.save();
    ctx.font = `${o.weight || 700} ${size}px ${FONTS[o.font || 'song']}`;
    ctx.fillStyle = o.color || '#222';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch, x, yy);
    ctx.restore();
    yy += size + gap;
  }
  return yy;
}

export function softBlob(ctx, x, y, r, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}

// 希腊回纹（meander）
export function meander(ctx, x, y, w, h, color = '#14100c', lw = 6) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'miter';
  ctx.beginPath();
  const unit = h * 2;
  const n = Math.floor(w / unit);
  for (let i = 0; i < n; i++) {
    const ux = x + i * unit;
    ctx.moveTo(ux, y + h);
    ctx.lineTo(ux, y);
    ctx.lineTo(ux + h, y);
    ctx.lineTo(ux + h, y + h * 0.55);
    ctx.lineTo(ux + h * 0.45, y + h * 0.55);
    ctx.lineTo(ux + h * 0.45, y + h * 0.3);
    ctx.moveTo(ux + h, y + h);
    ctx.lineTo(ux + unit, y + h);
  }
  ctx.stroke();
  ctx.restore();
}

// 半调网点（用于波普）
export function halftone(ctx, x, y, w, h, step, rMax, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let yy = y + step / 2; yy < y + h; yy += step) {
    for (let xx = x + step / 2; xx < x + w; xx += step) {
      const k = 0.35 + 0.65 * hash(xx * 0.37 + yy * 0.11);
      const rad = rMax * k * (0.5 + 0.5 * Math.sin((yy - y) / h * Math.PI));
      if (rad > 0.6) { ctx.beginPath(); ctx.arc(xx, yy, rad, 0, TAU); ctx.fill(); }
    }
  }
  ctx.restore();
}

// 放射线（装饰艺术）
export function sunburst(ctx, cx, cy, r0, r1, n, color, lw = 2, a0 = -Math.PI, a1 = 0) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw;
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n);
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
  }
  ctx.restore();
}

// 手绘折线（云、山）
export function wavy(ctx, x0, x1, y, amp, n, seed = 1) {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = lerp(x0, x1, t);
    const yy = y + Math.sin(t * Math.PI * 2 * (n / 6) + seed) * amp;
    i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
  }
  return (ctx.stroke(), null);
}

export function seal(ctx, x, y, size, str = '测', color = '#b23a2a') {
  ctx.save();
  ctx.fillStyle = color;
  const s = size;
  ctx.fillRect(x, y, s, s);
  ctx.fillStyle = '#f6eedb';
  ctx.fillRect(x + s * 0.07, y + s * 0.07, s * 0.86, s * 0.86);
  ctx.fillStyle = color;
  ctx.fillRect(x + s * 0.12, y + s * 0.12, s * 0.76, s * 0.76);
  ctx.fillStyle = '#f6eedb';
  ctx.font = `800 ${s * 0.6}px ${FONTS.song}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x + s / 2, y + s * 0.52);
  ctx.restore();
}

export function captionBar(ctx, W, zh, en, alpha, o = {}) {
  if (alpha <= 0.002) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const y = o.y ?? 1002;
  ctx.fillStyle = o.bg || 'rgba(16,13,10,.66)';
  const bx = W / 2 - 600, bw = 1200;
  ctx.beginPath();
  const r = 8;
  ctx.moveTo(bx + r, y - 50); ctx.arcTo(bx + bw, y - 50, bx + bw, y + 46, r);
  ctx.arcTo(bx + bw, y + 46, bx, y + 46, r); ctx.arcTo(bx, y + 46, bx, y - 50, r);
  ctx.arcTo(bx, y - 50, bx + bw, y - 50, r); ctx.closePath(); ctx.fill();
  spacedText(ctx, zh, W / 2, y, { size: o.zs || 40, spacing: 3, font: 'song', color: o.fg || '#f6eedb', align: 'center' });
  spacedText(ctx, en, W / 2, y + 28, { size: o.es || 19, spacing: 1, font: 'serif', italic: true, color: o.fg2 || 'rgba(240,230,210,.68)', align: 'center' });
  ctx.restore();
}

// overlays.js — 标题卡（每个时代一张）、底部字幕、水印、进度条
import { W, H, TAU, clamp, lerp, smooth, sstep, rgba, DUR, INTRO, ERAS0, BLOCK } from './config.js';
import { FONTS, rrect, circ, text, spacedText } from './kit.js';
import { seal, vtext } from './scenes/util.js';

// 每个时代标题卡的墨色（浅底用深墨，深底用浅墨）
const TITLE = {
  1: { ink: '#f6ead0', sub: '#f0ddb8', accent: '#8a3a1c', dark: true },
  2: { ink: '#22160c', sub: '#4a3320', accent: '#1f5f8c', dark: false },
  3: { ink: '#1a130d', sub: '#3a2a1c', accent: '#7a2e18', dark: false },
  4: { ink: '#ece3cd', sub: '#c9bda2', accent: '#b23a2a', dark: true },
  5: { ink: '#f4e6c6', sub: '#e0c89a', accent: '#2e5d8c', dark: true },
  6: { ink: '#26221c', sub: '#4a4238', accent: '#b23a2a', dark: false },
  7: { ink: '#3b2c1c', sub: '#5a452e', accent: '#8c3a2a', dark: false },
  8: { ink: '#f2e2bf', sub: '#d9c08e', accent: '#c9972e', dark: true },
  9: { ink: '#1d2a3a', sub: '#3a4a5c', accent: '#c0392b', dark: false },
  10: { ink: '#3a2a1c', sub: '#5a4330', accent: '#e2621a', dark: false },
  11: { ink: '#ffe9a0', sub: '#f2d98c', accent: '#f4c430', dark: true },
  12: { ink: '#3a2a18', sub: '#6a5536', accent: '#b08a2e', dark: false },
  13: { ink: '#2a2118', sub: '#4a3d30', accent: '#8a5a2a', dark: false },
  14: { ink: '#1a1612', sub: '#3a332c', accent: '#d03a26', dark: false },
  15: { ink: '#ecd28a', sub: '#c9a227', accent: '#e8cd7a', dark: true },
  16: { ink: '#17161a', sub: '#3a3630', accent: '#c0392b', dark: false },
  17: { ink: '#141414', sub: '#141414', accent: '#ff2e88', dark: false },
  18: { ink: '#ffffff', sub: '#ffe9a0', accent: '#38e8ff', dark: true, mono: true },
  19: { ink: '#d8fbff', sub: '#8ad4e0', accent: '#00e5ff', dark: true },
  20: { ink: '#1a1612', sub: '#4a4236', accent: '#2a9d8f', dark: false },
};

export function drawTitle(ctx, i, era, u) {
  const st = TITLE[i + 1];
  // 进场：前 0.45 s 淡入 + 轻微上移；退场：最后 0.4 s 淡出
  const a = sstep(0.08, 0.55, u) * (1 - sstep(5.55, 5.9, u));
  if (a <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = a;

  if (i + 1 === 15) { // Art Deco：居中
    spacedText(ctx, era.en, W / 2, 170, { size: 30, spacing: 16, font: 'serif', weight: 700, color: st.sub, align: 'center' });
    spacedText(ctx, era.zh, W / 2, 96, { size: 66, spacing: 20, font: 'song', weight: 700, color: st.ink, align: 'center' });
    ctx.restore(); return;
  }
  if (i + 1 === 18) { // 像素：粗黑描边白字
    ctx.font = `700 62px "Courier New", monospace`;
    ctx.lineWidth = 10; ctx.strokeStyle = '#141414'; ctx.strokeText('18  PIXEL ART', 80, 268);
    ctx.fillStyle = '#ffffff'; ctx.fillText('18  PIXEL ART', 80, 268);
    ctx.font = `700 30px "Courier New", monospace`; ctx.fillStyle = '#ffe9a0';
    ctx.fillText('1985 · 8-BIT PELICAN', 84, 310);
    ctx.restore(); return;
  }
  if (i + 1 === 20) { // AI：左栏
    const x = 96, y = 300;
    ctx.fillStyle = st.accent; rrect(ctx, x, y - 60, 64, 5, 2); ctx.fill();
    ctx.font = `600 22px ${FONTS.sans}`; ctx.fillStyle = st.sub;
    ctx.fillText('20 / 20', x, y - 26);
    ctx.fillStyle = st.ink; ctx.font = `700 66px ${FONTS.song}`; ctx.fillText('AI 时代', x - 3, y + 40);
    ctx.font = `500 22px ${FONTS.mono}`; ctx.fillStyle = st.sub;
    ctx.fillText('THE AI ERA · 2024', x, y + 84);
    ctx.fillText('2020s · 大模型时代', x, y + 116);
    ctx.restore(); return;
  }

  // 默认：左上
  const x = 96, y = 104;
  // 小标签
  ctx.save();
  ctx.globalAlpha = a * 0.9;
  ctx.fillStyle = st.accent; rrect(ctx, x, y - 26, 64, 5, 2); ctx.fill();
  ctx.font = `600 22px ${FONTS.sans}`; ctx.letterSpacing = '3px';
  ctx.fillStyle = st.sub; ctx.fillText(`${String(i + 1).padStart(2, '0')} / 20`, x, y + 12);
  ctx.letterSpacing = '0px';
  ctx.restore();

  // 中文大字
  ctx.fillStyle = st.ink; ctx.textBaseline = 'alphabetic';
  ctx.font = `700 76px ${FONTS.song}`;
  if (st.mono) { ctx.font = '700 58px "Courier New", monospace'; }
  ctx.fillText(era.zh, x - 4, y + 96);

  // 英文 + 年代
  ctx.font = `600 24px ${FONTS.serif}`; ctx.letterSpacing = '5px';
  ctx.fillStyle = st.sub; ctx.fillText(era.en, x, y + 144);
  ctx.letterSpacing = '0px';
  ctx.font = `500 26px ${FONTS.song}`;
  ctx.fillStyle = st.sub; ctx.globalAlpha = a * 0.85;
  ctx.fillText(era.date, x, y + 186);
  ctx.restore();
}

export function drawSubtitle(ctx, era, u) {
  const a = sstep(0.45, 0.95, u) * (1 - sstep(5.3, 5.75, u));
  if (a <= 0.001) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = `700 40px ${FONTS.song}`;
  const w1 = ctx.measureText(era.capZh).width;
  ctx.font = `italic 500 26px ${FONTS.serif}`;
  const w2 = ctx.measureText(era.capEn).width;
  const w = Math.min(W - 120, Math.max(w1, w2) + 110);
  const x = (W - w) / 2, y = 976, h = 86;
  ctx.fillStyle = 'rgba(12,10,8,.68)'; rrect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.fillStyle = 'rgba(244,236,216,.2)'; rrect(ctx, x + 1, y + 1, w - 2, h - 2, 11); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(244,236,216,.22)'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f7eed9'; ctx.font = `700 40px ${FONTS.song}`;
  ctx.fillText(era.capZh, W / 2, y + 45);
  ctx.fillStyle = 'rgba(240,225,195,.78)'; ctx.font = `italic 500 26px ${FONTS.serif}`;
  ctx.fillText(era.capEn, W / 2, y + 76);
  ctx.restore();
}

export function drawWatermark(ctx, i) {
  const st = TITLE[i + 1] || TITLE[1];
  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.font = `600 24px ${FONTS.song}`; ctx.letterSpacing = '4px';
  ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = st.dark ? '#f4ead2' : '#241b10';
  ctx.fillText('自由之紫roy', W - 64, 74);
  ctx.restore();
}

export function drawProgress(ctx, t) {
  const x0 = 0, y = H - 5, w = W, h = 5;
  ctx.fillStyle = 'rgba(20,16,12,.45)'; ctx.fillRect(x0, y, w, h);
  ctx.fillStyle = '#d9b23a'; ctx.fillRect(x0, y, w * clamp(t / DUR), h);
  // 20 个时代刻度
  for (let k = 0; k <= 20; k++) {
    const x = W * (ERAS0 + k * BLOCK) / DUR;
    ctx.fillStyle = 'rgba(255,245,225,.65)'; ctx.fillRect(x - 1, y - 3, 2, 11);
  }
}

// 片头 / 片尾字幕（复用同一套底板）
export function drawCap(ctx, zh, en, a, y = 976) {
  if (a <= 0.001) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = `700 42px ${FONTS.song}`;
  const w1 = ctx.measureText(zh).width;
  ctx.font = `italic 500 26px ${FONTS.serif}`;
  const w2 = ctx.measureText(en).width;
  const w = Math.min(W - 120, Math.max(w1, w2) + 120);
  const x = (W - w) / 2, h = 88;
  ctx.fillStyle = 'rgba(12,10,8,.68)'; rrect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7eed9'; ctx.font = `700 42px ${FONTS.song}`; ctx.fillText(zh, W / 2, y + 46);
  ctx.fillStyle = 'rgba(240,225,195,.78)'; ctx.font = `italic 500 26px ${FONTS.serif}`; ctx.fillText(en, W / 2, y + 77);
  ctx.restore();
}

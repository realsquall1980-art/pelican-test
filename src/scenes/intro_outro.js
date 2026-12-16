// 片头（0–5 s）与片尾《新闻发布会》（125–137 s）
import { W, H, TAU, clamp, lerp, smooth, sstep, easeOut, easeOutBack, easeInOutCubic, rgba } from '../config.js';
import { paperBg, text, spacedText, grainOverlay, vignette, rrect, circ } from '../kit.js';
import { poseAt, drawRider } from '../rig.js';

// ---------- 片头 0–5 s ----------
// 纸面 + 衬线字 + 图一 鹈鹕骑行图（摹本） + 两条字幕 + 出处 + 推入第一版块
export function drawIntro(ctx, t) {
  paperBg(ctx, W, H, '#efe6d0', 3);
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(120,90,40,0)');
  vg.addColorStop(1, 'rgba(120,90,40,0.22)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

  // 上角小标
  const aTop = sstep(0.2, 0.8, t);
  ctx.save(); ctx.globalAlpha = aTop;
  spacedText(ctx, 'PELICAN ART HISTORY  ·  VOL. I', 88, 88, { size: 20, spacing: 6, font: 'serif', color: 'rgba(70,55,35,.6)' });
  spacedText(ctx, '卷一 · 序', W - 88, 88, { size: 24, spacing: 4, font: 'song', color: 'rgba(70,55,35,.6)', align: 'right' });
  ctx.restore();

  // 大标题
  const a1 = sstep(0.25, 0.85, t);
  const rise = (1 - easeOut(clamp((t - 0.25) / 0.8))) * 22;
  ctx.save(); ctx.globalAlpha = a1;
  spacedText(ctx, '鹈鹕测试', 470, 340 + rise, { size: 168, spacing: 30, weight: 800, font: 'song', color: '#1f1810', align: 'center' });
  ctx.restore();
  const a1b = sstep(0.5, 1.1, t);
  ctx.save(); ctx.globalAlpha = a1b;
  ctx.strokeStyle = 'rgba(60,45,28,.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(250, 388); ctx.lineTo(690, 388); ctx.stroke();
  spacedText(ctx, 'THE PELICAN TEST', 470, 434, { size: 34, spacing: 12, font: 'serif', italic: true, color: '#4a3a26', align: 'center' });
  ctx.restore();

  // 「图一 鹈鹕骑行图（摹本）」—— 右侧的素描插图
  const sa = sstep(0.45, 1.15, t);
  if (sa > 0) {
    ctx.save();
    ctx.globalAlpha = sa;
    ctx.translate(1360, 470); ctx.rotate(-0.025);
    const cw = 560, ch = 470;
    // 卡片阴影与纸
    ctx.fillStyle = 'rgba(60,40,15,.14)'; rrect(ctx, -cw / 2 + 8, -ch / 2 + 10, cw, ch, 4); ctx.fill();
    ctx.fillStyle = '#f7f0df'; rrect(ctx, -cw / 2, -ch / 2, cw, ch, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(80,60,35,.55)'; ctx.lineWidth = 1.6; rrect(ctx, -cw / 2, -ch / 2, cw, ch, 4); ctx.stroke();
    // 素描：只用线条的鹈鹕 + 自行车
    const P = poseAt(t, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(-cw / 2 + 14, -ch / 2 + 14, cw - 28, ch - 150); ctx.clip();
    drawRider(ctx, 0, 118, 0.56, P, {
      color: {
        tire: '#3a2d1d', rim: '#5a4a33', frame: '#3a2d1d', frameDark: '#2a2013', saddle: '#3a2d1d',
        chain: '#5a4a33', crank: '#5a4a33', basket: '#efe6d0', basketDark: '#3a2d1d',
        body: '#f7f0df', bodyShade: 'rgba(0,0,0,0)', outline: '#33281a', outline2: '#33281a',
        beak: '#f7f0df', beakTop: '#f7f0df', pouch: '#f7f0df', pouchShade: '#b9a98a',
        eye: '#33281a', cap: '#f7f0df', capDark: '#e7dbc2', scarf: '#f7f0df', scarfLight: '#e7dbc2',
        leg: '#33281a', legDark: '#33281a', foot: '#33281a',
      },
      lw: 3.2, scarf: false,
    });
    ctx.restore();
    // 图注
    ctx.fillStyle = '#2a2015';
    spacedText(ctx, '图一　鹈鹕骑行图（摹本）', 0, ch / 2 - 46, { size: 28, spacing: 3, font: 'song', color: '#2a2015', align: 'center' });
    spacedText(ctx, 'Fig. 1 — Pelican on a Bicycle (copy)', 0, ch / 2 - 16, { size: 17, spacing: 2, font: 'serif', italic: true, color: 'rgba(60,45,28,.7)', align: 'center' });
    ctx.restore();
  }

  // 两条字幕，快速淡入；第二条落在强拍（2.5 s）
  const sub1 = sstep(1.15, 1.45, t) * (1 - sstep(4.35, 4.75, t));
  if (sub1 > 0) {
    ctx.save(); ctx.globalAlpha = sub1;
    ctx.fillStyle = 'rgba(20,15,8,.72)'; rrect(ctx, W / 2 - 520, 890, 1040, 62, 6); ctx.fill();
    spacedText(ctx, '人类自古以来就痴迷于画鹈鹕骑自行车。', W / 2, 934, { size: 40, spacing: 3, font: 'song', color: '#f2e7cf', align: 'center' });
    ctx.restore();
  }
  const sub2 = sstep(2.45, 2.7, t) * (1 - sstep(4.35, 4.75, t));
  if (sub2 > 0) {
    const pop = 1 + 0.04 * (1 - sstep(2.45, 2.75, t));
    ctx.save(); ctx.globalAlpha = sub2;
    ctx.translate(W / 2, 1000); ctx.scale(pop, pop);
    spacedText(ctx, '——早在自行车被发明之前。', 0, 0, { size: 46, spacing: 3, font: 'song', color: '#f6ddb8', align: 'center' });
    ctx.restore();
  }
  const sub3 = sstep(2.95, 3.3, t) * (1 - sstep(4.35, 4.75, t));
  if (sub3 > 0) {
    ctx.save(); ctx.globalAlpha = sub3;
    spacedText(ctx, '——《鹈鹕骑行艺术通史》，卷一（虚构书名）', W / 2, 1058, { size: 22, spacing: 2, font: 'song', color: 'rgba(60,45,28,.72)', align: 'center' });
    ctx.restore();
  }

  // 4.4–5.0：淡出到第一版块
  const outA = sstep(4.4, 5.0, t);
  if (outA > 0) { ctx.fillStyle = `rgba(239,230,208,${outA * 0.85})`; ctx.fillRect(0, 0, W, H); }

  grainOverlay(ctx, W, H, 3, 0.05);
  vignette(ctx, W, H, 0.2, '60,40,15');
}

// ---------- 片尾《新闻发布会》 125–137 s（12 s） ----------
// 展墙 7×3：前 20 格是 20 个时代的答卷；第 21 格是空的新闻发布会席位。
export function drawOutro(ctx, tl, thumbs) {
  // tl = t − 125，范围 0..12
  const WALL_W = 0.9 * W;            // 1728
  const GAP = 18;
  const CW = (WALL_W - 6 * GAP) / 7; // 231.43
  const CH = CW * 9 / 16;            // 130.2
  const X0 = (W - WALL_W) / 2, Y0 = 150;

  // 第 21 格（最后一行最右）
  const cell21 = { x: X0 + 6 * (CW + GAP), y: Y0 + 2 * (CH + GAP), w: CW, h: CH };
  const c21c = { x: cell21.x + CW / 2, y: cell21.y + CH / 2 };

  // 镜头：0–1 全墙；3.4–6.2 推向第 21 格
  const zoomP = easeInOutCubic(clamp((tl - 3.3) / 2.7));
  const ZMAX = 5.0;
  const s = 1 + (ZMAX - 1) * zoomP;
  const fx = lerp(W / 2, c21c.x, zoomP), fy = lerp(H / 2, c21c.y, zoomP);

  // 背景
  ctx.fillStyle = '#0e0d0c'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.5, 1150);
  g.addColorStop(0, 'rgba(255,236,196,.10)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-fx, -fy);

  // 展墙底
  ctx.fillStyle = 'rgba(230,215,185,.05)';
  ctx.fillRect(X0 - 26, Y0 - 26, WALL_W + 52, 3 * CH + 2 * GAP + 52);
  text(ctx, 'THE PELICAN TEST — 20 ANSWERS', X0, Y0 - 48, { size: 20, font: 'serif', color: 'rgba(230,215,185,.55)', spacing: 0 });

  // 前 20 格：各自时代的定格
  for (let i = 0; i < 20; i++) {
    const c = i % 7, r = Math.floor(i / 7);
    const x = X0 + c * (CW + GAP), y = Y0 + r * (CH + GAP);
    ctx.fillStyle = '#0a0908'; ctx.fillRect(x - 3, y - 3, CW + 6, CH + 6);
    const img = thumbs && thumbs[i];
    if (img) ctx.drawImage(img, x, y, CW, CH);
    else { ctx.fillStyle = '#2b2825'; ctx.fillRect(x, y, CW, CH); }
    // 编号角标
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x, y, 34, 22);
    text(ctx, String(i + 1).padStart(2, '0'), x + 5, y + 16, { size: 15, font: 'mono', color: '#e8dcc0' });
    ctx.strokeStyle = 'rgba(201,162,39,.55)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, CW, CH);
  }

  // 第 21 格：空席位（矢量绘制，缩放后仍清晰）
  drawSeatCell(ctx, cell21, tl, zoomP);
  ctx.restore();

  // —— 闪光灯：只在推向第 21 格的强拍上（129.5, 130.0, 130.5 → tl 4.5, 5.0, 5.5）——
  for (const ft of [4.5, 5.0, 5.5]) {
    const d = tl - ft;
    if (d >= 0 && d < 0.35) {
      const k = 1 - d / 0.35;
      ctx.fillStyle = `rgba(255,252,240,${0.55 * k * k})`;
      ctx.fillRect(0, 0, W, H);
      // 星芒
      ctx.save(); ctx.globalAlpha = k * 0.7; ctx.translate(W / 2, H / 2);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 700 * k, Math.sin(a) * 700 * k); ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255,250,230,.5)'; ctx.stroke();
      }
      ctx.restore();
    }
  }

  // —— 字幕（下方居中）——
  const cap = (a, b, zh, en, y = 1000) => {
    const k = sstep(a, a + 0.35, tl) * (1 - sstep(b - 0.35, b, tl));
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(10,9,8,.62)'; rrect(ctx, W / 2 - 560, y - 52, 1120, 92, 8); ctx.fill();
    spacedText(ctx, zh, W / 2, y, { size: 40, spacing: 3, font: 'song', color: '#f5ecd8', align: 'center' });
    spacedText(ctx, en, W / 2, y + 30, { size: 19, spacing: 1.5, font: 'serif', italic: true, color: 'rgba(230,215,185,.66)', align: 'center' });
    ctx.restore();
  };
  cap(0.5, 3.3, '截至目前，人类共提交了 20 份答卷。', 'So far, humanity has submitted twenty answers.');
  cap(6.6, 9.5, '鹈鹕本人对此尚未发表评论。', 'The pelican itself has not yet commented.');

  const cap2 = sstep(10.4, 10.75, tl) * (1 - sstep(11.35, 11.65, tl));
  if (cap2 > 0) {
    ctx.save(); ctx.globalAlpha = cap2;
    spacedText(ctx, '—— 只留下一声车铃。', W / 2, 1010, { size: 40, spacing: 3, font: 'song', color: '#f5ecd8', align: 'center' });
    ctx.restore();
  }

  // 落款 & 收尾
  const aE = sstep(11.2, 11.75, tl);
  if (aE > 0) {
    ctx.save(); ctx.globalAlpha = aE;
    ctx.fillStyle = '#0b0a09'; ctx.fillRect(0, 0, W, H);
    spacedText(ctx, '《鹈鹕测试》', W / 2, H / 2 - 10, { size: 92, spacing: 14, font: 'song', weight: 700, color: '#efe3c8', align: 'center' });
    spacedText(ctx, 'THE PELICAN TEST  ·  137 s  ·  code only', W / 2, H / 2 + 56, { size: 24, spacing: 6, font: 'serif', color: 'rgba(230,215,185,.66)', align: 'center' });
    spacedText(ctx, '自由之紫 roy · 2025', W / 2, H / 2 + 130, { size: 30, spacing: 6, font: 'song', color: 'rgba(230,215,185,.82)', align: 'center' });
    ctx.restore();
  }
  const fo = sstep(11.55, 12.0, tl);
  if (fo > 0) { ctx.fillStyle = `rgba(5,5,5,${fo})`; ctx.fillRect(0, 0, W, H); }

  grainOverlay(ctx, W, H, 11, 0.05);
}

// 第 21 格：新闻发布会空席位
function drawSeatCell(ctx, cell, tl, zoomP) {
  const { x, y, w, h } = cell;
  ctx.save();
  // 背景：深蓝灰幕布
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, '#1d2634'); bg.addColorStop(0.65, '#2b3a4f'); bg.addColorStop(1, '#10151d');
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

  // 幕布褶皱
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = Math.max(2, w / 60);
  for (let i = 0; i < 9; i++) {
    const xx = x + (i + 0.5) * w / 9;
    ctx.beginPath(); ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx + w * 0.03, y + h * 0.5, xx, y + h); ctx.stroke();
  }
  ctx.restore();

  // 局部坐标（把格子放大 100 倍设计，再缩放）
  const s = w / 100;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); // 现在格内是 100 × 56.25 单位
  // 聚光
  const sp = ctx.createLinearGradient(50, 0, 50, 56);
  sp.addColorStop(0, 'rgba(255,240,200,.28)'); sp.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = sp; ctx.beginPath(); ctx.moveTo(43, 0); ctx.lineTo(57, 0); ctx.lineTo(74, 56); ctx.lineTo(26, 56); ctx.closePath(); ctx.fill();

  // 背板上的字
  ctx.fillStyle = 'rgba(240,228,200,.85)';
  ctx.font = `700 5.4px "Songti SC", serif`; ctx.textAlign = 'center';
  ctx.fillText('鹈鹕（本人）', 50, 19);
  ctx.font = `2.6px "Helvetica Neue", sans-serif`; ctx.fillStyle = 'rgba(240,228,200,.55)';
  ctx.fillText('PELICAN · IN PERSON', 50, 23.5);

  // 最后一拍：鹈鹕骑车从席位后方一闪而过（在格内坐标系，画在桌子后面）
  {
    const d = clamp((tl - 9.55) / 0.8);
    if (d > 0 && d < 1 && zoomP > 0.6) {
      const e = easeOut(d);
      const px = lerp(118, -16, e);
      const fade = Math.sin(Math.PI * clamp(d * 1.02, 0, 1));
      ctx.save(); ctx.globalAlpha = 0.95 * fade;
      // 速度线
      ctx.strokeStyle = 'rgba(240,228,200,.55)'; ctx.lineWidth = 0.5; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const yy = 27 + i * 3.6;
        ctx.beginPath(); ctx.moveTo(px - 10 - i * 2.2, yy); ctx.lineTo(px - 26 - i * 3.2, yy); ctx.stroke();
      }
      drawRider(ctx, px, 46.0, 0.033, poseAt(tl * 3.2, 0), {
        color: { tire: '#0a0a0b', rim: '#0a0a0b', frame: '#0a0a0b', frameDark: '#0a0a0b', saddle: '#0a0a0b', chain: '#0a0a0b', crank: '#0a0a0b', basket: '#0a0a0b', basketDark: '#0a0a0b', body: '#0a0a0b', bodyShade: '#0a0a0b', outline: '#0a0a0b', beak: '#0a0a0b', beakTop: '#0a0a0b', pouch: '#0a0a0b', pouchShade: '#0a0a0b', eye: '#e8dcc0', cap: '#0a0a0b', capDark: '#0a0a0b', scarf: '#0a0a0b', scarfLight: '#0a0a0b', leg: '#0a0a0b', legDark: '#0a0a0b', foot: '#0a0a0b' },
        lw: 0.8,
      });
      ctx.restore();
    }
  }

  // 桌子
  ctx.fillStyle = '#8d6b46'; ctx.fillRect(26, 36, 48, 20);
  ctx.fillStyle = '#6f5233'; ctx.fillRect(26, 36, 48, 3.2);
  ctx.fillStyle = '#a88155'; ctx.fillRect(26, 36, 48, 1.2);
  // 桌布/桌沿
  ctx.fillStyle = '#e9dcc0'; ctx.fillRect(26, 36, 48, 1.0);

  // 椅子（空的）：椅背 + 坐垫
  ctx.strokeStyle = '#20140c'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(43, 36); ctx.lineTo(43, 27); ctx.lineTo(57, 27); ctx.lineTo(57, 36); ctx.stroke();
  ctx.fillStyle = '#3a2416'; ctx.fillRect(43, 27, 14, 5.4);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(50, 36, 6, 1.4, 0, 0, TAU); ctx.fill();

  // 一排麦克风（无任何真实媒体标志）
  for (let i = 0; i < 5; i++) {
    const mx = 34 + i * 8;
    ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(mx, 36); ctx.lineTo(mx + (i - 2) * 0.6, 27 - Math.abs(i - 2) * 0.4); ctx.stroke();
    ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.ellipse(mx + (i - 2) * 0.6, 25.4 - Math.abs(i - 2) * 0.4, 1.25, 1.7, (i - 2) * 0.12, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a4a4a'; ctx.fillRect(mx - 0.9, 34.6, 1.8, 1.6);
  }
  // 席卡
  ctx.fillStyle = '#f4ecd8'; ctx.fillRect(42, 32.4, 16, 4.4);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.3; ctx.strokeRect(42, 32.4, 16, 4.4);
  ctx.fillStyle = '#1a1410'; ctx.font = `700 2.5px "Songti SC", serif`; ctx.textAlign = 'center';
  ctx.fillText('鹈鹕（本人）', 50, 35.4);

  ctx.restore();

  // 金色边框
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = Math.max(2.5, w / 40);
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = Math.max(1, w / 90);
  ctx.strokeRect(x + w / 40, y + w / 40, w - w / 20, h - w / 20);
  ctx.restore();
}

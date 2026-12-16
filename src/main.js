// main.js — 时间调度、播放器、导出接口
import { W, H, FPS, N, DUR, ERAS0, BLOCK, INTRO, OUTRO_START, clamp, smooth } from './config.js';
import { ERAS } from './eras.js';
import { ERA_DRAW } from './scenes/index.js';
import { drawIntro, drawOutro } from './scenes/intro_outro.js';
import { drawTitle, drawSubtitle, drawWatermark, drawProgress } from './overlays.js';

let thumbs = null;
function buildThumbs() {
  thumbs = ERAS.map((e, i) => {
    const c = document.createElement('canvas');
    c.width = 480; c.height = 270;
    const g = c.getContext('2d');
    g.scale(480 / W, 270 / H);
    ERA_DRAW[i](g, 2.8, e.start + 2.8);
    return c;
  });
}

export function renderFrame(ctx, t) {
  t = clamp(t, 0, DUR - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);

  if (t < INTRO) {
    drawIntro(ctx, t);
  } else if (t >= OUTRO_START) {
    if (!thumbs) buildThumbs();
    drawOutro(ctx, t - OUTRO_START, thumbs);
    drawProgress(ctx, t);
  } else {
    const i = Math.min(ERAS.length - 1, Math.floor((t - ERAS0) / BLOCK));
    const u = t - (ERAS0 + i * BLOCK);
    const era = ERAS[i];

    // 过画框：镜头轻微推近（进场 1.045→1，出场 1→1.03）
    const z = (1 + 0.045 * (1 - smooth(clamp(u / 0.4)))) * (1 + 0.03 * smooth(clamp((u - 5.62) / 0.38)));
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    ERA_DRAW[i](ctx, u, t);
    ctx.restore();

    // 过框白闪 + 金框
    if (u < 0.3) {
      const k = 1 - u / 0.3;
      ctx.save();
      ctx.globalAlpha = 0.20 * k; ctx.fillStyle = '#f6ecd4'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.8 * k; ctx.strokeStyle = '#e8cd7a'; ctx.lineWidth = 12; ctx.strokeRect(30, 30, W - 60, H - 60);
      ctx.restore();
    }

    drawTitle(ctx, i, era, u);
    drawSubtitle(ctx, era, u);
    drawWatermark(ctx, i);
    drawProgress(ctx, t);
  }
}

// ———————————————————— 浏览器播放器 ————————————————————
export function initPlayer() {
  const canvas = document.getElementById('stage');
  if (!canvas) return;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { alpha: false });

  const el = (id) => document.getElementById(id);
  const playBtn = el('play'), seek = el('seek'), clock = el('clock'), eraName = el('eraName');
  const audio = el('audio');
  const hasAudio = audio && audio.getAttribute('src');

  let t = 0, playing = false, last = 0;
  const q = new URLSearchParams(location.search);
  if (q.has('t')) t = clamp(parseFloat(q.get('t')) || 0, 0, DUR);

  function clockNow() {
    if (hasAudio && !audio.paused) return audio.currentTime;
    return t;
  }
  function fmt(s) {
    s = Math.max(0, s);
    const m = Math.floor(s / 60), ss = Math.floor(s % 60), dd = Math.floor((s % 1) * 100);
    return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}.${String(dd).padStart(2, '0')}`;
  }
  function eraLabel(tt) {
    if (tt < INTRO) return '片头 · INTRO';
    if (tt >= OUTRO_START) return '片尾 · 新闻发布会 OUTRO';
    const i = Math.min(ERAS.length - 1, Math.floor((tt - ERAS0) / BLOCK));
    return `${String(i + 1).padStart(2, '0')} / 20 · ${ERAS[i].zh} — ${ERAS[i].en}`;
  }
  function draw() {
    renderFrame(ctx, t);
    if (seek) seek.value = String(t);
    if (clock) clock.textContent = fmt(t);
    if (eraName) eraName.textContent = eraLabel(t);
  }
  function setT(v) {
    t = clamp(v, 0, DUR - 0.001);
    if (hasAudio) { try { audio.currentTime = t; } catch (e) {} }
    draw();
  }
  function play() {
    if (t >= DUR - 0.02) t = 0;
    playing = true;
    last = performance.now();
    if (hasAudio) { audio.currentTime = t; audio.play().catch(() => {}); }
    if (playBtn) playBtn.textContent = '❚❚ 暂停';
    requestAnimationFrame(tick);
  }
  function pause() {
    playing = false;
    if (hasAudio) audio.pause();
    if (playBtn) playBtn.textContent = '▶ 播放';
  }
  function tick(now) {
    if (!playing) return;
    const dt = (now - last) / 1000; last = now;
    if (hasAudio && !audio.paused) t = audio.currentTime;
    else t = Math.min(DUR, t + dt);
    if (t >= DUR) { t = DUR - 0.001; draw(); pause(); return; }
    draw();
    requestAnimationFrame(tick);
  }

  if (playBtn) playBtn.onclick = () => (playing ? pause() : play());
  if (seek) {
    seek.max = String(DUR);
    seek.oninput = () => { pause(); setT(parseFloat(seek.value)); };
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); }
    if (e.code === 'ArrowRight') setT(t + (e.shiftKey ? 0.1 : 1));
    if (e.code === 'ArrowLeft') setT(t - (e.shiftKey ? 0.1 : 1));
  });
  if (hasAudio) {
    audio.addEventListener('ended', () => pause());
    audio.addEventListener('timeupdate', () => { if (playing) { t = audio.currentTime; } });
  }
  draw();
  if (q.has('autoplay')) play();
}

// 导出接口（Playwright / 工具脚本用）
window.__pt = {
  W, H, FPS, N, DUR,
  renderAt(ctx, t) { renderFrame(ctx, t); },
  renderFrame, ERAS,
};
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', initPlayer);
  else initPlayer();
}

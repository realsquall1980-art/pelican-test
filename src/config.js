// 全局时间与小工具（全片唯一的时间真相）
export const W = 1920, H = 1080, FPS = 30, N = 4110;
export const TAU = Math.PI * 2;
export const DUR = 137.0;

export const INTRO = 5.0;      // 0 — 5 s 片头
export const ERAS0 = 5.0;       // 第一版块开始
export const BLOCK = 6.0;       // 每版块 6 秒（3 小节 @120BPM）
export const NB = 20;
export const OUTRO_START = 125.0;
export const OUTRO_END = 137.0;

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const sstep = (a, b, v) => smooth((v - a) / (b - a));
export const fract = (x) => x - Math.floor(x);
export const hash = (n) => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453123);
export const DEG = Math.PI / 180;

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    return ((s >>> 8) & 0xffffff) / 0x1000000;
  };
}

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - (1 - t) * (1 - t);
export const easeOutBack = (t) => { const c = 1.7; const x = t - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
export const easeIn = (t) => t * t * t;

export function hexRGB(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function rgba(hex, a = 1) {
  const [r, g, b] = hexRGB(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function mixHex(c1, c2, t) {
  const A = hexRGB(c1), B = hexRGB(c2);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join('');
}

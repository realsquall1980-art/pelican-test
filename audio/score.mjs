// 《鹈鹕测试》配乐：纯代码合成（120 BPM，D 大调主题，20 个时代变奏）
// 用法：node audio/score.mjs  →  写出 audio/pelican-test.wav
// 不依赖任何外部采样 / 第三方库。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 48000, DUR = 137.0;
const NB = Math.round(DUR * SR);
const L = new Float32Array(NB), R = new Float32Array(NB);
const TAU = Math.PI * 2;

// ---- 基础工具 ----
let _seed = 12345;
function rnd() { _seed = (Math.imul(_seed, 1664525) + 1013904223) | 0; return ((_seed >>> 9) & 0x7fffff) / 0x800000; }
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function add(i, v, pan = 0) {
  if (i < 0 || i >= NB) return;
  L[i] += v; R[i] += v;
}

// 1) 拨弦 / 竖琴 / 古筝 / 琵琶（Karplus-Strong）
function pluck(t0, midi, dur, amp = 0.2, o = {}) {
  const f = mtof(midi);
  const n = Math.round(dur * SR);
  const N0 = Math.max(2, Math.round(SR / f));
  const buf = new Float32Array(N0);
  let s = (midi * 7919 + 33) | 0;
  for (let i = 0; i < N0; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; buf[i] = ((s >>> 9) / 0x400000 - 1) * (o.burst ?? 1); }
  const damp = o.damp ?? 0.9965;
  const bright = o.bright ?? 0.5;
  const i0 = Math.round(t0 * SR);
  const fadeIn = Math.max(1, Math.round(0.002 * SR));
  let idx = 0;
  for (let i = 0; i < n; i++) {
    const cur = buf[idx];
    const nxt = buf[(idx + 1) % N0];
    buf[idx] = (cur * (1 - bright) + nxt * bright) * damp;
    const env = (i < fadeIn ? i / fadeIn : 1) * (i > n - 480 ? Math.max(0, (n - i) / 480) : 1);
    if (i0 + i < NB) add(i0 + i, cur * amp * env * (o.gain ?? 1));
    idx = (idx + 1) % N0;
  }
}

// 2) 通用波形音（长笛/箫/弦乐/管风琴/铜管/方波）
function wave(t0, midi, dur, amp = 0.15, o = {}) {
  const f = mtof(midi);
  const n = Math.round(dur * SR);
  const a = o.a ?? 0.02, r = o.r ?? 0.08;
  const harm = o.harm ?? [1];
  const vibR = o.vib ?? 0, vibHz = o.vibHz ?? 5.2;
  const i0 = Math.round(t0 * SR);
  const aN = Math.max(1, Math.round(a * SR)), rN = Math.max(1, Math.round(r * SR));
  const detune = o.detune ?? 0; // cents
  const f2 = f * Math.pow(2, detune / 1200);
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    let v = 0;
    const vib = vibR ? 1 + vibR * Math.sin(TAU * vibHz * tt) * Math.min(1, tt * 3) : 1;
    for (let k = 0; k < harm.length; k++) {
      v += harm[k] * Math.sin(TAU * f2 * vib * (k + 1) * tt);
    }
    let env = 1;
    if (i < aN) env = i / aN;
    if (i > n - rN) env = Math.min(env, (n - i) / rN);
    if (i0 + i < NB && i0 + i >= 0) add(i0 + i, v * amp * env);
  }
}

// 3) 铃 / 锣 / 钟（非谐泛音）
function bell(t0, midi, dur = 2.5, amp = 0.12, o = {}) {
  const f = mtof(midi);
  const parts = o.parts ?? [[1, 1, 1], [2.0, 0.5, 1.6], [2.76, 0.32, 2.2], [5.4, 0.18, 3.4]];
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR);
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    let v = 0;
    for (const [ratio, am, dec] of parts) v += am * Math.sin(TAU * f * ratio * tt) * Math.exp(-tt * dec);
    if (i0 + i < NB) add(i0 + i, v * amp * Math.min(1, i / 60));
  }
}

// 4) 噪声打击
function noise(t0, dur, amp = 0.2, o = {}) {
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR);
  const dec = o.dec ?? 22;
  let lp = 0; const lpC = o.lp ?? 0.4;
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    let v = rnd() * 2 - 1;
    lp = lp * (1 - lpC) + v * lpC; v = lp;
    if (i0 + i < NB) add(i0 + i, v * amp * Math.exp(-tt * dec));
  }
}

function kick(t0, amp = 0.5, f0 = 110, f1 = 45, dur = 0.26) {
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR);
  for (let i = 0; i < n; i++) {
    const tt = i / SR;
    const f = f1 + (f0 - f1) * Math.exp(-tt * 30);
    const v = Math.sin(TAU * (f1 * tt + (f0 - f1) * (1 - Math.exp(-tt * 30)) / 30)) * Math.exp(-tt * 14);
    if (i0 + i < NB) { add(i0 + i, v * amp); }
  }
}
function tom(t0, amp = 0.3, f = 95) { kick(t0, amp, f * 1.6, f, 0.3); }
function hat(t0, amp = 0.08, dur = 0.05) { noise(t0, dur, amp, { dec: 60, lp: 0.9 }); }
function snare(t0, amp = 0.25) {
  noise(t0, 0.18, amp, { dec: 20, lp: 0.6 });
  wave(t0, 47, 0.12, amp * 0.6, { a: 0.002, r: 0.05, harm: [1, 0.3] });
}
function clap(t0, amp = 0.2) { for (const d of [0, 0.011, 0.024]) noise(t0 + d, 0.05, amp, { dec: 40, lp: 0.7 }); }
function wood(t0, amp = 0.2) { bell(t0, 84, 0.12, amp, { parts: [[1, 1, 40], [2.7, 0.5, 55]] }); }
function frameDrum(t0, amp = 0.3) { noise(t0, 0.12, amp, { dec: 26, lp: 0.18 }); tom(t0, amp * 0.5, 70); }

// ---- 主题（12 拍 = 一个时代） ----
// D 大调五声：D E F# A B
const MOTIF = [
  [0, 74, 1], [1, 76, 0.5], [1.5, 78, 0.5], [2, 81, 1.5], [3.5, 78, 0.5],
  [4, 76, 1], [5, 74, 1], [6, 71, 1], [7, 74, 1],
  [8, 76, 0.5], [8.5, 78, 0.5], [9, 81, 1], [10, 83, 0.5], [10.5, 81, 0.5], [11, 78, 1],
];
const BASIS = [[0, 50, 4], [4, 47, 4], [8, 43, 4]]; // D3 B2 G2

// —— 音色配方 ——
const instr = {
  flute: (t, m, d, a = 0.2) => wave(t, m, d, a, { a: 0.04, r: 0.12, harm: [1, 0.18, 0.05], vib: 0.006, vibHz: 5.5 }),
  shakuhachi: (t, m, d, a = 0.2) => wave(t, m, d, a, { a: 0.07, r: 0.15, harm: [1, 0.3, 0.1], vib: 0.01, vibHz: 4.6 }),
  xiao: (t, m, d, a = 0.2) => wave(t, m, d, a, { a: 0.12, r: 0.25, harm: [1, 0.16], vib: 0.012, vibHz: 4.2 }),
  reed: (t, m, d, a = 0.16) => wave(t, m, d, a, { a: 0.03, r: 0.08, harm: [1, 0.5, 0.33, 0.2, 0.12, 0.08], vib: 0.004 }),
  strings: (t, m, d, a = 0.12) => wave(t, m, d, a, { a: 0.35, r: 0.4, harm: [1, 0.5, 0.33, 0.2, 0.12], vib: 0.004, vibHz: 5 }),
  pad: (t, m, d, a = 0.1) => wave(t, m, d, a, { a: 0.5, r: 0.6, harm: [1, 0.3, 0.15] }),
  brass: (t, m, d, a = 0.15) => wave(t, m, d, a, { a: 0.03, r: 0.06, harm: [1, 0.7, 0.5, 0.35, 0.2, 0.1] }),
  square: (t, m, d, a = 0.12) => wave(t, m, d, a, { a: 0.005, r: 0.02, harm: [1, 0, 0.33, 0, 0.2, 0, 0.14] }),
  tri: (t, m, d, a = 0.14) => wave(t, m, d, a, { a: 0.005, r: 0.02, harm: [1, 0, 0.11, 0, 0.04] }),
  harp: (t, m, d, a = 0.16) => pluck(t, m, 1.6, a, { damp: 0.994, bright: 0.4 }),
  koto: (t, m, d, a = 0.18) => pluck(t, m, 1.2, a, { damp: 0.992, bright: 0.35 }),
  guzheng: (t, m, d, a = 0.18) => pluck(t, m, 1.4, a, { damp: 0.993, bright: 0.3 }),
  pipa: (t, m, d, a = 0.16) => pluck(t, m, 0.7, a, { damp: 0.990, bright: 0.25 }),
  oud: (t, m, d, a = 0.16) => pluck(t, m, 1.0, a, { damp: 0.992, bright: 0.55 }),
  harpsichord: (t, m, d, a = 0.12) => pluck(t, m, 0.9, a, { damp: 0.993, bright: 0.2 }),
  marimba: (t, m, d, a = 0.16) => bell(t, m, Math.min(0.7, d), a, { parts: [[1, 1, 11], [3.9, 0.3, 25]] }),
  glass: (t, m, d, a = 0.1) => bell(t, m, 2.4, a, { parts: [[1, 1, 3], [2.0, 0.35, 5], [4.2, 0.15, 9]] }),
};

const bt = (t0, beat) => t0 + beat * 0.5; // 拍 → 秒

// —— 20 个时代各自的配器 ——
function eraMusic(k, t0) {
  const T = (b) => bt(t0, b);
  switch (k) {
    case 0: { // 撒哈拉岩画：手鼓 + 骨笛 + 低吟
      for (let b = 0; b < 12; b += 2) frameDrum(T(b), 0.32);
      frameDrum(T(5), 0.2); frameDrum(T(11), 0.2);
      for (const [b, m, d] of MOTIF) instr.flute(T(b), m, d * 0.5 + 0.1, 0.20);
      wave(t0, 38, 6.0, 0.10, { a: 0.6, r: 0.6, harm: [1, 0.5] });
      break;
    }
    case 1: { // 古埃及：竖琴分解和弦 + 框鼓
      for (let b = 0; b < 12; b += 1) {
        const root = b < 4 ? 50 : b < 8 ? 47 : 43;
        const arp = [0, 7, 12, 16, 19, 16, 12, 7];
        const idx = b % 8;
        instr.harp(T(b), root + 12 + arp[idx], 0.5, 0.14);
      }
      for (let b = 0; b < 12; b += 3) frameDrum(T(b), 0.28);
      for (const [b, m, d] of MOTIF) instr.reed(T(b), m - 12, d * 0.5, 0.10);
      break;
    }
    case 2: { // 古希腊：里拉琴 + 阿夫洛斯管
      for (const [b, m, d] of MOTIF) { instr.harp(T(b), m, 0.6, 0.17); instr.reed(T(b), m - 12, d * 0.5, 0.08); }
      for (const [b, m, d] of BASIS) wave(T(b), m, d * 0.5, 0.10, { a: 0.08, r: 0.2, harm: [1, 0.3] });
      for (let b = 0; b < 12; b += 4) frameDrum(T(b), 0.22);
      break;
    }
    case 3: { // 汉画像石：古筝拨弦 + 编钟
      for (const [b, m, d] of MOTIF) instr.guzheng(T(b), m - 12, d * 0.5 + 0.2, 0.2);
      bell(T(0), 62, 2.6, 0.14); bell(T(6), 57, 2.2, 0.1); bell(T(12), 62, 2.2, 0.1);
      for (let b = 0; b < 12; b += 2) wood(T(b), 0.12);
      break;
    }
    case 4: { // 敦煌：琵琶 + 箫 + 云锣
      for (const [b, m, d] of MOTIF) instr.pipa(T(b), m, d * 0.5, 0.18);
      instr.xiao(t0 + 0.5, 62, 5.0, 0.12);
      for (let b = 0; b < 12; b += 4) bell(T(b), 79, 1.6, 0.06);
      break;
    }
    case 5: { // 宋代山水：古琴 + 箫（极简）
      instr.guzheng(T(0), 50, 2.0, 0.22); instr.guzheng(T(2), 57, 2.0, 0.16);
      instr.guzheng(T(4), 54, 2.0, 0.16); instr.guzheng(T(7), 50, 2.4, 0.2);
      instr.xiao(T(6), 74, 2.6, 0.12); instr.xiao(T(10), 69, 1.6, 0.1);
      bell(T(11), 86, 1.4, 0.05);
      break;
    }
    case 6: { // 文艺复兴：羽管键琴分解和弦
      const arp = [0, 4, 7, 12, 16, 12, 7, 4];
      for (let b = 0; b < 12; b++) {
        const root = b < 4 ? 50 : b < 8 ? 47 : 43;
        instr.harpsichord(T(b), root + 12 + arp[b % 8], 0.4, 0.11);
      }
      for (const [b, m, d] of MOTIF) instr.flute(T(b), m, d * 0.5, 0.14);
      for (const [b, m, d] of BASIS) instr.oud(T(b), m - 12, 0.8, 0.14);
      break;
    }
    case 7: { // 荷兰黄金时代：羽管键琴 + 长笛（室内乐）
      for (let b = 0; b < 12; b++) {
        const root = b < 4 ? 43 : b < 8 ? 47 : 50;
        instr.harpsichord(T(b), root + 12 + [0, 7, 12, 7][b % 4], 0.5, 0.10);
      }
      for (const [b, m, d] of MOTIF) instr.flute(T(b), m, d * 0.5, 0.16);
      for (const [b, m, d] of BASIS) instr.reed(T(b), m - 12, 1.4, 0.07);
      break;
    }
    case 8: { // 浮世绘：筝 + 尺八
      for (const [b, m, d] of MOTIF) instr.koto(T(b), m, d * 0.5 + 0.1, 0.18);
      instr.shakuhachi(t0 + 0.6, 62, 4.2, 0.13);
      for (let b = 1; b < 12; b += 4) wood(T(b), 0.14);
      for (let b = 2; b < 12; b += 4) frameDrum(T(b), 0.18);
      break;
    }
    case 9: { // 印象派：竖琴 + 柔和弦乐
      for (let b = 0; b < 12; b++) {
        const root = b < 4 ? 50 : b < 8 ? 47 : 43;
        instr.harp(T(b), root + 12 + [0, 7, 12, 16, 19, 16, 12, 7][b % 8], 0.6, 0.12);
      }
      instr.strings(t0, 62, 5.6, 0.055); instr.strings(t0, 66, 5.6, 0.05); instr.strings(t0, 69, 5.6, 0.05);
      for (const [b, m, d] of MOTIF) instr.flute(T(b), m, d * 0.5 + 0.1, 0.15);
      break;
    }
    case 10: { // 后印象派：弦乐 + 钟
      instr.strings(t0, 50, 3.0, 0.07); instr.strings(t0, 57, 3.0, 0.06); instr.strings(t0, 62, 3.0, 0.06);
      instr.strings(t0 + 3.0, 47, 3.0, 0.07); instr.strings(t0 + 3.0, 54, 3.0, 0.06); instr.strings(t0 + 3.0, 59, 3.0, 0.06);
      for (const [b, m, d] of MOTIF) { instr.harp(T(b), m, 0.9, 0.14); instr.strings(T(b), m - 12, d * 0.5, 0.05); }
      bell(T(0), 74, 1.8, 0.07);
      break;
    }
    case 11: { // 新艺术运动：竖琴 + 长笛华尔兹
      for (let b = 0; b < 12; b++) {
        const root = b < 4 ? 50 : b < 8 ? 47 : 43;
        instr.harp(T(b), root + 24 + [0, 4, 7, 12][b % 4], 0.5, 0.09);
      }
      for (const [b, m, d] of MOTIF) instr.flute(T(b), m, d * 0.5 + 0.1, 0.17);
      for (const [b, m, d] of BASIS) instr.harp(T(b), m, 1.2, 0.16);
      break;
    }
    case 12: { // 立体主义：断续拨弦 + 不协和
      for (let b = 0; b < 12; b++) {
        const m = [62, 66, 69, 73, 68, 63, 70, 65, 71, 67, 64, 72][b];
        instr.harpsichord(T(b), m, 0.3, 0.13);
        instr.marimba(T(b + 0.5), m + 12, 0.3, 0.08);
      }
      for (const [b, m, d] of BASIS) instr.oud(T(b), m - 12, 0.6, 0.13);
      break;
    }
    case 13: { // 包豪斯：马林巴 + 木鱼 + 方波
      for (let b = 0; b < 12; b++) {
        instr.marimba(T(b), [74, 78, 81, 86][b % 4], 0.3, 0.16);
        if (b % 4 === 0) kick(T(b), 0.3);
        if (b % 4 === 2) wood(T(b), 0.18);
      }
      for (const [b, m, d] of MOTIF) instr.square(T(b), m - 12, d * 0.4, 0.08);
      break;
    }
    case 14: { // 装饰艺术：铜管 + 摇摆低音
      for (let b = 0; b < 12; b += 2) { instr.brass(T(b), [62, 66, 69, 74][(b / 2) % 4], 0.6, 0.11); }
      for (const [b, m, d] of MOTIF) instr.brass(T(b), m, d * 0.5 + 0.05, 0.16);
      for (const [b, m, d] of BASIS) instr.oud(T(b), m - 12, 1.4, 0.18);
      for (let b = 0; b < 12; b += 1) if (b % 2 === 1) hat(T(b), 0.07);
      break;
    }
    case 15: { // 抽象表现主义：自由泼墨（随机音 + 噪声）
      for (let i = 0; i < 26; i++) {
        const b = rnd() * 12, m = 50 + Math.floor(rnd() * 30);
        instr.koto(bt(t0, b), m, 0.4, 0.1 + rnd() * 0.08);
      }
      for (let i = 0; i < 8; i++) noise(bt(t0, rnd() * 12), 0.3, 0.12, { dec: 8, lp: 0.25 });
      frameDrum(T(0), 0.3); frameDrum(T(6), 0.24);
      break;
    }
    case 16: { // 波普艺术：方波低音 + 鼓 + 明亮旋律
      for (let b = 0; b < 12; b++) {
        instr.square(T(b), [38, 38, 50, 38, 43, 43, 45, 38][b % 8], 0.3, 0.10);
        if (b % 4 === 0 || b % 4 === 2) kick(T(b), 0.4);
        if (b % 4 === 1 || b % 4 === 3) clap(T(b), 0.18);
        hat(T(b + 0.5), 0.06);
      }
      for (const [b, m, d] of MOTIF) instr.square(T(b), m, d * 0.45, 0.12);
      break;
    }
    case 17: { // 像素艺术：芯片音乐（方波主旋律 + 三角波低音 + 噪声）
      for (const [b, m, d] of MOTIF) instr.square(T(b), m, d * 0.45, 0.13);
      for (let b = 0; b < 12; b++) instr.tri(T(b), [50, 50, 47, 47, 43, 43, 45, 45][b % 8] - 12, 0.4, 0.16);
      for (let b = 0; b < 12; b++) { if (b % 2 === 0) noise(T(b), 0.06, 0.14, { dec: 60, lp: 0.9 }); if (b % 4 === 3) snare(T(b), 0.14); }
      break;
    }
    case 18: { // 故障艺术：卡顿采样 + 噪
      for (let i = 0; i < 22; i++) {
        const b = Math.floor(rnd() * 3) * 4 + (i % 4) * 0.5;
        instr.square(bt(t0, b), 62 + ((i * 7) % 12), 0.08, 0.14);
      }
      for (let i = 0; i < 6; i++) noise(bt(t0, i * 2), 0.12, 0.2, { dec: 30, lp: 0.6 });
      wave(t0, 38, 6.0, 0.09, { a: 0.02, r: 0.1, harm: [1, 0.6, 0.4], vib: 0.02 });
      break;
    }
    case 19: { // AI 时代：玻璃铃 + 柔垫 + 打字声
      for (let i = 0; i < 24; i++) instr.glass(bt(t0, i * 0.5), [74, 78, 81, 86, 90][i % 5], 0.8, 0.07);
      instr.pad(t0, 62, 5.6, 0.06); instr.pad(t0, 69, 5.6, 0.05); instr.pad(t0, 74, 5.6, 0.05);
      for (let b = 0; b < 12; b += 1) if (b % 2) hat(T(b), 0.03, 0.02);
      break;
    }
  }
}

// —— 片头 0–5 s ——
(function intro() {
  const p = [50, 57, 62, 66];
  for (const m of p) wave(0.2, m, 4.6, 0.06, { a: 0.8, r: 0.8, harm: [1, 0.3] });
  bell(0.4, 86, 2.2, 0.07); bell(1.6, 81, 2.0, 0.05);
  noise(0.0, 1.6, 0.04, { dec: 2.5, lp: 0.1 });
  for (let b = 0; b < 10; b++) if (b % 4 === 0) frameDrum(bt(0, b), 0.22);
})();

// —— 20 个时代 ——
for (let k = 0; k < 20; k++) eraMusic(k, 5.0 + k * 6.0);

// —— 片尾 125–137 s：全奏主题 + 渐弱 + 最后一声 ——
(function outro() {
  const t0 = 125.0;
  const T = (b) => bt(t0, b);
  for (const m of [50, 54, 57, 62, 66, 69]) wave(t0, m, 9.0, 0.045, { a: 0.6, r: 3.0, harm: [1, 0.5, 0.33] });
  for (const [b, m, d] of MOTIF) { instr.flute(T(b), m, d * 0.5, 0.13); instr.harp(T(b), m - 12, 1.0, 0.10); }
  for (let i = 0; i < 12; i++) instr.glass(T(i), [74, 78, 81, 86][i % 4], 1.0, 0.05);
  for (let b = 0; b < 8; b += 2) frameDrum(T(b), 0.22);
  bell(bt(t0, 18), 86, 3.0, 0.08); bell(bt(t0, 20), 74, 3.0, 0.07);
})();

// —— 母带：软限幅 + 归一化 ——
let peak = 0, sum2 = 0;
for (let i = 0; i < NB; i++) { const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (a > peak) peak = a; sum2 += L[i] * L[i] + R[i] * R[i]; }
const rms = Math.sqrt(sum2 / (2 * NB));
const gain = Math.min(0.93 / Math.max(peak, 1e-6), 0.5 / Math.max(rms, 1e-6), 6.0);
for (let i = 0; i < NB; i++) { L[i] *= gain; R[i] *= gain; }
// —— 逐时代响度配平（目标 -17 dB RMS），边界 30ms 线性过渡 ——
{
  const TARGET = 0.11; // ≈ -19 dBFS RMS
  const segs = [[0, 5], ...Array.from({ length: 20 }, (_, i) => [5 + 6 * i, 11 + 6 * i]), [125, 137]];
  for (const [a, b] of segs) {
    const i0 = Math.round(a * SR), i1 = Math.round(b * SR);
    let e = 0; for (let i = i0; i < i1; i++) e += L[i] * L[i] + R[i] * R[i];
    const r = Math.sqrt(e / (2 * (i1 - i0)));
    const g = clamp(TARGET / Math.max(r, 1e-4), 0.45, 2.6);
    const fade = Math.round(0.03 * SR);
    for (let i = Math.max(0, i0 - fade); i < Math.min(NB, i1 + fade); i++) {
      let k = 1;
      if (i < i0) k = (i - (i0 - fade)) / fade;
      else if (i >= i1) k = 1 - (i - i1) / fade;
      if (i >= i0 && i < i1) k = 1;
      const gg = 1 + (g - 1) * k;
      L[i] *= gg; R[i] *= gg;
    }
  }
}
// 最终软限幅（tanh 饱和，抬响度防削波）
{
  const drive = 1.2, post = 0.86;
  for (let i = 0; i < NB; i++) { L[i] = Math.tanh(L[i] * drive) * post; R[i] = Math.tanh(R[i] * drive) * post; }
}
// 尾部淡出（最后 1.2 s）
for (let i = 0; i < Math.round(1.2 * SR); i++) { const k = i / Math.round(1.2 * SR); const j = NB - 1 - i; L[j] *= k; R[j] *= k; }

// —— 写 WAV（16-bit PCM 立体声）——
const out = process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), 'pelican-test.wav');
const buf = Buffer.alloc(44 + NB * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + NB * 4, 4); buf.write('WAVE', 8);
buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(NB * 4, 40);
for (let i = 0; i < NB; i++) {
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))), 44 + i * 4);
  buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * 32767))), 44 + i * 4 + 2);
}
fs.writeFileSync(out, buf);
console.log(`wrote ${out}  ${(NB / SR).toFixed(1)}s  peak(before gain)=${peak.toFixed(3)} rms=${rms.toFixed(3)} gain=${gain.toFixed(2)}`);

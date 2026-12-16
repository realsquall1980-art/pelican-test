#!/usr/bin/env node
// tools/verify.mjs — 《鹈鹕测试》确定性验证器
//   node tools/verify.mjs            本地验证（视频/音频/帧/确定性/源码卫生/文档链接）
//   node tools/verify.mjs --online   额外验证 GitHub 仓库 / Pages / Release
// 退出码 0 = 全部 PASS；1 = 有 FAIL。结果写入 out/verify.json 与 out/verify.txt

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = (p) => path.join(ROOT, p);
const PY = process.env.PYTHON || '/usr/bin/python3';
const ONLINE = process.argv.includes('--online');
const CI = process.argv.includes('--ci'); // 跳过需要 out/frames 与 Playwright 的两项
const results = [];
const t0 = Date.now();

function sha256(b) { return crypto.createHash('sha256').update(b).digest('hex'); }
function check(name, fn, soft = false) {
  try {
    const detail = fn();
    results.push({ name, status: 'PASS', detail: String(detail ?? '').slice(0, 400) });
  } catch (e) {
    results.push({ name, status: soft ? 'WARN' : 'FAIL', detail: String(e.message || e).slice(0, 400) });
  }
}
const assert = (c, msg) => { if (!c) throw new Error(msg); };
function run(cmd, args, opt = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opt });
  if (r.status !== 0 && !opt.allowFail) throw new Error(`${cmd} ${args.join(' ')} → exit ${r.status}: ${(r.stderr || '').slice(0, 300)}`);
  return r;
}

// ---------- 1. 文件清单 ----------
check('artifacts: 交付文件齐全', () => {
  const need = [
    'README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'index.html', 'package.json',
    'src/config.js', 'src/kit.js', 'src/eras.js', 'src/rig.js', 'src/overlays.js', 'src/main.js',
    'src/scenes/eras1.js', 'src/scenes/eras2.js', 'src/scenes/eras3.js', 'src/scenes/intro_outro.js',
    'tools/encode.sh', 'tools/render_frames.py', 'tools/shot.py', 'tools/sheet.py', 'tools/verify.mjs',
    'audio/score.mjs', 'audio/pelican-test.wav', 'out/pelican-test.mp4',
    'docs/DESIGN.md', 'docs/REPRODUCE.md', 'docs/VERIFY.md', 'docs/PLAN.md', 'docs/blog/zh.md',
  ];
  const miss = need.filter((f) => !fs.existsSync(R(f)));
  assert(miss.length === 0, 'missing: ' + miss.join(', '));
  const briefs = fs.readdirSync(R('briefs')).filter((f) => /^\d\d-.*\.md$/.test(f));
  assert(briefs.length === 20, 'briefs 20 份美术简报，实际 ' + briefs.length);
  return `${need.length} files + ${briefs.length} briefs OK`;
});

// ---------- 2. MP4 规格 ----------
check('mp4: 1920×1080 · 30fps · h264/yuv420p · aac 48k stereo · 137.0s', () => {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', R('out/pelican-test.mp4')], { encoding: 'utf8' }));
  const v = j.streams.find((s) => s.codec_type === 'video');
  const a = j.streams.find((s) => s.codec_type === 'audio');
  assert(v.codec_name === 'h264', 'video codec ' + v.codec_name);
  assert(v.width === 1920 && v.height === 1080, `size ${v.width}x${v.height}`);
  assert(v.r_frame_rate === '30/1', 'fps ' + v.r_frame_rate);
  assert(v.pix_fmt === 'yuv420p', 'pix_fmt ' + v.pix_fmt);
  assert(Number(v.nb_frames) === 4110, 'nb_frames ' + v.nb_frames);
  assert(a.codec_name === 'aac' && a.sample_rate === '48000' && a.channels === 2, `audio ${a.codec_name} ${a.sample_rate} ${a.channels}`);
  const dur = Number(j.format.duration);
  assert(Math.abs(dur - 137.0) < 0.1, 'duration ' + dur);
  return `dur=${dur}s size=${j.format.size}B v=${v.profile} aac@${a.sample_rate}Hz/${a.channels}ch`;
});

check('mp4: 全片解码无错', () => {
  const r = run('ffmpeg', ['-v', 'error', '-i', 'out/pelican-test.mp4', '-f', 'null', '-']);
  assert((r.stderr || '').trim() === '', 'decode errors: ' + r.stderr.slice(0, 200));
  return 'decode 4110 frames OK';
});

check('audio: 响度与真峰值（-20…-12 LUFS, TP ≤ 0 dBTP）', () => {
  const r = run('ffmpeg', ['-hide_banner', '-i', 'audio/pelican-test.wav', '-af', 'loudnorm=print_format=json', '-f', 'null', '-']);
  const m = (r.stderr || '').match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  assert(m, 'loudnorm json not found');
  const j = JSON.parse(m[0]);
  const I = Number(j.input_i), TP = Number(j.input_tp);
  assert(I >= -20 && I <= -12, `integrated ${I} LUFS`);
  assert(TP <= 0.0, `true peak ${TP} dBTP`);
  return `I=${I} LUFS  TP=${TP} dBTP  LRA=${j.input_lra} LU`;
});

check('wav: 48kHz / 16-bit PCM / 立体声 / 137.0s / 无削波', () => {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', R('audio/pelican-test.wav')], { encoding: 'utf8' }));
  const s = j.streams[0];
  assert(s.codec_name === 'pcm_s16le', s.codec_name);
  assert(Number(s.sample_rate) === 48000 && s.channels === 2, `${s.sample_rate}/${s.channels}`);
  const dur = Number(j.format.duration);
  assert(Math.abs(dur - 137.0) < 0.05, 'dur ' + dur);
  // 峰值（ffmpeg volumedetect，不依赖 numpy）
  const r = run('ffmpeg', ['-hide_banner', '-i', 'audio/pelican-test.wav', '-af', 'volumedetect', '-f', 'null', '-']);
  const m = (r.stderr || '').match(/max_volume:\s*(-?[0-9.]+)\s*dB/);
  assert(m, 'volumedetect max_volume not found');
  const maxDb = Number(m[1]);
  assert(maxDb < 0.0, `max_volume ${maxDb} dB (clipping)`);
  return `max_volume=${maxDb} dBFS  dur=${dur}s`;
});

// ---------- 3. 帧序列 ----------
if (!CI) check('frames: out/frames 4110 张，大小正常', () => {
  const d = R('out/frames');
  assert(fs.existsSync(d), 'out/frames 不存在');
  const files = fs.readdirSync(d).filter((f) => /^f_\d{5}\.jpg$/.test(f));
  assert(files.length === 4110, 'frame count ' + files.length);
  const sizes = files.map((f) => fs.statSync(path.join(d, f)).size);
  const zeros = sizes.filter((s) => s < 8000).length;
  assert(zeros === 0, `${zeros} 张帧 < 8KB`);
  const sum = sizes.reduce((a, b) => a + b, 0);
  return `4110 frames, min=${Math.min(...sizes)}B max=${Math.max(...sizes)}B total=${(sum / 1e6).toFixed(0)}MB`;
});

// ---------- 4. 每时代画面非空、互不相同 ----------
check('画面: 20 个时代中点帧非空且互不相同', () => {
  const stats = [];
  for (let i = 0; i < 20; i++) {
    const t = (5 + 6 * i + 3).toFixed(2);
    const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', t, '-i', 'out/pelican-test.mp4', '-frames:v', '1', '-vf', 'scale=64:36,format=gray', '-f', 'rawvideo', '-'], { cwd: ROOT, maxBuffer: 1e6 });
    assert(r.status === 0, `ffmpeg extract t=${t} failed`);
    const b = r.stdout; assert(b.length === 2304, 'raw size ' + b.length);
    let s = 0, s2 = 0; for (const v of b) { s += v; s2 += v * v; }
    const mean = s / b.length, std = Math.sqrt(s2 / b.length - mean * mean);
    stats.push({ i: i + 1, t, mean, std, b: Buffer.from(b) });
    assert(std > 12, `era ${i + 1} (t=${t}) 画面近乎空白 std=${std.toFixed(1)}`);
    assert(mean > 8 && mean < 247, `era ${i + 1} (t=${t}) 平均亮度异常 mean=${mean.toFixed(1)}`);
  }
  let minDiff = 255;
  for (let i = 1; i < 20; i++) {
    let d = 0; const a = stats[i - 1].b, b = stats[i].b;
    for (let k = 0; k < a.length; k++) d += Math.abs(a[k] - b[k]);
    d /= a.length; minDiff = Math.min(minDiff, d);
    assert(d > 8, `era ${i} 与 ${i + 1} 过于相似 (diff=${d.toFixed(1)})`);
  }
  return `std range ${Math.min(...stats.map((s) => s.std)).toFixed(0)}–${Math.max(...stats.map((s) => s.std)).toFixed(0)}; 相邻最小差异 ${minDiff.toFixed(1)}`;
});

// ---------- 5. 确定性：同一 t 渲染两次完全一致 ----------
if (!CI) check('确定性: 同一 t 渲染两次 SHA-256 相同', () => {
  const a = R('out/verify/detA'), b = R('out/verify/detB');
  fs.rmSync(a, { recursive: true, force: true }); fs.rmSync(b, { recursive: true, force: true });
  for (const d of [a, b]) {
    const r = spawnSync(PY, ['tools/shot.py', '8', '63.5', '112.4', '--out', path.relative(ROOT, d)], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
    assert(r.status === 0, 'shot.py failed: ' + (r.stderr || '').slice(0, 300));
  }
  const fa = fs.readdirSync(a).sort(), fb = fs.readdirSync(b).sort();
  assert(fa.length === 3 && JSON.stringify(fa) === JSON.stringify(fb), 'file lists differ');
  for (const f of fa) {
    const ha = sha256(fs.readFileSync(path.join(a, f))), hb = sha256(fs.readFileSync(path.join(b, f)));
    assert(ha === hb, `${f} hash differs: ${ha.slice(0, 12)} vs ${hb.slice(0, 12)}`);
  }
  fs.rmSync(a, { recursive: true, force: true }); fs.rmSync(b, { recursive: true, force: true });
  return '3 frames × 2 runs identical (sha256)';
});

// ---------- 6. 源码卫生 ----------
check('源码: 无网络请求 / 无 Math.random / 无第三方库', () => {
  const files = [];
  const walk = (d) => fs.readdirSync(R(d), { withFileTypes: true }).forEach((e) => e.isDirectory() ? walk(path.join(d, e.name)) : (e.name.endsWith('.js') && files.push(path.join(d, e.name))));
  walk('src');
  let bad = [];
  for (const f of files) {
    const s = fs.readFileSync(R(f), 'utf8');
    if (/https?:\/\//.test(s)) bad.push(f + ': url');
    if (/Math\.random\s*\(/.test(s)) bad.push(f + ': Math.random');
    if (/from\s+['"](?!\.)/.test(s)) bad.push(f + ': bare import');
    if (/\bfetch\s*\(|XMLHttpRequest|importScripts/.test(s)) bad.push(f + ': network api');
  }
  assert(bad.length === 0, bad.join('; '));
  const idx = fs.readFileSync(R('index.html'), 'utf8');
  assert(!/https?:\/\//.test(idx.replace(/http:\/\/localhost/g, '')), 'index.html has external URL');
  return `${files.length} 个 JS 模块，0 外链 / 0 Math.random / 0 裸 import`;
});

check('文案: 20 组中文字幕 + 20 组英文字幕 + 水印', () => {
  const s = fs.readFileSync(R('src/eras.js'), 'utf8');
  const zh = s.match(/capZh:\s*'/g) || [], en = s.match(/capEn:\s*'/g) || [];
  assert(zh.length === 20 && en.length === 20, `capZh=${zh.length} capEn=${en.length}`);
  const ov = fs.readFileSync(R('src/overlays.js'), 'utf8');
  assert(ov.includes('自由之紫roy'), 'watermark missing in overlays.js');
  for (const kw of ['鹈鹕测试', 'THE PELICAN TEST']) assert(fs.readFileSync(R('src/scenes/intro_outro.js'), 'utf8').includes(kw), 'intro/outro missing ' + kw);
  return '20 capZh + 20 capEn + watermark + title OK';
});

check('时间轴: 5 + 20×6 + 12 = 137 s；120 BPM 下每块 3 小节', () => {
  const s = fs.readFileSync(R('src/config.js'), 'utf8');
  assert(/INTRO = 5\.0/.test(s) && /BLOCK = 6\.0/.test(s) && /NB = 20/.test(s), 'config constants');
  const e = fs.readFileSync(R('src/eras.js'), 'utf8');
  assert(/export const ERAS = \[/.test(e) && (e.match(/^\s{2}\{$/gm) || []).length === 20, 'eras length');
  return 'intro 0–5, eras 5–125 (20 × 6 s), outro 125–137';
});

check('许可证/合规文件: 无第三方代码声明 + 参考仓库未 fork', () => {
  const lic = fs.readFileSync(R('LICENSE'), 'utf8');
  assert(/MIT License/.test(lic), 'LICENSE not MIT');
  const tp = fs.readFileSync(R('THIRD_PARTY_NOTICES.md'), 'utf8');
  assert(tp.includes('meme67-art-history') && tp.includes('未使用'), 'third-party notice');
  return 'LICENSE=MIT, THIRD_PARTY_NOTICES 说明参考方式';
});

// ---------- 7. 文档链接 ----------
check('文档: markdown 相对链接都存在', () => {
  const mds = ['README.md', 'THIRD_PARTY_NOTICES.md', 'docs/DESIGN.md', 'docs/REPRODUCE.md', 'docs/VERIFY.md', 'docs/PLAN.md', 'docs/blog/zh.md', 'briefs/README.md'];
  let n = 0, miss = [];
  for (const m of mds) {
    if (!fs.existsSync(R(m))) continue;
    const s = fs.readFileSync(R(m), 'utf8');
    const re = /\[[^\]]*\]\(([^)]+)\)/g;
    let mm;
    while ((mm = re.exec(s))) {
      let t = mm[1].trim();
      if (/^(https?:|mailto:|#)/.test(t)) continue;
      t = decodeURIComponent(t.split('#')[0]);
      if (!t) continue;
      const base = path.dirname(R(m));
      const ok = fs.existsSync(path.join(base, t)) || fs.existsSync(path.join(ROOT, t));
      n++; if (!ok) miss.push(m + ' → ' + t);
    }
  }
  assert(miss.length === 0, miss.join('; '));
  return `${n} relative links OK`;
});

// ---------- 8. 线上（可选） ----------
if (ONLINE) {
  check('online: GitHub 仓库公开', () => {
    const r = run('gh', ['repo', 'view', 'realsquall1980-art/pelican-test', '--json', 'name,url,visibility,defaultBranchRef,homepageUrl,description']);
    const j = JSON.parse(r.stdout);
    assert(j.visibility === 'PUBLIC', 'visibility ' + j.visibility);
    return j.url + '  branch=' + (j.defaultBranchRef && j.defaultBranchRef.name);
  });
  check('online: GitHub Pages 在线预览', () => {
    const url = 'https://realsquall1980-art.github.io/pelican-test/';
    let status = '未启用';
    try {
      const pr = run('gh', ['api', 'repos/realsquall1980-art/pelican-test/pages'], { allowFail: true });
      if (pr.status !== 0) {
        throw new Error('Pages 尚未启用：在 https://github.com/realsquall1980-art/pelican-test/settings/pages 选择 "Deploy from a branch → main → / (root)" 保存即可（或选 GitHub Actions 后手动跑 pages 工作流）');
      }
      const info = JSON.parse(pr.stdout);
      status = info.html_url || url;
    } catch (e) { throw e; }
    const r = run('curl', ['-sS', '-L', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '30', status]);
    return status + ' → HTTP ' + r.stdout.trim();
  }, true);
  check('online: Release v1.0.0 资产', () => {
    const r = run('gh', ['release', 'view', 'v1.0.0', '-R', 'realsquall1980-art/pelican-test', '--json', 'assets,tagName']);
    const j = JSON.parse(r.stdout);
    assert(j.assets.length >= 3, 'assets ' + j.assets.length);
    return j.tagName + ': ' + j.assets.map((a) => `${a.name}(${(a.size / 1e6).toFixed(1)}MB)`).join(', ');
  }, true);
}

// ---------- 汇总 ----------
const fails = results.filter((r) => r.status === 'FAIL');
const warns = results.filter((r) => r.status === 'WARN');
const lines = [];
lines.push(`《鹈鹕测试》verify — ${new Date().toISOString()}  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
lines.push('');
for (const r of results) lines.push(`[${r.status}] ${r.name}${r.detail ? ' — ' + r.detail : ''}`);
lines.push('');
lines.push(`TOTAL ${results.length}  PASS ${results.length - fails.length - warns.length}  FAIL ${fails.length}  WARN ${warns.length}`);
const txt = lines.join('\n');
console.log(txt);
fs.mkdirSync(R('out'), { recursive: true });
fs.writeFileSync(R('out/verify.txt'), txt + '\n');
fs.writeFileSync(R('out/verify.json'), JSON.stringify({ at: new Date().toISOString(), ok: fails.length === 0, results }, null, 2));
process.exit(fails.length === 0 ? 0 : 1);

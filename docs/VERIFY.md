# 验证记录 — 《鹈鹕测试》v1.0.0

验证器：`node tools/verify.mjs`（本地 13 项）与 `node tools/verify.mjs --online`（另加 3 项线上检查）。
输出落盘：`out/verify.txt`、`out/verify.json`。退出码 0 = 全部 PASS。

## 1. 最后一次本地运行（2026-12-16，8.6 s）

```
《鹈鹕测试》verify — 2026-12-16T18:27:22.692Z  (8.6 s)

[PASS] artifacts: 交付文件齐全 — 28 files + 20 briefs OK
[PASS] mp4: 1920×1080 · 30fps · h264/yuv420p · aac 48k stereo · 137.0s — dur=137s size=86980950B v=High aac@48000Hz/2ch
[PASS] mp4: 全片解码无错 — decode 4110 frames OK
[PASS] audio: 响度与真峰值（-20…-12 LUFS, TP ≤ 0 dBTP） — I=-16.31 LUFS  TP=-0.53 dBTP  LRA=3.60 LU
[PASS] wav: 48kHz / 16-bit PCM / 立体声 / 137.0s / 无削波 — max_volume=-1.7 dBFS  dur=137s
[PASS] frames: out/frames 4110 张，大小正常 — 4110 frames, min=23688B max=1093920B total=1872MB
[PASS] 画面: 20 个时代中点帧非空且互不相同 — std range 24–72; 相邻最小差异 41.4
[PASS] 确定性: 同一 t 渲染两次 SHA-256 相同 — 3 frames × 2 runs identical (sha256)
[PASS] 源码: 无网络请求 / 无 Math.random / 无第三方库 — 12 个 JS 模块，0 外链 / 0 Math.random / 0 裸 import
[PASS] 文案: 20 组中文字幕 + 20 组英文字幕 + 水印 — 20 capZh + 20 capEn + watermark + title OK
[PASS] 时间轴: 5 + 20×6 + 12 = 137 s；120 BPM 下每块 3 小节 — intro 0–5, eras 5–125 (20 × 6 s), outro 125–137
[PASS] 许可证/合规文件: 无第三方代码声明 + 参考仓库未 fork — LICENSE=MIT, THIRD_PARTY_NOTICES 说明参考方式
[PASS] 文档: markdown 相对链接都存在 — 0 relative links OK

TOTAL 13  PASS 13  FAIL 0  WARN 0
```

> 上表是本地 13 项（`--online` 另加 3 项，结果见 §4）。

## 2. 各检查是怎么算的（可复算）

| 检查 | 方法 |
|---|---|
| mp4 规格 | `ffprobe -print_format json -show_streams -show_format out/pelican-test.mp4`：h264 / 1920×1080 / `r_frame_rate=30/1` / `pix_fmt=yuv420p` / `nb_frames=4110` / aac 48000 2ch / `duration=137.000000` / `size=86980950` |
| 全片解码 | `ffmpeg -v error -i out/pelican-test.mp4 -f null -` → stderr 为空 |
| 响度 | `ffmpeg -i audio/pelican-test.wav -af loudnorm=print_format=json -f null -` → `input_i=-16.31 LUFS`、`input_tp=-0.53 dBTP`、`input_lra=3.60 LU` |
| WAV | ffprobe：`pcm_s16le`, 48000, 2ch, 137.0s；`ffmpeg -af volumedetect`：max_volume = −1.7 dBFS（无削波） |
| 帧序列 | `out/frames/` 计数 4110，最小 23,688 B，最大 1,093,920 B，合计 1872 MB |
| 画面非空/互异 | 对 20 个时代中点 `t=8,14,…,122`，用 `ffmpeg -ss t -vf scale=64:36,format=gray -f rawvideo -` 取 2304 字节灰度；平均亮度 ∈ (8,247)，标准差 24–72；相邻两时代帧平均绝对差最小值 41.4（阈值 >8） |
| 确定性 | `tools/shot.py 8 63.5 112.4 --out detA` 与 `--out detB` 各跑一遍（各自独立的浏览器进程、独立的页面），3 个 PNG 逐个比 SHA-256：完全一致 |
| 源码卫生 | 扫描 `src/**/*.js`：无 `http(s)://`、无 `Math.random(`、无裸 import（`from '...'` 不以 `.` 开头）、无 `fetch(`/`XMLHttpRequest`/`importScripts`；`index.html` 无外链 |
| 文案 | `src/eras.js` 中 `capZh` 20 条、`capEn` 20 条；`src/overlays.js` 含水印 `自由之紫roy`；`intro_outro.js` 含片名中英 |
| 时间轴 | `src/config.js`：INTRO 5.0 / BLOCK 6.0 / NB 20 / OUTRO_START 125.0 → 137.0；`eras.js` 20 条 |
| 文档链接 | 扫描 README、docs、blog、briefs 中所有相对 markdown 链接 → 全部存在 |

## 3. 人工（视觉）复核记录

用 `docs/screenshots/` 的 26 张抽帧与 `out/contact-sheet.jpg`（5×6 接触表，按时间序）逐格看过：

- 片头（2.5 s）：片名、副题、素描「图一 鹈鹕骑行图（摹本）」与两条字幕、出处齐备，无重叠；
- 20 个版块：每块标题卡（中文名 + 英文名 + 年代）清晰，字幕条不压主体，鹈鹕与自行车可辨认；
- 片尾：t=126.5 全墙 7×3；t=129.0 推近第 21 格；t=131.5 空席位清晰、字幕在下方可读；
  t=134.9 鹈鹕剪影从席位后方掠过、速度线可见；t=136.4 落款淡出；
- 修复过的若干处已复检：宋代推镜构图（t=38）、文艺复兴手稿字不再压标题（t=44）、
  印象派碎笔（t=62）、立体主义双视角（t=80）、AI 卡内鹈鹕完整（t=122）、片尾空席位字幕（t=132.5、134.2）。

已知非阻断问题（如实记录）：

- 30fps 下故障版块的横向切片有帧间跳动——风格所需；镜头推近本身是连续的；
- 画面中文字体依赖系统 Songti SC 等（macOS 自带）；Linux 上会回退字形但不会缺字。

## 4. 线上检查（`--online`，最后运行 2026-12-16，11.2 s）

```
[PASS] online: GitHub 仓库公开 — https://github.com/realsquall1980-art/pelican-test  branch=main
[WARN] online: GitHub Pages 在线预览 — Pages 尚未启用：在 https://github.com/realsquall1980-art/pelican-test/settings/pages 选择 "Deploy from a branch → main → / (root)" 保存即可（或选 GitHub Actions 后手动跑 pages 工作流）
[PASS] online: Release v1.0.0 资产 — v1.0.0: contact-sheet.jpg(0.6MB), pelican-test.html(0.1MB), pelican-test.mp4(87.0MB), pelican-test.wav(26.3MB), verify.txt(0.0MB)

TOTAL 16  PASS 15  FAIL 0  WARN 1
```

- 仓库公开：`realsquall1980-art/pelican-test`（GitHub REST：`visibility=public`），默认分支 `main`。
- Release v1.0.0 四个资产已上传（由 `.github/workflows/release.yml` 在 tag push 时用 Actions 的
  `GITHUB_TOKEN` 创建；本机细粒度 PAT 没有 `contents: write`，所以这一步交给工作流完成）：
  <https://github.com/realsquall1980-art/pelican-test/releases/tag/v1.0.0>
  - `pelican-test.mp4` 86,980,950 B · SHA-256 `4e841c47ae17535bc8f1b42288fa541ccac3a672f125424d1b89dacc725cc7f0`（与本地一致）
  - `pelican-test.wav` 26,304,044 B · SHA-256 `a8daeffab23f3be65a4fc46fd7406df45a680416f3654df3dfab2f208f271a68`
  - `contact-sheet.jpg`、`pelican-test.html`（单文件离线预览，91 KB）、`verify.txt`
- GitHub Actions：`verify` 工作流（`node tools/verify.mjs --ci`，11 项）在 `main` 上 **success**（59 s）；
  `release` 工作流在 `v1.0.0` tag 上 **success**（18 s）。
- **WARN：GitHub Pages 未启用。** 本机 gh 凭据是细粒度 PAT，GitHub 的 Pages API 不支持细粒度 token，
  Actions 的 `GITHUB_TOKEN` 也无法创建 Pages 站点（`Resource not accessible by integration`）。
  需要仓库管理员在网页上点一次：`Settings → Pages → Deploy from a branch: main / (root) → Save`
  （之后 `https://realsquall1980-art.github.io/pelican-test/` 即可打开；`.github/workflows/pages.yml` 为手动触发备用）。
  除此之外，预览页可在本地 `python3 -m http.server 8000` 打开 `index.html`。

## 5. 版本与哈希

- Tag：`v1.0.0`（指向最终提交）
- 成片 SHA-256 与各交付件哈希写在 Release 说明里（`sha256sum out/pelican-test.mp4 audio/pelican-test.wav out/contact-sheet.jpg`）。

# 复现指南 — 从零重做《鹈鹕测试》

环境（本次实际使用的版本）：

| 组件 | 版本 |
|---|---|
| Node | v26.0.0（Node 20+ 即可） |
| ffmpeg / ffprobe | 7.x（需带 libx264、aac） |
| Python | 3.9.6（`/usr/bin/python3`）+ `playwright` + `Pillow` |
| 浏览器 | Playwright 的 Chromium（headless，1920×1080） |
| 系统字体 | macOS 自带 Songti SC / Kaiti SC / PingFang SC / Georgia / Baskerville 等 |

> 说明：浏览器预览不需要任何安装；Python 仅用于"逐帧截图/渲染"与拼接触表。

## 一、逐条复现（5 条命令）

```bash
cd pelican-test

# 1) 配乐：137.0 s / 48 kHz / 16-bit 立体声，约 1 秒
node audio/score.mjs
#    → audio/pelican-test.wav
#    期望输出: wrote .../audio/pelican-test.wav  137.0s  peak(before gain)=0.672 rms=0.102 gain=1.38

# 2) 逐帧渲染：4110 帧（f_00000 … f_04109），30 fps，1920×1080 JPEG q=0.94，约 2 分钟
/usr/bin/python3 tools/render_frames.py
#    → out/frames/f_%05d.jpg   （共 4110 个文件，约 1.8 GB）

# 3) 合成 MP4：H.264(yuv420p) + AAC 192k，+faststart，约 40 秒
bash tools/encode.sh
#    → out/pelican-test.mp4
#    期望 ffprobe: h264 / 1920×1080 / 30fps / yuv420p / aac 48000 2ch / duration=137.0

# 4) 验证：16 项检查，全部 PASS 时退出码 0
node tools/verify.mjs
#    → out/verify.txt, out/verify.json

# 5) 接触表（可选）：把 docs/screenshots 拼成 5×5 接触表
/usr/bin/python3 tools/sheet.py docs/screenshots out/contact-sheet.jpg 5 384
```

打包单文件离线预览（可选，需要 esbuild devDependency）：

```bash
npm install --include=dev
node tools/bundle.mjs          # → pelican-test.html（89 KB，双击即开，file:// 可用）
```

任意时间点抽帧自检（开发用）：

```bash
/usr/bin/python3 tools/shot.py 2.5 8 14 122 131 135 --out out/shots
```

## 二、渲染管线细节

1. `tools/render_frames.py` 先用 `python3 -m http.server 8792` 起本地静态服务；
2. Playwright 打开 `http://127.0.0.1:8792/index.html`，等 `window.__pt` 就绪；
3. 对每一帧 `i`：`t = i / 30` → 在页面里调用 `window.__pt.renderFrame(ctx, t)`，
   通过 `canvas.toDataURL('image/jpeg', 0.94)` 取回字节写入 `out/frames/f_%05d.jpg`；
4. 结束后关服务。`--start / --end / --outdir` 可只渲一段（见 `tools/render_frames.py`）。
5. `tools/encode.sh` 用 `scale=in_range=full:out_range=tv:flags=bicubic,format=yuv420p`
   把 JPEG 的全范围像素显式转成 tv-range 的 yuv420p（否则会是 `yuvj420p`），再 `libx264 -crf 17 -preset slow`。

## 三、可复现性保证

- **纯函数**：`renderFrame(ctx, t)` 不读系统时间、不用 `Math.random`（`verify.mjs` 会扫描 `src/` 确认），
  所有随机都是按 `t` 或固定种子生成的 `rng()` / `hash()`。同一 `t` 两次渲染逐字节相同（SHA-256 已实测）。
- **渲染只依赖 `t`**：帧序无关，可乱序/分段渲染；`tools/render_frames.py --start 4033 --end 4110` 只重渲片尾段就够。
- **音频确定性**：`audio/score.mjs` 的噪声用 LCG（固定种子），重复运行得到同一份 WAV。
- **字体**：使用系统字体（不回退到外部下载）。在没有 Songti SC 等字体的 Linux 机器上仍可运行，
  但字形会回退到 `serif/sans`，画面与本次交付略有差异。要逐像素复现请用 macOS。

## 四、时长 / 大小速查

| 文件 | 规格 | 大小（本次） |
|---|---|---|
| `out/pelican-test.mp4` | 1920×1080 · 30fps · 137.0 s · H.264 High · yuv420p · AAC 192k stereo | ≈ 87 MB |
| `audio/pelican-test.wav` | 48 kHz · 16-bit PCM · stereo · 137.0 s | ≈ 26.3 MB |
| `audio/score.mjs` | 合成器源码（Node，无依赖） | ≈ 18 KB |
| `out/frames/` | 4110 × JPEG（q=0.94） | ≈ 1.8 GB（可不入库，可重生成） |
| `docs/screenshots/` | 26 张 1920×1080 JPG（接触表素材） | ≈ 7 MB |

# 《鹈鹕测试》The Pelican Test — v1.0.0

一只鹈鹕骑着自行车，从撒哈拉岩画穿过 20 个艺术时代，一路骑到 AI 时代。
**137 秒**（2 分 17 秒）· 1920×1080 · 30 fps · 120 BPM · **0 张图片 / 0 段音频采样 / 0 个第三方库**。

## 附件

| 文件 | 说明 |
|---|---|
| `pelican-test.mp4` | 成片：1920×1080 · 30 fps · H.264 (High, yuv420p) + AAC 192k 48 kHz 立体声 · 137.0 s |
| `pelican-test.wav` | 配乐：48 kHz / 16-bit PCM / 立体声 · 137.0 s（由 `node audio/score.mjs` 纯代码合成） |
| `contact-sheet.jpg` | 接触表：片头 + 20 个时代各一帧 + 片尾 5 帧（5×6，时间顺序） |
| `verify.txt` | 验证器 `node tools/verify.mjs` 的完整输出（13 项本地检查） |

## 结构

- **片头** 0–5 s：纸面、片名「鹈鹕测试」、素描插图「图一　鹈鹕骑行图（摹本）」、两条字幕 + 虚构出处。
- **20 个版块 × 6 s**（5–125 s，每块 3 小节 @120 BPM）：撒哈拉岩画 → 古埃及 → 古希腊黑绘 → 汉画像石 →
  敦煌 → 宋代山水 → 文艺复兴 → 荷兰黄金时代 → 浮世绘 → 印象派 → 后印象派 → 新艺术运动 → 立体主义 →
  包豪斯 → 装饰艺术 → 抽象表现主义 → 波普 → 像素 8-bit → 故障 → AI 时代。
- **片尾《新闻发布会》** 125–137 s：7×3 展墙，前 20 格是 20 个时代的定格，第 21 格是空席位
  （麦、席卡「鹈鹕（本人）」、空椅子）；镜头推向第 21 格、闪光灯、「鹈鹕本人对此尚未发表评论。」，
  最后一拍鹈鹕从席位后面一闪而过。

## 画面与声音

- 一套参数化骨架（鹈鹕 + 自行车，腿部 IK，脚踏一圈 2 拍、相位跨时代连续），20 种笔法各自重画。
- 画面 = `renderFrame(ctx, t)` 纯函数；同一 `t` 两次渲染 SHA-256 相同（已实测）。Canvas 2D，无依赖。
- 配乐 = `audio/score.mjs`（Node 标准库，Karplus-Strong / 加法合成 / 噪声鼓组），D 大调 12 拍主题，
  20 个时代 20 种配器；实测 −16.3 LUFS、−0.5 dBTP、0 削波。
- 浏览器预览：`index.html`（进度拖动、播放/暂停、当前版块名，空格/方向键）；在线版
  <https://realsquall1980-art.github.io/pelican-test/>

## 复现

```bash
git clone https://github.com/realsquall1980-art/pelican-test && cd pelican-test
node audio/score.mjs                       # 配乐
/usr/bin/python3 tools/render_frames.py    # 4110 帧（Playwright + Chromium）
bash tools/encode.sh                       # 成片
node tools/verify.mjs                      # 13 项验证
```
详见 `docs/REPRODUCE.md`。

## 版权

- 代码 MIT；只致敬已进入公有领域的艺术风格；不模仿任何真实专辑封面、电影画面、游戏角色或受保护角色；
  片中界面与人物均为虚构。
- 参考仓库 `Tunai-0511/meme67-art-history` **只借鉴工程做法，未使用其任何影片/图片/音频/文案/构图/代码**，未 fork。见 `THIRD_PARTY_NOTICES.md`。

## SHA-256

```
4e841c47ae17535bc8f1b42288fa541ccac3a672f125424d1b89dacc725cc7f0  pelican-test.mp4
a8daeffab23f3be65a4fc46fd7406df45a680416f3654df3dfab2f208f271a68  pelican-test.wav
275697b28761de89d63dc95e7efb3381df7bc2575a8bac667ea0083689f2dcfc  contact-sheet.jpg
```

*自由之紫 roy · 2025*

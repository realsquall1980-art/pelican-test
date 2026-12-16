# 《鹈鹕测试》The Pelican Test

**从洞穴壁画到 AI 时代，一只鹈鹕骑着自行车，穿过 20 个艺术时代。**
全片 **137 秒**（2 分 17 秒），**20 个版块 × 6 秒**（120 BPM 下每块 3 小节 = 12 拍），
所有画面与配乐 **由代码逐帧生成** —— 没有一张图片、没有一段音频素材、没有第三方库。

- 浏览器预览（实时播放、可拖动、可逐帧导出）：`index.html`（需 http 服务）· 单文件离线版 `pelican-test.html`（直接双击，file:// 可用）
  · 在线版（GitHub Pages，**待一次点击启用**：仓库 Settings → Pages → Deploy from a branch → `main` / `(root)` → Save）：<https://realsquall1980-art.github.io/pelican-test/>
- 成片 MP4：`out/pelican-test.mp4`（1920×1080 · 30fps · H.264 + AAC）· Release 直链：<https://github.com/realsquall1980-art/pelican-test/releases/download/v1.0.0/pelican-test.mp4>
- 配乐 WAV（纯代码合成，120 BPM，D 大调主题）：`audio/pelican-test.wav`
- 接触表：[out/contact-sheet.jpg](out/contact-sheet.jpg) · 关键帧：`docs/screenshots/`
- 文档：[docs/DESIGN.md](docs/DESIGN.md)（设计说明）· [docs/REPRODUCE.md](docs/REPRODUCE.md)（复现）·
  [docs/VERIFY.md](docs/VERIFY.md)（验证记录）· [docs/PLAN.md](docs/PLAN.md)（计划与验收）·
  [docs/blog/zh.md](docs/blog/zh.md)（长文）· [briefs/README.md](briefs/README.md)（20 份美术简报）

---

## 20 个时代（每块 6 秒）

| # | 时代 | 起止 (s) | 画法关键词 |
|---|---|---|---|
| 01 | 撒哈拉岩画 · c. 6000 BCE | 5–11 | 赭石岩壁、手印、牛群、粗线剪影 |
| 02 | 古埃及墓室壁画 · c. 1300 BCE | 11–17 | 纸莎草、象形文字带、带翼日轮、椭圆名框 |
| 03 | 古希腊黑绘陶瓶 · c. 530 BCE | 17–23 | 赤陶橙 + 黑釉剪影 + 回纹（meander）、白线刻 |
| 04 | 汉画像石拓片 · c. 100 CE | 23–29 | 黑底白线、车马出行、云气纹、隶意题记 |
| 05 | 敦煌壁画 · c. 700 CE | 29–35 | 土红底、石青石绿、藻井、飘带、祥云 |
| 06 | 宋代山水 · c. 1100 | 35–41 | 绢本水墨、巨峰、云雾留白、题款朱印、镜头推近找鹈鹕 |
| 07 | 文艺复兴 · c. 1490 | 41–47 | 透视砖缝、维特鲁威圆方、镜像手稿字、穹顶 |
| 08 | 荷兰黄金时代 · c. 1665 | 47–53 | 暗室窗光、代尔夫特蓝瓷砖、静物桌 |
| 09 | 浮世绘 · c. 1831 | 53–59 | 靛蓝天空、大浪、富士山、竖题签与朱印 |
| 10 | 印象派 · 1872 | 59–65 | 碎笔触、暖色天空与水面、橘色太阳与倒影 |
| 11 | 后印象派 · 1889 | 65–71 | 深蓝夜空、漩涡、星晕、月牙、村庄剪影 |
| 12 | 新艺术运动 · c. 1900 | 71–77 | 拱形光环、藤蔓与花、曲线边框、装饰性构图 |
| 13 | 立体主义 · 1912 | 77–83 | 多视角并置裁切、几何切面、报纸拼贴 LE PELICAN |
| 14 | 包豪斯 · 1923 | 83–89 | 三原色 + 几何形 + 网格 + 无衬线大字 |
| 15 | 装饰艺术 Art Deco · 1928 | 89–95 | 黑底金线、放射线、对称摩天楼、人字饰带 |
| 16 | 抽象表现主义 · 1950 | 95–101 | 画布底色、大笔触、滴流、飞溅、粗黑线速写 |
| 17 | 波普艺术 · 1962 | 101–107 | 四联格、Ben-Day 网点、荧光粉黄青、漫画爆炸框 |
| 18 | 像素艺术 / 8-bit · 1985 | 107–113 | 320×180 渲染后最近邻放大、硬边像素、HUD、1UP |
| 19 | 故障艺术 · 2015 | 113–119 | 霓虹线稿、横向切片错位、色散条、扫描线、加载条 |
| 20 | AI 时代 · 2024 | 119–125 | 提示词输入条（打字机）、生成卡、扩散噪点、候选缩略图 |

片头（0–5 s）：纸面、衬线字、素描插图「图一 鹈鹕骑行图（摹本）」、两条字幕与出处。
片尾（125–137 s）**《新闻发布会》**：7×3 展墙（前 20 格是 20 个时代的定格；第 21 格是空席位：
一排不带任何媒体标志的麦克风、席卡「鹈鹕（本人）」、空椅子）→ 镜头推向第 21 格 →
强拍闪光灯 → 字幕「鹈鹕本人对此尚未发表评论。」→ 最后一拍鹈鹕从席位后一闪而过 → 片尾字卡。

## 时间轴（全片唯一真相：`src/config.js`）

```
0      5                     125             137 (s)
|片头  | 01 | 02 | ... | 20 |   片尾 12s     |
        └ 6 s × 20 = 120 s ┘
120 BPM → 1 拍 = 0.5 s → 一小节 = 2 s
每版块 3 小节 = 12 拍 = 6 s；脚踏一圈 = 2 拍 = 1 s（`poseAt` 的 crank）
每次过画框：落在版块边界（强拍），镜头 1.045→1.0 的轻微推近 + 金框白闪
```

## 结构

```
index.html           浏览器预览页（底部播放条：播放/暂停、进度拖动、当前版块名）
src/
  config.js          常量、时间轴、确定性小工具（rng/hash/ease）
  eras.js            20 个时代的元数据 + 片内字幕（中英）
  kit.js             共用绘图工具包（字、形状、颗粒、纸纹、暗角…）
  rig.js             鹈鹕 + 自行车参数化骨架（几何、IK 腿、颜色可覆写）
  overlays.js        标题卡（每时代一套排法）、字幕条、水印、进度条
  main.js            调度、转场、播放器、导出接口 window.__pt
  scenes/
    intro_outro.js   片头 + 片尾《新闻发布会》（含 7×3 展墙与第 21 格矢量席位）
    util.js          竖排字、回纹、网点、放射线、印章、软斑…
    eras1.js         01–07
    eras2.js         08–14
    eras3.js         15–20
    index.js         ERA_DRAW 注册表
audio/
  score.mjs          配乐合成器（Node，无依赖）→ pelican-test.wav
  pelican-test.wav   137.0 s · 48 kHz · 16-bit 立体声
tools/
  shot.py            在若干时间点截 PNG（开发自检）
  sheet.py           接触表（PIL）
  render_frames.py   Playwright 逐帧渲染 → out/frames/f_%05d.jpg
docs/
  screenshots/       关键帧
  PLAN.md            计划与验收
  DESIGN.md          美术/技术说明 + 设计决定
  VERIFY.md          验证记录（可复算）
out/
  pelican-test.mp4   成片
  contact-sheet.jpg  接触表
  sheet.jpg          （开发用接触表）
briefs/              20 个版块的美术简报（每块一份）
THIRD_PARTY_NOTICES.md
```

## 怎么跑

环境：**Node 20+、ffmpeg、Python 3 + playwright + Pillow**（浏览器预览不需要任何安装；Python 只用于逐帧渲染/截图）。

```bash
# 1) 浏览器预览（ES module 需要通过 http 服务打开）
python3 -m http.server 8000
#   → http://localhost:8000/index.html
#   或者直接双击仓库根目录的 pelican-test.html（单文件离线版，file:// 可用；
#   声音读取同目录的 audio/pelican-test.wav，缺失时静音但画面照常）
#   空格 = 播放/暂停；←/→ = 逐秒；拖动进度条；?t=42 直接跳到第 42 秒；?autoplay=1 自动播放
#   （把 GitHub Pages 设为 main 分支根目录后，也可直接在线看）

# 2) 配乐：纯代码合成（Node，无依赖，约 1 秒）
node audio/score.mjs                       # → audio/pelican-test.wav（137.0 s / 48 kHz / 16-bit）

# 3) 逐帧渲染（4110 帧，约 2–4 分钟）
/usr/bin/python3 tools/render_frames.py    # → out/frames/f_00000.jpg … f_04109.jpg

# 4) 合成 MP4（约 40 秒）
bash tools/encode.sh                       # → out/pelican-test.mp4

# 5) 验证 + 接触表 + 单文件版
node tools/verify.mjs                      # 视频/音频/帧/确定性/文案/文档链接
/usr/bin/python3 tools/sheet.py docs/screenshots out/contact-sheet.jpg 5 384
node tools/bundle.mjs                      # → pelican-test.html（单文件离线版；需 npm install --include=dev）
```

> 说明：`python3` 需带 `playwright` 与 `Pillow`（本机用的是 `/usr/bin/python3`）。
> 任意时刻都可单帧导出：`window.__pt.renderFrame(ctx, t)` 是纯函数（同一 `t` 永远得到同一画面，`verify.mjs` 的确定性检查会复算）。

## 设计决定（快览）

- **零依赖**：不使用 p5.js / p5.brush 或任何库，全部原生 Canvas 2D 路径。原因：确定性逐帧（同一 `t` 永远同一画面）、离线可复现、
  不需要 CDN、也不必处理第三方协议。参考仓库的结构思路（kit / beat / rig / scenes / tools / briefs）被保留。
- **一套骨架，二十种笔法**：`src/rig.js` 的 `poseAt(t)` 只由曲柄角驱动（脚踏一圈 = 2 拍），
  每个时代用 `drawRider(ctx, x, y, s, P, { color, lw })` 重画同一只鹈鹕与同一辆自行车；造型随时代变化。
- **每版块 6 秒**：第 1 小节进场，第 2 小节高光/梗，第 3 小节骑向下一道画框。
- **帧率 30fps**（而非 60）：先试了镜头平移明显的版块，30fps 已足够顺滑，渲染时间减半。
- **无外部素材**：配乐 100% 数值合成（Karplus-Strong 拨弦、加法合成、噪声鼓组），无采样、无字体下载。
- **字幕**：底部中文主字幕 + 英文小字，全片简体中文。
- **水印**：每帧右上角「自由之紫roy」。

详见 [docs/DESIGN.md](docs/DESIGN.md) 与 [docs/PLAN.md](docs/PLAN.md)。

## 参考与版权

- 灵感来源：《Superman in Flight》（代码短片，超人飞过 20 种艺术风格）。
- 参考仓库：<https://github.com/Tunai-0511/meme67-art-history>（《67：一部藝術史》）。
  **只借鉴做法（工程结构：kit / beat / rig / 每场景一文件 / 接触表检查 / 纯函数 renderAt(t)），
  未复制任何代码、影片、封面、渲染帧、音频、文案、构图或笑点。** 未 fork 该仓库。
  详细声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 本片只致敬已进入公有领域的艺术史风格与作品传统；不模仿任何真实专辑封面、电影画面、游戏角色或受保护角色；
  聊天/短视频/游戏界面均为原创虚构（片中并未出现具体商业界面）。
- 代码许可：MIT（见 `LICENSE`）。

*自由之紫 roy · 2025 · 所有画面和声音都由代码生成。*

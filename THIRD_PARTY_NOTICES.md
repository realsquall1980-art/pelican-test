# Third-Party Notices

## 结论

**《鹈鹕测试》仓库不包含任何第三方代码或素材。**

- 运行时无第三方库：全部为原生 JavaScript + Canvas 2D（`src/`）与 Node 标准库（`audio/score.mjs`）。
- 无外部图片 / 音频 / 视频 / 数据文件：所有画面由代码按 `t` 计算绘制，配乐由 `audio/score.mjs` 数值合成。
- 字体使用操作系统自带字体（macOS 的 Songti SC / Kaiti SC / PingFang SC 等），仓库不分发字体文件。
- 未使用 p5.js、p5.brush 或其它开源库，因此没有需要随附的第三方许可声明。
- 唯一的开发期依赖：**esbuild**（MIT，devDependency）——仅用于 `tools/bundle.mjs` 把预览页打成单文件 `pelican-test.html`；
  运行时不加载、不依赖它。

## 参考阅读（只借鉴做法，不复制）

- 灵感来源：代码短片《Superman in Flight》（超人飞过 20 种艺术风格）——仅概念层面的启发。
- 参考仓库：<https://github.com/Tunai-0511/meme67-art-history>（《67：一部藝術史》，MIT 代码 / 媒体保留所有权利）。
  该仓库仅被 **只读克隆** 到项目目录之外（`/tmp/pelican-ref`）用于通读
  `README.md`、`README_SHARE.md`、`LICENSE`、`LICENSE-MEDIA.md`、`NOTICE.md` 与理解其工程组织方式。
  - 借鉴：`kit / beat / rig / scenes / tools / briefs` 的目录分工、每场景一个文件、
    `renderAt(t)` 纯函数、接触表逐帧检查的工程做法。
  - **未使用**：该仓库的影片、封面、渲染帧、音频、配音取样、美术简报文字、场景构图、具体笑点；
    未复制其代码；未 fork 该仓库。
  - 本项目未包含该仓库 `NOTICE.md` 所列的任何第三方组件。

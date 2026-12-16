#!/usr/bin/env node
// tools/bundle.mjs — 把 index.html + 全部 ES module 打包成单文件 pelican-test.html（可直接双击 file:// 打开）
//   需要 devDependency esbuild（npm install --include=dev）
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esbuild = path.join(ROOT, 'node_modules', '.bin', 'esbuild');
if (!fs.existsSync(esbuild)) {
  console.error('esbuild not found — run: npm install --include=dev');
  process.exit(1);
}
const outJs = path.join(ROOT, 'out', 'bundle.js');
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
execFileSync(esbuild, ['src/main.js', '--bundle', '--format=iife', '--minify', '--target=es2020', `--outfile=${outJs}`], { cwd: ROOT, stdio: 'inherit' });
const js = fs.readFileSync(outJs, 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const tag = '<script type="module" src="./src/main.js"></script>';
if (!html.includes(tag)) { console.error('script tag not found in index.html'); process.exit(1); }
const single = html
  .replace(tag, `<script>\n${js.replace(/<\/script>/g, '<\\/script>')}\n</script>`)
  .replace('<title>', '<!-- 单文件离线版：由 tools/bundle.mjs 生成，可直接双击打开（file://），不需要 http 服务 -->\n<title>');
fs.writeFileSync(path.join(ROOT, 'pelican-test.html'), single);
console.log(`wrote pelican-test.html (${(single.length / 1024).toFixed(0)} KB; bundle ${(js.length / 1024).toFixed(0)} KB)`);

#!/usr/bin/env python3
"""tools/render_frames.py — 用 Playwright(Chromium) 逐帧渲染 (window.__pt.renderFrame)。

用法:
  python3 tools/render_frames.py                 # 全部 4110 帧 → out/frames/f_%05d.jpg
  python3 tools/render_frames.py --start 0 --end 90 --outdir out/test  # 片段
"""
import base64, os, subprocess, sys, time, socket
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8792
FPS = 30
NFRAMES = 4110

JPG_JS = """(t) => {
  const c = document.getElementById('stage');
  const g = window.__g || (window.__g = c.getContext('2d'));
  window.__pt.renderFrame(g, t);
  return c.toDataURL('image/jpeg', 0.94);
}"""

def serve():
    return subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                            cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def wait_port(port, timeout=10):
    t0 = time.time()
    while time.time() - t0 < timeout:
        s = socket.socket()
        try: s.connect(('127.0.0.1', port)); s.close(); return True
        except OSError: time.sleep(0.15)
    return False

def arg(name, default):
    return type(default)(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default

def main():
    start = arg('--start', 0); end = arg('--end', NFRAMES)
    outdir = arg('--outdir', os.path.join(ROOT, 'out', 'frames'))
    os.makedirs(outdir, exist_ok=True)
    srv = serve(); wait_port(PORT)
    t_begin = time.time()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])
            pg = b.new_page(viewport={'width': 1920, 'height': 1080})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='load')
            pg.wait_for_function('window.__pt != null', timeout=20000)
            for i in range(start, end):
                t = i / FPS
                data = pg.evaluate(JPG_JS, t)
                raw = base64.b64decode(data.split(',', 1)[1])
                open(os.path.join(outdir, f'f_{i:05d}.jpg'), 'wb').write(raw)
                if (i - start) % 90 == 0:
                    el = time.time() - t_begin
                    print(f'frame {i}/{end}  t={t:.2f}s  elapsed {el:.0f}s  ({el / max(1, i - start + 1) * 1000:.0f} ms/frame)', flush=True)
            if errs:
                print('PAGE ERRORS:', errs[:10], flush=True)
            b.close()
    finally:
        srv.terminate()
    print(f'DONE {start}..{end} in {time.time() - t_begin:.0f}s', flush=True)

if __name__ == '__main__':
    main()

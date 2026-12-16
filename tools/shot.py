#!/usr/bin/env python3
"""tools/shot.py — 快速截帧：在若干时间点把 canvas 截成 PNG（开发自检用）
用法: python3 tools/shot.py 8 15 30 [--out docs/screenshots] [--w 1920]
"""
import base64, os, subprocess, sys, time, threading, socket
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8791

def serve():
    return subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                            cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def wait_port(port, timeout=8):
    t0 = time.time()
    while time.time() - t0 < timeout:
        s = socket.socket()
        try:
            s.connect(('127.0.0.1', port)); s.close(); return True
        except OSError:
            time.sleep(0.15)
    return False

def main():
    argv = sys.argv[1:]
    out = os.path.join(ROOT, 'docs', 'screenshots')
    times = []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == '--out' and i + 1 < len(argv):
            out = argv[i + 1]; i += 2; continue
        if a.startswith('--'):
            i += 1; continue
        times.append(float(a)); i += 1
    if not times:
        times = [2.5, 8, 20, 40, 55, 70, 85, 100, 120, 130]
    os.makedirs(out, exist_ok=True)
    srv = serve(); wait_port(PORT)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(headless=True, args=['--no-sandbox'])
            pg = b.new_page(viewport={'width': 1920, 'height': 1080})
            errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='load')
            pg.wait_for_function('window.__pt != null', timeout=15000)
            for t in times:
                data = pg.evaluate("""(t) => { const c = document.createElement('canvas'); c.width = 1920; c.height = 1080;
                    const g = c.getContext('2d'); window.__pt.renderFrame(g, t); return c.toDataURL('image/png'); }""", t)
                png = base64.b64decode(data.split(',', 1)[1])
                fn = os.path.join(out, f't{t:06.2f}.png')
                open(fn, 'wb').write(png)
                print('wrote', fn, len(png))
            if errs:
                print('CONSOLE ERRORS:'); [print(' -', e[:500]) for e in errs[:30]]
            b.close()
    finally:
        srv.terminate()

if __name__ == '__main__':
    main()

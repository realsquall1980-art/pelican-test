#!/usr/bin/env python3
"""tools/sheet.py — 把截图拼成接触表（contact sheet），带时间标注。
用法: python3 tools/sheet.py docs/screenshots out/sheet.jpg [cols=4] [tw=480]
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

def main():
    src = sys.argv[1] if len(sys.argv) > 1 else 'docs/screenshots'
    out = sys.argv[2] if len(sys.argv) > 2 else 'out/sheet.jpg'
    cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    tw = int(sys.argv[4]) if len(sys.argv) > 4 else 480
    files = sorted(f for f in os.listdir(src) if f.lower().endswith(('.png', '.jpg')))
    if not files:
        print('no images'); return
    th = round(tw * 9 / 16)
    gap, labelh = 10, 26
    rows = (len(files) + cols - 1) // cols
    W = cols * tw + (cols + 1) * gap
    H = rows * (th + labelh) + (rows + 1) * gap
    sheet = Image.new('RGB', (W, H), (18, 17, 16))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 18)
    except Exception:
        font = ImageFont.load_default()
    for k, f in enumerate(files):
        im = Image.open(os.path.join(src, f)).convert('RGB').resize((tw, th), getattr(Image,'Resampling',Image).LANCZOS)
        c, r = k % cols, k // cols
        x = gap + c * (tw + gap); y = gap + r * (th + labelh + gap)
        sheet.paste(im, (x, y))
        d.text((x + 4, y + th + 4), f, fill=(220, 210, 190), font=font)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    sheet.save(out, quality=88)
    print('sheet ->', out, sheet.size)

if __name__ == '__main__':
    main()

#!/usr/bin/env bash
# tools/encode.sh — 把 out/frames/f_%05d.jpg 与 audio/pelican-test.wav 合成为成片
# 用法: tools/encode.sh [out.mp4]   (默认 out/pelican-test.mp4)
set -euo pipefail
cd "$(dirname "$0")/.."

FR="out/frames/f_%05d.jpg"
AUD="audio/pelican-test.wav"
OUT="${1:-out/pelican-test.mp4}"
FPS="${FPS:-30}"
CRF="${CRF:-17}"

if [ ! -f "out/frames/f_00000.jpg" ]; then
  echo "ERROR: out/frames/f_00000.jpg not found — render frames first (/usr/bin/python3 tools/render_frames.py)" >&2
  exit 1
fi
if [ ! -f "$AUD" ]; then
  echo "ERROR: $AUD not found — run node audio/score.mjs first" >&2
  exit 1
fi

mkdir -p "$(dirname "$OUT")"
# JPEG 帧是全范围 (full range) → 显式转为 tv range 的 yuv420p
ffmpeg -y -hide_banner -loglevel warning \
  -framerate "$FPS" -i "$FR" \
  -i "$AUD" \
  -vf "scale=in_range=full:out_range=tv:flags=bicubic,format=yuv420p" \
  -c:v libx264 -preset slow -crf "$CRF" -pix_fmt yuv420p -color_range tv \
  -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart -shortest \
  -metadata title="pelican-test" \
  "$OUT"

echo "wrote $OUT"
ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels -of default=noprint_wrappers=1 "$OUT"

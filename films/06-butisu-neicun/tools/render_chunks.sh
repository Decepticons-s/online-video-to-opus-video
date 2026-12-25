#!/bin/sh
# Render the film in chunks (out/chunk_A-B.mp4, via ?from=A&to=B) and join them losslessly into out/video.mp4.
# On this 4-core machine a long render stops when other jobs take the CPU (a frame's screenshot passes Playwright's 30 s timeout).
# Here a chunk that stops is rendered again, finished chunks are kept (run it again to resume), and each chunk waits for the
# 1-minute load average to fall below MAXLOAD (up to 20 min) before it starts.
#   LIB=… sh tools/render_chunks.sh [workers=2] [seconds per chunk=12]      (MAXLOAD=5 by default)
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:?set LIB to the Lemo-Opuscar library folder}
WK=${1:-2}; STEP=${2:-12}; FPS=24; SIZE=1080x1920; MAXLOAD=${MAXLOAD:-5}
[ "$(uname)" = Linux ] && export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
DUR=$(cd "$HERE" && node --input-type=module -e "import { DUR } from './story.js'; console.log(DUR)")
count() { ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$1" | tr -dc '0-9'; }   # newer ffprobe prints "288,"
cd "$LIB"; : > "$HERE/out/chunks.txt"
for a in $(awk -v d="$DUR" -v s="$STEP" 'BEGIN { for (a = 0; a < d - 1e-6; a += s) print a }'); do
  b=$(awk -v a="$a" -v d="$DUR" -v s="$STEP" 'BEGIN { b = a + s; print (b > d ? d : b) }')
  f="$HERE/out/chunk_$a-$b.mp4"; want=$(awk -v a="$a" -v b="$b" -v r=$FPS 'BEGIN { printf "%d", (b - a) * r + .5 }')
  n=0
  while [ ! -f "$f" ] || [ "$(count "$f")" != "$want" ]; do
    n=$((n + 1)); [ $n -gt 4 ] && { echo "chunk $a-$b failed 4 times"; exit 1; }
    w=0; while [ "$(cut -d. -f1 /proc/loadavg)" -ge "$MAXLOAD" ] && [ $w -lt 40 ]; do sleep 30; w=$((w + 1)); done
    # and for MINMEM MB of free memory (each worker is a browser of several hundred MB)
    if [ -r /proc/meminfo ]; then w=0; while [ "$(awk '/MemAvailable/ { print int($2 / 1024) }' /proc/meminfo)" -lt "${MINMEM:-3500}" ] && [ $w -lt 40 ]; do sleep 30; w=$((w + 1)); done; fi
    echo "chunk $a-$b try $n (load $(cut -d' ' -f1 /proc/loadavg))"
    node core/render/video.mjs "$HERE" --size $SIZE --fps $FPS --workers "$WK" --q "from=$a&to=$b" --out "$f.tmp.mp4" 2>&1 | grep -v '^\[note\]' | tail -2 \
      && [ -f "$f.tmp.mp4" ] && mv "$f.tmp.mp4" "$f" || true
  done
  echo "file '$f'" >> "$HERE/out/chunks.txt"; echo "chunk $a-$b: $want frames"
done
ffmpeg -v error -y -f concat -safe 0 -i "$HERE/out/chunks.txt" -c copy "$HERE/out/video.mp4"
echo "video.mp4: $(count "$HERE/out/video.mp4") frames (want $(awk -v d="$DUR" -v r=$FPS 'BEGIN { printf "%d", d * r + .5 }'))"

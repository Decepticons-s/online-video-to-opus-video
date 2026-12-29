#!/bin/sh
# 只换声音：混音 → 两遍 loudnorm（与 mux.sh 相同的目标）→ 复用已编码的画面。画面有改动时用 film.sh
set -e; F=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-$F/../../lemo-opuscar}; export LIB; O=$F/out/${1:-ditu-shang-meiyou-de-zhen}.mp4
$LIB/.venv/bin/python $F/mix.py > $F/out/mix.log; tr ";" "\n" < $F/out/mix.log
M=$(ffmpeg -hide_banner -nostats -i $F/out/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1)
g() { echo "$M" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
ffmpeg -v error -y -i $O -i $F/out/mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -c:a aac -b:a 256k -movflags +faststart -shortest $O.new.mp4
mv $O.new.mp4 $O

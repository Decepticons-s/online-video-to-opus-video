#!/bin/sh
# 整片：混音 → Mac 渲染 → 一次压成成片（CRF 21，两遍 loudnorm 到 −14 LUFS）→ 黑帧、定格、响度检查。只换声音用 remix.sh
set -e; F=$(cd "$(dirname "$0")/.." && pwd); P=$(cd "$F/../.." && pwd); LIB=${LIB:-$P/lemo-opuscar}; PY=$LIB/.venv/bin/python; export LIB; N=ditu-shang-meiyou-de-zhen; V=$F/out/$N-video.mp4
$PY $F/mix.py > $F/out/mix.log; tr ";" "\n" < $F/out/mix.log; [ -s "$V" ] || sh $P/tools/mac-render/submit.sh $F $V 1080x1920 hq=1
M=$(ffmpeg -hide_banner -nostats -i $F/out/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1); g() { echo "$M" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
ffmpeg -v error -y -i $V -i $F/out/mix.wav -map 0:v -map 1:a -r 24 -c:v libx264 -preset fast -crf 21 -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -c:a aac -b:a 256k -movflags +faststart -shortest $F/out/$N.mp4
ffmpeg -hide_banner -nostats -i $F/out/$N.mp4 -vf "blackdetect=d=0.3:pix_th=0.06,freezedetect=n=0.0005:d=1.5" -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_(start|duration)|^ +I: |^ +Peak:|^frame="

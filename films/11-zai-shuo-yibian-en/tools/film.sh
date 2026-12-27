#!/bin/sh
# 整片：Mac 渲染 → 混音 → 合成 → 检查
set -e; F=$(cd "$(dirname "$0")/.." && pwd); P=$(cd "$F/../.." && pwd); LIB=${LIB:-$P/lemo-opuscar}; PY=$LIB/.venv/bin/python; export LIB
N=${1:-zai-shuo-yibian-en}; $PY $F/mix.py | tail -1; sh $P/tools/mac-render/submit.sh $F $F/out/$N-video.mp4 1080x1920 hq=1; cd $LIB; sh core/render/mux.sh $F/out/$N-video.mp4 $F/out/mix.wav $F/out/$N.mp4 24 0 2>&1 | tail -4
[ -s "$F/out/$N.mp4" ] && rm -f "$F/out/$N-video.mp4"   # 几百 MB 的中间件，合成完就删；只换声音用 remix.sh
$PY - "$F/out/$N.mp4" <<'P'
import sys; from faster_whisper import WhisperModel
for s in WhisperModel('small.en',compute_type='int8',cpu_threads=3).transcribe(sys.argv[1],language='en')[0]: print(round(s.start,1),round(s.end,1),s.text)
P

#!/bin/sh
# Rebuild The Backbone Did Not Sink at Yashan (the English, vertical 1080×1920 cut of 骨气没有沉在崖山) from scratch: voice → whisper check → events → score → mix → frame-by-frame render → mux → subtitles → poster
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
SIZE=1080x1920
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
# Linux without a GPU: the default WebGL backend loses the compositor's context; SwiftShader through ANGLE works (≈2–5 s a frame)
[ "$(uname)" = Linux ] && export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
PY="$LIB/.venv/bin/python"
cd "$LIB"
echo "1/8 voice (edge-tts, online)";  "$PY" core/tts/tts_zh.py "$HERE/voice/lines.json" "$HERE/voice/out" --voice en-US-AndrewNeural --rate=-2%
echo "2/8 whisper check";             "$PY" core/tts/asr_check.py "$HERE/voice/lines.json" "$HERE/voice/out" --lang en
echo "3/8 events";                    node core/render/events.mjs "$HERE" --size $SIZE
echo "4/8 score";                     "$PY" "$HERE/music/score.py"
echo "5/8 mix";                       "$PY" "$HERE/mix.py"
echo "6/8 render";                    node core/render/video.mjs "$HERE" --size $SIZE --fps 24 --workers 2 --out "$HERE/out/video.mp4"
echo "7/8 mux (−14 LUFS, no grain: the paper is in the shader)"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/guqi-yashan-en.mp4" 24 0
echo "8/8 subtitles and poster"
(cd "$HERE" && node cues.mjs > cues.json) && "$PY" core/render/srt.py "$HERE/cues.json" "$HERE/guqi-yashan-en.srt"
node core/render/still.mjs "$HERE" 63.5 --size $SIZE --q nosub=1 --out "$HERE/out" --prefix poster_ && cp "$HERE/out/poster_63.5.jpg" "$HERE/poster.jpg"
echo "done: $HERE/guqi-yashan-en.mp4"

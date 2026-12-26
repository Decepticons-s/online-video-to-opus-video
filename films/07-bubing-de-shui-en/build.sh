#!/bin/sh
# Rebuild Hot Water, Cool Chips (the English cut of 不冰的水, AI-07) from scratch:
# voice → whisper check → timeline → events → score → mix → frame-by-frame render at 1080×1920 → mux → subtitles → poster
# (fonts.sh only when the fonts are missing; it needs the network)
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
# Linux without a GPU: the WebGL compositor needs SwiftShader through ANGLE
[ "$(uname)" = Linux ] && export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
PY="$LIB/.venv/bin/python"
SIZE=1080x1920
cd "$LIB"
echo "1/9 voice (edge-tts, online)";  "$PY" core/tts/tts_zh.py "$HERE/voice/lines.json" "$HERE/voice/out" --voice en-US-AndrewNeural --rate=+6%
echo "2/9 whisper check";             WHISPER_MODEL=${WHISPER_MODEL:-small.en} "$PY" core/tts/asr_check.py "$HERE/voice/lines.json" "$HERE/voice/out" --lang en
echo "3/9 timeline";                  (cd "$HERE" && node tools/story.mjs)
echo "4/9 events";                    node core/render/events.mjs "$HERE" --size $SIZE
echo "5/9 score";                     "$PY" "$HERE/music/score.py"
echo "6/9 mix";                       "$PY" "$HERE/mix.py"
echo "7/9 render";                    node core/render/video.mjs "$HERE" --size $SIZE --fps 24 --workers 3 --out "$HERE/out/video.mp4"
echo "8/9 mux (−14 LUFS, no grain: the paper is in the shader)"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/bubing-de-shui-en.mp4" 24 0
echo "9/9 subtitles and poster"
"$PY" core/render/srt.py "$HERE/cues.json" "$HERE/bubing-de-shui-en.srt"
node core/render/still.mjs "$HERE" 56.9 --size $SIZE --q poster=1 --out "$HERE/out" --prefix poster_ && cp "$HERE/out/poster_56.9.jpg" "$HERE/poster.jpg"
echo "done: $HERE/bubing-de-shui-en.mp4"

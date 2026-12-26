#!/bin/sh
# Splice re-rendered stretches back into the full render: out/video.mp4 + out/seg1..N.mp4 → out/video_spliced.mp4.
# Each segment was rendered with  node core/render/video.mjs <film> --q 'from=A&to=B' --out out/segK.mp4  (A, B on 1/24 s boundaries).
#   sh tools/splice.sh 3.5:6.625 35:37.875 ...      (the same ranges, in order)
# Low memory on purpose: every piece is cut by its own ffmpeg (one decoder, one encoder, frames are never queued), all pieces use the
# same encoder settings, and the concat demuxer joins them without re-encoding. (One filter graph that trims the same input many times
# queues every frame it hasn't used yet: on a 4 GB machine that ran out of memory.)
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd)
FPS=24; W="$HERE/out/.splice"; rm -rf "$W"; mkdir -p "$W"
ENC="-an -r $FPS -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p -threads 2"
count() { ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$1" | tr -dc '0-9'; }
TOTAL=$(count "$HERE/out/video.mp4")
piece() {   # source, first frame, end frame (exclusive) → next piece
  i=$((i + 1)); f=$(printf '%s/p%02d.mp4' "$W" $i)
  ffmpeg -v error -y -threads 2 -i "$1" -vf "trim=start_frame=$2:end_frame=$3,setpts=PTS-STARTPTS" $ENC "$f"
  echo "file '$f'" >> "$W/list.txt"; echo "piece $i: $(basename "$1") [$2, $3) → $(count "$f") frames"
}
i=0; prev=0; k=0
for r in "$@"; do
  k=$((k + 1)); a=$(echo "${r%:*} * $FPS" | bc | cut -d. -f1); b=$(echo "${r#*:} * $FPS" | bc | cut -d. -f1); [ "$b" -gt "$TOTAL" ] && b=$TOTAL
  [ "$a" -gt "$prev" ] && piece "$HERE/out/video.mp4" "$prev" "$a"
  piece "$HERE/out/seg$k.mp4" 0 $((b - a)); prev=$b
done
[ "$prev" -lt "$TOTAL" ] && piece "$HERE/out/video.mp4" "$prev" "$TOTAL"
ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -c copy "$HERE/out/video_spliced.mp4"
echo "frames: original $TOTAL, spliced $(count "$HERE/out/video_spliced.mp4")"
rm -rf "$W"

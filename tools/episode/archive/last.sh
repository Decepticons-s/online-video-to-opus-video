. /tmp/claude-0/s/002860010755/scratchpad/env.sh
while pgrep -f "$Z/tools/render_chunks.sh" >/dev/null || pgrep -f "page7/media" >/dev/null; do sleep 5; done; sleep 5
while pgrep -f "page7/media" >/dev/null; do sleep 5; done
rm -f $E/out/chunk_60-72.mp4 $E/out/chunk_72-84.mp4 $E/out/chunk_84-96.mp4
MAXLOAD=14 nice -n 10 sh $E/tools/render_chunks.sh 3 12 > $S/render_e2.log 2>&1 || exit 1
sh $S/finish.sh $Z bubing-de-shui > $S/fin_z.log 2>&1; sh $S/finish.sh $E bubing-de-shui-en > $S/fin_e.log 2>&1
for x in "$Z/bubing-de-shui zh" "$E/bubing-de-shui-en en"; do set -- $x; ffmpeg -v error -y -i $1.mp4 -vf scale=720:-2 -c:v libx264 -preset medium -crf 25 -maxrate 2000k -bufsize 4000k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart $S/page7/media/$2.mp4; ffmpeg -v error -y -i $(dirname $1)/poster.jpg -vf scale=720:-2 -q:v 4 $S/page7/media/$2.jpg; done
echo finished

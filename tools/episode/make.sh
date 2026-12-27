# make.sh <NN> <slug> [posterSec]: speech checks → render zh, en → finish → previews
D=$(cd "$(dirname "$0")" && pwd); . "$D/env.sh"; N=$1; G=$2; PS=${3:-30}; A=$R/films/$N-$G; B=$A-en; export MAXLOAD=14
while pgrep -f "v2o.py transcribe" >/dev/null; do sleep 5; done; cd $LIB
$PY -u core/tts/asr_check.py $A/voice/lines.json $A/voice/out --lang zh > $S/asr_z$N.log 2>&1
$PY -u $A/tools/asr_prompt.py $A/voice/lines.json $A/voice/out $(grep -oE "DIFF L[0-9]+" $S/asr_z$N.log | awk '{print $2}' | paste -sd,) > $S/pr_$N.log 2>/dev/null
WHISPER_MODEL=small.en $PY -u core/tts/asr_check.py $B/voice/lines.json $B/voice/out --lang en > $S/asr_e$N.log 2>&1
touch $S/asr_done$N
nice -n 10 sh $A/tools/render_chunks.sh 3 12 > $S/r_z$N.log 2>&1 || exit 1
nice -n 10 sh $B/tools/render_chunks.sh 3 12 > $S/r_e$N.log 2>&1 || exit 1
sh $D/finish.sh $A $G $PS > $S/fin_z$N.log 2>&1; sh $D/finish.sh $B $G-en $PS > $S/fin_e$N.log 2>&1
P=$S/page$N/media; mkdir -p $P
for x in "$A/$G zh" "$B/$G-en en"; do set -- $x; ffmpeg -v error -y -i $1.mp4 -vf scale=720:-2 -c:v libx264 -preset medium -crf 25 -maxrate 2000k -bufsize 4000k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart $P/$2.mp4; ffmpeg -v error -y -i $(dirname $1)/poster.jpg -vf scale=720:-2 -q:v 4 $P/$2.jpg; done
echo finished

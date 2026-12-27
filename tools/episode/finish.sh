# finish.sh <film> <slug> [posterSec]: mux, subtitles, poster, contact sheet, measurements
D=$(cd "$(dirname "$0")" && pwd); . "$D/env.sh"; F=$1; N=$2; PS=${3:-30}; cd $LIB
sh core/render/mux.sh $F/out/video.mp4 $F/out/mix.wav $F/$N.mp4 24 0 2>&1 | tail -4
$PY core/render/srt.py $F/cues.json $F/$N.srt | tail -1
node core/render/still.mjs $F $PS --size 1080x1920 --q poster=1 --out $F/out --prefix poster_ >/dev/null 2>&1 && cp $F/out/poster_$PS.jpg $F/poster.jpg
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,r_frame_rate -of compact $F/$N.mp4
ffmpeg -hide_banner -nostats -i $F/$N.mp4 -vf "blackdetect=d=0.1:pix_th=0.08" -an -f null - 2>&1 | grep black_start
ffmpeg -v error -y -i $F/$N.mp4 -vf "fps=1/4,scale=240:-1,tile=10x3" -frames:v 1 $S/contact_$N.png
$PY $F/tools/final_asr.py $F/$N.mp4 2>/dev/null

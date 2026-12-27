# backup.sh <NN> <slug>: tar of voice/score/mix + both mp4 → Release, re-download, compare, then delete the local ignored media
D=$(cd "$(dirname "$0")" && pwd); . "$D/env.sh"; set -e; N=${1:?NN}; G=${2:?slug}; T=local-media-20261221; cd $R; A=films/$N-$G; B=films/$N-$G-en; W=$S/bk$N; mkdir -p $W/dl
M1=$A/$G.mp4; [ -f $M1 ] || M1=$A/out/$G.mp4; M2=$B/$G-en.mp4; [ -f $M2 ] || M2=$B/out/$G-en.mp4   # from AI-11 on the film sits in out/
find $A/voice/out $B/voice/out -maxdepth 1 -name '*.wav' > $W/list; for f in $A/music/score.wav $B/music/score.wav $A/out/mix.wav $B/out/mix.wav; do [ ! -f $f ] || echo $f >> $W/list; done
tar -cf $W/films-media-$N.tar -T $W/list; cp $M1 $W/$N-$G.mp4; cp $M2 $W/$N-$G-en.mp4
gh release upload $T $W/films-media-$N.tar $W/$N-$G.mp4 $W/$N-$G-en.mp4
for f in films-media-$N.tar $N-$G.mp4 $N-$G-en.mp4; do gh release download $T -p $f -D $W/dl --clobber; cmp $W/$f $W/dl/$f; echo "same $f"; done
tar -df $W/dl/films-media-$N.tar; echo "tar matches disk"
rm -f $M1 $M2 $A/music/score.wav $B/music/score.wav; rm -f $A/voice/out/*.wav $B/voice/out/*.wav; rm -rf $A/out $B/out $A/voice/out/.cache $B/voice/out/.cache $A/tools/.fontvenv $B/tools/.fontvenv $W
git status --short; df -h $R | tail -1

# backup.sh <NN> <slug>: tar of voice/score/mix + both mp4 → Release, re-download, compare, then delete the local ignored media
D=$(cd "$(dirname "$0")" && pwd); . "$D/env.sh"; set -e; N=${1:?NN}; G=${2:?slug}; T=local-media-20261221; cd $R; A=films/$N-$G; B=films/$N-$G-en; W=$S/bk$N; mkdir -p $W/dl
find $A/voice/out $B/voice/out -maxdepth 1 -name '*.wav' > $W/list; printf '%s\n' $A/music/score.wav $B/music/score.wav $A/out/mix.wav $B/out/mix.wav >> $W/list
tar -cf $W/films-media-$N.tar -T $W/list; cp $A/$G.mp4 $W/$N-$G.mp4; cp $B/$G-en.mp4 $W/$N-$G-en.mp4
gh release upload $T $W/films-media-$N.tar $W/$N-$G.mp4 $W/$N-$G-en.mp4
for f in films-media-$N.tar $N-$G.mp4 $N-$G-en.mp4; do gh release download $T -p $f -D $W/dl --clobber; cmp $W/$f $W/dl/$f; echo "same $f"; done
tar -df $W/dl/films-media-$N.tar; echo "tar matches disk"
rm -f $A/$G.mp4 $B/$G-en.mp4 $A/music/score.wav $B/music/score.wav; rm -f $A/voice/out/*.wav $B/voice/out/*.wav; rm -rf $A/out $B/out $A/voice/out/.cache $B/voice/out/.cache $A/tools/.fontvenv $B/tools/.fontvenv $W
git status --short; df -h $R | tail -1

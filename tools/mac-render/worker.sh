#!/bin/bash
# 在 Mac 上常驻：每 15 秒问一次服务器有没有渲染任务，取回网页工程，用 M4 的 GPU 渲染，把无声视频传回去。
# 只向外连服务器，不在 Mac 上开任何端口；渲染命令和引擎用本机这一份，服务器只能给网页工程和下面校验过的参数。
export PATH=/opt/homebrew/bin:/usr/local/bin:$PATH
HOST=${MR_HOST:-xiaotu-new}; Q=${MR_QUEUE:-/data/workspaces/online-video-to-opus-video/render-queue}
D=$(cd "$(dirname "$0")" && pwd); cd "$D" || exit 1; mkdir -p jobs; export LEMO_ANGLE=${LEMO_ANGLE:-metal}
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; [ -z "$PLAYWRIGHT_CHROME" ] && [ -x "$C" ] && export PLAYWRIGHT_CHROME="$C"
r() { ssh -o BatchMode=yes -o ConnectTimeout=10 -o ServerAliveInterval=15 -o ControlMaster=auto -o ControlPath="$HOME/.ssh/mr-%C" -o ControlPersist=120 "$HOST" "$@" </dev/null; }
get() { r "sed -n 's/^$2=//p' '$Q/$1/params' | head -1"; }
AWAKE=; command -v caffeinate >/dev/null && AWAKE="caffeinate -i"
run() {
  id=$1; size=$(get "$id" size); fps=$(get "$id" fps); wk=$(get "$id" workers); q=$(get "$id" q); J="$D/jobs/$id"
  [[ $size =~ ^[0-9]{2,4}x[0-9]{2,4}$ && $fps =~ ^[0-9]{1,2}$ && $wk =~ ^[1-6]$ && $q =~ ^[A-Za-z0-9=\&._-]*$ ]] || { echo "参数不合规"; return 1; }
  rm -rf "$J"; mkdir -p "$J/film" || return 1
  r "tar czf - -C '$Q/$id' film" > "$J/film.tgz" && tar xzf "$J/film.tgz" -C "$J" || return 1
  $AWAKE node core/render/video.mjs "$J/film" --size "$size" --fps "$fps" --workers "$wk" --q "$q" --out "$J/video.mp4" || return 1
  ssh -o BatchMode=yes -o ControlPath="$HOME/.ssh/mr-%C" "$HOST" "cat > '$Q/$id/video.part' && mv '$Q/$id/video.part' '$Q/$id/video.mp4'" < "$J/video.mp4"
}
echo "渲染程序已启动，服务器：$HOST"
while :; do
  ids=$(r "touch '$Q/heartbeat'; cd '$Q' && ls */ready 2>/dev/null") 
  for x in $ids; do
    id=${x%/ready}; [[ $id =~ ^[A-Za-z0-9][A-Za-z0-9_-]*$ ]] || continue
    r "mv '$Q/$id/ready' '$Q/$id/running'" || continue
    echo "$(date '+%F %T') 开始 $id"; mkdir -p "jobs"; L="$D/jobs/$id.log"
    if run "$id" > "$L" 2>&1; then s=done; else s=failed; fi
    ssh -o BatchMode=yes -o ControlPath="$HOME/.ssh/mr-%C" "$HOST" "cat > '$Q/$id/log'" < "$L"
    r "mv '$Q/$id/running' '$Q/$id/$s'"; rm -rf "$D/jobs/$id"; echo "$(date '+%F %T') $s $id"
  done
  [ -n "$MR_ONCE" ] && exit 0; sleep 15
done

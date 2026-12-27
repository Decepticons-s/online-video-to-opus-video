#!/bin/sh
# 服务器上提交任务并等结果：submit.sh <film 目录> <输出.mp4> [宽x高=1080x1920] [q=hq=1] [fps=24] [workers=2]
set -e; P=$(cd "$(dirname "$0")/../.." && pwd); Q=${MR_QUEUE:-$P/render-queue}; F=$(cd "$1" && pwd); O=$2; [ -n "$O" ]
id=$(basename "$F")-$(date +%m%d-%H%M%S)-$$; J=$Q/$id; mkdir -p "$J/film"
tar cf - -C "$F" --exclude=./out --exclude=./stills --exclude=./look --exclude='*.mp4' --exclude='.env*' . | tar xf - -C "$J/film"
printf 'size=%s\nq=%s\nfps=%s\nworkers=%s\n' "${3:-1080x1920}" "${4-hq=1}" "${5:-24}" "${6:-2}" > "$J/params"; touch "$J/ready"; echo "已提交 $id"
if ls "$Q"/*/running >/dev/null 2>&1; then echo "Mac 正在渲上一个任务，这个排在后面"; else [ -n "$(find "$Q/heartbeat" -mmin -2 2>/dev/null)" ]; fi || echo "注意：Mac 不在线（合盖、睡眠或没装渲染程序），任务会排队等它上线"
while [ ! -e "$J/done" ] && [ ! -e "$J/failed" ]; do sleep 3; done
[ -e "$J/log" ] && tail -n 4 "$J/log"; [ -e "$J/done" ] || { echo "渲染失败，日志：$J/log"; exit 1; }
mv "$J/video.mp4" "$O"; rm -rf "$J"; echo "完成 $O"

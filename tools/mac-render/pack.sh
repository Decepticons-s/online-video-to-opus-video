#!/bin/sh
# 打 Mac 安装包 → render-queue/mac-render.tar.gz（引擎 + 渲染要用的素材，不含乐器采样和密钥）
set -e; T=$(cd "$(dirname "$0")" && pwd); P=$(cd "$T/../.." && pwd); L=${LIB:-$P/lemo-opuscar}; W=$(mktemp -d); K=$W/mac-render; mkdir -p "$K/core" "$K/node_modules/three" "$P/render-queue"
cp -r "$L/core/render" "$L/core/three" "$L/core/assets" "$L/core/fonts" "$L/core/post" "$K/core/"; cp "$L"/core/*.js "$K/core/"; cp "$L/package.json" "$K/"
cp -r "$L/node_modules/three/build" "$L/node_modules/three/examples" "$L/node_modules/three/package.json" "$K/node_modules/three/"; cp -r "$L/node_modules/playwright-core" "$K/node_modules/"; cp "$T/worker.sh" "$T/install.sh" "$K/"
tar czf "$P/render-queue/mac-render.tar.gz" -C "$W" mac-render; rm -rf "$W"; ls -lh "$P/render-queue/mac-render.tar.gz"

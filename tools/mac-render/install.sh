#!/bin/bash
# 在 Mac 上装渲染程序（登录后自动运行）。卸载：bash install.sh uninstall
set -e; export PATH=/opt/homebrew/bin:/usr/local/bin:$PATH
N=com.xiaotu.mac-render; PL=$HOME/Library/LaunchAgents/$N.plist; D=$HOME/mac-render
if [ "$1" = uninstall ]; then launchctl bootout gui/$(id -u)/$N 2>/dev/null || true; rm -f "$PL"; echo "已停用。文件还在 $D，不要了可以自己删"; exit 0; fi
cd "$(dirname "$0")"; [ "$(pwd -P)" = "$(cd "$D" && pwd -P)" ] || { echo "请解压到 $D 再运行"; exit 1; }
for c in node ffmpeg; do command -v $c >/dev/null || { echo "缺 $c：brew install $c"; exit 1; }; done
ssh -o BatchMode=yes -o ConnectTimeout=10 xiaotu-new true || { echo "免密登录 xiaotu-new 不通：先运行 ssh-copy-id xiaotu-new"; exit 1; }
[ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ] || node node_modules/playwright-core/cli.js install chromium-headless-shell
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PL" <<X
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>Label</key><string>$N</string><key>ProgramArguments</key><array><string>/bin/bash</string><string>$D/worker.sh</string></array><key>RunAtLoad</key><true/><key>KeepAlive</key><true/><key>ThrottleInterval</key><integer>30</integer><key>StandardOutPath</key><string>$D/worker.log</string><key>StandardErrorPath</key><string>$D/worker.log</string></dict></plist>
X
launchctl bootout gui/$(id -u)/$N 2>/dev/null || true; launchctl bootstrap gui/$(id -u) "$PL"; sleep 5; cat worker.log; echo "装好了。看状态：tail -f ~/mac-render/worker.log"

# 用 Mac（M4）渲染

Mac 上的 `worker.sh` 每 15 秒向服务器取任务，用 GPU 渲染后传回；服务器不登录 Mac。队列在 `render-queue/`（不进 GitHub）。

- 打安装包：`sh pack.sh`；在 Mac 上解压到 `~/mac-render` 后运行 `bash install.sh`，卸载用 `bash install.sh uninstall`。引擎更新后要重新打包、重新安装。
- 渲染：`sh submit.sh films/<目录> <输出.mp4> 1080x1920 hq=1`，再在服务器上用 `mux.sh` 合成声音。`q` 是页面的查询参数，`hq=1` 只有支持它的影片才有用。
- Mac 合盖或睡眠时任务排队；`render-queue/heartbeat` 是它最近一次上线的时间。
- 渲完必看画面：`check_blocks.py 视频 [参考片]` 能筛出 NaN 黑块，但深色阴影会误报，标出的帧要人眼确认。用 `core/three/post.js` 的影片要带上 `films/11-zai-shuo-yibian/main.js` 里的 NaN 防护，否则 M4 上可能出黑块。

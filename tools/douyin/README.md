# 抖音网页发布

用 Orca 浏览器操作 `creator.douyin.com`（要先在 Orca 里登录）。大文件一次传会超时，所以分块送进页面，校验 SHA-256 后再交给上传框。

```sh
export TAGS="反诈 AI 科普 vide知识大赏"      # 每集都要带 #vide知识大赏
sh send.sh <页面 id> <NN-slug.mp4>            # 先打开 content/upload；每 8 MB 约 20 秒
sh fill.sh <页面 id> <NN> "标题" "简介"       # 标题、简介、话题、AI 声明、横竖封面；不会点发布
sh sched.sh <页面 id> "标题" "2027-01-01 20:00" check   # 时间按北京时间；去掉 check 才会提交
```

- 习惯：每晚 20:00 一集，接在内容管理里最后一档后面。页面显示洛杉矶时间，20:00 会显示成 04:00。
- 封面和临时文件在 `runs/_work/pub/`，发完删掉。

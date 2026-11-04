# TREATMENT：Light That Doesn't Compute（《不算的光》英文版）

风格：蓝图 / 工程制图（Blueprint），《另一颗芯》系列第五集（AI-05）的英文版 · 105.31 秒 · 1080×1920（9:16）· 24 fps · 英文配音和字幕
用途：Instagram Reels / TikTok。中文原版 `../05-busuan-guang/` 本身就是竖屏，所以这一版**不重排版式**：图纸、图形、镜头路线、节拍网格、配乐和拟音都和原版一样，只换文字、配音和字幕。下面只写改了什么，没提到的部分都以原版 `../05-busuan-guang/TREATMENT.md` 为准。
内容与事实依据：同原版（`../../runs/not-only-gpu-5/brief.md`、`FACTS.md`）。

## 1. 改编原则

- **时间线不动**：`story.js` 的节拍网格、段落、两段静音、所有 HIT 都和原版一样，所以 `music/score.wav` 直接沿用，`mix.py` 的拟音也不变。只挪了两处：L5 晚 ¼ 拍（L4 的英文更长）；FIG. 1 的图名晚 2 拍写（英文的 NOTE 框有 4 行，会压住先写出的图名）。
- **台词重写，不逐字翻译**：每句不超过原版留给它的时长，英文口语短句。几处为了英文听得懂、听得准而改的说法见 `FACTS.md`："wouldn't" 写成 "would not"（Whisper 把 "wouldn't" 听成 "would"，意思正好反过来）；L19 不说 "switches put"（两个词粘连）；答案加了 "Yes,"（"Light can…" 开头总被听成 "Like and…"），正好回答页头的问题 "Can light do the math?"——这一问也接上了上一集英文版的答案 "Let the current do the math"。
- **红章**："先搬" → 英文橡皮章 **CARRY / FIRST**（两行，B612 粗体），仍是全片唯一的颜色。英文答案两行比中文宽，红章从答案旁边挪到页头问题的右边：盖在问题上，就是对它的裁定。
- **图名** **Light That Doesn't Compute**：直译"不算的光"，英文里 "doesn't compute" 还有"说不通"的意思，像是在反问：光能算，今天为什么先不让它算？

## 2. 文字和版式上的改动

- 手写字体全部换成 Architects Daughter（标签、说明栏、SOURCES 表、NOTE 框），标题栏字段、NOTE 格和红章用 B612。字体的拉丁子集里没有 → 和 λ：转换链写 E/O、O/E（光通信的通行缩写），颜色写 "wavelengths 1–4"。
- 英文标签比中文长，几处改成两行（"input = / brightness"、"weight = / transparency"、"four colors / per beam"），左对齐在图纸左边；FIG. 2 / 3 / 4 的图名缩短（MULTIPLY-ADD、MANY AT ONCE、PHOTONIC PROCESSOR），图号改写那一镜从 1.3 倍的近景改成 0.9 倍的中景，新旧两个图号和两边的标签都在画内。
- NOTE 框：Architects Daughter 44 px，按词换行，宽 ≤ 700 px，只放在手机安全区里（x 50–930，y 200–1560），位置和原版一样；英文框常有 4–5 行，凡是压住图名的地方都把镜头或写字时间挪开了。
- FIG. 2 的镜头整体上移 40（四行的 NOTE 框不再压住图名）。
- 页头 140 号两行，答案 92 号两行（"Yes, light can do the math." 要在 0.78 倍的镜头里装下）。

## 3. 交付前自检记录（2026-11-03）

- **时间线**：`node tools/story.mjs` 通过（字幕停留 ≥ max(1.8 秒, 台词 + 0.6 秒)、互不重叠，两段静音里没有人声）。英文配音 edge-tts `en-US-AndrewNeural`，整体 +6%，L2、L4 +10%，L11 +9%，L12 +8%（这几句要装进原版的时长）。片长 105.31 秒，2528 帧，1080×1920。
- **配音**：干声 `asr_check.py --lang en` 先用默认的 base.en 跑，4 句没过，其中 L12 把 "wouldn't" 听成 "would"（意思反了），改成 "would not"。之后都用 small.en（`build.sh` 里也改成默认 small.en）：L19 "switches put" 被听成 "switch has put"，改了说法；L21 "Light can…" 换了三种说法都被听成 "Like and / Like could"，加 "Yes," 后听对；L20 的 "Nvidia" 写成 "Invidia"，是专名拼写，写进 `asr` 字段。最后 21 句全过。
- **成片 Whisper**（`tools/final_asr.py`，small.en）：21 句全过。
- **混音**：−13.9 LUFS，峰值 −2.5 dBFS，LRA 7.9 LU；人声比背景高 7.4–21.0 dB（`tools/snr.py`），最低是 L18（+7.4 dB，铜线段）。低频比中频高 2.6 dB：配乐和拟音没变，多出来的是英文男声的基频（和 AI-04 英文版一样）。
- **读字时长**（`readcheck.mjs --size 1080x1920 --step 0.08`）：52 项通过。没过的和中文版同类："transparency"（FIG. 2 左边标签的第二行）第一次出现差 0.14 秒，19–22.5 秒的回拉镜头里又完整停 3.5 秒；SOURCES 表和标题栏的小格在镜头倍率低于登记门槛时不计入，片尾 5.6 秒里整张标题栏和 SOURCES 表都在画面内。
- **画面**：blackdetect 没有黑帧；成片每 3 秒一帧的样张看过。修过的：英文 NOTE 框 4 行，压住 FIG. 1、FIG. 2 的图名（FIG. 1 图名晚 2 拍写，FIG. 2 镜头上移）；FIG. 2 左边标签出画（改成两行、左对齐）；图号改写那一镜切掉新图号（图名缩短，镜头改成 0.9 倍中景）；FIG. 4 图名出画（去掉"(SCHEMATIC)"，说明栏第 1 条已写明示意）；答案两行太宽（92 号字）、红章压着答案（挪到问题右边）。
- **渲染**：12 秒一段（`tools/render_chunks.sh`，3 个 worker），约 80 分钟（机器同时有别的任务）。
- **署名检查**：`grep -rniE "lemo ?lab|opus 5\.5"` 在本片目录里没有结果；片尾标题栏只有本片的图名和参考。

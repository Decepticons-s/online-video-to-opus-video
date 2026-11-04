# TREATMENT：The Other Chip（《另一颗芯》英文竖屏版）

风格：蓝图 / 工程制图（Blueprint），《另一颗芯》系列第一集（AI-01）的英文版 · 89 秒 · **1080×1920（9:16）** · 24 fps · 英文配音和字幕
用途：Instagram Reels / TikTok。中文原版是 `../01-lingyike-xin/`（1920×1080）。故事、分镜顺序、节拍网格（96 BPM）、配乐和拟音都跟原版一样，没提到的部分以原版 `../01-lingyike-xin/TREATMENT.md` 为准。竖屏的总做法见 `../04-buban-canshu-en/TREATMENT.md`。

## 1. 改编

- **台词**：按原版每句时长写英文。挪过起点的只有 L16（108 → 108.5 拍）。"乘加"读作"multiply and add"（"multiply-add"连读时 add 被吞，听成"multiply ad"）；L4 +11%、L15 +11%。
- **问题与红章**：页头 "Does AI really / need a GPU?"；红章"不一定" → **NOT / NECESSARILY**（B612 粗体两行），落在问题右边。
- **标签**：竖排的"缓冲区""控制"改成横写的词转 90°（英文逐字母竖排读不了）；"语音搜索 3 分钟/人/天"分成两行；菜单卡加宽放下"multiply-add"。
- **图名** The Other Chip；标题栏 AI-01 / NTS / 1 / 1。

## 2. 竖屏版式（3000 × 5600）

| 区 | 内容 |
|---|---|
| 上 | 问题两行和红章；右边 GENERAL NOTES |
| 第二区 | FIG. 1a（屏幕）在左上，FIG. 1 GPU，问号气球；代码纸（"software, mostly written for GPUs"）堆在屏幕下方、GPU 左边 |
| 第三区 | 菜单卡（GPU 右下方） |
| 第四区 | FIG. 2a 2013 年那笔账（左），REVISIONS 表（右） |
| 第五区 | FIG. 2 TPU 和送料线 |
| 第六区 | 份额尺寸链 86 : 14（按比例，2400 宽）和出处 |
| 底 | 标题栏（右） |

## 3. 镜头（竖屏）

开场 0.5 倍（问题在上，GPU 在中间画出来）→ FIG. 1a 0.95 倍 → 厨师特写 2.6 倍 → 拉开到 GPU 和菜单 0.6 倍 → 2013 那笔账 0.7 倍 → 摇到 TPU 0.85 倍 → 方阵近景 1.2–1.36 倍（心跳、活过来）→ 送料线 0.72 倍 → 修订表 0.9 倍 → 两颗芯片和份额链 0.44 倍 → 代码纸 0.9 倍 → 回到开场构图，红章落在问题旁 → 拉到整张图纸 0.343 倍 → 标题栏 0.8 倍。

## 4. 交付前自检记录（2026-10-31）

- **时间线**：`node tools/story.mjs` 通过。英文配音 edge-tts `en-US-AndrewNeural`，整体 +6%，L4、L15 +11%。
- **配音**：干声 `asr_check.py --lang en` 全过。为听清改过的：L4、L7"multiply-add"连读时 add 被吞（听成"multiply ad"）→ 读作"multiply and add"；L12 Whisper 把"Anthropic"写成"Infropic"，用带领域词的提示复核过，写进 `asr` 字段。
- **成片 Whisper**（`tools/final_asr.py`，small.en）：18 句里 17 句过；L13"Google trained Gemini 3"得 0.83，Whisper 写成"train"。这句人声比背景高 14.1 dB，不是被盖住：干声不带提示时 small.en 也写"train"，带领域词提示时写"trained"，是"trained Gemini"里 d 和 G 连读时 d 被吞。写进 `asr` 字段（和 AI-04 的"Ohm's"同样处理）。
- **混音**：−13.9 LUFS，峰值 −1.8 dBFS，LRA 4.8 LU；人声比背景高 4.0–16.1 dB（`tools/snr.py`），最低是 L18"Not necessarily."（+4.0 dB，红章落下时配乐最满；成片 Whisper 仍是 1.00）。低频比中频高 +6.4 dB：配乐和拟音没变，多出来的是英文男声的基频（同 AI-02–04）。
- **画面**：2136 帧，1080×1920，24 fps；blackdetect 没有黑帧。每 3 秒一帧的样张看过。成片里查出一处漏改的中文：FIG. 2 下面"15 months"尺寸线计数时写的是"N 个月"（`chips.js` 的计数文字没进 `LABELS`），改成"N months"，只重渲 25.5–28 秒（`tools/splice.sh`），再混一次。之后把五支英文版的 js 都查了一遍中文字符，剩下的都是注释、"风骨"印和不进片子的 `test.js`。
- **读字时长**（`readcheck.mjs --size 1080x1920`，成片定稿后重跑）：46 项通过。没过的 5 项：问题第二行"need a GPU?"（差 0.1 秒，随配音写出后切到 FIG. 1a，红章和结尾全景里再出现）；"FIG. 1a · THE PICTURE"（差 0.11 秒，代码纸镜头里再出现）；REVISIONS 表的"DATE"栏名（差 0.01 秒）和表头"REVISIONS"（镜头摇过时在画面边上露 0.12 秒，判为"从未完整出现"；表格内容三行都通过）；86 : 14 尺寸链下的出处小字（47 个字符要 4.6 秒，只停 2.3 秒）。最后这项是真的短：这句写完时镜头正好随 L16 切到代码纸，切点压在配音上，不能挪。图上别处没有这条出处（结尾全景里字只有约 14 px），完整出处在 `FACTS.md` L15；中文版同一句短，所以中文版能过。
- **渲染**：第一次 3 个 worker 渲到 480/712 帧时，因为整机内存不够被停掉；第二次 2 个 worker，2518 秒（约 42 分钟）。海报 39.4 秒（FIG. 2 TPU 和片名卡）。
- **署名检查**：`grep -rniE "lemo ?lab|opus 5\.5"` 在本片目录里没有结果。

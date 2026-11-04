# TREATMENT：The Uncut Wafer（《不切的晶圆》英文竖屏版）

风格：蓝图 / 工程制图（Blueprint），《另一颗芯》系列第三集（AI-03）的英文版 · 93.6 秒 · **1080×1920（9:16）** · 24 fps · 英文配音和字幕
用途：Instagram Reels / TikTok。中文原版是 `../03-buqie-jingyuan/`（1920×1080）。故事、分镜顺序、节拍网格（100 BPM）、配乐和拟音都跟原版一样，没提到的部分以原版 `../03-buqie-jingyuan/TREATMENT.md` 为准。竖屏的做法和第四集英文版相同（`../04-buban-canshu-en/TREATMENT.md` 第 1、2、4 节）。

## 1. 改编

- **台词**：按原版每句的时长写英文短句。挪过起点的只有 L22（131 → 130.5 拍，仍在"750 MW"画出之前）。几处为了英文听得清而改的：L14"造 97 万个，用 90 万个"读出来太长，改成"70,000 of them are spares"（原数字写在 SOURCES 第 4 条）；L22"signed for"的 d 会被吞掉 → "booked up to"；答案"cores small"两个 s 粘连 → "Make the cores tiny, and the chip can be huge."
- **红章**："不切" → **UNCUT**，仍落在锯片悬着的那条切割道上方。
- **图名** The Uncut Wafer；标题栏 AI-03 / NTS / 3。

## 2. 竖屏版式（3000 × 5600）

| 区 | 内容 |
|---|---|
| 上 | 问题两行、答案两行；右边 GENERAL NOTES |
| 第二排 | FIG. 1（切开再连回来）在左，FIG. 2（一张晶圆）在右 |
| 中 | FIG. 3（晶圆级引擎，锯片悬在上方）；**详图 A 从旁边移到正下方**；FIG. 4 的"搭档"在 FIG. 3 右边，剖面 B–B 在详图 A 右边（紧挨 FIG. 3 上的 B–B 剖切线） |
| 下 | FIG. 4 的四张晶圆在左；SOURCES 表和标题栏在右 |

- 每张图保持原坐标，用 `at(place(dx, dy))` 放到竖图纸上。FIG. 4 原来是一个函数画三部分（四张晶圆、剖面 B–B、搭档），竖屏版分三次调用、各放一处。
- 详图 A 的圆心从 (3450, 1330) 改到 (2600, 2330)：竖屏里招牌镜头（切割道离开纸面、光波扫过）拉开时，FIG. 3 和详图 A 上下叠在一个画面里，0.9 倍就能都看清。
- 英文标签加长后改的位置：FIG. 2 图名右移进镜头；FIG. 3 图名去掉"(SCHEMATIC)"（说明栏第 1 条已写示意）；"DETAIL A"移到圆下；"spare core"左移进圆（详图是裁在圆里的）。

## 3. 镜头（竖屏）

顺序、切点和原版一样：FIG. 1 近景 1.0 倍 → 问题（图纸上沿露一线）0.62 倍 → FIG. 2 0.7 倍（晶圆在画面中上，字幕框在下）→ 静音里滑到 FIG. 3 0.66 倍 → 详图 A 1.4 倍 → 拉到 FIG. 3 + 详图 A 0.9 倍（招牌镜头）→ 推回详图 → FIG. 4 四张晶圆 0.82 倍 → 剖面 B–B 0.8 倍 → 静音里滑到搭档 1.0 倍 → 问题 + 答案 + FIG. 3 和锯片 0.6 倍（红章落下）→ 标题栏 0.8 倍。

## 4. 交付前自检记录（2026-10-30）

- **时间线**：`node tools/story.mjs` 通过。配音 edge-tts `en-US-AndrewNeural` +6%（L22 +10%）。
- **配音**：干声 `asr_check.py --lang en` 23 句全过。人名和同音词写进 `asr` 字段，并用带领域词的提示复核过（`tools/asr_prompt.py`，5 句全对）：Cerebras（听成"Cerebres"）、cores/course、on-chip/on ship、OpenAI/Open AI、cores tiny/core is tiny。
- **成片 Whisper**（small.en）：23 句 21 句过。没过的两句是同音：L11"one chip"听成"one ship"、L16"cores"听成"course"；人声比背景分别高 8.7 / 9.8 dB，带领域词的提示下都听成原词，字幕写的是对的。
- **读字时长**：36 项通过。没过的和中文原版同类：页头和答案行随配音写出；"big chip""largest GPU · 814 mm²""46,225 mm² · 84 fields""scribe lane"第一次出现偏短（原版也没过）；红章 1.80 秒（要求 1.83，红章到片尾卡固定 3 拍）；SOURCES 表在几个镜头边上露出一角。
- **混音**：−13.9 LUFS，峰值 −1.9 dBFS，LRA 7.8 LU；人声比背景高 6.1–21.1 dB；低频比中频 +4.0 dB（英文男声的基频，同第四集英文版）。
- **画面**：2246 帧，1080×1920；没有黑帧；每 3 秒一帧看过。海报把"largest GPU · 814 mm²"切掉一半，镜头放宽后重出。
- **渲染**：3 个 worker，2979 秒。
- **署名检查**：`grep -rniE "lemo ?lab|opus 5\.5"` 在本片目录里没有结果。

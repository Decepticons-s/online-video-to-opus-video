# TREATMENT：Wider, Not Faster（《不提速的内存》英文版）

《另一颗芯》第六集（AI-06）的英文版 · 110.67 秒 · 1080×1920 · 24 fps · 英文配音和字幕，用于 Instagram Reels / TikTok。没提到的部分以 `../06-butisu-neicun/TREATMENT.md` 为准。

## 1. 改了什么

- **时间线、图形、配乐、拟音不变**，只换文字、配音（edge-tts `en-US-AndrewNeural`，整体 +6%）和字幕。
- 台词按每句的时长重写，不逐字翻译，措辞差异见 `FACTS.md`。
- 问题 "Slower wires. Why more data?"，答案 "It doesn't run faster. It runs wider."，红章 **GO / WIDER** 两行，放在答案右边。
- 字体换成 Architects Daughter；子集里没有 →，能耗写成 "14 to 3.9 pJ"。
- NOTE 框常有 4 行，FIG. 3 和 FIG. 4 的镜头因此比中文版低一点，让出图形。

## 2. 交付前自检记录（2026-12-25）

- **时间线**：`tools/story.mjs` 通过；110.67 秒，2656 帧，1080×1920，24 fps。
- **文字停留**（readcheck）：全部通过。
- **成片识别**（small.en）：19/21 句 ≥ 0.85；L2、L15 只是把 thirty-two、Twelve 写成 32、12。
- **声音**：−14.0 LUFS，LRA 8.3，峰值 −2.6 dBFS。L6 人声比背景高 7.5 dB，是最低的一句，识别正确。
- **画面**：blackdetect 没有报出黑帧；每 4 秒抽一帧看过，另看了红章一帧。开头镜头下移，NOTE 框不再压住 GDDR7 方框。

# FACTS: The Fridge Stays Shut（英文竖屏版）

和中文原版 `../02-bukai-bingxiang/FACTS.md` 同一套事实和出处（原话和网址都在那里）；下面只列英文台词，并说明措辞和中文不同的地方。

| # | 台词（字幕） |
|---|---|
| L1 | Why does an AI answer you one word at a time? |
| L2 | Last episode: it needs fast, cheap multiplication. |
| L3 | Reading the prompt: all at once. |
| L4 | Writing the answer: one word at a time. |
| L5 | Every word means moving tens of gigabytes of weights. |
| L6 | The math is fast; moving is slow. |
| L7 | For 20 years, compute tripled every two years; |
| L8 | memory bandwidth, just 1.6 times. |
| L9 | The LPU's fix: keep the fridge shut. |
| L10 | The weights sit right in on-chip SRAM. |
| L11 | One LPU, on-chip: 150 terabytes a second. |
| L12 | Nvidia's newest GPU memory: 22 terabytes a second. |
| L13 | Second trick: plan the beat ahead. |
| L14 | The compiler schedules every step ahead of time. |
| L15 | No juggling on the fly, so no stutter. |
| L16 | The catch: the stove is tiny. |
| L17 | One chip: 500 MB. A big model needs hundreds. |
| L18 | And long chats won't fit in memory. |
| L19 | So Nvidia pairs the two kinds of chip. |
| L20 | Reading and memory go to the GPU; |
| L21 | the weight-heavy part goes to the LPU. |
| L22 | Often it's not the math. It's the moving. |

措辞说明：
- L7–L8"过去 20 年，算力每两年涨 3 倍；内存带宽只涨了 1.6 倍" → "For 20 years, compute tripled every two years; memory bandwidth, just 1.6 times."（Gholami 等：峰值算力每两年 ×3.0，DRAM 带宽每两年 ×1.6）。
- L11"一颗 LPU 的片上带宽，每秒 150 TB" → "One LPU, on-chip: 150 terabytes a second."
- L17"一颗只有 500 MB，大模型要拼上几百颗" → "One chip: 500 MB. A big model needs hundreds."
- L22 答案"卡住大模型的，常常不是算，是搬" → "Often it's not the math. It's the moving."（"that's slow"的 s 粘连，改成更短的句子；模型"一个词一个词"写出的就是这句）。

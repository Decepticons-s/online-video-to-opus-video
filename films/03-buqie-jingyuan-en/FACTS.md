# FACTS: The Uncut Wafer（英文竖屏版）

和中文原版 `../03-buqie-jingyuan/FACTS.md` 同一套事实和出处（原话和网址都在那里）；下面只列英文台词，并说明措辞和中文不同的地方。

| # | 台词（字幕） |
|---|---|
| L1 | Cut it apart, then wire it back up? |
| L2 | That's how last episode's LPU was built. |
| L3 | Why not make hundreds of chips into one? |
| L4 | Chips are printed on a wafer, field by field. |
| L5 | Each exposure prints one field, of capped size. |
| L6 | Every wafer has dozens of defects. |
| L7 | Bigger chips hit more of them. |
| L8 | So: cut small, throw out the bad ones. |
| L9 | Cerebras's answer: don't cut. |
| L10 | 84 fields, wired across the scribe lines. |
| L11 | The whole wafer is one chip. |
| L12 | And the defects? Make each core tiny, |
| L13 | just 1% of a GPU core. |
| L14 | 70,000 of them are spares; |
| L15 | bad ones are routed around; software still sees one wafer. |
| L16 | 44 GB of SRAM sits right beside the cores, |
| L17 | 21 petabytes a second, all on-chip. |
| L18 | The catch: it still can't hold a big model. |
| L19 | 70 billion parameters need four wafers. |
| L20 | One machine: 23 kilowatts, water-cooled. |
| L21 | Other chips read the prompt; the wafer writes the answer. |
| L22 | OpenAI booked up to 750 megawatts. |
| L23 | Make the cores tiny, and the chip can be huge. |

措辞说明：
- L5"光刻机每次只曝光一格，大小有上限" → "Each exposure prints one field, of capped size."（一格上限 26 × 33 mm = 858 mm²，见图上标注）。
- L10"84 格之间，跨过切割道连上线" → "84 fields, wired across the scribe lines."
- L14"造 97 万个，用 90 万个" → "70,000 of them are spares"（970,000 − 900,000 = 70,000；原数字写在 SOURCES 第 4 条）。
- L22"签下了最多 750 兆瓦" → "booked up to 750 megawatts"（"signed for"的 d 会被吞掉）。
- L23 答案"把核做小，芯片才能做大" → "Make the cores tiny, and the chip can be huge."（"cores small"两个 s 粘在一起听不清）。

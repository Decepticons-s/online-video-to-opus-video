# FACTS: Weights That Stay Put（英文竖屏版）

和中文原版 `../04-buban-canshu/FACTS.md` 同一套事实和出处，原话和网址都在那里。英文台词只在措辞上和中文不同的地方加了说明。

## 每句台词

| # | 台词（字幕） |
|---|---|
| L1 | This meter just did a multiplication. |
| L2 | Ohm's law: voltage times conductance is current. |
| L3 | Can we compute where the weights are stored? |
| L4 | On a chip, multiplying is cheap. |
| L5 | Fetching the weights is what costs. |
| L6 | One memory read costs about 200 multiplies. |
| L7 | Every word a model writes moves all its weights. |
| L8 | Our last three episodes made this road shorter. |
| L9 | In-memory computing says: don't move them at all. |
| L10 | Each cell stores one weight, as a conductance. |
| L11 | Inputs go in as voltages along the rows. |
| L12 | Ohm's law: each cell multiplies into a current. |
| L13 | On each column, the currents add up by themselves. |
| L14 | Switch on, and the whole table is done. No weight moved. |
| L15 | IBM's test chip ran speech recognition at an estimated 14-fold saving. |
| L16 | The catch: currents aren't digits. |
| L17 | They're noisy, they drift: only roughly right. |
| L18 | Then back to digital, |
| L19 | and in some designs, that eats half the power. |
| L20 | 70 billion parameters: 2,000 chips, at least. |
| L21 | Earbuds launched this year already use one. |
| L22 | For big models, a digital kind shipped this year, |
| L23 | but it only writes answers; the GPU reads the prompt. |
| L24 | Don't move the weights. Let the current do the math. |

## 出处对照

| 句 | 出处 | 说明 |
|---|---|---|
| L1–L2 | 欧姆定律；FIG. 1 数值是示意（0.4 mS × 0.5 V = 0.2 mA） | 同原版第 1–2 句 |
| L4–L6 | Horowitz, ISSCC 2014（经 Han 等 2015 图 1 转引）：45 nm 下 DRAM 读 640 pJ、32 位浮点乘 3.7 pJ、整数乘 3.1 pJ | "about 200 multiplies"：640 ÷ 3.7 ≈ 173，640 ÷ 3.1 ≈ 206（原版"一两百倍"） |
| L7 | 见第二集 FACTS：解码时每生成一个 token 读一遍权重（批量为一时） | 简化同原版 |
| L8 | 本系列 AI-01–03 | FIG. 2 的三跳是示意 |
| L9–L14 | Sebastian 等, Nature Nanotechnology 15, 529–544 (2020) | 交叉阵列画成 8 × 8（说明第 2 条） |
| L15 | Ambrogio 等, Nature 620, 768–775 (2023)："a 14-fold improvement over the best energy-efficiency submitted to MLPerf" | 部分能耗是论文估算，所以说 "estimated" |
| L16–L17 | Sebastian 等 2020；来源 3、4 | 水洇开是画面比喻 |
| L18–L19 | Wolters 等, arXiv 2406.08413 (2024)："ADCs account for up to … 50% of the power" | "in some designs" 限定 |
| L20 | 推算：70,000,000,000 ÷ 35,000,000 = 2000；论文平均约 3 个器件存一个权重 | "at least"：两千块是下限 |
| L21 | Anker THUS（Soundcore 官方博客、Engadget）；Liberty 5 Pro 2026-05-21 上市 | "this year" = 2026 |
| L22–L23 | d-Matrix 新闻稿 2026-06-09：Corsair 量产；"GPUs dominate … prefill … Corsair excels at the decode phase" | "digital kind" = SRAM 数字存内计算 |
| L24 | 综合以上 | 片子的结论 |

图上的数字（0.5 V、0.4 mS、0.2 mA、3.7 pJ、640 pJ、35 M cells、14 nm、14×、70 B、2,000+）与上表同源；SOURCES 表逐条写了出处。

# FACTS：不搬的参数

片中每一句事实陈述的出处和原话。核查过程见 `../../runs/not-only-gpu-4/brief.md`（事实核查表）。只讲标为"有据"的内容；简化和示意都写明了。"150 倍""快 10 倍""能效 1000 倍""60%/69%/90% 的能耗花在搬运上"这类厂商、标题或来源视频里没有出处的说法没有进旁白。

| 片中说法（字幕） | 出处 | 原话 / 说明 |
|---|---|---|
| 这块电表，刚刚算完一道乘法。欧姆定律：电压乘电导，就是电流。 | 欧姆定律（I = U / R = G × U，G 为电导） | FIG. 1 的数值是**示意**：0.4 mS × 0.5 V = 0.2 mA。"电阻做乘法"的讲法见来源 1（大刘科普 07:20–08:18）、来源 3（老石谈芯 07:47） |
| 在芯片上，乘法其实很便宜，贵的是把参数搬过来。从内存读一个数，比乘一次费电一两百倍。 | Horowitz, "Computing's energy problem (and what we can do about it)", ISSCC 2014；转引自 Han 等《Learning both Weights and Connections for Efficient Neural Networks》（NIPS 2015）图 1 <https://arxiv.org/abs/1506.02626> | 45 nm："32 bit int MULT 3.1 pJ · 32 bit float MULT 3.7 pJ · 32 bit SRAM Cache 5 pJ · 32 bit DRAM Memory 640 pJ"。640 ÷ 3.7 ≈ 173，640 ÷ 3.1 ≈ 206，所以说"一两百倍"。FIG. 2 的两条尺寸线按 640 : 3.7 画。这是 45 nm 的数字，新工艺的绝对值不同，量级关系不变 |
| 大模型每写一个字，参数都要搬一遍。 | 见第二集 `../02-bukai-bingxiang/FACTS.md` | 解码阶段每生成一个 token 都要把权重从显存读一遍（批量为一时）。**简化**：批量越大，每个字摊到的搬运越少 |
| 前三集，都在把这条路缩短。 | 本系列 AI-01–03 | TPU 的脉动阵列让中间结果不回内存；LPU 把参数放进 SRAM；Cerebras 把 SRAM 和核放在一整张晶圆上。FIG. 2 里乘法器三跳和 AI-01/02/03 的标签是**示意** |
| 存算一体想的是：干脆不搬。每个格子存一个参数，存成电导。输入变成电压，从横线送进去。每一格按欧姆定律，乘出一股电流。同一根竖线上，电流自己就加在一起。一通电，整张表就算完了，参数一步没动。 | Sebastian, Le Gallo, Khaddam-Aljameh, Eleftheriou, "Memory devices and applications for in-memory computing", Nature Nanotechnology 15, 529–544 (2020) <https://doi.org/10.1038/s41565-020-0655-z>（开放版本 <https://zenodo.org/records/3969876>） | 交叉阵列里矩阵元素存成器件电导，输入作为电压加在行上，按欧姆定律和基尔霍夫电流定律，列电流就是矩阵乘向量的结果，一步完成，权重不移动。FIG. 3 画成 8 × 8（说明栏第 2 条）；格子的亮度、电流宽度和表的读数是**示意**。**简化**：真实芯片常用一对器件表示一个有正负的权重，结果还要经过模数转换（片中第 18–19 句讲了） |
| IBM 的实验芯片做语音识别，估算省电 14 倍。 | Ambrogio 等, "An analog-AI chip for energy-efficient speech recognition and transcription", Nature 620, 768–775 (2023) <https://pmc.ncbi.nlm.nih.gov/articles/PMC10447234/> | "an analog-AI chip that combines 35 million phase-change memory devices across 34 tiles"；"a 14-fold improvement over the best energy-efficiency submitted to MLPerf"（MLPerf RNNT 语音识别；整套系统的能耗有一部分是论文估算的，所以说"估算"）。图上的芯片是**示意**，34 块阵列的排法不按真实版图 |
| 代价是，电流不是数字：有噪声、会漂移，只能算个大概。 | Sebastian 等 2020（同上）；来源 3 12:57、来源 4 14:17 | 模拟计算受器件差异、读噪声、温度和电导漂移（相变存储尤其明显）影响，精度一般在 8 位以内。蓝图上洇开的水是**画面比喻** |
| 算完还要转回数字，有的设计里，这一步就吃掉一半的电。 | Wolters, Yang, Schlichtmann, Suzumura, "Memory Is All You Need: An Overview of Compute-in-Memory Architectures for Accelerating Large Language Model Inference", arXiv 2406.08413 (2024) <https://arxiv.org/abs/2406.08413> | "In ReRAM-based designs, ADCs account for up to 30% of area and 50% of the power … [another study] reports figures as high as 58% (energy) and 81% (area)"。所以用"有的设计里"限定。来源 2 说的"80%–90%"没找到出处，没用 |
| 七百亿参数，至少要两千块这样的芯片。 | 推算，依据 Ambrogio 等 2023 | 70,000,000,000 ÷ 35,000,000 = 2000；论文里平均约 3 个器件存一个权重（"an average of around 3 PCM devices for each weight"），所以两千块是**下限**。七百亿参数接第三集的 Llama 3.1-70B |
| 今年上市的一副耳机，就用上了它。 | 安克 THUS：Soundcore 官方博客 <https://www.soundcore.com/blogs/earbuds/what-is-anker-thus>；Engadget 报道 <https://www.engadget.com/ai/ankers-thus-chip-brings-ai-to-its-headphones-and-other-products-122142552.html>；Liberty 5 Pro 上市（The Gadgeteer，2026-05-21） <https://the-gadgeteer.com/2026/05/21/soundcore-liberty-5-pro-max-review/> | 安克称 THUS 是在 NOR 闪存里做神经网络计算的存算一体音频芯片，首发于 Soundcore Liberty 5 Pro / Pro Max，2026-05-21 在美国上市。"算力 150 倍"是安克自己的说法，没进片子。耳机画成**示意**，不按任何真实产品外观 |
| 大模型那边，数字版今年量产了，还是只管写答案，读题交给 GPU。 | d-Matrix 新闻稿，2026-06-09 <https://www.d-matrix.ai/?p=2813> | "d-Matrix Corsair AI Inference Platform Enters Full Production"；"SRAM-based in-memory compute chiplet architecture"；"GPUs dominate the compute-intensive prefill portion of the workload, while Corsair excels at the decode phase"。"数字版"指 SRAM 上的数字存内计算（不经模拟电流）。加速卡画成**示意** |
| 参数不动，让电流来算。 | 综合以上 | 片子的结论：存算一体省下的是搬运参数的电；代价是精度、模数转换和容量，所以先用在小模型上 |

图上的数字（0.5 V、0.4 mS、0.2 mA、3.7 pJ、640 pJ、3500 万格、14 nm、14 倍、≈ 一半、70B、2000 块）与上表同源；"依据"表里逐条写了出处。

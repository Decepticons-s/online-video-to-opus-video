# FACTS：不切的晶圆

片中每一句事实陈述的出处和原话。核查过程见 `../../runs/not-only-gpu-3/brief.md`（事实核查表）。只讲标为"有据"的内容；简化和示意都写明了。"推理快 15 倍""容错能力百倍"这类厂商自己的说法没有进旁白。

| 片中说法（字幕） | 出处 | 原话 / 说明 |
|---|---|---|
| 先切成一块块，再用线连回来？上一集的 LPU，就是这样拼起来的。 | 英伟达开发者博客《Inside NVIDIA Groq 3 LPX》，2026-03-16 <https://developer.nvidia.com/blog/inside-nvidia-groq-3-lpx-the-low-latency-inference-accelerator-for-the-nvidia-vera-rubin-platform/> | 一个 LPX 机柜 256 颗 LPU（上一集的事实）。"切断之后再连上"的说法来自来源 4（马儿聊世界 00:56）。FIG. 1 是示意图 |
| 芯片是在晶圆上，一格一格印出来的。光刻机每次只曝光一格，大小有上限。 | WikiChip《Mask》 <https://en.wikichip.org/wiki/mask> | 现行 i193 和 EUV 扫描光刻机最大视场 26 mm × 33 mm = 858 mm²。FIG. 2 的格按 26 × 33 mm、晶圆按 300 mm 缩放；格数（64）和步进顺序是**示意** |
| 晶圆上还总有几十个坏点。 | Cerebras 博客《100x Defect Tolerance: How Cerebras Solved the Yield Problem》，2025-01 <https://cerebras.ai/blog/100x-defect-tolerance-how-cerebras-solved-the-yield-problem> | 台积电 5 nm 约 0.001 缺陷/mm²（博客引用的第三方数字），一片 WSE-3 面积约 46 个缺陷。图上坏点的位置是**示意**（说明栏第 2 条） |
| 芯片越大，越容易碰上。所以切成小块，坏的扔掉。 | 同上 | "early microprocessors were built to a modest size to maintain acceptable manufacturing yields"；良率随面积按指数下降。**简化**：GPU 自己也有冗余（H100 造 144 个 SM、启用 132 个），片子没讲这一层 |
| Cerebras 的办法是：不切。84 格之间，跨过切割道连上线。整张晶圆，就是一颗芯片。 | Cerebras，Hot Chips 2024 幻灯片 <https://www.hc2024.hotchips.org/assets/program/conference/day2/72_HC2024.Cerebras.Sean.v03.final.pdf>；Hot Chips 31（2019）幻灯片 <https://old.hotchips.org/hc31/HC31_1.13_Cerebras.SeanLie.v02.pdf> | "84 Die · 900k Cores"；"Connection between dies crossing reticle boundaries · Invented process in first generation WSE · Extended to 5nm in collaboration with TSMC"。2019 年：与台积电合作在切割道上加布线，跨切割道的连接和 die 内一样。FIG. 3 的 12 × 7 格按 215 mm 见方缩放（46,225 mm²）；"最大 GPU"按 814 mm²（H100）缩放 |
| 有坏点怎么办？把核心做得极小，只有 GPU 核心的 1%。 | Cerebras 博客（同上） | "Each AI core in the Wafer Scale Engine 3 is approximately 0.05mm2 or about 1% the size of an H100 SM core"。"GPU 核心"指 H100 的一个 SM（约 6 mm²）。详图 A 里一个大格对 10 × 10 个小格是按这个比例画的 |
| 造 97 万个，用 90 万个，坏了就绕过去，软件看到的还是一整张。 | Cerebras 博客（同上）；Hot Chips 2024（同上） | "970,000 physical cores with 900,000 active on our current shipping product"；"Built-in redundancy to route around failures · Software always sees a fully uniform 2D mesh"。详图 A 里"备用核"画成一整列、绕行线的走法都是**示意**（真实芯片的备用核分布在晶圆各处） |
| 44 GB 的 SRAM，就摊在核心旁边，每秒能读 21 PB，不用出芯片。 | Hot Chips 2024（同上） | "44 Gigabytes of on-chip memory · 21 PByte/s memory bandwidth"；"48kB SRAM per core"。2026-08 的 CS-4 把同一颗芯片提频为 WSE-3 Turbo，每片带宽 43 PB/s，容量仍是 44 GB（片子用的是 WSE-3 的数字） |
| 代价是，它还是装不下大模型：七百亿参数，要拼四张晶圆。 | Hot Chips 2024（同上） | "Llama3.1-70B · 70 billion parameters · 140 GB of memory (FP16) · 4x WSE-3 · 176GB of SRAM"；"Transfer only activations between wafers" |
| 一台机器 23 千瓦，得用水冷。 | Cerebras CS-3 系统页 <https://cerebras.net/system/> | "peak sustained system power of 23kW"；engine block 把电"straight into the face of the wafer"，内部闭环水冷。剖面 B–B 是**示意**（层次和水道不按真实结构） |
| 读题也交给别的芯片，它专管写答案。 | AWS 与 Cerebras 联合新闻稿，2026-03-13 <https://press.aboutamazon.com/aws/2026/3/aws-and-cerebras-collaboration-aims-to-set-a-new-standard-for-ai-inference-speed-and-performance-in-the-cloud> | Trainium 做预填充（读题），CS-3 做解码（写答案）。图上只写"别的芯片"，不画产品外观 |
| OpenAI 签下了最多 750 兆瓦。 | OpenAI 官网，2026-01-14 <https://openai.com/index/cerebras-partnership/> | "OpenAI is partnering with Cerebras to add 750MW of ultra low-latency AI compute to our platform"，分阶段上线。合同金额（"超过 100 亿美元"、4 月报道的"200 亿以上"）没有官方数字，不进片子 |
| 把核做小，芯片才能做大。 | 综合以上 | 片子的结论：芯片做不大，卡在缺陷；核越小，一个缺陷毁掉的面积越小，坏的还能绕过去。光罩尺寸那一坎靠跨切割道连线解决 |

图上的数字（26 mm、33 mm、858 mm²、215 mm、46,225 mm²、814 mm²、6 mm²、0.05 mm²、48 KB、21 PB/s、140 GB、176 GB、23 kW、750 MW）与上表同源；"依据"表里逐条写了出处。

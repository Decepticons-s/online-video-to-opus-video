# FACTS：另一颗芯

片中每一句事实陈述的出处和原话。核查过程见 `../../runs/not-only-gpu/brief.md`（事实核查表）。只讲标为"有据"的内容；观点和简化都写明了。

| 片中说法（字幕） | 出处 | 原话 / 说明 |
|---|---|---|
| GPU 生来是画游戏画面的。 | 硅谷101 E228，嘉宾 Henry Zhu【03:09】 <https://www.youtube.com/watch?v=0h4hPRBgsVA> | "因为它是最开始做游戏的显卡，所以它里面会用到……SIMT 的架构"。GPU 的通用计算（CUDA）是 2006 年随 G80 才有的：<https://www.techspot.com/article/659-history-of-the-gpu-part-4/> |
| 上万个小核心 | NVIDIA 技术博客《NVIDIA Hopper Architecture In-Depth》 <https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/> | H100 SXM5："132 SMs per GPU"，"128 FP32 CUDA Cores per SM, 16896 FP32 CUDA Cores per GPU" |
| 像一屋子大厨，各做各的。 | 硅谷101 E228【03:09–03:39】 | 比喻出自嘉宾："可以理解成一个厨房里面，同时安排着很多很多个大厨，……独立去从冰箱里把东西拿出来，然后做完菜"。片尾注明出处 |
| 可大模型只点一道菜：乘法加法 | 硅谷101 E228【04:12】 | "机器学习任何的算法……核心就是矩阵计算"。**简化**：大模型的运算绝大部分是矩阵乘法（乘加），也有少量别的运算 |
| 上万亿遍 | Kaplan 等《Scaling Laws for Neural Language Models》(2020) <https://arxiv.org/abs/2001.08361> | 前向计算每个词元约需 2N 次浮点运算（N 为参数量），也就是约 N 次乘加。千亿参数的模型，生成一句百来个词元的回答就超过十万亿次乘加。**估算**，片中只说"上万亿遍"，没给时间单位 |
| 2013 年，谷歌算了一笔账。每人每天语音搜索 3 分钟，数据中心就得翻倍。 | Jouppi 等《In-Datacenter Performance Analysis of a Tensor Processing Unit》(ISCA 2017) <https://arxiv.org/abs/1704.04760> | "The conversation changed in 2013 when a projection where people use voice search for 3 minutes a day using speech recognition DNNs would require our datacenters to double to meet computation demands" |
| 他们用 15 个月，造出一颗专做乘加的芯片。 | 同上 | "the TPU was designed, verified, built, and deployed in datacenters in just 15 months"；"The heart of the TPU is a 65,536 8-bit MAC matrix multiply unit" |
| 6 万多个乘加单元，排成方阵。 | 同上；谷歌云博客（2017） <https://cloud.google.com/blog/products/ai-machine-learning/an-in-depth-look-at-googles-first-tensor-processing-unit-tpu> | 65,536 = 256 × 256 个 8 位乘加单元 |
| 数据像心跳一样，一拍一拍流过去。 | 谷歌云博客（2017） | "The design is called systolic because the data flows through the chip in waves, reminiscent of the way that the heart pumps blood." 画面里数据从左边进、权重从上边装、斜着推进的波前，依据 Jouppi 2017："data flows in from the left, and the weights are loaded from the top. A given 256-element multiply-accumulate operation moves through the matrix as a diagonal wavefront." |
| 中间结果不回内存，又快又省电。 | 谷歌云博客（2017）；Jouppi 2017 | "all intermediate results are passed directly between 64K ALUs without any memory access, significantly reducing power consumption and increasing throughput"；论文摘要：比同期 GPU/CPU 平均快 15–30 倍，每瓦性能高 30–80 倍 |
| 代价是，它只擅长这一件事。 | Jouppi 2017；硅谷101 E228 | **简化**：第一代 TPU 是只做推理、围绕矩阵乘法设计的专用芯片；后来的 TPU 更通用，但仍是围绕矩阵运算的专用架构。嘉宾在节目里讲了专用芯片要押注算法、编译器难用等代价 |
| Anthropic 公司宣布，最多要用 100 万颗 TPU。 | Anthropic 官方公告，2025-10-23 <https://www.anthropic.com/news/expanding-our-use-of-google-cloud-tpus-and-services> | "up to one million TPUs"。只引用公告原文，不做评价（我是 Anthropic 的模型）。修订栏 A 行 |
| 谷歌的 Gemini 3，就是用 TPU 训练的。 | Gemini 3 Pro 模型卡，2025-11 <https://storage.googleapis.com/deepmind-media/Model-Cards/Gemini-3-Pro-Model-Card.pdf> | "Gemini 3 Pro was trained using Google's Tensor Processing Units (TPUs)." 修订栏 B 行写的是 Gemini 3 Pro |
| 连英伟达，也把专做推理的芯片加进了自家平台。 | 英伟达新闻稿，2026-08-24 <https://nvidianews.nvidia.com/news/nvidia-groq-3-lpx-now-in-full-production-with-world-class-speed-for-agentic-ai>；技术博客，2026-03-16 <https://developer.nvidia.com/blog/inside-nvidia-groq-3-lpx-the-low-latency-inference-accelerator-for-the-nvidia-vera-rubin-platform/>；Groq 公告，2025-12-24 <https://groq.com/newsroom/groq-and-nvidia-enter-non-exclusive-inference-technology-licensing-agreement-to-accelerate-ai-inference-at-global-scale> | 新闻稿标题"NVIDIA Groq 3 LPX Now in Full Production"，"Groq and LPU are used under license from Groq, Inc."；博客标题：LPX 是"the low-latency inference accelerator for the NVIDIA Vera Rubin platform"。这是非独家技术授权，不是收购。修订栏 C 行 |
| 可 2025 年，AI 芯片八成以上，还是英伟达卖的。 | 彭博行业研究数据，转引自 Motley Fool，2026-05-10 <https://finance.yahoo.com/markets/stocks/articles/nvidia-stock-investors-just-got-090800739.html>；Silicon Analysts <https://siliconanalysts.com/analysis/nvidia-ai-accelerator-market-share-2024-2026> | 2025 年英伟达占 AI 加速芯片销售额 86%（彭博）；Silicon Analysts 估 81%。两种口径都在八成以上，所以旁白说"八成以上"，图上尺寸链按彭博标 86% |
| 一个原因是，大多数 AI 软件是为 GPU 写的。 | 来源 1、2、4 讲者的共同判断 | **观点**，不是统计数字，所以说"一个原因是" |
| 不一定。它要的不是 GPU，是又快又省的乘法。 | 本片结论 | 依据上面各条：GPU 不是唯一选择，但仍是主流 |

图中所有芯片都是示意图（方框、格子、箭头），不是任何真实产品的外观；图上不画公司标志。

# FACTS：不开冰箱的厨房

片中每一句事实陈述的出处和原话。核查过程见 `../../runs/not-only-gpu-2/brief.md`（事实核查表）。只讲标为"有据"的内容；简化和示意都写明了。英伟达"最高 35 倍"之类厂商自己的性能说法没有进片子。

| 片中说法（字幕） | 出处 | 原话 / 说明 |
|---|---|---|
| 读题时，整段一起算。写答案时，只能一个字一个字来。 | 英伟达技术博客《Mastering LLM Techniques: Inference Optimization》，2023-11-17 <https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/> | 预填充（prefill）一次处理全部输入，是矩阵乘矩阵，"saturates GPU utilization"；解码（decode）"generates output tokens autoregressively one at a time"。**简化**："一个字"指一个 token，中文里一个 token 大约是一到两个汉字 |
| 每吐一个字，几十 GB 的参数都要搬一遍。 | 同上 | "The speed at which the data (weights, keys, values, activations) is transferred to the GPU from memory dominates the latency, not how fast the computation actually happens"；解码是"bandwidth-bound in the weights"。几十 GB：700 亿参数的模型按每参数 1 字节（FP8）约 70 GB。**注意**：同一批里的多个用户共用一次读取，"每个字读一遍"指的是每一步解码 |
| 乘法本身很快，慢的是搬。 | 同上 | 见上一条。图上"搬"与"算"的长短是**示意**，不按比例（真实差距更大），说明栏第 2 条注明 |
| 过去 20 年，算力每两年涨 3 倍。而内存的带宽，只涨了 1.6 倍。 | Gholami 等《AI and Memory Wall》，IEEE Micro / arXiv:2403.14123，2024 <https://arxiv.org/abs/2403.14123> | "the peak server hardware FLOPS has been scaling at 3.0× every 2 years, outpacing the growth of DRAM and interconnect bandwidth, which have only scaled at 1.6 and 1.4 times every 2 years"。FIG. 1b 是按这两个倍率画的对数示意图，不是论文里的图 |
| LPU 的办法是：不开冰箱。参数直接摊在芯片里的 SRAM 上。 | 英伟达开发者博客《Inside NVIDIA Groq 3 LPX》，2026-03-16 <https://developer.nvidia.com/blog/inside-nvidia-groq-3-lpx-the-low-latency-inference-accelerator-for-the-nvidia-vera-rubin-platform/> | "500 MB of high-speed on-chip SRAM serves as the primary working storage"。Groq 官网《What is a Language Processing Unit?》，2025-03-07 <https://groq.com/blog/the-groq-lpu-explained>：片上 SRAM 存放模型参数，而不是从片外显存读取 |
| 一颗 LPU 的片上带宽，每秒 150 TB。 | 英伟达开发者博客（同上） | "150 TB/s of on-chip memory bandwidth" |
| 英伟达最新 GPU 的显存，每秒 22 TB。 | 英伟达开发者博客《Inside NVIDIA Rubin GPU Architecture》 <https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/>；HGX 产品页 <https://www.nvidia.com/en-us/data-center/hgx/> | Rubin GPU：288 GB HBM4，带宽最高 22 TB/s。比的是单颗芯片；LPU 的容量只有 Rubin 的约五百分之一 |
| 每一步什么时候算，都由编译器事先排定。不用临时调度，也就不会忽快忽慢。 | 英伟达开发者博客（Groq 3 LPX，同上）；Groq 官网（同上） | 英伟达："the compiler explicitly schedules computation, data movement, and synchronization"，"Instead of relying on dynamic hardware schedulers at runtime"，"this determinism helps keep time-to-first-token and per-token latency stable"。Groq："every execution step is completely predictable"，"Data flow is statically scheduled by the software during compilation"。孔带和音乐盒是本片的比喻；孔带上"8 站一个字"是**示意**，不代表真实芯片的级数 |
| 一颗只有 500 MB，大模型要拼上几百颗。 | 英伟达开发者博客（Groq 3 LPX，同上） | 每颗 500 MB；一个 LPX 机柜 256 颗 LPU，SRAM 合计 128 GB。"几百颗"按大模型几十到上百 GB 的参数估算 |
| 长对话的记忆也放不下。 | 英伟达开发者博客（Groq 3 LPX，同上）；英伟达《Mastering LLM Techniques》（同上） | "记忆"指 KV cache：对话越长越大。英伟达的分工里注意力（要读 KV cache）留在 GPU 上，GPU 有大容量 HBM。**简化**：片中没有给 KV cache 的具体大小 |
| 所以英伟达让两种芯片搭档。读题和记忆，交给 GPU。参数最多的那部分计算，交给 LPU。 | 英伟达开发者博客（Groq 3 LPX，同上） | Rubin GPU 负责"prefill and decode attention"，LPU 负责"latency-sensitive decode components such as FFN/MoE execution"。FFN/MoE 层装着模型的大部分参数。量产：英伟达新闻稿，2026-08-24 <https://nvidianews.nvidia.com/news/nvidia-groq-3-lpx-now-in-full-production-with-world-class-speed-for-agentic-ai> |
| 卡住大模型的，常常不是算，是搬。 | 综合以上 | 片子的结论。"常常"：批量很大时解码也可能变成算力受限；对单个用户的低延迟解码，带宽是主要瓶颈 |
| （片中未说）LPU 和英伟达的关系 | Groq 新闻稿，2025-12-24 <https://groq.com/newsroom/groq-and-nvidia-enter-non-exclusive-inference-technology-licensing-agreement-to-accelerate-ai-inference-at-global-scale> | 非独家技术授权，不是收购。片中只说"英伟达让两种芯片搭档" |

图上的数字（150 TB/s、22 TB/s、500 MB、256 颗、128 GB）与上表同源；"依据"表里逐条写了出处。

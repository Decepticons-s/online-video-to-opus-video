# FACTS：不算的光

片中每一句事实陈述的出处和原话。核查过程见 `../../runs/not-only-gpu-5/brief.md`（事实核查表）。只讲标为"有据"的内容；简化和示意都写明了。"能效是 A100 的 200 倍""千倍"这类标题说法、"流星一号 2560 TOPS"这类理论峰值、"大集群 GPU 利用率掉到 30% 以下"这类没有出处的说法没有进旁白。

| 片中说法（字幕） | 出处 | 原话 / 说明 |
|---|---|---|
| 光穿过一片灰玻璃，暗了一半。亮度乘透光率，这就是一道乘法。 | 光强透过衰减元件：输出光强 = 输入光强 × 透射率 | FIG. 1 的数值是**示意**：0.8 × 0.5 = 0.4。光束的宽度表示亮度（制图上的示意，真实的光变暗不变细） |
| 输入变成亮度，参数做成透光率。几束光聚到同一点，亮度自己相加。光走一趟，乘和加就都做完了。 | Feldmann 等《Parallel convolutional processing using an integrated photonic tensor core》，Nature 589, 52–58（2021）<https://arxiv.org/abs/2002.00281> | 输入编码在光的强度上，权重存在相变材料单元里调制透射，光电探测器把多路光强加在一起，完成矩阵乘向量。FIG. 2 用自由空间的透镜画（非相干光学矩阵乘法的教科书画法），透镜把几束光聚到一个探测器上；来源 2（大刘科普 06:42）讲了自由空间、片上相干、波分复用三种做法 |
| 不同颜色的光，能挤进同一条光路，互不干扰，同时算好几道题。 | Feldmann 等 2021；中科院上海光机所"流星一号"（2025，报道 <https://interestingengineering.com/innovation/chinas-photonic-chip-runs-100-data-lanes>） | Feldmann 等用微腔光频梳的多个波长在同一个张量核里并行计算；"流星一号"超过 100 个波长并行（来源 2 02:37）。FIG. 3 画 4 种颜色，**示意** |
| 去年，一块光处理器跑通了图像和语言模型。 | Ahmed 等《Universal photonic artificial intelligence acceleration》，Nature 640, 368–374（2025-04）<https://pubmed.ncbi.nlm.nih.gov/40205212/> | 摘要："runs advanced models, including ResNet and BERT"，"near-electronic precision"。ResNet 是图像识别模型，BERT 是语言模型。"6 块芯片"出自二手报道对论文的转述（"six chips in a single 3D packaged module"），FIG. 4 的排法是**示意** |
| 可造它的公司，创始人却说：就算芯片无限快、一分电不花，AI 也快不到两倍。机器大部分时间，都在等数据。 | Nicholas Harris（Lightmatter 联合创始人、CEO），APS《Physics》18, 84（2025-04-21）<https://physics.aps.org/articles/v18/84> | "If you had a processor that used zero energy and was infinitely fast, you wouldn't even get a 2 times speedup … because the machine is mostly waiting for data." FIG. 4 的时间条按"算"四成、"等数据"六成画，是**示意**（只要"等数据"超过一半，就快不到 2 倍） |
| 何况光算之前，数要先变成光，算完再变回电，每转一次都费电、丢精度。 | 来源 3（谈三圈 01:03）："数据传到本地都得进行光电信号的转换，这会导致额外的功耗与延迟"；来源 2（大刘科普 01:33）：现阶段都是光电混合；Ahmed 等 2025 摘要："no photonic chip has achieved the precision necessary for practical AI applications"（在它之前） | 电→光要数模转换和调制器，光→电要探测器和模数转换；精度受模拟噪声和转换位数限制 |
| 所以今天，光先去干另一件事：搬数据。机房里，光纤早就在搬了。 | 来源 1（大刘科普 00:30）：通信是光芯片最大的市场；来源 4（白呀白Talk 03:40）："现阶段的硅光子绝大多数时候干的其实是通信的活儿，而不是硅光计算" | 数据中心机柜之间用可插拔光模块和光纤，已经几十年 |
| 可芯片到光模块，还要走一段长铜线。 | 来源 4（白呀白Talk 05:00）："电信号从计算芯片出发要走三四十厘米的铜线，速率到达 200G/lane 后链路损耗约为 22 dB"；22 dB 是英伟达 GTC 2025 的数字（报道 <https://www.notebookcheck.net/Nvidia-unveils-photonics-switches-to-scale-AI-networks-with-millions-of-GPUs.1096181.0.html>） | FIG. 5 的标签"铜线 · 几十厘米 · 约 22 dB" |
| 今年量产的交换机，把光贴到了芯片旁边。铜线只剩几毫米。 | 英伟达新闻稿 2026-05-31 <https://nvidianews.nvidia.com/news/vera-rubin-full-production-agentic-ai-factory>；Synopsys《Co-Packaged Optics and the Evolution of Switch/Optical Interconnects in Data Centers》 | "NVIDIA Spectrum-X Ethernet Photonics, the world's first co-packaged-optics (CPO)-based switches with 200Gb/s SerDes — now in production"；光引擎和交换芯片之间的电接口"可能只有几毫米"；来源 4（07:47）："走线瞬间从几十厘米缩短到了几毫米，链路损耗从约 22 dB 暴跌到了约 4 dB" |
| 英伟达说，能效高五倍。 | 英伟达新闻稿 2026-05-31 | "delivers 5x better power efficiency … than networks using traditional transceivers"。厂商说法，旁白注明"英伟达说" |
| 光能算；可今天，它先替电去搬。 | 以上各条的结论 | — |

画面上的其他数字：FIG. 2 的 x1–x4（0.9、0.3、0.6、0.5）和 w1–w4（0.5、0.8、0.2、0.6）是**示意**值；"几毫米 · 约 4 dB"见上。

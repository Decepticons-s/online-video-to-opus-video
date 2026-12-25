# FACTS：不提速的内存

片中每句事实的出处。核查过程见 `../../runs/hbm/brief.md`。来源之间对不上、或找不到出处的说法没有进片子（例如 Rubin 显卡的总带宽有 22 和 19.2 TB/s 两个数）。

| 片中说法 | 出处 | 说明 |
|---|---|---|
| 这一根，每秒能送 320 亿个 0 和 1；左边是游戏显卡的内存：32 根线（128 GB/s） | 三星 GDDR7 新闻稿，2023-07 <https://news.samsung.com/global/samsung-develops-industrys-first-gddr7-dram-to-unlock-the-next-generation-of-graphics-performance> | 一颗 32 位、每脚 32 Gb/s：32 × 32 ÷ 8 = 128 GB/s。JEDEC JESD239 允许更快（最高 192 GB/s） |
| 右边是 AI 芯片用的 HBM：2048 根；每根只有四分之一快；一颗每秒送 2 TB | JEDEC JESD270-4（HBM4），2025-04-16 <https://www.businesswire.com/news/home/20250416843598/en> | 2048 位、每脚最高 8 Gb/s：2048 × 8 ÷ 8 = 2048 GB/s ≈ 2 TB/s。标准之后的量产产品更快（美光称超过 11 Gb/s、2.8 TB/s），"四分之一"只对应标准里的这两个数 |
| 线有 64 倍，数据是 16 倍 | 由上面两行算出 | 2048 ÷ 32 = 64；64 ÷ 4 = 16。比的是一颗 HBM4 对一颗 GDDR7，不是整张显卡 |
| 电路板上画不下；垫一片硅，走线能密几十倍 | 来源 2（Redknot-乔红，07:22） | 画面是示意 |
| 每片磨薄到几十微米 | 来源 2（12:58） | |
| 上万个小孔 | SK 海力士 Hot Chips 2026 演讲（wccftech 转述）：超过 2 万个硅通孔 | 二手报道；英文版说 "thousands"。画面上只画 25 个孔，示意 |
| 12 层（36 GB） | 美光新闻稿，2026-03-16，investors.micron.com | HBM4 12 层 36 GB。也有 16 层的产品 |
| 英伟达算过，搬一个比特，耗电不到三成 | O'Connor 等（Nvidia），*Fine-Grained DRAM*，MICRO 2017，research.nvidia.com | HBM2 3.9 pJ/bit 对 GDDR5 14.0 pJ/bit，约 28%。**这是老一代的对比，不是 HBM4 对 GDDR7**，画面上写明了 |
| 楼越高，里面的热越难散 | semiengineering 的 HBM 散热报道；arXiv 2303.06785 | |
| 美光说，同样的容量要用掉三倍的晶圆 | 美光 CEO，Tom's Hardware 转述 <https://www.tomshardware.com/tech-industry/semiconductors/micron-says-the-silicon-gap-between-hbm-and-ddr5-is-widening-with-every-generation> | HBM3E 对同工艺 DDR5，约 3 倍 |
| 普通内存就少了；内存条涨价，这是原因之一 | TrendForce，2026 <https://www.trendforce.com/insights/memory-wall> | 只说"原因之一"。价格线没有刻度，示意 |

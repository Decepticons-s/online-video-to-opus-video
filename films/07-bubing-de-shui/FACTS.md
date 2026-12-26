# FACTS：不冰的水

片中每句事实的出处。核查过程见 `../../runs/cooling/brief.md`。只有厂商一家说法的，旁白里点名是谁说的；没有独立佐证的（例如"省下全球数据中心 6% 的电"）没有进片子。

| 片中说法 | 出处 | 说明 |
|---|---|---|
| 这水 45 度，用来给 AI 芯片降温；进 45、出约 55 度 | 英伟达博客，2026-06 <https://blogs.nvidia.com/blog/liquid-cooling-ai-factories/> | 实际是 75% 水加 25% 丙二醇，片中统称"水" |
| 比泡澡水还烫 | 同上：热水浴池 38–40 度 | 画在表盘 39 度处 |
| 一柜芯片要用 120 千瓦 | 英伟达 DGX GB 用户手册 <https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html> | 指 GB200 NVL72 整柜，约数；不同机柜不同 |
| 等于六十只电水壶 | 120 ÷ 2 | 按每只 2 千瓦；市售约 1.2–3 千瓦 |
| 同样一升，水带走的热是空气的三千多倍 | 由物性算出 | 水 4.18 MJ/(m³·K) ÷ 空气约 1.2 kJ/(m³·K) ≈ 3480。条件是体积相同、升温相同。图上正好画 3480 个点对 1 个点，两个框一样大 |
| 芯片比水烫，水比室外空气烫，热自己流出去 | 热力学；同一篇英伟达博客说可以只用干冷器 | 芯片画在约 80 度处，仅示意；室外按 35 度 |
| 以前的水，要先冻到 7 度 | 行业常用冷冻水温 42–45°F（6–7°C）<https://www.datacenterdynamics.com/en/analysis/hot-water-cold-water/> | "以前"指常见做法，今天仍有很多机房这样用 |
| 水比室外还凉，只能靠制冷机往外搬 | 热力学 | 室外比水更冷的季节可以直接散热，片中画的是夏天 |
| 有的机房，三成多的电花在制冷上 | 国际能源署《Energy and AI》，2025 <https://iea.org/reports/energy-and-ai/energy-demand-from-ai> | 从高效大型机房约 7% 到低效企业机房 30% 以上，所以说"有的" |
| 英伟达说，抬到 45 度，很多地方不用制冷机；最热的几天可能还得开 | 同一篇英伟达博客；<https://www.facilitiesdive.com/news/no-chillers-needed-for-vera-rubin-server-racks-nvidia-ceo/809216/> | 厂商说法；分析人士认为很热的地方仍需要 |
| 微软在试：水道直接刻进芯片背面 | 微软，2025-09 <https://news.microsoft.com/source/features/innovation/microfluidics-liquid-cooling-ai-chips/> | 实验室测试，不是量产 |

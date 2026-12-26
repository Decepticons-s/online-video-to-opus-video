# FACTS：不抖的电

片中每句事实的出处。核查过程见 `../../runs/power/brief.md`。只有厂商一家说法的，旁白里点名是谁说的。

| 片中说法 | 出处 | 说明 |
|---|---|---|
| 几万颗芯片步调一致，一起算，再一起停下来对答案 | Llama 3 论文 §3.3，arXiv 2407.21783 | 同步训练的常见做法 |
| 一抖就是几十兆瓦 | 同上："on the order of tens of megawatts, stretching the limits of the power grid" | 微软等的论文说几十到几百兆瓦，片中取低的一头 |
| 几秒一个来回 | 微软、OpenAI、英伟达，arXiv 2508.14318：起落的能量集中在每秒 0.2–3 次 | 随模型和机房变，所以图上注明"示意" |
| 节拍要是对上了，会越晃越大（推秋千） | 同上：这些频率靠近电网和发电机组的固有振荡频率 | 秋千是比喻；论文说的是风险，不是已经发生的事故 |
| 电网存不下多少电；一座城市的用电互相抵掉 | 供电常识 | 抽水蓄能和电池存在，但相对总用电很小 |
| 2024 年在美国，六十个数据中心几乎同时断开，少了约 1500 兆瓦 | 北美电力可靠性公司（NERC）事件报告，2025-01 <https://nerc.com/pa/rrm/ea/Documents/Incident_Review_Large_Load_Loss.pdf>；"60 个"见 <https://datacenterdynamics.com/en/news/virginia-narrowly-avoided-power-cuts-when-60-data-centers-dropped-off-the-grid-at-once> | 起因是一条 230 千伏线路故障，机房自己的保护装置切到备用电源；不是训练引起的。电网没有停电。片中只说"也很麻烦" |
| 该歇着的时候让芯片空转 | arXiv 2508.14318 列出的软件办法 | |
| 新电源一半体积是电容；高峰矮三成 | 英伟达博客 <https://developer.nvidia.com/blog/how-new-gb300-nvl72-features-provide-steady-power-for-ai/> | 厂商自己的测试，旁白说"它说" |
| 机房门口放上成排的大电池 | 国际能源署 <https://www.iea.org/reports/key-questions-on-energy-and-ai/executive-summary> | 2030 年可能到 20–25 GW |

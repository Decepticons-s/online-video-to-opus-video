import os,re
R=os.environ['R']; Z=R+'/films/08-budou-de-dian'; E=Z+'-en'
refs='''- Quntao Zhou《4分钟看懂：AI为什么开始抢电？｜AI基础设施科普》, https://www.youtube.com/watch?v=lSkpf8En--U
- 大刘科普《所以，AI的尽头是光伏和储能？》, https://www.youtube.com/watch?v=LwdFcHQSW1k
- Primary sources for the on-screen facts (Meta, Microsoft, Nvidia, NERC, IEA): FACTS.md'''
for D in (Z,E):
    p=D+'/CREDITS'; s=open(p).read()
    s=s.replace('不提速的内存 ../06-butisu-neicun','@@').replace('不冰的水','不抖的电').replace('Hot Water, Cool Chips',"Don't Shake the Grid").replace('seventh sheet','eighth sheet').replace('@@','不冰的水 ../07-bubing-de-shui').replace('07-bubing-de-shui-en','08-budou-de-dian-en').replace('runs/cooling/','runs/power/')
    s=s.replace('the dial, the kettles, the cold plate and the staircase are schematic drawings','the chart recorder, the chips, the generator, the swing and the capacitors are schematic drawings')
    a=s.index('- 通俗解释'); b=s.index('\n\n',a); s=s[:a]+refs+s[b:]
    open(p,'w').write(s)
open(Z+'/FACTS.md','w').write('''# FACTS：不抖的电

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
''')
open(E+'/FACTS.md','w').write('''# FACTS: Don't Shake the Grid

The facts and sources are those of the Chinese cut: see [`../08-budou-de-dian/FACTS.md`](../08-budou-de-dian/FACTS.md). Wording that differs here:

| Line | Note |
|---|---|
| "sixty data centers in Virginia dropped off the grid" | July 2024. A line fault set it off, and the sites' own protection moved them to backup power. Training did not cause it. |
| "make them do fake math" | the "secondary workload" method in arXiv 2508.14318 |
| "Nvidia says…" | the maker's own test, attributed |
''')
open(Z+'/TREATMENT.md','w').write('''# TREATMENT：不抖的电

风格：蓝图 / 工程制图（Blueprint），《另一颗芯》系列第八集（接 `../07-bubing-de-shui`）· 104.5 秒 · 1080×1920 竖屏 · 24 fps · 中文配音和字幕
内容与事实依据：`../../runs/power/brief.md` 和本目录的 `FACTS.md`

## 1. 三个备选结构

1. **一支记录笔（选用）**：全片围着一条用电曲线转。开头它像心跳一样抖，结尾同一支笔当着观众的面画平。
2. **一座城市对一座机房**：左右对比。道理清楚，但讲完对比就没有往下走的动力。留成 FIG. 3 一段。
3. **2024 年那次集体断开**：像事故调查。有悬念，但那次的起因是线路故障，不是训练，拿来当主线会误导。

## 2. Logline 与弧线

**Logline**：AI 用电麻烦的不只是多，是几万颗芯片一齐抖。

- **起**：记录笔上下猛跳，看着像心跳，其实是芯片在用电。"电明明够用，还怕什么？"
- **转**：一起算、一起停；签名镜头里整片芯片同时亮、同时暗。城市会互相抵掉，机房不会；发电机跟着使劲、松劲，像推秋千。一下子全停也麻烦。
- **合**：三道办法一层层把曲线磨平。回到那支笔，它画出一条直线。红章"稳住"。

## 3. 分镜表（以 `story.js` 为准；120 BPM，一拍 0.5 秒）

| 时间（秒） | 画面 | 旁白 |
|---|---|---|
| 0–11.5 | 记录笔特写，拉开见芯片 | L1–L3，页头写出问题 |
| 11.5–27.5 | FIG. 2 芯片方阵一起算、一起停，下方曲线跟着起落 | L4–L7 |
| 27.5–36 | **标志镜头**：整片芯片齐齐明暗，变成真的光（无旁白） | |
| 36–42 | FIG. 3 城市的灯此起彼伏，总线几乎是平的 | L8 |
| 42–55.5 | FIG. 4 发电机与秋千 | L9–L11 |
| 55.5–69 | FIG. 5 六十个机房一齐断开；静默一 | L12–L14 |
| 69–92 | FIG. 6 空转、电容、电池；静默二 | L15–L19 |
| 92–98 | 笔画平，答案，红章 | L20 |
| 98–104.5 | 图签与依据 | |

## 4. 声音

F 小调转降 A 大调。开头所有乐器齐奏重击，越往后同样的音越分散，最后铺成均匀的一条流水：把"一齐抖"变成"错开"。新做的音效：用电冲高（`surge`）、记录笔划纸（`pentrace`）。

## 5. 和前几集不同在哪

| | AI-07 | 本集 |
|---|---|---|
| 开场 | 表针升到 45 度 | 记录笔乱跳 |
| 标志镜头 | 发光的小球沿台阶滚下 | 整片芯片齐明齐暗 |
| 结尾 | 同一只表，意思变了 | 同一支笔，当场画平：红章"稳住" |
| 配乐 | 三拍子船歌 | 齐奏拆散成流水 |

## 6. 交付前自检记录（2026-12-26）

@@LOG@@
''')
open(E+'/TREATMENT.md','w').write('''# TREATMENT: Don't Shake the Grid

The English cut of 不抖的电 (AI-08), 104.5 s, 1080×1920, 24 fps. Structure, shots, score and foley are those of the Chinese cut: see [`../08-budou-de-dian/TREATMENT.md`](../08-budou-de-dian/TREATMENT.md).

## What changed

- Narration: edge-tts `en-US-AndrewNeural` at +6%, written to fit each line's slot. Lettering: Architects Daughter.
- The 2024 event is placed in Virginia by name. The seal reads HOLD STEADY.

## Check log (2026-12-26)

@@LOG@@
''')
open(R+'/runs/power/brief.md','w').write('''# Brief：不抖的电（AI-08）

## 一句话回答
AI 用电的麻烦不只是多，是几万颗芯片同时起、同时落。办法是在芯片、电源、机房三层把起落垫平。

## 来源摘要
- 来源1 Quntao Zhou《4分钟看懂：AI为什么开始抢电？｜AI基础设施科普》https://www.youtube.com/watch?v=lSkpf8En--U ：引 Llama 3 论文，几万张卡同时停又同时开，用电瞬间波动几千万瓦（00:00）；电源里加电容削峰填谷（01:34）。
- 来源2 大刘科普《所以，AI的尽头是光伏和储能？》https://www.youtube.com/watch?v=LwdFcHQSW1k ：储能配合（05:50 之后）。用电总量的数字较旧，没有采用。
- 硅谷101《万卡集群的AI数据中心，到底是如何运作的？》下载过，没有转写，片中没有用到。

## 事实核查
见 films/08-budou-de-dian/FACTS.md。
''')

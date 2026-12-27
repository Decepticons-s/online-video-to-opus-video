import os,re
Z,E,R=os.environ['Z'],os.environ['E'],os.environ['R']
refs='''- 通俗解释《数据中心散热居然那么烧钱？液冷散热工作原理科普》, https://www.youtube.com/watch?v=4EPmF5PT4ro
- PanSci 泛科學《AI 快燒壞了？伺服器頻繁過熱！熱力學決定了 AI 的極限？ft.高柏科技》, https://www.youtube.com/watch?v=dHUjmvP0uog
- 算力女粉丝《台積電放出「液體武器」！散熱極限被它打破，下一代AI晶片有救了》, https://www.youtube.com/watch?v=Ew5YtEZjnbM
- Primary sources for the on-screen facts (Nvidia, IEA, Microsoft): FACTS.md
'''
for D in (Z,E):
    p=D+'/CREDITS'; s=open(p).read()
    s=s.replace('不提速的内存','不冰的水').replace('Wider, Not Faster','Hot Water, Cool Chips').replace('sixth sheet','seventh sheet').replace('不算的光 ../05-busuan-guang','不提速的内存 ../06-butisu-neicun').replace('06-butisu-neicun-en','07-bubing-de-shui-en').replace('runs/hbm/','runs/cooling/')
    s=re.sub(r'the roads, the interposer.*?drawings','the dial, the kettles, the cold plate and the staircase are schematic drawings',s,flags=re.S)
    a=s.index('- 大刘科普'); b=s.index('\n\n',a); s=s[:a]+refs.rstrip()+s[b:]
    s=re.sub(r'instruments used:.*?\(VSCO 2 CE\)','instruments used: harp, marimba, vibraphone, glockenspiel, tubular bells (VCSL); clarinet, oboe, bassoon, horn,\n  violins, violas, cellos (sustained, pizzicato), double bass pizzicato, timpani (VSCO 2 CE)',s,flags=re.S)
    open(p,'w').write(s)
zh_f='''# FACTS：不冰的水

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
'''
en_f='''# FACTS: Hot Water, Cool Chips

The facts and sources are those of the Chinese cut: see [`../07-bubing-de-shui/FACTS.md`](../07-bubing-de-shui/FACTS.md). Wording that differs here:

| Line | Note |
|---|---|
| "sixty big kettles" | counted at 2 kW each; US kettles are usually 1.5 kW or less, hence "big" |
| "The same amount of water" | the same volume, the same temperature rise (written on the sheet) |
| "Nvidia says that at 45 degrees, many places can skip the chiller" | a maker's claim, attributed; analysts expect chillers to stay in very hot places |
| "Microsoft is testing" | lab scale, September 2025 |
'''
open(Z+'/FACTS.md','w').write(zh_f); open(E+'/FACTS.md','w').write(en_f)
zt='''# TREATMENT：不冰的水

风格：蓝图 / 工程制图（Blueprint），《另一颗芯》系列第七集（接 `../06-butisu-neicun`）· 104.4 秒（正片 98.4 秒 + 片尾 6 秒）· 1080×1920 竖屏 · 24 fps · 中文配音和字幕
内容与事实依据：`../../runs/cooling/brief.md` 和本目录的 `FACTS.md`

## 1. 三个备选结构

1. **台阶（选用）**：把温度画成台阶，热画成往下滚的小球。芯片、水、室外一级比一级低，球自己滚出去；把水冻到 7 度，中间就成了坑，球堆在坑里，只能一颗颗吊出来。
2. **一滴水的一圈**：跟着一滴水从机房外进来，穿过铜板，再回到室外。路线清楚，但"为什么不用冰水"只能靠旁白讲。
3. **一张电费单**：从制冷占的三成电往回查。数字多，画面少。

**选 1 的理由**：这一集最反直觉的是"热水更省事"。台阶一降一升，不用公式就能看懂。结构 2 留成冷板一段，结构 3 留成一根条。

## 2. Logline 与弧线

**Logline**：比泡澡水还烫的水，正在给 AI 芯片降温。它不必是冰的，只要比芯片凉，热就会自己流走。

- **起**：表针升到 45，旁边标着泡澡水。这管热水通向一颗 AI 芯片。"水是热的，怎么降温？"
- **转**：一柜芯片等于六十只水壶；风带不动，水是空气的三千多倍；水贴着芯片走一趟，45 度进、55 度出。热沿台阶滚下去，全片唯一"变成真的"的一刻：小球亮起来，有了光和影子。
- **合**：静。水冻到 7 度，台阶塌成坑，热堆在里面，制冷机一颗颗往外吊。台阶抬回来，热自己流走，制冷机变成虚线。静。回到那只表，答案落下，红章"够凉"。

## 3. 分镜表（以 `story.js` 为准；96 BPM，三拍子，一拍 0.625 秒）

| 时间（秒） | 画面 | 旁白 |
|---|---|---|
| 0–9.4 | 表盘特写，指针升到 45，拉开见水管和芯片 | L1–L2 |
| 9.4–13.1 | 页头写出问题 | L3 |
| 13.1–22 | FIG. 2 一柜芯片，六十只水壶 | L4–L5 |
| 22–31.6 | FIG. 3 一升空气 1 个点，一升水 3480 个点 | L6–L7 |
| 31.6–42.5 | FIG. 4 冷板剖面，水越流越亮 | L8–L9 |
| 42.5–54.4 | FIG. 5 台阶，小球滚落 | L10–L12 |
| 54.4–60.6 | **标志镜头**：小球变成真的光，镜头跟着往下走（无旁白） | |
| 60.6–62.5 | 静默一 | |
| 62.5–75.6 | 中间一级塌到 7 度；球堆起来；制冷机吊球；用电条 | L13–L15 |
| 75.6–84.4 | 台阶抬回；球溢出流走；最热几天室外升高，制冷机重新亮起 | L16–L17 |
| 84.4–90 | 冷板移开，水道刻进芯片背面 | L18 |
| 90–91.9 | 静默二，回到表盘 | |
| 91.9–98.4 | 答案写在问题下面，红章落在表旁 | L19 |
| 98.4–104.4 | 图签与依据 | |

## 4. 声音

配乐：B 小调转 D 大调，三拍子船歌（题材是水）。乐句一直往下走，每颗球落在水面是升 F，落到室外是 D。标志镜头里这条下行线在钟琴、颤音琴、马林巴、竖琴之间做卡农；冻水一段它卡在最后一个音上反复，叠成一团，大管往上一格一格地吊。结尾的下行越走越慢，停住。
音效全部挂在画面事件上：表针、水壶烧开（`kettle`）、小球落地（`ball`，音高随台阶降低）、制冷机的棘轮和嗡声、关机。两段静默里没有配乐新音、没有人声。

## 5. 和前几集不同在哪

| | AI-06 | 本集 |
|---|---|---|
| 开场 | 一根线上飞奔的数据包 | 一只表，指针升到 45 度 |
| 标志镜头 | 光从铜孔照下内存楼 | 热的小球沿台阶滚下，本身发光 |
| 结尾 | 把开头的比赛重跑一遍 | 同一只表，读数没变，意思变了：红章"够凉" |
| 配乐 | 固定低音上加层 | 三拍子船歌，一条下行的线 |

## 6. 交付前自检记录（2026-12-26）

@@LOG@@
'''
et='''# TREATMENT: Hot Water, Cool Chips

The English cut of 不冰的水 (AI-07), 104.4 s, 1080×1920, 24 fps. Structure, shots, score and foley are those of the Chinese cut: see [`../07-bubing-de-shui/TREATMENT.md`](../07-bubing-de-shui/TREATMENT.md).

## What changed

- Narration: edge-tts `en-US-AndrewNeural` at +6%, written to fit each line's slot. Lettering: Architects Daughter.
- "Liter for liter" was heard as "leader" and an opening "Heat" as "it" in the recognition check, so L7 and L10 were rewritten ("The same amount of water…", "Because heat flows one way…").
- The seal reads COOL ENOUGH.

## Check log (2026-12-26)

@@LOG@@
'''
open(Z+'/TREATMENT.md','w').write(zt); open(E+'/TREATMENT.md','w').write(et)

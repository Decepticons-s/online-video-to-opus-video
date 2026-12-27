import os,re
R=os.environ['R']
def cred(D,src,pairs,refs,sketch,no):
    s=open(src+'/CREDITS').read()
    for a,b in pairs: s=s.replace(a,b)
    s=re.sub(r'the dial, the kettles, the cold plate and the staircase are schematic drawings|the chart recorder, the chips, the generator, the swing and the capacitors are schematic drawings',sketch+' are schematic drawings',s)
    i=s.index('FACTS.md):\n')+len('FACTS.md):\n'); b=s.index('\n\n',i); s=s[:i]+refs+s[b:]
    open(D+'/CREDITS','w').write(s)
B=R+'/films/08-budou-de-dian'; N=R+'/films/09-buyong-jingtou'; T=R+'/films/10-buzhi-yike-xin'
r9='''- 科学早班机《3D动画演示EUV光刻机原理，人类如何驾驭极紫外光？》, https://www.youtube.com/watch?v=F0SiO-9Cf-A
- 52赫兹实验室《一台1.2亿美元！EUV光刻机有多难制造？》, https://www.youtube.com/watch?v=7Gt1htFksxo
- StockFeel 股感《EUV 極紫外光，一個你應該知道與台積電相關的技術》, https://www.youtube.com/watch?v=DO242sj17Kw
- Primary sources for the on-screen facts (ASML, Zeiss, Trumpf): FACTS.md'''
r10='''- 浅若解说《问一次AI耗多少水？答案可能出乎你意料》, https://www.youtube.com/watch?v=zKoWAvL9lmM
- PWE Studio《问 AI 一句话，电表转了多少？—— 从按下发送，到电表转盘》, https://www.youtube.com/watch?v=pTMOONTxCzA
- The first nine sheets of this series, and their FACTS.md
- Primary sources for the new facts (Google, OpenAI, JEDEC): FACTS.md'''
for x in ('','-en'):
    cred(N+x,B+x,[('不冰的水 ../07-bubing-de-shui','@@'),('不抖的电','不用镜头的相机'),("Don't Shake the Grid",'A Camera, No Lens'),('eighth sheet','ninth sheet'),('@@','不抖的电 ../08-budou-de-dian'),('08-budou-de-dian-en','09-buyong-jingtou-en'),('runs/power/','runs/euv/')],r9,'the mirrors, the lamp, the glass and the wafer',9)
    cred(T+x,N+x,[('不抖的电 ../08-budou-de-dian','@@'),('不用镜头的相机','不止一颗芯'),('A Camera, No Lens','Not Just One Chip'),('ninth sheet','tenth and last sheet'),('@@','不用镜头的相机 ../09-buyong-jingtou'),('09-buyong-jingtou-en','10-buzhi-yike-xin-en'),('runs/euv/','runs/journey/')],r10,'x',10)
    s=open(T+x+'/CREDITS').read(); s=s.replace('the mirrors, the lamp, the glass and the wafer are','the phone, the racks, the chips and the road are'); open(T+x+'/CREDITS','w').write(s)
W=lambda p,s:open(p,'w').write(s)
W(N+'/FACTS.md','''# FACTS：不用镜头的相机

片中每句事实的出处。核查过程见 `../../runs/euv/brief.md`。

| 片中说法 | 出处 | 说明 |
|---|---|---|
| 这种光射到玻璃上没了，走在空气里也没了；碰到什么几乎都会被吸掉 | ASML <https://www.asml.com/en/technology/lithography-principles/lenses-and-mirrors>；<https://www.asml.com/en/technology/lithography-principles/light-and-lasers> | 画面里光在空气中很快变暗，距离是示意 |
| 芯片是用光印出来的 | ASML | "像洗照片"是比喻 |
| 老机器 193 纳米，新机器 13.5 纳米 | 同上 | 两条波按 193 : 13.5 画。"老机器"今天仍大量在用 |
| 先抽真空；里面没有镜头，只有镜子 | 同上 | |
| 每弹一次丢掉三成多 | 蔡司：最多反射约 70% <https://www.zeiss.com/semiconductor-manufacturing-technology/inspiring-technology/euv-lithography.html>；实际常按约 67% 算 | |
| 弹上十来次，只剩百分之一左右 | 由上一行算出：0.667 的 11 次方约 1.2% | 镜面数随机型而变；图上画 11 面，图注写明 |
| 每秒约五万颗锡滴，激光各打两下，先拍扁再打成火球 | ASML light-and-lasers 页 | 蔡司写的是六万颗，片中取 ASML 的数，说"约"。画面放慢了几万倍 |
| 放大到德国那么大，最高的坡不超过一毫米 | ASML：1 毫米；蔡司：0.1 毫米 | 两家说法不同，"不超过"两者都成立 |
| 今年七月，更细的新一代开始在英特尔量产 | ASML 新闻稿 2026-07；<https://thenextweb.com/news/intel-asml-high-na-euv-panther-lake-laptop-chips> | 只用在部分产品的部分层上 |
| 全世界只有一家公司会造 | ASML | 指能量产用的 EUV 光刻机；别家有研究样机的报道 |
''')
W(N+'-en/FACTS.md','''# FACTS: A Camera, No Lens

The facts and sources are those of the Chinese cut: see [`../09-buyong-jingtou/FACTS.md`](../09-buyong-jingtou/FACTS.md). Wording that differs here:

| Line | Note |
|---|---|
| "Every bounce loses about a third" | up to 70% is reflected (Zeiss); about 67% is the usual working figure |
| "only about one percent reaches the chip" | our arithmetic: 0.667 to the 11th power is about 1.2% |
| "a millimeter at most" | ASML says 1 mm, Zeiss 0.1 mm |
| "went into volume production, at Intel" | July 2026, on some layers of some products |
''')
W(N+'/TREATMENT.md','''# TREATMENT：不用镜头的相机

风格：蓝图 / 工程制图（Blueprint），《另一颗芯》系列第九集（接 `../08-budou-de-dian`）· 108 秒 · 1080×1920 竖屏 · 24 fps · 中文配音和字幕
内容与事实依据：`../../runs/euv/brief.md` 和本目录的 `FACTS.md`

## 1. 三个备选结构

1. **一束过不去的光（选用）**：开头光死在玻璃上，结尾同一束光绕过同一块玻璃。
2. **拆机器**：从外壳一层层拆进去。零件太多，一分多钟讲不清。
3. **一颗锡滴的一生**：最热闹，但只讲到灯，没讲到为什么要镜子。留成 FIG. 4 一段。

## 2. Logline 与弧线

**Logline**：印最先进芯片的光连玻璃都穿不过，于是人们造了一台没有镜头、只有镜子的相机。

- **起**：一束光射到玻璃上，没了；拿开玻璃，在空气里也没了。
- **转**：线条越细波长越短，越短越容易被吸掉；抽真空，换镜子；签名镜头跟着一个光点弹过十一面镜子，一次比一次暗。剩百分之一，所以灯要特别亮：锡滴、两下激光、火球。
- **合**：镜子有多平，下一代有多细。静。回到那块玻璃，三面镜子接住光，绕过去。红章"印上"。

## 3. 分镜表（以 `story.js` 为准；100 BPM，一拍 0.6 秒）

| 时间（秒） | 画面 | 旁白 |
|---|---|---|
| 0–13.2 | 光束、玻璃、空气，拉开写出问题 | L1–L3 |
| 13.2–32.7 | FIG. 2 图样、镜头、芯片；两种波长按比例 | L4–L7 |
| 32.7–51 | FIG. 3 抽真空，十一面镜子 | L8–L11 |
| 51–59.4 | **标志镜头**：光点逐面弹过，变成真的光（无旁白） | |
| 59.4–61.2 | 静默一 | |
| 61.2–76.2 | FIG. 4 锡滴、激光、火球 | L12–L14 |
| 76.2–83.1 | FIG. 5 放大到德国那么大 | L15 |
| 83.1–93 | FIG. 6 13 纳米对 8 纳米 | L16–L17 |
| 93–102 | 静默二；光绕过玻璃，答案，红章 | L18 |
| 102–108 | 图签与依据 | |

## 4. 声音

降 B 小调转降 D 大调。主意是"反射"：一个音敲出去，下一件乐器高一级、弱一点地还回来。开头的乐句被吞掉，没有回声；签名镜头里连还十一次；结尾绕过玻璃，落在主和弦上。新做的音效：光被吸掉（`fizz`）、镜面叮声（`ping`，一面比一面高、一面比一面轻）、抽真空（`pumpdown`）、拍扁（`snap`）、爆开（`burst`）。

## 5. 和前几集不同在哪

| | AI-08 | 本集 |
|---|---|---|
| 开场 | 记录笔乱跳 | 光射到玻璃上消失 |
| 标志镜头 | 整片芯片齐明齐暗 | 镜头跟着一个光点弹过十一面镜子 |
| 结尾 | 笔画平 | 光绕过同一块玻璃：红章"印上" |
| 配乐 | 齐奏拆散 | 一声一声的回音 |

## 6. 交付前自检记录（2026-12-26）

@@LOG@@
''')
W(N+'-en/TREATMENT.md','''# TREATMENT: A Camera, No Lens

The English cut of 不用镜头的相机 (AI-09), 108 s, 1080×1920, 24 fps. Structure, shots, score and foley are those of the Chinese cut: see [`../09-buyong-jingtou/TREATMENT.md`](../09-buyong-jingtou/TREATMENT.md).

## What changed

- Narration: edge-tts `en-US-AndrewNeural` at +6%, written to fit each line's slot. Lettering: Architects Daughter.
- The seal reads CHIP PRINTED.

## Check log (2026-12-26)

@@LOG@@
''')
W(T+'/FACTS.md','''# FACTS：不止一颗芯

这一集把前九集串成一条路。旧事实的出处在各集的 `FACTS.md`，这里只列新的，以及每一站对应哪一集。

| 片中说法 | 出处 | 说明 |
|---|---|---|
| 一次提问用多少电？谷歌测过：0.24 瓦时 | 谷歌论文 *Measuring the environmental impact of delivering AI at Google Scale*，2025-08，arXiv 2508.15734 | Gemini 应用文字提问的中位数，2025 年 5 月；不含训练、外部网络和用户的设备（图上写明）。长问题、生成图片和视频会多很多 |
| 还不够看九秒钟电视；水大约五滴 | 同上：按 100 瓦电视算；0.26 毫升水，每滴 0.05 毫升 | 只算机房用的水，不含发电用水 |
| 光是 ChatGPT，2025 年每天要回答 25 亿次 | OpenAI 2025-07 向媒体披露 <https://techcrunch.com/2025/07/21/chatgpt-users-send-2-5-billion-prompts-a-day/> | 没找到更新的官方数字，所以旁白带年份。片中没有拿 0.24 乘 25 亿：两个数来自不同公司 |
| 两千多根线 | JEDEC HBM4：每座 2048 根，见 AI-06 | |
| GPU 把整句话一口气读完；写答案只能一个字一个字来；慢的往往是搬 | AI-01、AI-02 | 一个"字"实际是一个词元，也可能是半个词 |
| 顺着光纤 / 摊进芯片 / 不切晶圆 / 让电流来算 | AI-05 / AI-02 / AI-03 / AI-04 | |
| 镜子印芯片 / 水带走热 / 把电抹平 | AI-09 / AI-07 / AI-08 | "一齐用电"主要发生在训练时，回答问题时起伏小得多 |
| 路线 | 示意 | 一家机房不会同时用上所有这些芯片（图上写明） |
''')
W(T+'-en/FACTS.md','''# FACTS: Not Just One Chip

The facts and sources are those of the Chinese cut: see [`../10-buzhi-yike-xin/FACTS.md`](../10-buzhi-yike-xin/FACTS.md). Wording that differs here:

| Line | Note |
|---|---|
| "How much power? … 0.24 watt-hours" | everyday "power"; watt-hours measure energy |
| "one word at a time" | strictly one token at a time |
''')
W(T+'/TREATMENT.md','''# TREATMENT：不止一颗芯

风格：蓝图 / 工程制图（Blueprint），《另一颗芯》系列第十集，也是最后一集（接 `../09-buyong-jingtou`）· 107.8 秒 · 1080×1920 竖屏 · 24 fps · 中文配音和字幕
内容与事实依据：`../../runs/journey/brief.md` 和本目录的 `FACTS.md`

## 1. 三个备选结构

1. **一条路（选用）**：跟着一句"明天下雨吗？"走完整张图纸，再回到手机。前九集各是路上的一站。
2. **九宫格回顾**：每集一格。清楚，但是像目录，没有往下看的理由。
3. **一张账单**：从一次提问的电和水倒推。留成 FIG. 8 一段。

## 2. Logline 与弧线

**Logline**：你问 AI 一句话，答案马上就到。这一会儿，它走过了光、芯片、内存、镜子、水和电。

- **起**：手机上打出"明天下雨吗？"，发出去，三个点在跳。"回答你一句话，要用几颗芯？"
- **转**：一根线从手机里画出来，镜头跟着它，中间不切：光纤、机房、GPU 和内存、三条别的路、印芯片的镜子、水、电，最后接回手机。
- **标志镜头**：拉开，第一次看见整张图纸；一束真的光沿着整条路跑一圈，一站一站亮起来。
- **合**：静。一次提问 0.24 瓦时，五滴水；每天 25 亿次。静。回到手机，答案到了："会下雨，记得带伞。"红章"送达"。

## 3. 分镜表（以 `story.js` 为准；108 BPM，一拍约 0.556 秒）

| 时间（秒） | 画面 | 旁白 |
|---|---|---|
| 0–12.8 | 手机，发问，拉开写出问题 | L1–L3 |
| 12.8–21.4 | 光纤；FIG. 2 机房 | L4–L5 |
| 21.4–40.6 | FIG. 3 一口气读，一个字一个字写 | L6–L9 |
| 40.6–48.3 | FIG. 4 三条别的路 | L10 |
| 48.3–54.2 | FIG. 5 印芯片 | L11 |
| 54.2–63.9 | FIG. 6 水；FIG. 7 电 | L12–L13 |
| 63.9–72.8 | **标志镜头**：全图，光跑完整条路（无旁白） | |
| 72.8–74.4 | 静默一 | |
| 74.4–93 | FIG. 8 一次提问；静默二 | L14–L16 |
| 94.7–102.2 | 回到手机，答案，红章 | L17 |
| 102.2–107.8 | 图签与依据 | |

## 4. 声音

D 大调，全系列最亮的调。主意是"加法"：开头两个音往上走，停在半空，是那个问题。每到一站加一条自己的小旋律（光纤是竖琴，内存是中提琴拨弦，写字是马林巴，镜子是钟琴，水是单簧管），都写在同样四个和弦上，所以全图亮起时能一起奏。结尾两个音单独回来，这次有了回答。音效沿用前几集各站的声音。

## 5. 和前几集不同在哪

| | AI-09 | 本集 |
|---|---|---|
| 开场 | 光射到玻璃上消失 | 手机上打字发问 |
| 镜头 | 段落之间切换 | 从开头到片尾一镜到底，只在图签前切一次 |
| 标志镜头 | 光点弹过十一面镜子 | 第一次露出整张图纸，整条路亮一圈 |
| 结尾 | 光绕过玻璃 | 答案送到手机：红章"送达" |
| 配乐 | 回音 | 一站加一个声部，最后合奏 |

## 6. 交付前自检记录（2026-12-26）

@@LOG@@
''')
W(T+'-en/TREATMENT.md','''# TREATMENT: Not Just One Chip

The English cut of 不止一颗芯 (AI-10, the last sheet), 107.8 s, 1080×1920, 24 fps. Structure, shots, score and foley are those of the Chinese cut: see [`../10-buzhi-yike-xin/TREATMENT.md`](../10-buzhi-yike-xin/TREATMENT.md).

## What changed

- Narration: edge-tts `en-US-AndrewNeural` at +6%, written to fit each line's slot. Lettering: Architects Daughter.
- The answer on the phone is "Yes. Take your umbrella along." The seal reads ANSWER SENT.

## Check log (2026-12-26)

@@LOG@@
''')

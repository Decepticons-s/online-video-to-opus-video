import os,re
R=os.environ['R']; Z=os.environ['Z']; E=os.environ['E']; N=R+'/films/09-buyong-jingtou'
rd=lambda p:open(p).read()
def wr(p,s): open(p,'w').write(s)
def r(s,a,b): assert a in s,a[:60]; return s.replace(a,b)
TL='''export const BPM = 108, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 184, DUR = T(194);                 // the end card starts at END
// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). L3 is lettered as the header, L17 as the answer.
export const VO = [
'''+''.join("  { id: 'L%d', b: %s, box: %s },\n"%(i+1,b,'null' if i in(2,16) else '[60, 210]') for i,b in enumerate([1.5,7.5,16.5,23.5,32,39.5,46.5,58,65,74,88,98.5,108,135,147.5,156.5,172]))+'''];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 16], question: [16, 23], light: [23, 38.5], gulp: [38.5, 57.5], words: [57.5, 73], ways: [73, 87], print: [87, 97.5], water: [97.5, 107], power: [107, 115],
  road: [115, 131], sil1: [131, 134], cost: [134, 167.5], sil2: [167.5, 170.5], answer: [170.5, END], end: [END, 194],
};
// The answer comes out one word at a time: a word every two beats from WORD0. RUN: the light runs the whole road, LEN beats, home again.
export const WORD0 = 59, WORDN = 2, RUN = 118.5, LEN = 9;
// Hit points (beats): every one has a sound
export const HIT = {
  type: .3, send: 6.4, dots: 8.2, header: 16.25,
  s1: 23.2, fiber: 24, fig2: 30, hall: 30.4, wake: 33.5,
  s2: 37.2, fig3: 39, gpu: 39.2, gulp: 41.5, read: 43, mem: 46.5, wires: 49.5, wlab: 52, words: 58, one: 60.5, haul: 66, slow: 68.5,
  s3: 71.6, fig4: 73.6, way1: 74.3, way2: 78, way3: 81.6,
  s4: 85.8, fig5: 87.6, mirrors: 88, print: 91,
  s5: 96, fig6: 98, chipw: 98.5, pipe: 100, away: 102,
  s6: 106, fig7: 107.4, jag: 108, box: 110, flat: 111,
  s7: 113.6, names: 118.5, settle: 129.5,
  fig8: 135, big: 141, tv: 148, drops: 151.5, many: 158, count: 161,
  home: 170.5, answer: 172, reply: 177.6, stamp: 178.6,
};
'''
def story(lang):
    zh=lang=='zh'
    s='// '+('不止一颗芯 (AI-10, tenth and last sheet of 另一颗芯, 1080×1920)' if zh else 'Not Just One Chip: the English cut of 不止一颗芯 (AI-10, 1080×1920; same beat grid, score and foley)')+'. The timeline, the single source of truth. 108 BPM, 4/4; everything in beats.\n'+TL
    if zh: s+='''// ——— texts on the sheet ———
export const HEADER = ['回答你一句话，', '要用几颗芯？'];
export const ANSWER = ['不是一颗，', '是一整条路。'];
export const STAMP = '送达';
export const FIXED_NOTES = ['路线是示意：各家机房用的芯片和顺序并不一样。', '0.24 瓦时是谷歌 Gemini 文字提问的中位数，2025 年 5 月，不含训练、外部网络和手机。'];
export const ASK = '明天下雨吗？', WORDS = ['会下', '雨，', '记得', '带', '伞。'];
export const LABELS = {
  fiber: '光纤', fig2: 'FIG. 2 · 机房', wait: '等着干活',
  fig3: 'FIG. 3 · 算一句话', gpu: 'GPU', read: '一口气读完', mem: '内存', wlab: '每座两千多根线', one: '一个字一个字写', slow: '慢在搬',
  fig4: 'FIG. 4 · 三条别的路', way1: '摊进芯片', way2: '不切晶圆', way3: '电流来算',
  fig5: 'FIG. 5 · 印芯片', mir: '镜子', waf: '晶圆',
  fig6: 'FIG. 6 · 带走热', hot: '发烫', cool: '散热',
  fig7: 'FIG. 7 · 抹平电', jag: '一齐用电', flat: '抹平了',
  fig8: 'FIG. 8 · 一次提问', big: '0.24 瓦时', tv: '不到 9 秒电视', drops: '约 5 滴水', many: '每天 25 亿次', who: 'ChatGPT，2025 年',
};
// the names on the road, one for each earlier sheet
export const NAMES = ['光', '机房', '内存', '新路', '镜子', '水', '电'];
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '每座 HBM4 内存 2048 根数据线', src: 'JEDEC', b: 54 },
  { k: 2, text: '一次文字提问 0.24 瓦时，中位数', src: '谷歌 2025.8', b: 143 },
  { k: 3, text: '不到 9 秒电视，约 5 滴水', src: '谷歌 2025.8', b: 153 },
  { k: 4, text: 'ChatGPT 每天约 25 亿次提问', src: 'OpenAI 2025.7', b: 160 },
  { k: 5, text: '其余各站，见前九集的依据', src: 'AI-01 至 09', b: 163 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-10', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '10', refs: '参考' };
export const TITLE = '不止一颗芯';
export const REFS = ['接 AI-09《不用镜头的相机》', '另一颗芯 · 全十集 · 完', '谷歌 · OpenAI · JEDEC', '画面声音原创，未用视频素材'];
'''+'export function allText'+rd(N+'/story.js').split('export function allText')[1].replace('...FIXED_NOTES,','...FIXED_NOTES, ASK, ...WORDS, ...NAMES,')
    else: s+='''// ——— texts on the sheet (English cut) ———
export const HEADER = ['One short answer.', 'How many chips?'];
export const ANSWER = ['Not one chip.', 'A whole road.'];
export const STAMP = ['ANSWER', 'DELIVERED'];
export const FIXED_NOTES = ['The route is a sketch: every data center uses its own chips, in its own order.', '0.24 Wh is the median Gemini text prompt, May 2025. It leaves out training, outside networks and the phone.'];
export const ASK = 'Rain tomorrow?', WORDS = ['Yes.', 'Take', 'an', 'umbrella', '!'];
export const LABELS = {
  fiber: 'optical fiber', fig2: 'FIG. 2 · THE DATA CENTER', wait: 'waiting',
  fig3: 'FIG. 3 · ONE ANSWER', gpu: 'GPU', read: 'read in one go', mem: 'memory', wlab: '2,000+ wires each', one: 'one word at a time', slow: 'slow part: the moving',
  fig4: 'FIG. 4 · THREE OTHER WAYS', way1: 'spread out', way2: 'left uncut', way3: 'done by current',
  fig5: 'FIG. 5 · PRINTING IT', mir: 'mirrors', waf: 'wafer',
  fig6: 'FIG. 6 · HEAT OUT', hot: 'hot', cool: 'cooled',
  fig7: 'FIG. 7 · POWER, SMOOTHED', jag: 'all in step', flat: 'smooth',
  fig8: 'FIG. 8 · ONE QUESTION', big: '0.24 Wh', tv: 'under 9 s of TV', drops: 'about 5 drops', many: '2.5 billion a day', who: 'ChatGPT, 2025',
};
// the names on the road, one for each earlier sheet
export const NAMES = ['light', 'chips', 'memory', 'new ways', 'mirrors', 'water', 'power'];
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: '2,048 data wires per HBM4 stack', src: 'JEDEC', b: 54 },
  { k: 2, text: 'median text prompt: 0.24 Wh', src: 'Google 2025.8', b: 143 },
  { k: 3, text: 'under 9 s of TV, about 5 drops of water', src: 'Google 2025.8', b: 153 },
  { k: 4, text: 'about 2.5 billion ChatGPT prompts a day', src: 'OpenAI 2025.7', b: 160 },
  { k: 5, text: 'other stations: see the first nine sheets', src: 'AI-01 to 09', b: 163 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-10', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '10', refs: 'REFERENCES' };
export const TITLE = 'Not Just One Chip';
export const REFS = ['follows AI-09 "A Camera, No Lens"', 'The Other Chip · ten sheets · complete', 'Google · OpenAI · JEDEC', 'picture and sound all original'];
'''+'export function allText'+rd(N+'-en/story.js').split('export function allText')[1].replace('...FIXED_NOTES,','...FIXED_NOTES, ASK, ...WORDS, ...NAMES,')
    return s
wr(Z+'/story.js',story('zh')); wr(E+'/story.js',story('en'))
for D,src in((Z,N),(E,N+'-en')):
    f=rd(src+'/film.js')
    f=f.replace(f[:f.index('import { W')], '// '+('不止一颗芯 (AI-10)' if D==Z else 'Not Just One Chip (AI-10, English cut)')+' on one portrait sheet (1080×1920). One camera move from the first beat to the end card: it follows one question along the road.\n')
    f=f.replace("import { drawFig1, drawFig2, drawFig3, drawFig4, drawFig5, drawFig6 } from './euv.js';","import { drawRoad, drawPhone, drawHall, drawCompute, drawWays, drawPrint, drawWater, drawPower, drawCost, drawNames } from './journey.js';").replace('STAMP, MIRRORS, RUN, DROP }','STAMP, WORD0, WORDN, WORDS, RUN, LEN }')
    a=f.index('const CAMS = ['); b=f.index('function camAt'); 
    f=f[:a]+'''const CAMS = [
  [0, trk([[0, [840, 1800, 1.45]], [6.6, [840, 1800, 1.38]], [8.2, [840, 1790, 1.2]], [15.5, [840, 1780, 1.16]], [17, [830, 1230, .8]], [22.6, [830, 1234, .805]],      // the phone; the question
    [25, [860, 2240, 1.0]], [28, [860, 2320, 1.0]], [30.6, [880, 2880, .92]], [37.2, [880, 2890, .92]],                                              // down the fiber, into the hall
    [39.4, [2280, 2380, .88]], [71.5, [2280, 2390, .89]], [74, [880, 4080, .9]], [85.8, [880, 4084, .9]], [88, [2280, 3440, .9]], [96, [2280, 3444, .9]],    // reading and writing; three other ways; printing
    [98.4, [880, 4980, .95]], [114, [880, 4990, .95]], [118, [1500, 2800, .345]], [134, [1500, 2800, .352]],                                          // water, power; then the whole sheet
    [136, [2270, 4210, .92]], [167, [2270, 4214, .925]], [170.5, [840, 1800, 1.3]], [172, [840, 1700, 1.1]], [174, [830, 1300, .8]], [END, [830, 1304, .805]]])],   // what one question costs; home
  [END, trk([[END, [2250, 4880, .88]], [194, [2250, 4884, .9]]])],                                                           // end card
];
'''+f[b:]
    a=f.index("  ev(tb(HIT.beam), 'beam'"); b=f.index("  ev(tb(END + .3), 'letter'")
    f=f[:a]+'''  for (let k = 0; k < 6; k++) ev(tb(HIT.type + .3 + k * .45), 'tick', { v: .8, pan: -.1 + .04 * k }); ev(tb(HIT.send), 'pop', { v: .6 }); ev(tb(HIT.dots), 'dot', { v: .5 }); ev(tb(HIT.dots + .5), 'dot', { v: .4 }); ev(tb(HIT.dots + 1), 'dot', { v: .4 });
  ev(tb(HIT.header), 'letter', { d: d('L3') * .4, v: .3, pan: -.2 }); ev(tb(HIT.header) + d('L3') * .4 + .1, 'pen', { d: .5, v: .5 });
  for (const s of ['s1', 's2', 's3', 's4', 's5', 's6', 's7']) { ev(tb(HIT[s]), 'pen', { d: T(1.8), v: .3 }); if (s !== 's1') ev(tb(HIT[s] + .5), 'whoosh', { v: .35 }); }
  ev(tb(HIT.fiber), 'beam', { d: T(6), v: .5 }); ev(tb(HIT.fig2), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.hall), 'pen', { d: .9, v: .25 }); for (let k = 0; k < 6; k++) ev(tb(HIT.wake + k * .5), 'click', { v: .5, pan: -.5 + .2 * k });
  ev(tb(HIT.fig3), 'letter', { d: .4, v: .2 }); ev(tb(HIT.gpu), 'pen', { d: .8, v: .25 }); ev(tb(HIT.gulp), 'slide', { d: .5, v: .5 }); ev(tb(HIT.gulp + 1.6), 'thunk', { v: .4 }); ev(tb(HIT.read), 'letter', { d: .4, v: .08 });
  for (let k = 0; k < 6; k++) ev(tb(HIT.mem + k * .35), 'floor', { v: .4, k }); ev(tb(HIT.wires), 'flow', { d: T(8), v: .4 }); ev(tb(HIT.wlab), 'letter', { d: .5, v: .08 });
  WORDS.forEach((w, k) => { ev(tb(WORD0 + k * WORDN), 'ball', { v: .35, k: 3 + k, pan: -.5 }); ev(tb(WORD0 + k * WORDN + 1.4), 'clack', { v: .55, pan: -.4 + .2 * k }); }); ev(tb(HIT.one), 'letter', { d: .5, v: .08 }); ev(tb(HIT.haul), 'slide', { d: .8, v: .4 }); ev(tb(HIT.slow), 'letter', { d: .5, v: .08 });
  ev(tb(HIT.fig4), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.way1), 'hatch', { d: T(2), v: .35, pan: -.4 }); ev(tb(HIT.way2), 'compass', { d: T(1.6), v: .4 }); ev(tb(HIT.way3), 'pen', { d: T(1.6), v: .35, pan: .4 }); [0, 1, 2].forEach(k => ev(tb(HIT['way' + (k + 1)] + 1.2), 'letter', { d: .4, v: .08 }));
  ev(tb(HIT.fig5), 'letter', { d: .4, v: .2 }); for (let k = 0; k < 5; k++) { ev(tb(HIT.mirrors + k * .35), 'click', { v: .5, pan: -.4 + .2 * k }); ev(tb(HIT.print + k * .5), 'ping', { v: .6 * Math.pow(.86, k), k: k * 2, pan: -.4 + .2 * k }); } ev(tb(HIT.print + 2.8), 'clack', { v: .4 });
  ev(tb(HIT.fig6), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.chipw), 'pen', { d: .6, v: .25 }); ev(tb(HIT.pipe), 'water', { d: T(7), v: .7 }); ev(tb(HIT.away), 'letter', { d: .3, v: .08 });
  ev(tb(HIT.fig7), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.jag), 'pentrace', { d: T(2.4), v: .6 }); ev(tb(HIT.box), 'switch', { v: .5 }); ev(tb(HIT.flat), 'pentrace', { d: T(2.4), v: .3 });
  ev(tb(116), 'rise', { d: T(2.5), v: .5 }); ev(tb(RUN), 'burst', { v: .5 }); for (let k = 0; k < 7; k++) ev(tb(RUN + .5 + k * LEN / 7), 'ping', { v: .8, k: k + 2, pan: -.5 + .16 * k }); ev(tb(RUN), 'lightsup', { d: T(LEN), v: .5 });
  ev(tb(HIT.fig8), 'letter', { d: .4, v: .2 }); ev(tb(HIT.big), 'letter', { d: .8, v: .4 }); ev(tb(HIT.tv), 'pen', { d: .7, v: .25 }); for (let k = 0; k < 5; k++) ev(tb(HIT.drops + k * .5), 'waterdrop', { v: .5, pan: .2 + .1 * k }); ev(tb(HIT.many), 'letter', { d: .6, v: .2 }); ev(tb(HIT.count), 'murmur', { d: T(6), v: .35 });
  ev(tb(167.2), 'whoosh', { v: .4 }); ev(tb(HIT.answer), 'letter', { d: d('L17') * .9, v: .08, pan: -.3 }); ev(tb(HIT.reply), 'pop', { v: .7 }); ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
'''+f[b:]
    f=r(f,'{ x: 2270, y: 2330, z: .88 }','{ x: 1500, y: 3080, z: .345 }').replace('DURS.L18','DURS.L17')
    a=f.index("  const real = u('real'"); b=f.index('  // the seal')
    f=f[:a]+'''  const real = post ? 1 : sb(t, RUN - .6, RUN + .3) * (1 - sb(t, HIT.settle, HIT.settle + 1.4)), run = post ? 1 : clamp((b - RUN) / LEN);
  drawRoad({ t, segs: ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].map(k => post ? 1 : u(k, 2.2)), fiber: u('fiber', 1.5), real, run });
  drawPhone({ t, b, type: u('type', 3.2), send: u('send', .8), dots: b >= HIT.dots ? 1 : 0, reply: u('reply', .5) });
  drawHall({ t, b, title: u('fig2', .7), hall: u('hall', 1.6), wake: u('wake', 3) });
  drawCompute({ t, b, title: u('fig3', .7), gpu: u('gpu', 1.4), gulp: u('gulp', 1.6), read: u('read', .8), mem: u('mem', 2.4), wires: u('wires', 2), wlab: u('wlab'), one: u('one'), haul: u('haul', 1.5), slow: u('slow') });
  drawWays({ t, title: u('fig4', .7), way1: u('way1', 2.4), way2: u('way2', 2.4), way3: u('way3', 2.4) });
  drawPrint({ t, b, title: u('fig5', .7), mirrors: u('mirrors', 2), print: u('print', 2.6) });
  drawWater({ t, title: u('fig6', .7), chip: u('chipw', 1), pipe: u('pipe', 1.6), away: u('away', .8) });
  drawPower({ t, title: u('fig7', .7), jag: u('jag', 2), box: u('box', .8), flat: u('flat', 1.8) });
  drawCost({ t, b, title: u('fig8', .7), big: u('big', 1.4), tv: u('tv', 1.2), drops: u('drops', 2.6), many: u('many', 1.2), count: u('count', 2) });
  drawNames({ b, u: post ? 0 : sb(t, HIT.names, HIT.names + LEN), out: sb(t, 132.6, 133.6) });
'''+f[b:]
    f=r(f,'const u = (k, d = 1) => sb(t, HIT[k], HIT[k] + d), post','const post').replace('const post = opt.poster, b = t / BEAT;',"const post = opt.poster, b = t / BEAT, u = (k, d = 1) => post && T(HIT[k]) < T(134) ? 1 : sb(t, HIT[k], HIT[k] + d);")
    f=re.sub(r"dim: Math\.max\(.*?\), fade:","dim: real * .42, fade:",f)
    wr(D+'/film.js',f)
    m=rd(D+'/mix.py'); m=m.replace("st = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19][int(k) % 12]; f0 = 466.16","st = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][int(k) % 12]; f0 = 587.33"); m=m.replace('不用镜头的相机','不止一颗芯').replace('A Camera, No Lens','Not Just One Chip').replace('AI-09 ','AI-10 '); wr(D+'/mix.py',m)
    for fn in('build.sh','index.html','main.js'):
        s=rd(D+'/'+fn); s=s.replace('不用镜头的相机','不止一颗芯').replace('A Camera, No Lens','Not Just One Chip').replace('09-buyong-jingtou','10-buzhi-yike-xin').replace('buyong-jingtou','buzhi-yike-xin').replace('AI-09','AI-10'); wr(D+'/'+fn,s)

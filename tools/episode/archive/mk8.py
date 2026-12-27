import os,re
Z,E=os.environ['Z'],os.environ['E']
starts=dict(L1=1,L2=10,L3=17,L4=23.5,L5=31,L6=39.25,L7=47.5,L8=73.5,L9=84.5,L10=93.25,L11=102,L12=112,L13=117.25,L14=128.5,L15=139.5,L16=150.25,L17=158.25,L18=165,L19=172.75,L20=185)
vo='\n'.join("  { id: '%s', b: %s, box: %s },"%(k,v,'null' if k in('L3','L20') else '[60, 210]') for k,v in starts.items())
core='''export const BPM = 120, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 197, DUR = T(209);                 // the end card starts at END
// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). L3 is lettered as the header, L20 as the answer.
export const VO = [
'''+vo+'''
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 16.5], question: [16.5, 22.5], step: [22.5, 55], alive: [55, 72.5], city: [72.5, 84], grid: [84, 111.5], off: [111.5, 135],
  sil1: [135, 138.5], fix: [138.5, 180], sil2: [180, 184], answer: [184, END], end: [END, 209],
};
// The load of a training run (0–1): up on every fourth beat, down 2.6 beats later. Everything that shakes in the film shakes with this.
export const PULSE = 4;
export const load = b => { const p = ((b % PULSE) + PULSE) % PULSE, s = (x, a, c) => { const q = Math.max(0, Math.min(1, (x - a) / (c - a))); return q * q * (3 - 2 * q); }; return .16 + .84 * s(p, 0, .3) * (1 - s(p, 2.6, 2.95)) + .02 * Math.sin(b * 23) * Math.sin(b * 7.1); };
// Hit points (beats): every one has a sound
export const HIT = {
  label: 5, header: 16.75, fig2: 22.75, chips: 23, compute: 32, compare: 35, curve: 40, swing: 50,
  real: 56, settle: 69.5, fig3: 72.75, city: 73, flat: 78, fig4: 84.25, gen: 84.75, eq: 88.5, push: 94, pend: 101.5,
  fig5: 111.75, sites: 112, cut: 121, minus: 128.75,
  fig6: 138.75, raw: 139, burn: 142, burnLab: 143, psu: 150, cap: 153, capOn: 158, peak: 165.5, batt: 172.5,
  calm: 185, answer: 185, stamp: 191,
};
'''
srcz='''// ——— texts on the sheet ———
export const HEADER = ['电够用，', '还怕什么？'];
export const ANSWER = ['怕的不是多，', '是一齐抖。'];
export const STAMP = '稳住';
export const FIXED_NOTES = ['用电曲线是示意：起落的快慢和深浅随模型、机房而变。', 'FIG. 2 的一格代表一批芯片；FIG. 4 的发电机和秋千只表示道理。'];
export const LABELS = {
  load: '用电', chips: '几万颗 AI 芯片',
  fig2: 'FIG. 2 · 齐步走', compute: '一起算', compare: '对答案', swing: '几十兆瓦',
  fig3: 'FIG. 3 · 一座城', city: '各开各的，加起来是平的',
  fig4: 'FIG. 4 · 现发现用', gen: '发电', use: '用电', eq: '每一刻都得相等', pend: '推在点子上，越晃越大',
  fig5: 'FIG. 5 · 2024 年 7 月，弗吉尼亚', minus: '−1500 兆瓦', cause: '线路故障，机房自己切到备用电源',
  fig6: 'FIG. 6 · 把它抹平', burn: '空算', peak: '高峰矮三成', grid: '电网', batt: '电池', psu: '电源', cap: '电容', chip: '芯片',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '训练时瞬间起落几十兆瓦', src: 'Llama 3 论文 2024', b: 51 },
  { k: 2, text: '起落多在每秒 0.2 到 3 次', src: '微软等 2025.8', b: 53 },
  { k: 3, text: '同时少了约 1500 兆瓦', src: '北美电力可靠性公司 2025.1', b: 129 },
  { k: 4, text: '电容占一半体积，高峰降三成', src: '英伟达 2025.7', b: 166 },
  { k: 5, text: '机房电池 2030 年或达 20 到 25 GW', src: '国际能源署', b: 174 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-08', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '8', refs: '参考' };
export const TITLE = '不抖的电';
export const REFS = ['接 AI-07《不冰的水》', '参考 · Quntao Zhou · 大刘科普 · 硅谷101', '微软 · 英伟达 · 国际能源署', '画面声音原创，未用视频素材'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, "说明注事实出处另一颗芯0123456789FIGABHLPUWSEDMNRVymXIA°C-–−.,·：:%×÷≥≈±+=/（）()《》“”\\"'²…→", ...lines.map(l => l.text)].join('');
}
'''
srce='''// ——— texts on the sheet (English cut) ———
export const HEADER = ['Enough power.', "So what's wrong?"];
export const ANSWER = ["It's not how much.", "It's all at once."];
export const STAMP = ['HOLD', 'STEADY'];
export const FIXED_NOTES = ['The load curve is schematic: its speed and depth change with the model and the site.', 'In FIG. 2 one square stands for a batch of chips. The generator and the swing in FIG. 4 only show the principle.'];
export const LABELS = {
  load: 'power', chips: "tens of thousands of AI chips",
  fig2: 'FIG. 2 · IN STEP', compute: 'compute', compare: 'compare', swing: 'tens of MW',
  fig3: 'FIG. 3 · A CITY', city: 'each on its own, the sum is flat',
  fig4: 'FIG. 4 · MADE AS YOU USE IT', gen: 'made', use: 'used', eq: 'equal at every moment', pend: 'push in rhythm and it grows',
  fig5: 'FIG. 5 · VIRGINIA, JULY 2024', minus: '-1,500 MW', cause: 'a line fault: the sites went to backup power',
  fig6: 'FIG. 6 · SMOOTHING IT', burn: 'fake math', peak: 'peak down 30%', grid: 'grid', batt: 'batteries', psu: 'supply', cap: 'capacitor', chip: 'chips',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: 'instant swings of tens of MW in training', src: 'Llama 3 paper 2024', b: 51 },
  { k: 2, text: 'mostly 0.2 to 3 swings a second', src: 'Microsoft et al. 2025.8', b: 53 },
  { k: 3, text: 'about 1,500 MW lost at once', src: 'NERC 2025.1', b: 129 },
  { k: 4, text: 'capacitors: half the volume, peak down 30%', src: 'Nvidia 2025.7', b: 166 },
  { k: 5, text: '20-25 GW of site batteries by 2030', src: 'IEA', b: 174 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-08', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '8', refs: 'REFERENCES' };
export const TITLE = "Don't Shake the Grid";
export const REFS = ['follows AI-07 "Hot Water, Cool Chips"', 'after videos by Q. Zhou · Daliu · Silicon Valley 101', 'Microsoft · Nvidia · IEA', 'picture and sound all original'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789#.', ...lines.map(l => l.text)].join('');
}
'''
open(Z+'/story.js','w').write('// 不抖的电 (AI-08, eighth sheet of 另一颗芯, 1080×1920): the timeline, the single source of truth. 120 BPM, 4/4; everything in beats.\n'+core+srcz)
open(E+'/story.js','w').write("// Don't Shake the Grid: the English cut of 不抖的电 (AI-08, 1080×1920; same beat grid, score and foley). 120 BPM, 4/4; everything in beats.\n"+core+srce)
cams='''const CAMS = [
  [0, trk([[0, [900, 1790, 1.5]], [8.5, [890, 1790, 1.42]], [11.5, [830, 1760, .95]], [16.5, [830, 1762, .96]]])],                // 1 the pen; pull out: the recorder
  [16.5, trk([[16.5, [830, 1230, .8]], [22.5, [832, 1236, .81]]])],                                                             // 2 the question
  [22.5, trk([[22.5, [880, 2850, 1.0]], [30, [880, 2856, 1.0]], [38, [880, 2990, .92]], [54.5, [880, 2992, .92]], [58, [880, 2880, 1.5]], [64, [860, 2890, 1.42]], [69, [880, 2990, .9]], [72.5, [880, 2992, .9]]])],   // 3 the chips in step; into the light
  [72.5, trk([[72.5, [880, 4190, .92]], [84, [880, 4194, .93]]])],                                                             // 4 a city
  [84, trk([[84, [2250, 2330, .9]], [100, [2250, 2334, .9]], [102.5, [2250, 2520, .9]], [111.5, [2250, 2524, .91]]])],          // 5 the generator; the swing
  [111.5, trk([[111.5, [2270, 3520, .88]], [135, [2270, 3526, .89]], [138.5, [2270, 3526, .89]]])],                              // 6 sixty sites
  [138.5, trk([[138.5, [2270, 4170, .88]], [180, [2270, 4176, .89]]])],                                                        // 7 smoothing it
  [180, trk([[180, [900, 1790, 1.4]], [183.5, [900, 1790, 1.38]], [187, [830, 1230, .8]], [END, [832, 1230, .805]]])],           // 8 the pen again: this time it goes flat
  [END, trk([[END, [2250, 4880, .88]], [209, [2250, 4884, .9]]])],                                                            // 9 end card
];
'''
ev='''export function buildEV() {
  EV.length = 0; const tb = T, d = id => DURS[id] || 2;
  // every pulse of the load is one low thump and a surge of hum: hook, FIG. 2, the light
  const beat = (a, z, v) => { for (let b = Math.ceil(a / 4) * 4; b < z; b += 4) { ev(tb(b), 'surge', { d: T(2.9), v }); ev(tb(b), 'floor', { v: v * .9, k: -5 }); } };
  ev(0, 'pentrace', { d: T(16.2), v: .5 }); beat(0, 16, .7); ev(tb(HIT.label), 'letter', { d: .5, v: .1, pan: -.3 });
  ev(tb(HIT.header), 'letter', { d: d('L3') * .7, v: .3, pan: -.2 }); ev(tb(HIT.header) + d('L3') * .7 + .1, 'pen', { d: .5, v: .5 });
  ev(tb(HIT.fig2), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.chips), 'hatch', { d: T(3), v: .25 }); beat(24, 54, .4); ev(tb(HIT.compute), 'letter', { d: .3, v: .08 }); ev(tb(HIT.compare), 'letter', { d: .3, v: .08 }); ev(tb(HIT.curve), 'pentrace', { d: T(14), v: .25 }); ev(tb(HIT.swing), 'letter', { d: .4, v: .08, pan: .3 });
  ev(tb(HIT.real - 1), 'whoosh', { v: .5 }); beat(56, 70, 1); ev(tb(HIT.settle), 'powerdown', { d: 1.2, v: .5 });
  ev(tb(HIT.fig3), 'letter', { d: .4, v: .2, pan: -.3 }); for (let k = 0; k < 40; k++) ev(tb(HIT.city + k * .27), 'click', { v: .25 + .15 * ((k * 7) % 5) / 5, pan: -.6 + 1.2 * ((k * 37) % 17) / 17 }); ev(tb(HIT.flat), 'letter', { d: .7, v: .08 });
  ev(tb(HIT.fig4), 'letter', { d: .4, v: .2 }); ev(tb(HIT.gen), 'pen', { d: .8, v: .25 }); ev(tb(HIT.gen), 'hum', { d: T(26), v: .4 }); ev(tb(HIT.eq), 'letter', { d: .6, v: .08 }); beat(94, 101, .4);
  ev(tb(HIT.pend), 'pen', { d: .5, v: .25 }); for (let b = 102; b < 111; b += 2) ev(tb(b), 'whoosh', { v: .12 + .035 * (b - 102), pan: ((b / 2) % 2) ? .5 : -.5 });
  ev(tb(HIT.fig5), 'letter', { d: .6, v: .2 }); ev(tb(HIT.sites), 'hum', { d: T(HIT.cut - HIT.sites), v: .5 }); for (let k = 0; k < 14; k++) ev(tb(HIT.cut + k * .06), 'switch', { v: .7 - .03 * k, pan: -.6 + .09 * k }); ev(tb(HIT.cut + .2), 'powerdown', { d: 1.6, v: .9 }); ev(tb(HIT.minus), 'letter', { d: .6, v: .1 });
  ev(tb(HIT.fig6), 'letter', { d: .4, v: .2 }); ev(tb(HIT.raw), 'pentrace', { d: T(40), v: .2 }); beat(140, 180, .28); ev(tb(HIT.burn), 'hatch', { d: T(2.5), v: .25 }); ev(tb(HIT.burn), 'heat', { d: T(7), v: .4 }); ev(tb(HIT.psu), 'pen', { d: .8, v: .25 }); ev(tb(HIT.cap), 'clack', { v: .5 });
  for (let b = 158.8; b < 180; b += 4) ev(tb(b), 'pour', { d: T(1.1), v: .3 }); ev(tb(HIT.peak), 'letter', { d: .5, v: .08 }); for (let k = 0; k < 4; k++) ev(tb(HIT.batt + k * .4), 'thunk', { v: .5 });
  ev(tb(180), 'pentrace', { d: T(5), v: .5 }); ev(tb(180), 'floor', { v: .5, k: -5 }); ev(tb(HIT.calm), 'pentrace', { d: T(END - HIT.calm), v: .25 }); ev(tb(HIT.answer), 'letter', { d: d('L20') * .9, v: .08, pan: -.3 }); ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0] - SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

'''
figs='''  const u = (k, d = 1) => sb(t, HIT[k], HIT[k] + d), post = opt.poster, b = t / BEAT;
  const real = u('real', 1) * (post ? 1 : 1 - sb(t, HIT.settle, HIT.settle + 2));
  drawFig1({ t, b, label: u('label'), calm: HIT.calm });
  drawFig2({ t, b, title: post ? 0 : u('fig2', .7), chips: u('chips', 4), compute: u('compute', .6), compare: u('compare', .6), curve: u('curve', 1.2), swing: post ? 0 : u('swing'), real });
  drawFig3({ t, b, title: post ? 0 : u('fig3', .7), city: u('city', 2.5), flat: u('flat') });
  drawFig4({ t, b, title: u('fig4', .7), gen: u('gen', 1.6), eq: u('eq'), push: u('push', 1), pend: u('pend', 1), pend0: HIT.pend });
  drawFig5({ t, b, title: u('fig5', 1), sites: u('sites', 2), cut: HIT.cut, minus: u('minus'), cause: u('minus', 3.5) });
  drawFig6({ t, b, title: u('fig6', .7), raw: u('raw', 1.2), burn: u('burn', 1.5) * (1 - u('psu', .8)), burnLab: u('burnLab', .8), psu: u('psu', 1.6), cap: u('cap', .8), capOn: u('capOn', 1.5), peak: u('peak'), batt: u('batt', 1.8) });
'''
def r(s,a,b): assert a in s,a; return s.replace(a,b)
for D in (Z,E):
    s=open(D+'/film.js').read()
    s=s.replace('// 不冰的水 (AI-07)','// 不抖的电 (AI-08)').replace('96 BPM grid','120 BPM grid')
    s=re.sub(r"import \{ drawFig1.*?'./heat.js';","import { drawFig1, drawFig2, drawFig3, drawFig4, drawFig5, drawFig6 } from './power.js';",s); s=r(s,"STAMP } from './story.js'","STAMP, load } from './story.js'")
    i=s.index('const CAMS = ['); j=s.index('function camAt'); s=s[:i]+cams+s[j:]
    i=s.index('export function buildEV()'); j=s.index('// ——— the film ———'); s=s[:i]+ev+s[j:]
    s=r(s,"{ x: 2270, y: 3600, z: .9 }","{ x: 880, y: 2900, z: .92 }")
    s=re.sub(r"\(DURS.L3 \|\| 2\) \* \.\d+","(DURS.L3 || 2) * .6",s); s=r(s,"DURS.L19 || 2.5) * .75","DURS.L20 || 2) * .9")
    i=s.index("  const u = (k, d = 1)"); j=s.index("  // the seal\n"); s=s[:i]+figs+s[j:]
    i=s.index("seed: 37"); j=s.index("fade: clamp"); s=s[:i]+"seed: 41, wetBlur: 1, dim: Math.max(real * .5 * (1 - load(b)), .25 * sb(t, 135, 136.5) * (1 - sb(t, 138.4, 138.5))), "+s[j:]
    open(D+'/film.js','w').write(s)
    for root,_,fs in os.walk(D):
        if '.fontvenv' in root or '/voice' in root: continue
        for f in fs:
            if f.endswith(('.js','.sh','.html','.py','.mjs')) and f not in('story.js','film.js','score.py','power.js'):
                p=os.path.join(root,f); x=open(p).read(); o=x
                for a,c in (('不冰的水','不抖的电'),('Hot Water, Cool Chips',"Don't Shake the Grid"),('bubing-de-shui','budou-de-dian'),('AI-07','AI-08'),('56.9','30')): x=x.replace(a,c)
                if x!=o: open(p,'w').write(x)
    p=D+'/mix.py'; m=open(p).read()
    m=m.replace('# ——— AI-08: water and heat ———','# ——— from AI-07 ———')
    if 'def surge' not in m:
        m=r(m,"G = {'pen'",'''# ——— AI-08: a load that shakes ———
def surge(d, v=1.0):
    """tens of thousands of chips drawing power at once: a transformer hum that jumps up, holds, and lets go"""
    q = tt(d + .25); a = np.minimum(1, q / .09) * np.where(q < d, 1, np.maximum(0, 1 - (q - d) / .25))
    x = sum(np.sin(2 * np.pi * 100 * k * q + k) * w for k, w in ((1, 1), (2, .55), (3, .3), (4, .2), (6, .12), (8, .06))) + bp(nz(d + .25), 300, 1400) * .25
    return norm(x * a) * .3 * v
def pentrace(d, v=1.0):
    """a recorder: the motor, and the pen dragging over moving paper"""
    q = tt(d); x = bp(nz(d), 2500, 7000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * .5 * q)) ** 3) * .5 + np.sin(2 * np.pi * 12 * q) ** 8 * bp(nz(d), 700, 1600) * .4
    return norm(x * np.minimum(1, q / .1) * np.minimum(1, (d - q) / .15)) * .22 * v
G = {'pen\'''')
        m=r(m,"    elif ty == 'heat'","    elif ty == 'surge': add(FX, surge(d, v), t, .55)\n    elif ty == 'pentrace': add(FX, pentrace(d, v), t, .5, .1)\n    elif ty == 'heat'")
        m=m.replace('water, kettles, balls of heat on the steps, a chiller)','a pen recorder, surges of power, a generator, switches)')
    open(p,'w').write(m)
    for f in ('heat.js',):
        if os.path.exists(D+'/'+f): os.remove(D+'/'+f)

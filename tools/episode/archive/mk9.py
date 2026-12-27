import os,re
Z,E=os.environ['Z'],os.environ['E']; assert '09-' in Z
starts=dict(L1=1.5,L2=8,L3=15.5,L4=22.75,L5=30,L6=36.75,L7=47,L8=55,L9=61,L10=72,L11=77,L12=102.75,L13=108.75,L14=117,L15=127.5,L16=139,L17=148,L18=159)
vo='\n'.join("  { id: '%s', b: %s, box: %s },"%(k,v,'null' if k in('L3','L18') else '[60, 210]') for k,v in starts.items())
core='''export const BPM = 100, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 170, DUR = T(180);                 // the end card starts at END
// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). L3 is lettered as the header, L18 as the answer.
export const VO = [
'''+vo+'''
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 15], question: [15, 22], camera: [22, 54.5], mirrors: [54.5, 85], alive: [85, 99], sil1: [99, 102],
  lamp: [102, 127], flat: [127, 138.5], next: [138.5, 155], sil2: [155, 158], answer: [158, END], end: [END, 180],
};
// The bounces: eleven mirrors, one per beat in the light passage; what is left after k of them
export const MIRRORS = 11, KEEP = .667, RUN = 85.5;
// The lamp: one drop every two beats (slowed down some tens of thousands of times)
export const DROP = 2;
// Hit points (beats): every one has a sound
export const HIT = {
  beam: .4, glass: 4.6, away: 7.2, air: 10, header: 15.25,
  fig2: 22.25, mask: 22.75, lens: 25, print: 26.5, wave1: 38, wave2: 42.5, block: 49,
  fig3: 54.75, room: 55, pump: 56.5, mirrors: 61, path: 65, loss: 72.5, left: 80,
  real: 85, settle: 97.5,
  fig4: 102.25, nozzle: 103, drops: 108, rate: 111.5, laser: 116, lab1: 119, lab2: 122.5,
  fig5: 127.25, ground: 127.75, zoom: 132, bump: 134.5,
  fig6: 138.75, old: 139, fine: 141.5, one: 148.5,
  over: 158.25, answer: 159, stamp: 164.5,
};
'''
srcz='''// ——— texts on the sheet ———
export const HEADER = ['光穿不过玻璃，', '怎么印芯片？'];
export const ANSWER = ['穿不过去，', '就弹过去。'];
export const STAMP = '印上';
export const FIXED_NOTES = ['镜子画成 11 面，每面留下约三分之二；不同机型的面数不一样。', '锡滴的画面放慢了几万倍；两种波长按比例画。'];
export const LABELS = {
  euv: '极紫外光', glass: '玻璃', air: '空气', wafer: '晶圆',
  fig2: 'FIG. 2 · 用光印', mask: '图样', lens: '镜头', chip: '芯片', w1: '193 纳米', w2: '13.5 纳米', block: '进不去',
  fig3: 'FIG. 3 · 只有镜子', vac: '抽成真空', loss: '每弹一次，剩三分之二', left: '约 1%',
  fig4: 'FIG. 4 · 一盏灯', tin: '锡滴', rate: '每秒约 5 万颗', laser: '激光', hit1: '拍扁', hit2: '打成火球',
  fig5: 'FIG. 5 · 镜子有多平', de: '放大到德国那么大', bump: '不超过 1 毫米',
  fig6: 'FIG. 6 · 更细一代', o1: '13 纳米', o2: '8 纳米', o3: '2026 年 7 月量产', one: '只有 ASML 一家造',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '13.5 纳米光被空气和玻璃吸收', src: 'ASML · 蔡司', b: 50 },
  { k: 2, text: '每面镜子最多反射约七成', src: '蔡司', b: 74 },
  { k: 3, text: '每秒约 5 万颗锡滴，各打两下', src: 'ASML · 通快', b: 112 },
  { k: 4, text: '放大到德国，起伏 0.1 到 1 毫米', src: '蔡司 · ASML', b: 135 },
  { k: 5, text: '新一代在英特尔进入量产', src: 'ASML 2026.7', b: 142 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-09', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '9', refs: '参考' };
export const TITLE = '不用镜头的相机';
export const REFS = ['接 AI-08《不抖的电》', '参考 · 科学早班机 · 52赫兹 · 股感', 'ASML · 蔡司 · 通快', '画面声音原创，未用视频素材'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, "说明注事实出处另一颗芯0123456789FIGABHLPUWSEDMNRVymXIA°C-–−.,·：:%×÷≥≈±+=/（）()《》“”\\"'²…→", ...lines.map(l => l.text)].join('');
}
'''
srce='''// ——— texts on the sheet (English cut) ———
export const HEADER = ['Blocked by glass.', 'How can it print?'];
export const ANSWER = ["If it can't go through,", 'bounce it.'];
export const STAMP = ['CHIP', 'PRINTED'];
export const FIXED_NOTES = ['Eleven mirrors are drawn, each keeping about two thirds; the count differs between machines.', 'The tin drops are slowed down tens of thousands of times. The two wavelengths are drawn to scale.'];
export const LABELS = {
  euv: 'extreme ultraviolet', glass: 'glass', air: 'air', wafer: 'wafer',
  fig2: 'FIG. 2 · PRINTING WITH LIGHT', mask: 'pattern', lens: 'lens', chip: 'chip', w1: '193 nm', w2: '13.5 nm', block: "can't get in",
  fig3: 'FIG. 3 · ONLY MIRRORS', vac: 'pumped to vacuum', loss: 'each bounce keeps two thirds', left: 'about 1%',
  fig4: 'FIG. 4 · THE LAMP', tin: 'tin drops', rate: 'about 50,000 a second', laser: 'laser', hit1: 'flatten', hit2: 'fireball',
  fig5: 'FIG. 5 · HOW FLAT', de: 'a mirror as big as Germany', bump: '1 mm at most',
  fig6: 'FIG. 6 · FINER STILL', o1: '13 nm', o2: '8 nm', o3: 'in production, July 2026', one: 'made only by ASML',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: '13.5 nm light is absorbed by air and glass', src: 'ASML, Zeiss', b: 50 },
  { k: 2, text: 'a mirror reflects up to 70%', src: 'Zeiss', b: 74 },
  { k: 3, text: 'about 50,000 tin drops a second, hit twice', src: 'ASML, Trumpf', b: 112 },
  { k: 4, text: 'Germany-sized, bumps of 0.1 to 1 mm', src: 'Zeiss, ASML', b: 135 },
  { k: 5, text: 'High NA in volume production at Intel', src: 'ASML 2026.7', b: 142 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-09', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '9', refs: 'REFERENCES' };
export const TITLE = 'A Camera, No Lens';
export const REFS = ['follows AI-08 "Don\\'t Shake the Grid"', 'after videos by Kexue Zaobanji · 52Hz · StockFeel', 'ASML · Zeiss · Trumpf', 'picture and sound all original'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789#.', ...lines.map(l => l.text)].join('');
}
'''
open(Z+'/story.js','w').write('// 不用镜头的相机 (AI-09, ninth sheet of 另一颗芯, 1080×1920): the timeline, the single source of truth. 100 BPM, 4/4; everything in beats.\n'+core+srcz)
open(E+'/story.js','w').write("// A Camera, No Lens: the English cut of 不用镜头的相机 (AI-09, 1080×1920; same beat grid, score and foley). 100 BPM, 4/4; everything in beats.\n"+core+srce)
cams='''const CAMS = [
  [0, trk([[0, [760, 1760, 1.5]], [6.8, [770, 1760, 1.42]], [9, [830, 1770, .92]], [15, [832, 1772, .92]]])],                  // 1 the beam dies in the glass; pull out
  [15, trk([[15, [830, 1230, .8]], [22, [832, 1236, .81]]])],                                                                // 2 the question
  [22, trk([[22, [700, 2950, 1.0]], [36, [704, 2954, 1.0]], [38, [880, 2970, .92]], [54.5, [880, 2974, .92]]])],              // 3 printing with light; two wavelengths
  [54.5, trk([[54.5, [2270, 2380, .88]], [84, [2270, 2384, .88]], [86, [1900, 2440, 1.5]], [96, [2660, 2440, 1.5]], [98.5, [2270, 2384, .88]], [102, [2270, 2384, .88]]])],   // 4 mirrors; the camera follows the light
  [102, trk([[102, [2270, 3420, .9]], [116, [2270, 3424, .92]], [118, [2270, 3430, 1.05]], [127, [2270, 3432, 1.06]]])],       // 5 the lamp
  [127, trk([[127, [880, 4170, .92]], [138.5, [880, 4176, .93]]])],                                                          // 6 how flat
  [138.5, trk([[138.5, [2270, 4170, .88]], [155, [2270, 4176, .89]]])],                                                      // 7 finer still
  [155, trk([[155, [800, 1760, 1.35]], [157.5, [800, 1760, 1.33]], [160.5, [830, 1230, .8]], [END, [832, 1230, .805]]])],      // 8 the same glass: this time around it
  [END, trk([[END, [2250, 4880, .88]], [180, [2250, 4884, .9]]])],                                                          // 9 end card
];
'''
ev='''export function buildEV() {
  EV.length = 0; const tb = T, d = id => DURS[id] || 2;
  ev(tb(HIT.beam), 'beam', { d: T(HIT.away - HIT.beam), v: .8 }); ev(tb(1.6), 'fizz', { d: T(5), v: .5 }); ev(tb(HIT.glass), 'letter', { d: .4, v: .1 }); ev(tb(HIT.away), 'slide', { d: .7, v: .6 }); ev(tb(HIT.air - .6), 'beam', { d: T(5), v: .4 }); ev(tb(HIT.air), 'letter', { d: .4, v: .08 });
  ev(tb(HIT.header), 'letter', { d: d('L3') * .4, v: .3, pan: -.2 }); ev(tb(HIT.header) + d('L3') * .4 + .1, 'pen', { d: .5, v: .5 });
  ev(tb(HIT.fig2), 'letter', { d: .5, v: .2, pan: -.3 }); ev(tb(HIT.mask), 'pen', { d: .8, v: .25 }); ev(tb(HIT.lens), 'compass', { d: .8, v: .3 }); ev(tb(HIT.print), 'beam', { d: T(8), v: .3 }); ev(tb(HIT.print + 1.5), 'clack', { v: .5 });
  ev(tb(HIT.wave1), 'wave', { d: 1.2, v: .4 }); ev(tb(HIT.wave2), 'wave', { d: 1.2, v: .4 }); ev(tb(HIT.wave1 + 1), 'letter', { d: .3, v: .08 }); ev(tb(HIT.wave2 + 1), 'letter', { d: .3, v: .08 }); ev(tb(HIT.block), 'fizz', { d: T(3), v: .5, pan: -.3 }); ev(tb(HIT.block + .8), 'letter', { d: .4, v: .08 });
  ev(tb(HIT.fig3), 'letter', { d: .4, v: .2 }); ev(tb(HIT.room), 'pen', { d: .9, v: .25 }); ev(tb(HIT.pump), 'pumpdown', { d: T(4), v: .7 });
  for (let k = 0; k < MIRRORS; k++) ev(tb(HIT.mirrors + k * .3), 'click', { v: .5, pan: -.6 + .12 * k }); ev(tb(HIT.path), 'beam', { d: T(18), v: .22 }); ev(tb(HIT.loss), 'letter', { d: .5, v: .08 }); ev(tb(HIT.left), 'letter', { d: .4, v: .08, pan: .4 });
  ev(tb(HIT.real), 'whoosh', { v: .5 }); for (let k = 1; k <= MIRRORS; k++) ev(tb(RUN + k * .9), 'ping', { v: 1 * Math.pow(.86, k), k: k, pan: -.6 + 1.2 * k / MIRRORS });
  ev(tb(RUN + (MIRRORS + 1) * .9), 'thunk', { v: .3 });
  ev(tb(HIT.fig4), 'letter', { d: .4, v: .2 }); ev(tb(HIT.nozzle), 'pen', { d: .8, v: .25 }); ev(tb(HIT.rate), 'letter', { d: .5, v: .08 });
  for (let b = 108; b < 127; b += DROP) { const v = b < 116 ? .3 : .55; ev(tb(b), 'ball', { v: v * .6, k: 7, pan: -.4 }); if (b >= 116) { ev(tb(b + .6), 'snap', { v: .3 }); ev(tb(b + 1), 'burst', { v }); } }
  ev(tb(HIT.lab1), 'letter', { d: .3, v: .08 }); ev(tb(HIT.lab2), 'letter', { d: .4, v: .08 });
  ev(tb(HIT.fig5), 'letter', { d: .5, v: .2, pan: -.3 }); ev(tb(HIT.ground), 'pen', { d: 1.6, v: .3 }); ev(tb(HIT.zoom), 'compass', { d: .9, v: .3 }); ev(tb(HIT.bump), 'letter', { d: .5, v: .08 });
  ev(tb(HIT.fig6), 'letter', { d: .4, v: .2 }); ev(tb(HIT.old), 'hatch', { d: T(2), v: .3, pan: -.3 }); ev(tb(HIT.fine), 'hatch', { d: T(2.6), v: .3, pan: .3 }); ev(tb(HIT.one), 'letter', { d: .6, v: .08 });
  ev(tb(155), 'beam', { d: T(3), v: .3 }); ev(tb(HIT.over), 'click', { v: .6 }); [1, 2, 3].forEach(k => ev(tb(HIT.over + k * .7), 'ping', { v: .7 * Math.pow(.86, k), k: k * 2, pan: -.4 + .3 * k })); ev(tb(HIT.over + 3.2), 'beam', { d: T(END - HIT.over - 3.2), v: .25 });
  ev(tb(HIT.answer), 'letter', { d: d('L18') * .9, v: .08, pan: -.3 }); ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0] - SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

'''
figs='''  const u = (k, d = 1) => sb(t, HIT[k], HIT[k] + d), post = opt.poster, b = t / BEAT;
  const real = u('real', 1) * (post ? 1 : 1 - sb(t, HIT.settle, HIT.settle + 1.4));
  drawFig1({ t, b, beam: u('beam', 1.2), glass: u('glass', .7), away: u('away', 1.2) * (1 - (b >= 154.9 ? 1 : 0)), air: u('air', .7), over: u('over', 2.8) });
  drawFig2({ t, title: u('fig2', .7), mask: u('mask'), lens: u('lens'), print: u('print', 2), wave1: u('wave1', 2), wave2: u('wave2', 2), block: u('block', 1.2) });
  drawFig3({ t, b: post ? 95.8 : b, title: post ? 0 : u('fig3', .7), room: u('room', 1.4), pump: u('pump', 4), mirrors: u('mirrors', 3.4), path: u('path', 4), loss: post ? 0 : u('loss'), left: u('left', .8), real });
  drawFig4({ t, b, title: u('fig4', .7), nozzle: u('nozzle', 1.4), rate: u('rate'), laser: u('laser', .8), lab1: u('lab1', .6), lab2: u('lab2', .8) });
  drawFig5({ t, title: u('fig5', .8), ground: u('ground', 2.4), zoom: u('zoom', 1.4), bump: u('bump') });
  drawFig6({ t, title: u('fig6', .7), old: u('old', 2), fine: u('fine', 2.6), one: u('one', 1) });
'''
def r(s,a,b): assert a in s,a; return s.replace(a,b)
for D in (Z,E):
    s=open(D+'/film.js').read()
    s=s.replace('// 不抖的电 (AI-08)','// 不用镜头的相机 (AI-09)').replace('120 BPM grid','100 BPM grid')
    s=re.sub(r"import \{ drawFig1.*?\n","import { drawFig1, drawFig2, drawFig3, drawFig4, drawFig5, drawFig6 } from './euv.js';\n",s,count=1); s=s.replace("STAMP, load }","STAMP, MIRRORS, RUN, DROP }")
    i=s.index('const CAMS = ['); j=s.index('function camAt'); s=s[:i]+cams+s[j:]
    i=s.index('export function buildEV()'); j=s.index('// ——— the film ———'); s=s[:i]+ev+s[j:]
    s=re.sub(r"opt.poster \? \{[^}]*\}","opt.poster ? { x: 2270, y: 2330, z: .88 }",s)
    s=re.sub(r"DURS.L20 \|\| 2","DURS.L18 || 2",s)
    i=s.index("  const u = (k, d = 1)"); j=s.index("  // the seal\n"); s=s[:i]+figs+s[j:]
    i=s.index("seed: 41"); j=s.index("fade: clamp"); s=s[:i]+"seed: 43, wetBlur: 1, dim: Math.max(real * .42, .25 * sb(t, 99, 100) * (1 - sb(t, 101.9, 102))), "+s[j:]
    open(D+'/film.js','w').write(s)
    for root,_,fs in os.walk(D):
        if '.fontvenv' in root or '/voice' in root: continue
        for f in fs:
            if f.endswith(('.js','.sh','.html','.py','.mjs')) and f not in('story.js','film.js','score.py','euv.js'):
                p=os.path.join(root,f); x=open(p).read(); o=x
                for a,c in (('不抖的电','不用镜头的相机'),("Don't Shake the Grid",'A Camera, No Lens'),('budou-de-dian','buyong-jingtou'),('AI-08','AI-09')): x=x.replace(a,c)
                if x!=o: open(p,'w').write(x)
    b=open(D+'/build.sh').read(); b=re.sub(r'(still\.mjs "\$HERE") [\d.]+',r'\1 57',b); b=re.sub(r'poster_[\d.]+\.jpg','poster_57.jpg',b); open(D+'/build.sh','w').write(b)
    p=D+'/mix.py'; m=open(p).read().replace('# ——— AI-09: a load that shakes ———','# ——— from AI-08 ———')
    if 'def pumpdown' not in m:
        m=r(m,"G = {'pen'",'''# ——— AI-09: light, mirrors, a vacuum, tin ———
def beam(d, v=1.0):
    """a steady thin beam: two very high, slightly beating tones and a little air"""
    q = tt(d); x = np.sin(2 * np.pi * 1864.7 * q) * .5 + np.sin(2 * np.pi * 1869.1 * q) * .5 + np.sin(2 * np.pi * 2793.8 * q) * .2 + bp(nz(d), 4000, 9000) * .25
    return norm(x * np.minimum(1, q / .08) * np.minimum(1, (d - q) / .2)) * .1 * v
def fizz(d, v=1.0):
    """light dying in matter: a soft hiss that sinks"""
    q = tt(d); x = bp(nz(d), 2500, 8000) * ex(d, d * .35) + lp(nz(d), 500) * ex(d, d * .25)
    return norm(x) * .22 * v
def ping(v=1.0, k=0):
    """light striking mirror number k: glass, one step up the scale each time"""
    d = 1.1; q = tt(d); st = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19][int(k) % 12]; f0 = 466.16 * 2 ** (st / 12)
    return norm(sum(a * np.sin(2 * np.pi * f0 * m_ * q) * ex(d, tau) for m_, a, tau in [(1, 1, .3), (2.01, .4, .18), (3.9, .22, .08), (6.3, .1, .03)])) * .4 * v
def pumpdown(d, v=1.0):
    """a pump emptying the chamber: the hiss thins out and its pitch climbs"""
    q = tt(d); k = q / d; x = lp(nz(d), 1200) * (1 - k) ** 1.5 + bp(nz(d), 2500, 7000) * .3 * k * (1 - k) * 3; ph = 2 * np.pi * np.cumsum(70 + 90 * k) / SR
    return norm(x + np.sin(ph) * .35 * (1 - k * .8)) * np.minimum(1, (d - q) / .3) * .28 * v
def snap(v=1.0):
    d = .12; return norm(hp(nz(d), 2500) * ex(d, .012)) * .3 * v
def burst(v=1.0):
    """a tin drop turning to plasma"""
    d = .7; q = tt(d); return norm(lp(nz(d), 900) * ex(d, .09) + bp(nz(d), 1500, 6000) * ex(d, .16) * .5 + np.sin(2 * np.pi * 70 * q) * ex(d, .12)) * .45 * v
G = {'pen\'''')
        m=r(m,"    elif ty == 'heat'","""    elif ty == 'beam': add(FX, beam(d, v), t, .4)
    elif ty == 'fizz': add(FX, fizz(d, v), t, .5, pan)
    elif ty == 'ping': add(FX, ping(v, e.get('k', 0)), t, .55, pan)
    elif ty == 'pumpdown': add(FX, pumpdown(d, v), t, .6)
    elif ty == 'snap': add(FX, snap(v), t, .5, .2)
    elif ty == 'burst': add(FX, burst(v), t, .6)
    elif ty == 'heat'""")
        m=m.replace('a pen recorder, surges of power, a generator, switches)','beams of light, mirrors, a vacuum pump, tin drops)')
    open(p,'w').write(m)

"""公共声音：拟音零件、配乐工具、混音。每集的 mix.py 只写哪一秒响什么、曲子是什么"""
import sys, os, json, numpy as np, soundfile as sf, soxr
H = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit
from scipy.ndimage import uniform_filter1d
TM = json.load(open(H + '/times.json', encoding='utf-8')); DUR = TM['dur']; V = {v['id']: v for v in TM['vo']}; T = lambda i, o=0: V[i]['t'] + o; E_ = lambda i, o=0: V[i]['t'] + V[i]['d'] + o
rng = np.random.default_rng(sum(map(ord, os.path.basename(H)))); N = int((DUR + .1) * SR); FX = np.zeros((N, 2)); MU = np.zeros((N, 2)); VX = np.zeros((N, 2)); AM = np.zeros((N, 2))
nz = lambda d: rng.standard_normal(int(round(d * SR))); tt = lambda d: np.arange(int(round(d * SR))) / SR; ex = lambda d, k: np.exp(-tt(d) / k); sine = lambda f, d: np.sin(2 * np.pi * f * tt(d))
def modes(fs, d): return sum(a * sine(f, d) * ex(d, k) for f, a, k in fs)
def fade(x, a=.01, b=.05): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def fx(x, t, g=1., pan=0.):
    if 0 <= t < DUR - .05: add(FX, x, t, g, pan)
# ---- small foley vocabulary
def paper(d=.16, f=2600): x = nz(d); return (hp(x, f) * .5 + bp(x, 700, 2400) * .4) * np.sin(np.pi * tt(d) / d) ** .7
def stamp(): return modes([(95, 1, .06), (180, .5, .04), (620, .25, .015)], .3) + lp(nz(.3), 900) * ex(.3, .02) * .8
def pop(f=620): q = tt(.09); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.1 * q / .09)) / SR) * np.hanning(len(q))
def coin(f=1850): return modes([(f, .7, .16), (f * 1.52, .5, .12), (f * 2.63, .3, .07), (f * 4.1, .12, .03)], .5)
def step(v=1): return (modes([(150, .8, .02), (420, .4, .012)], .09) + lp(nz(.09), 1300) * ex(.09, .012) * .7) * v
def snow(): d = .16; x = nz(d); return bp(x, 1200, 5200) * np.sin(np.pi * tt(d) / d) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 60 * tt(d))))
def whoosh(d, f0, f1, peak=.6): x = nz(d); q = tt(d) / d; f = f0 * (f1 / f0) ** q; ph = np.cumsum(f) / SR * 2 * np.pi; y = lp(x * np.cos(ph), 420) * 3 + bp(x, 200, 900) * .4; return y * np.where(q < peak, (q / peak) ** 2, ((1 - q) / (1 - peak)) ** 1.4)
def blip(f, d=.07, duty=.25): q = tt(d); return lp(np.where((q * f) % 1 < duty, 1., -1.), 5200) * ex(d, d / 2.2)   # 8-bit chirp
def chip(ns, dt=.07, g=.06, t0=0, pan=0): [fx(blip(440 * 2 ** ((n - 69) / 12), .13), t0 + i * dt, g, pan) for i, n in enumerate(ns)]
def key(): return modes([(1900 * rng.uniform(.8, 1.2), .5, .006), (3400, .3, .004), (260, .4, .012)], .06)
def ring_(d=.7): q = tt(d); return (modes([(1180, .6, .5), (1410, .6, .5), (3200, .15, .2)], d)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 21 * q)))
def walk(a, b, r, f=step, g=.16, pan=(0, 0)):
    n = int((b - a) * r); [fx(f(), a + i / r, g * rng.uniform(.75, 1.1), pan[0] + (pan[1] - pan[0]) * i / max(1, n)) for i in range(n)]
def amb(x, a, b, g, fa=.35, fb=.35, pan=0.): add(AM, fade(x, fa, fb), a, g, pan)
def birds(a, b, dens=.7, g=.02):
    t = a + .3
    while t < b - .5:
        f = rng.uniform(2800, 4400); p = rng.uniform(-.8, .8)
        for i in range(rng.integers(2, 5)): q = tt(.06); fx(np.sin(2 * np.pi * np.cumsum(np.linspace(f, f * rng.uniform(1.1, 1.5), len(q))) / SR) * np.hanning(len(q)), t + i * .1, g, p)
        t += rng.exponential(1 / dens) + .25
# ---- places
def wind(d, f=700): return lp(nz(d), f) * (.6 + .4 * np.sin(2 * np.pi * .19 * tt(d) + rng.uniform(0, 6)))
def room(a, b, g=.012, f=(220, 800)): amb(bp(nz(b - a), *f) * (.6 + .4 * np.sin(2 * np.pi * .5 * tt(b - a))), a, b, g)
def hum(a, b, g=.02): amb(lp(nz(b - a), 240) + .25 * sine(100, b - a), a, b, g)
def clap(a, b, g=.05): amb(bp(nz(b - a), 900, 5200) * (.55 + .45 * np.abs(np.sin(2 * np.pi * 5.3 * tt(b - a) + np.sin(tt(b - a) * 9)))), a, b, g, .15, .5)
def crackle(a, b, r=5, g=.7): [fx(bp(nz(.02), 1500, 6000) * ex(.02, .003), t, rng.uniform(.03, .1) * g, .2) for t in np.sort(rng.uniform(a, b, int((b - a) * r)))]
def wood(f=260): return modes([(f, .9, .05), (f * 2.3, .5, .025), (f * 5.1, .2, .01)], .22) + lp(nz(.22), 1500) * ex(.22, .012) * .5
def creak(d=.5, f=75): q = tt(d); return bp(np.sign(np.sin(2 * np.pi * np.cumsum(f + 45 * q / d) / SR)), 500, 2200) * np.sin(np.pi * q / d)
def tick(i=0): return modes([(1900 if i % 2 else 1450, .6, .008), (3300, .3, .005), (420, .4, .014)], .08)
def ratch(t, n, r=16, g=.12): [fx(tick(i), t + i / r, g * rng.uniform(.8, 1.1)) for i in range(n)]
def scrib(a, b, g=.05):
    t = a
    while t < b: d = rng.uniform(.05, .12); fx(bp(nz(d), 1700, 5200) * np.sin(np.pi * tt(d) / d), t, g, -.2); t += d + rng.uniform(.03, .11)
def keys(a, b, r=8, g=.07): [fx(key(), t, g, rng.uniform(-.3, .3)) for t in np.arange(a, b, 1 / r) if rng.random() < .7]
st = lambda d: hp(nz(d), 3000) * (.5 + .5 * np.sin(2 * np.pi * .6 * tt(d)))   # 灶上的热气
def shop(a, b): room(a, b, .012); amb(st(b - a), a, b, .006, pan=.5)
def bell(f=220, d=4.): return modes([(f, .8, 1.5), (f * 1.19, .4, 1.1), (f * 2, .5, .8), (f * 2.74, .3, .5)], d)
def ting(f=2093): return modes([(f, .6, .3), (f * 1.5, .3, .2)], .6)
def water(d): x = bp(nz(d), 500, 3200) * (.55 + .45 * np.sin(2 * np.pi * 3.1 * tt(d) + np.sin(tt(d) * 7))); return x + lp(nz(d), 500) * .5
def dish(f=2300): return modes([(f, .6, .06), (f * 1.47, .5, .05), (f * 2.3, .3, .03)], .25)
def slosh(d=.35): return bp(nz(d), 600, 2600) * np.sin(np.pi * tt(d) / d) ** 1.5
def squeak(f=2600, d=.09): q = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(np.pi * q / d))) / SR) * np.hanning(len(q))
def bark(v=1.): d = .2; q = tt(d); f = 460 * np.exp(-q * 5) + 130; c = np.cumsum(f) / SR; x = np.sign(np.sin(2 * np.pi * c)) * .5 + np.sin(2 * np.pi * c) + nz(d) * .35; return bp(x, 240, 2600) * np.minimum(q / .012, 1) * np.exp(-q * 13) * v
def hoof(): return modes([(210, .9, .03), (560, .6, .018), (1300, .3, .008)], .12) + lp(nz(.12), 1200) * ex(.12, .014) * .8
def engine(d, f=70): q = tt(d); return lp(np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .05 * np.sin(q * 9))) / SR)), 900) * (.8 + .2 * np.sin(q * 31))
def rain(d): return hp(nz(d), 1800) * .5 + lp(nz(d), 700) * .4
def knock(t, n=3, g=.35, pan=0, dt=.17, f=190): [fx(wood(f * rng.uniform(.96, 1.04)), t + i * dt, g * (1, .8, .9, .8)[i % 4], pan) for i in range(n)]
def title(t, n): [fx(stamp(), t + i * .1 + .04, .4 + .1 * (i == n - 1)) for i in range(n)]
# ================= 配乐工具：每集自己给旋律 TUNE、和声 CH
S.seed(13); Ev = []; n = lambda t, i, p, d, v, pan=0., g=1.: Ev.append((t, i, p, d, v, pan, g)) if 0 <= t < DUR - .3 else None; M = S.midi; R = S.REG
UK, MB, GL, CL, PN, VB, CB = 'violins_pizz', 'marimba', 'glockenspiel', 'clarinet', 'upright', 'vibraphone', 'contrabass_pizz'
class Song:
    """TUNE: (拍, 音, 长)；L: 旋律总拍数；CH: 每小节 (低音, 和弦音…)；m: 每小节拍数"""
    def __init__(s, tune, L, ch, m=4): s.T, s.L, s.C, s.m = tune, L, ch, m
    def tune(s, t0, t1, inst, bt, tr=0, v=.4, pan=0., reg=0, off=0):
        t = t0 - off * bt
        while t < t1:
            for b, p, d in s.T:
                if t0 - .01 <= t + b * bt < t1 - .1: n(t + b * bt, inst, M(p) + tr + reg, d * bt, v * rng.uniform(.92, 1.06), pan)
            t += s.L * bt
    def comp(s, t0, t1, bt, tr=0, bass=CB, pl=UK, v=.4, pat=None):
        """pat: 每小节的 (拍, 'b'|'c'|'5', 力度)"""
        pat = pat or ([(0, 'b', 1.05), (1, 'c', .6), (2, 'c', .6)] if s.m == 3 else [(0, 'b', 1.05), (1, 'c', .6), (2, '5', .85), (3, 'c', .6)]); k = 0; t = t0
        while t < t1 - .15:
            c = s.C[k % len(s.C)]
            for q, w, u in pat:
                a = t + q * bt
                if a > t1 - .15: continue
                if w == 'c': [n(a + j * .012, pl, M(x) + tr, bt * .5, v * u, .3) for j, x in enumerate(c[1:])]
                else: n(a, bass, M(c[0]) + tr + (7 if w == '5' and M(c[0]) + tr < 45 else 0), bt * .9, v * u)
            t += s.m * bt; k += 1
def pad(a, b, ps, v=.2, inst='cellos'): [n(a, inst if M(p) < 59 else 'violins', p, b - a, v, (-.3, .3)[j % 2]) for j, p in enumerate(ps)]
def arp(a, b, ps, st=.25, v=.22, inst=VB): [n(t, inst, ps[i % len(ps)], st * 2.5, v, .25 * (-1) ** i) for i, t in enumerate(np.arange(a, b, st))]
def chord(t, ps, inst=PN, d=1.6, v=.36): [n(t + j * .02, inst, p, d, v) for j, p in enumerate(ps)]
def stab(t, ps, v=.42): [n(t, 'trombone', p, 1., v) for p in ps]
def finish():
    global MU
    bad = {i for _, i, *_ in Ev if i not in R}; assert not bad, bad
    # render in stretches so memory stays small
    Ev.sort(key=lambda e: e[0]); W = 30.
    for w0 in np.arange(0, DUR, W):
        es = [(t - w0, i, p, d, v, pan, g) for t, i, p, d, v, pan, g in Ev if w0 <= t < w0 + W]
        if es: m = S.render([e[:6] for e in es], W + 6); i0 = int(w0 * SR); m = m[:N - i0]; MU[i0:i0 + len(m)] += m
    MU = S.room(MU, .35, .14); MU = (MU if MU.ndim == 2 else np.stack([MU, MU], 1))[:N]; MU = np.pad(MU, ((0, N - len(MU)), (0, 0)))
    # even out the score between sections (2.5 s loudness, gentle), then sit it under the voice
    rms = lambda x, w: np.sqrt(uniform_filter1d((x ** 2).mean(1), int(w * SR)) + 1e-9); g = np.clip(.062 / (rms(MU, 5) + .012), .35, 3.2); MU *= uniform_filter1d(g, int(2 * SR))[:, None]
    for v in TM['vo']:
        x, sr = sf.read(f"{H}/voice/out/{v['id']}.wav"); x = x if x.ndim == 1 else x.mean(1); x = soxr.resample(x, sr, SR); x = hp(x, 75); x = compress(x / (np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2)) + 1e-9) * .12, .2, 2.6); 
        if v['who'] == '机器人': q = np.arange(len(x)) / SR; x = bp(x, 320, 3600) * (.72 + .28 * np.sign(np.sin(2 * np.pi * 62 * q))); x = np.round(x * 40) / 40; d = int(.011 * SR); x[d:] += x[:-d] * .45; x = lp(x, 5200) * 1.25
        add(VX, x, v['t'], 1., 0.)
    e = uniform_filter1d((np.abs(VX).max(1) > .012).astype(float), int(.35 * SR)); duck = 1 - .79 * np.clip(e * 1.6, 0, 1); duck = uniform_filter1d(duck, int(.12 * SR))
    out = VX * 1.0 + MU * 1.25 * duck[:, None] + FX * (.35 + .65 * duck)[:, None] * .8 + AM * (.5 + .5 * duck)[:, None] * 1.1
    bg = out - VX; bp_ = lambda x: bp(x.mean(1), 300, 3800); L = []
    for v in TM['vo']: a, b = int(v['t'] * SR), int((v['t'] + v['d']) * SR); L.append((20 * np.log10(np.std(bp_(VX[a:b])) / (np.std(bp_(bg[a:b])) + 1e-6)), v['id']))
    G = np.ones(N)   # 哪句被盖住就再压一点背景，保证每句至少高 7 dB
    for q, i in L: G[int((V[i]['t'] - .1) * SR):int((V[i]['t'] + V[i]['d'] + .1) * SR)] = min(1, 10 ** ((q - 7) / 20))
    bg = bg * uniform_filter1d(G, int(.25 * SR))[:, None]; out = VX + bg; L = [(20 * np.log10(np.std(bp_(VX[int(v['t'] * SR):int((v['t'] + v['d']) * SR)])) / np.std(bp_(bg[int(v['t'] * SR):int((v['t'] + v['d']) * SR)]))), v['id']) for v in TM['vo']]
    print('人声比背景（300–3800 Hz）最低：', [(i, round(float(q), 1)) for q, i in sorted(L)[:5]]); print('每 15 s 总响度 dB：', [int(20 * np.log10(np.std(out[i:i + 15 * SR]) + 1e-6)) for i in range(0, len(out), 15 * SR)]); print('每 15 s 配乐+环境 dB：', [int(20 * np.log10(np.std(bg[i:i + 15 * SR]) + 1e-6)) for i in range(0, len(out), 15 * SR)])
    for c in (0, 1): out[:, c] = limit(out[:, c], .42)
    k = int(.6 * SR); out[-k:] *= np.linspace(1, 0, k)[:, None]; os.makedirs(H + '/out', exist_ok=True); sf.write(H + '/out/mix.wav', out[:int(DUR * SR)], SR, subtype='PCM_16'); print('混音 %.1f s，峰值 %.2f；语音/配乐 RMS %.3f / %.3f' % (len(out) / SR, np.abs(out).max(), rms(VX, 1).max(), np.median(rms(MU * duck[:, None] * 1.25, 1))))


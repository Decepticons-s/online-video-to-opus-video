"""声音：全部时间来自 times.json。原创配乐（采样乐器）+ 合成拟音 + 旁白 → out/mix.wav"""
import sys, os, json, numpy as np, soundfile as sf, soxr
H = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit
from scipy.ndimage import uniform_filter1d
TM = json.load(open(H + '/times.json', encoding='utf-8')); DUR = TM['dur']; V = {v['id']: v for v in TM['vo']}; T = lambda i, o=0: V[i]['t'] + o; E_ = lambda i, o=0: V[i]['t'] + V[i]['d'] + o
rng = np.random.default_rng(13); N = int((DUR + .1) * SR); FX = np.zeros((N, 2)); MU = np.zeros((N, 2)); VX = np.zeros((N, 2)); AM = np.zeros((N, 2))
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
TITLE = E_('U1', .3)
room(0, T('A7', -.3), .012); st = lambda d: hp(nz(d), 3000) * (.5 + .5 * np.sin(2 * np.pi * .6 * tt(d))); amb(st(T('A4')), 0, T('A4'), .006, pan=.5)
hum(T('A7', -.3), T('B1', -.6), .022); hum(T('B1', -.5), T('B3', -.5)); a, b = T('B3', -.5), T('C1', -.8); room(a, b, .014, (260, 1100)); hum(T('C1', -.8), T('D1', -.7), .016); crackle(T('C5', 1.4), T('D1', -.8))
room(T('D1', -.7), T('D2', -.2), .012); room(T('D2', -.2), T('D3', -.2), .02); clap(T('D4', -.2), T('D4', 2.2), .035); clap(E_('D11', -.5), T('D12', -.4), .03)
def sea_(a, b, g=.06): amb(lp(nz(b - a), 600) * (.55 + .45 * np.sin(2 * np.pi * .28 * tt(b - a))), a, b, g); [fx(creak(.7, 50), t, .03, .3) for t in np.arange(a + .6, b - .7, 1.9)]
sea_(T('D3', -.2), T('D3', V['D3']['d'] * .37), .05); sea_(T('D14', -.55), T('D15', -.45)); a, b = T('D5', -.45), T('D8', -.3); amb(wind(b - a, 600), a, b, .02); cic = lp(sine(5100, b - a) * (np.sin(2 * np.pi * 31 * tt(b - a)) > 0) * (.6 + .4 * np.sin(2 * np.pi * .8 * tt(b - a))), 7000); amb(cic, a, b, .007, pan=-.4)
crackle(T('D12', -.3), T('D13', -.3)); amb(wind(T('E1', -.7) - T('D15', -.45), 380), T('D15', -.45), T('E1', -.7), .02, 1, .3)
for a, b in ((T('E1', -.6), T('E2', -.2)), (T('E8', -.2), T('E9', -.25)), (T('G1', -.5), T('G5', V['G5']['d'] * .4))): hum(a, b)
for a, b, r in ((T('E2', -.2), T('E5'), 11), (T('E5'), T('E8', -.2), 26), (T('E10', -.2), E_('E10', .3), 14), (T('F3', -.1), T('F6', -.3), 9), (T('F6', -.3), T('F7', 2.3), 7), (T('G7', -.2), T('G8', -.5), 30)): keys(a, b, r, .045)
birds(T('F1', -.6), T('F3', -.2), .9, .018); walk(T('F1', -.6), T('F3', -.2), 2.5, g=.1); room(T('F4', -.2), T('F6', -.3), .008); hum(T('F6', -.3), T('G1', -.5), .03)
clap(T('E9', -.2), E_('E9', .2), .05); [fx(hp(nz(.12), 2500) * ex(.12, .02), t, .12, rng.uniform(-.6, .6)) for t in np.arange(T('E9'), E_('E9', .2), .33)]
crackle(T('G8', -.5), T('N1', -.6), 9, .8); hum(T('G8', -.5), T('N1', -.6), .014); room(T('N1', -.45), DUR, .012); amb(st(DUR - T('N1', -.4)), T('N1', -.4), 0, .006, pan=.5)
# ---- shop
[fx(blip(f, .09), T('R1', -.32 + i * .09), .07) for i, f in enumerate((660, 990))]; [fx(pop(520 + 90 * i), T('A2', i * .62), .11, (-.5, 0, .5)[i]) for i in range(3)]; fx(modes([(1760, .6, .3), (2640, .3, .2)], .6), T('A3', .8), .06, .3)
q = tt(.7); fx(lp(np.where((np.cumsum(420 * np.exp(-q * 3.2)) / SR) % 1 < .3, 1., -1.), 3000) * np.exp(-q * 3), T('A4', -.3), .1); fx(bp(nz(.4), 1200, 5000) * (rng.random(int(.4 * SR)) > .6), T('A4', -.2), .06); [fx(wood(200), T('A4', .3 + i * .3), .22, .4) for i in range(3)]; walk(T('A4', .55), T('A4', 2.35), 3.6, g=.16, pan=(-.8, -.3))
fx(whoosh(.5, 300, 900, .5), T('A5', .7), .16); fx(modes([(180, .8, .06), (900, .3, .02)], .3), T('A5', 1.75), .35); fx(blip(1320, .16), T('R2', -.12), .08); fx(blip(1760, .2), T('R2', -.03), .06); fx(modes([(98, 1, .5), (147, .5, .4)], 1.2), T('A6', -.5), .3)
walk(T('A7', -.3), T('A7', .6), 3.6, g=.14, pan=(-.8, -.3)); ratch(T('A7', .65), int((V['A7']['d'] - .3) * 13), 13, .07); o = E_('A7', .35); fx(creak(.35, 90), o, .1); fx(modes([(240, .8, .12), (610, .7, .16), (1730, .4, .1), (2900, .2, .06)], .7), o + .36, .5); fx(modes([(250, .8, .08), (640, .5, .1), (1810, .3, .06)], .5), o + .56, .22)
[fx(stamp(), TITLE + i * .1 + .04, .4 + .1 * (i == 7)) for i in range(8)]
keys(T('B1', -.2), T('B2', .3), 8, .1); fx(pop(700), T('B2', .5), .08)
# ---- palace
fx(whoosh(1.4, 200, 700, .5), T('B3', -.4), .12); fx(creak(.5), T('B4', .55), .06, -.4); fx(wood(), T('B4', .82), .3, -.4); fx(creak(.5, 60), T('B4', 1.45), .06, .3); fx(wood(220), T('B4', 1.72), .34, .3); [fx(tick(i), t, .1, -.3) for i, t in enumerate(np.arange(T('B5'), T('B5', 1.5), .16))]; fx(pop(420), E_('B5', -.75), .1)
fx(wood(240), T('B6', -.15), .4); fx(wood(200), T('B6', .1), .4); ratch(T('B6', .7), 18, 15, .16); mv = lambda a, b, g=.12: ([fx(tick(i), t, g * .8, .2) for i, t in enumerate(np.arange(a, b, .11))], fx(wood(420), a + (b - a) * .3, .22), fx(wood(360), a + (b - a) * .72, .4)); mv(T('B6', 2.0), E_('B6', .35)); fx(modes([(196, .6, .3), (147, .6, .4)], .8), T('B7', 1.6), .16); clap(T('B7', 1.6), T('B8', -.2), .03); mv(T('B8', .7), E_('B8'))
fx(wood(420), T('B9', 1.9), .2); fx(wood(360), T('B9', 2.7), .4, .1); mv(T('B10', -.15), E_('B10', .25)); fx(wood(360), T('B11', 1.1), .4); c = T('B11', V['B11']['d'] * .56); mv(c, E_('B11', .25)); b = T('B13', -.85); [fx(tick(i), t, .09) for i, t in enumerate(np.arange(T('B12', .7), b, .1))]
fx(whoosh(.35, 500, 1800, .6), b - .06, .5); [fx(wood(rng.uniform(330, 720)), b + .1 + t, rng.uniform(.15, .45), rng.uniform(-.8, .3)) for t in (.0, .03, .07, .11, .5, .62, .7, .78, .86, .93, 1.02, 1.1, 1.25, 1.42)]
# ---- the cabinet
fx(creak(.8, 55), T('C2', -.35), .12); fx(wood(180), T('C2', .45), .3); rail = lambda a, d, g=.12, p=(0, 0): fx(fade(bp(nz(d), 300, 1500) * (.6 + .4 * np.sin(2 * np.pi * 26 * tt(d))), .06, .1), a, g, p[0])
rail(T('C2', 1.25), 1.6, .07)
for i in ('C3', 'C4'): fx(creak(.5, 70), T(i, .2), .08, (-.5, .5)[i == 'C4']); rail(T(i, .85), .6, .22); fx(wood(200), T(i, 1.44), .3); ratch(T(i, .85), 8, 14, .07)
fx(wood(200), T('C5', -.3), .4); fx(wood(180), T('C5', -.12), .4); fx(hp(nz(.5), 1800) * ex(.5, .11), T('C5', 1.35), .22); fx(wood(420), T('C6', 1.45), .2); fx(wood(360), T('C6', 2.2), .4); [fx(modes([(2600, .6, .05), (3900, .4, .03)], .2), T('C6', 2.3 + i * .35), .1 - .02 * i) for i in range(4)]
mv(T('C7', .9), E_('C7', .2)); fx(creak(.6, 85), T('C7', 1.0), .07); cg = lambda: (bp(nz(.14), 300, 1800) * ex(.14, .035) + modes([(210, .5, .04)], .14) * .4); [fx(cg(), T('C8', 1.0 + o), .24) for o in (0, .24)]; fx(whoosh(1.6, 300, 1200, .7), T('C9', .1), .1)
# ---- America
n = T('D1', V['D1']['d'] * .52); fx(wood(170), n - .12, .4, .5); fx(pop(480), n + .1, .12, .5); [fx(wood(400 - i * 20), T('D2', .5 + i * .66), .24, (-.3, .3)[i % 2]) for i in range(4)]; d3 = lambda k: T('D3', V['D3']['d'] * k); fx(wood(400), d3(.42), .3); walk(d3(.485), d3(.625), 3.6, g=.2); fx(stamp(), d3(.68), .4); fx(coin(1500), d3(.8), .12); fx(coin(1800), d3(.83), .09); fx(whoosh(.8, 200, 500, .8), T('D4', V['D4']['d'] * .5), .14)
fx(creak(.5, 70), T('D6', .1), .1); fx(wood(180), T('D6', .7), .3, .4); [fx(bp(nz(.35), 400, 1800) * np.hanning(int(.35 * SR)), T('D6', 1.2 + i * .75), .09, .3) for i in range(2)]; fx(whoosh(.9, 250, 800, .6), T('D7', .1), .16); [fx(pop(620 + 120 * i), T('D7', 1.15 + i * .15), .14, -.3 + i * .3) for i in range(2)]
for i, g in (('D8', .3), ('D10', .3)): fx(whoosh(.4, 400, 1500, .7), T(i, -.32), .3); fx(paper(.3, 1500), T(i, .02), .4)
[fx(pop(600 + i * 120), T('D11', .6 + i * .6), .1, (-.4, .4)[i]) for i in range(2)]; scrib(T('D12', -.2), T('D13', -.5)); fx(bp(nz(.18), 700, 2200) * np.hanning(int(.18 * SR)) * np.sign(np.sin(2 * np.pi * 95 * tt(.18))), T('D12', 1.2), .12, .5); a = T('D13', 1.35); fx(wood(230), a, .5); [fx(creak(.3, 60), a + .3 + i * .45, .04) for i in range(3)]; [fx(hp(nz(.2), 2500) * ex(.2, .05), T('D13', 1.0 + i * .2), .06) for i in range(4)]
bell = lambda f, d=4.: modes([(f, .8, 1.5), (f * 1.19, .4, 1.1), (f * 2, .5, .8), (f * 2.74, .3, .5)], d); fx(bell(220), T('D14', -.3), .09); fx(bell(220), T('D14', 2.2), .07); fx(creak(.7, 48), T('D16', -.2), .08)
# ---- the web
keys(T('E1', -.3), T('E1', 1.6), 8, .1); fx(modes([(880, .5, .2), (1320, .4, .2)], .5), T('E1', V['E1']['d'] * .62), .08); b = T('E2', 1.15); fx(whoosh(.5, 300, 1600, .3), b, .25); [fx(pop(480 + 50 * i), b + .1 + i * .05, .09, (-.5, .5)[i % 2]) for i in range(6)]; [fx(coin(1500 + 130 * i), T('E2', V['E2']['d'] * .74 + i * .06), .06, (-.5, .5)[i % 2]) for i in range(6)]
b = T('E3', V['E3']['d'] * .42); [fx(stamp(), b + i * .1 + .04, .35) for i in range(7)]; [fx(pop(520 + 80 * i), T('E4', V['E4']['d'] * (.6 + .1 * i)), .13, (-.4, .4)[i % 2]) for i in range(4)]; fx(whoosh(5.5, 140, 900, .85), T('E5'), .14); [fx(blip(900 + 12 * i, .03), t, .025) for i, t in enumerate(np.arange(T('E6'), E_('E6', -.4), .06))]
b = T('E7', V['E7']['d'] * .5); q = tt(1.0); fx(fade(np.sin(2 * np.pi * np.cumsum(300 + 500 * q) / SR), .02, .1), b - .3, .05); fx(coin(2093), b + .75, .08); q = tt(2.6); fx(fade(np.sin(2 * np.pi * np.cumsum(150 * np.exp(-q * .5)) / SR), .1, .8), T('E10', .5), .12)
[fx(pop(760), T('F3', V['F3']['d'] * k), .12) for k in (.38, .57, .72, .88)]; [fx(tick(), T('F3', V['F3']['d'] * k - .3), .12) for k in (.36, .55, .7, .86)]; fx(coin(1300), E_('F5', -1.15), .07); fx(coin(1100), T('F6', V['F6']['d'] * .7), .05)
fx(modes([(98, .8, .7), (104, .6, .7)], 1.6), T('F7'), .1); fx(blip(988, .15), E_('G1', -.4), .1); fx(blip(740, .2), E_('G1', -.26), .1); fx(pop(560), T('G2', -.05), .14); keys(T('G3', .9), E_('G3', .2), 9, .12); fx(pop(700), T('G4', -.03), .1); fx(pop(420), T('G5', -.05), .1); fx(paper(.4, 1300), T('G5', V['G5']['d'] * .4), .3); b = T('G6', V['G6']['d'] * .66); fx(whoosh(.6, 400, 1400, .7), b - .3, .15); fx(stamp(), b + .36, .5); chip([76, 81, 85], .07, .06, b + .4); [fx(blip(700 + 9 * i, .03), t, .03) for i, t in enumerate(np.arange(T('G7', .1), E_('G7', -.1), .05))]; fx(stamp(), E_('G7', -.08), .4)
fx(hp(nz(.5), 1800) * ex(.5, .11), T('G11', -.12), .22, .3); fx(whoosh(3.4, 110, 500, .8), E_('G11', .6), .3)
fx(wood(300), T('H1', 1.2), .14); fx(whoosh(.3, 500, 1200, .5), T('H3', V['H3']['d'] * .35 - .02), .15); fx(wood(210), T('H3', V['H3']['d'] * .35 + .3), .6, .3); fx(pop(500), T('U2', -.3), .12, .4); fx(modes([(900, .6, .09), (2400, .3, .05)], .3), T('U2', .5), .14, .4); fx(modes([(900, .6, .09), (2400, .3, .05)], .3), T('H4', 1.6), .12); fx(modes([(820, .6, .1), (2200, .3, .05)], .3), T('H5', 1.35), .16)
[fx(bp(nz(.32), 700, 3000) * np.sin(np.pi * tt(.32) / .32) ** 2, T('H5', 1.85 + i * .55), .11) for i in range(3)]
# ================= score: a clockwork waltz. The mechanism (music box, plucks) is what everyone hears; the clarinet is the man inside.
S.seed(13); Ev = []; n = lambda t, i, p, d, v, pan=0., g=1.: Ev.append((t, i, p, d, v, pan, g)) if 0 <= t < DUR - .3 else None; M = S.midi
TUNE = [(0, 'E5', 1), (1, 'C5', .5), (1.5, 'B4', .5), (2, 'A4', 1), (3, 'C5', 2), (5, 'E4', 1), (6, 'A4', 1), (7, 'C5', .5), (7.5, 'D5', .5), (8, 'F5', 1), (9, 'D5', 3), (12, 'G5', 1), (13, 'E5', .5), (13.5, 'D5', .5), (14, 'C5', 1), (15, 'E5', 2), (17, 'A4', 1), (18, 'D5', 1), (19, 'C5', .5), (19.5, 'B4', .5), (20, 'F4', 1), (21, 'G#4', 1), (22, 'B4', 1), (23, 'E5', 1)]
CH = [('A2', 'C4', 'E4'), ('A2', 'C4', 'E4'), ('F2', 'C4', 'F4'), ('G2', 'B3', 'D4'), ('C3', 'C4', 'E4'), ('A2', 'C4', 'E4'), ('D3', 'D4', 'F4'), ('E2', 'B3', 'E4')]
UK, MB, GL, CL, PN, VB, CB = 'violins_pizz', 'marimba', 'glockenspiel', 'clarinet', 'upright', 'vibraphone', 'contrabass_pizz'; R = S.REG
def tune(t0, t1, inst, bt, tr=0, v=.4, pan=0., reg=0, off=0):
    t = t0 - off * bt
    while t < t1:
        for b, p, d in TUNE:
            if t0 - .01 <= t + b * bt < t1 - .1: n(t + b * bt, inst, M(p) + tr + reg, d * bt, v * rng.uniform(.92, 1.06), pan)
        t += 24 * bt
def waltz(t0, t1, bt, tr=0, bass=CB, pl=UK, v=.4):
    k = 0; t = t0
    while t < t1 - .15:
        c = CH[(k // 3) % 8]
        if k % 3 == 0: n(t, bass, M(c[0]) + tr, bt * .9, v * 1.05)
        else: [n(t + j * .012, pl, M(x) + tr, bt * .5, v * .6, .3) for j, x in enumerate(c[1:])]
        t += bt; k += 1
def pad(a, b, ps, v=.2, inst='cellos'): [n(a, inst if M(p) < 59 else 'violins', p, b - a, v, (-.3, .3)[j % 2]) for j, p in enumerate(ps)]
def arp(a, b, ps, st=.25, v=.22, inst=VB): [n(t, inst, ps[i % len(ps)], st * 2.5, v, .25 * (-1) ** i) for i, t in enumerate(np.arange(a, b, st))]
AR = ('A3', 'E4', 'C5', 'E4')
# shop: bright, all mechanism; it winds down when the robot freezes
bt = .4; waltz(.1, T('A4', -.35), bt, v=.4); tune(.1 + 3 * bt, T('A4', -.35), MB, bt, v=.42, pan=-.2); tune(.1 + 3 * bt, T('A4', -.35), GL, bt, v=.16, pan=.2)
[n(T('A4', -.3 + i * .3 + i * i * .03), MB, M('E4') - i, .4, .4) for i in range(5)]; [n(T('A4', 1.6 + i * .62), CB, ('A2', 'E2', 'A2', 'G2', 'F2', 'E2')[i], .4, .36) for i in range(5)]; pad(T('A6', -.45), T('A7', .4), ('E2', 'A2', 'D#3'), .2)
[n(T('A7', .5 + i * .28), UK, M('E3') + i, .2, .3) for i in range(7)]; [n(TITLE + i * .1, 'timpani', 'A2', .5, .4) for i in range(8)]; [n(TITLE + .8, 'trombone', p, 1., .42) for p in ('A2', 'E3', 'C4')]; [n(TITLE + .8 + i * .07, GL, p, 1, .4) for i, p in enumerate(('A4', 'C5', 'E5', 'A5'))]
arp(T('B1', -.4), T('B3', -.5), AR + ('G3', 'D4', 'B4', 'D4')); n(T('B2', .75), CB, 'A2', 1, .5)
# court: harpsichord-ish plucks and music box
bt = .44; waltz(T('B3', -.4), T('B9', -.3), bt, tr=-2, pl='dan_tranh', v=.38); tune(T('B3', -.4) + 3 * bt, T('B9', -.3), GL, bt, tr=-2, v=.34); tune(T('B5'), T('B9', -.3), UK, bt, tr=-2, v=.3, pan=-.3)
bt = .4; waltz(T('B9', -.2), T('B12', .5), bt, tr=-2, pl=UK, v=.36); tune(T('B9', -.2), T('B12', .5), 'bassoon', bt, tr=-2, v=.32, reg=-12); [n(T('B12', .6 + i * .16), 'timpani', 'E2', .3, .2 + .05 * i) for i in range(4)]
# the cabinet: the man gets his clarinet
arp(T('C1', -.6), T('C2', -.2), ('E3', 'B3', 'E4', 'G#4'), .28, .2); bt = .5; waltz(T('C2', -.1), T('C5', -.3), bt, v=.32); tune(T('C2', -.1), T('C5', -.3), CL, bt, v=.36, pan=-.2, reg=-12)
a = T('C5', 1.5); waltz(a, T('D1', -.8), .46, v=.33); tune(a, T('D1', -.8), CL, .46, v=.36, pan=-.2, reg=-12); tune(T('C7'), T('D1', -.8), GL, .46, v=.2, off=6)
bt = .43; waltz(T('D1', -.6), T('D4', V['D4']['d'] * .5), bt, tr=-2, pl=PN, v=.36); tune(T('D1', -.6) + 3 * bt, T('D4', V['D4']['d'] * .5), CL, bt, tr=-2, v=.32, reg=-12, pan=-.3); tune(T('D3'), T('D4', V['D4']['d'] * .5), MB, bt, tr=-2, v=.22); [n(T('D4', V['D4']['d'] * .55 + i * .7), CL, ('E4', 'C4', 'A3')[i], 1., .28) for i in range(3)]
waltz(T('D5', -.3), T('D8', -.35), .56, v=.3); tune(T('D5', -.3), T('D8', -.35), 'harmonica', .56, v=.24, reg=-12); waltz(T('D8', -.2), T('D12', -.6), .38, pl=UK, v=.38); tune(T('D8', -.2), T('D12', -.6), MB, .38, v=.36); tune(T('D11'), T('D12', -.6), GL, .38, v=.3, off=9)
pad(T('D12', -.4), T('D13', 1.2), ('A2', 'E3', 'C4'), .2); arp(T('D12', -.3), T('D13', 1.2), ('A3', 'C4', 'E4', 'C4'), .33, .18, PN); pad(T('D14', -.3), T('D15', -.5), ('F2', 'C3', 'A3'), .2); tune(T('D14', -.2), T('D15', -.7), CL, .8, v=.3, reg=-12)
[n(T('D15', -.3) + i * .62, GL, ('A4', 'E5', 'E5')[i % 3], .4, .24 - .012 * i) for i in range(int((T('E1', -1.0) - T('D15', -.3)) / .62))]   # the mechanism alone, no tune
# web: the tune in many small hands
arp(T('E1', -.4), T('E2', -.2), AR); bt = .34; e = T('E7', -.3); waltz(T('E2', -.1), e, bt, pl=UK, v=.36); tune(T('E4'), e, CL, bt, v=.26, reg=-12, off=0); tune(T('E5'), e, MB, bt, v=.34, off=6); tune(T('E5', 1), e, 'violins', bt, v=.2, off=6, reg=0); tune(T('E6'), e, GL, bt, v=.24, off=6)
waltz(T('E7', -.2), T('E10', -.2), .36, tr=3, pl=PN, v=.4); tune(T('E7', -.2), T('E10', -.2), GL, .36, tr=3, v=.36, reg=0); [n(T('E9', -.1), 'trombone', p, 1.2, .36) for p in ('C3', 'G3', 'E4')]; tune(T('E10', .1), T('F1', -.8), CL, .6, v=.3, reg=-12); pad(T('E10', .1), T('F1', -.8), ('A2', 'E3'), .16)
bt = .5; waltz(T('F1', -.5), T('F6', -.4), bt, pl=UK, v=.32); tune(T('F1', -.5) + 3 * bt, T('F6', -.4), CL, bt, v=.3, reg=-12, pan=-.2); pad(T('F6', -.3), T('F7'), ('D2', 'A2', 'F3'), .22); pad(T('F7'), T('G1', -.6), ('E2', 'B2', 'G#3'), .22); [n(T('F6') + i * 1.0, PN, ('F4', 'E4', 'D4', 'B3', 'G#3', 'E3')[i], 1.6, .24) for i in range(6)]
arp(T('G1', -.4), T('G5', V['G5']['d'] * .4), AR + ('F3', 'C4', 'A4', 'C4'), .26); waltz(T('G5', V['G5']['d'] * .4), T('G8', -.9), .4, v=.3); tune(T('G6'), T('G8', -.9), GL, .4, v=.24)
# the reveal: clarinet alone, then everybody
a = T('G8', -.2); tune(a, T('G11', -.6), CL, .62, v=.34, reg=-12); pad(T('G9'), T('G11', -.6), ('A2', 'E3'), .14); a = E_('G11', .55); e = T('N1', -.6); q = (e - a) / 2; pad(a, a + q, ('F2', 'C3', 'A3', 'F4', 'C5'), .34); pad(a + q, e + .3, ('A2', 'E3', 'C4', 'E4', 'A4', 'E5'), .4); [tune(a, e, i, q / 6, v=v, off=6, reg=g) for i, v, g in ((CL, .4, 0), ('violins', .34, 0), (GL, .3, 12), (MB, .34, 0))]; [n(a + i * q, 'timpani', p, 1.4, .5) for i, p in enumerate(('F2', 'A2'))]
bt = .42; waltz(T('H1', .2), DUR - 2.2, bt, tr=3, pl=UK, v=.38); tune(T('H2', -.6), DUR - 2.2, CL, bt, tr=3, v=.32, pan=-.3, reg=-12); tune(T('H2', -.6), DUR - 2.2, GL, bt, tr=3, v=.22, pan=.3); tune(E_('H5', .3), DUR - 2.2, 'violins', bt, tr=3, v=.2, off=0); [n(DUR - 2.1, i, p, 1.8, .36) for i, p in ((PN, 'C3'), (PN, 'G3'), (CL, 'E4'), (GL, 'C6'), ('violins', 'C5'))]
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

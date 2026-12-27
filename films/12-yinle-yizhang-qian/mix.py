"""声音：全部时间来自 times.json。原创配乐（采样乐器）+ 合成拟音 + 旁白 → out/mix.wav"""
import sys, os, json, numpy as np, soundfile as sf, soxr
H = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit
from scipy.ndimage import uniform_filter1d
TM = json.load(open(H + '/times.json', encoding='utf-8')); DUR = TM['dur']; V = {v['id']: v for v in TM['vo']}; T = lambda i, o=0: V[i]['t'] + o; E_ = lambda i, o=0: V[i]['t'] + V[i]['d'] + o
rng = np.random.default_rng(12); N = int((DUR + .1) * SR); FX = np.zeros((N, 2)); MU = np.zeros((N, 2)); VX = np.zeros((N, 2)); AM = np.zeros((N, 2))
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
SEC = dict(st0=(0, T('B1', -.5)), study=[(T('B1', -.5), T('B3', -.5)), (T('C1', -.8), T('C2', -.25)), (T('D1', -.8), T('D3', -.35)), (T('E1', -.8), T('E2', -.25)), (T('F1', -.8), T('F2', -.25))])
def wind(d, f=700): return lp(nz(d), f) * (.6 + .4 * np.sin(2 * np.pi * .19 * tt(d) + rng.uniform(0, 6)))
a, b = SEC['st0']; amb(wind(b - a, 500), a, b, .035); amb(bp(nz(b - a), 250, 900) * (.6 + .4 * np.sin(2 * np.pi * .4 * tt(b - a))), a, b, .012, pan=.4); birds(a, T('A10'), .5, .014)
for a, b in SEC['study']: amb(lp(nz(b - a), 260) + .25 * sine(100, b - a), a, b, .02); 
a, b = T('B3', -.5), T('C1', -.8); cr = sine(4300, b - a) * (np.sin(2 * np.pi * 17 * tt(b - a)) > .2) * (np.sin(2 * np.pi * 1.3 * tt(b - a)) > -.2); amb(lp(cr, 6500), a, b, .0045, pan=.5); amb(wind(b - a, 420), a, b, .02)
a, b = T('C2', -.25), T('C5', -.35); fire = lambda d: lp(nz(d), 300) * .7 + bp(nz(d), 900, 4000) * (rng.random(int(round(d * SR))) > .9994).astype(float).cumsum() * 0
def crackle(a, b, r=6):
    for t in np.sort(rng.uniform(a, b, int((b - a) * r))): fx(bp(nz(.02), 1500, 6000) * ex(.02, .003), t, rng.uniform(.03, .12), .45)
for a, b in ((T('C2', -.25), T('C5', -.35)), (T('C8', -.4), T('D1', -.8))): amb(lp(nz(b - a), 240), a, b, .04); crackle(a, b)
a, b = T('C5', -.35), T('C8', -.4); amb(wind(b - a, 900), a, b, .07); amb(bp(nz(b - a), 500, 1100) * (.5 + .5 * np.sin(2 * np.pi * .31 * tt(b - a))), a, b, .018, pan=-.5)
a, b = T('D3', -.35), T('D11', -.8); amb(wind(b - a, 700), a, b, .025); birds(a, b, .8, .016)
def cbell(f, d=3.2): return modes([(f, .8, 1.2), (f * 1.19, .4, .9), (f * 2, .5, .7), (f * 2.74, .3, .4), (f * 5.4, .1, .15)], d)
for i in range(3): fx(cbell(392), T('D3', -.2 + i * 1.15), .035, .25)
a, b = T('E2', -.25), T('F1', -.8); amb(bp(nz(b - a), 220, 800) * (.6 + .4 * np.sin(2 * np.pi * .7 * tt(b - a))), a, b, .012); amb(lp(cr[:int((b - a) * SR)] if len(cr) > (b - a) * SR else np.pad(cr, (0, int((b - a) * SR) - len(cr) + 1))[:int((b - a) * SR)], 6000), a, b, .004, pan=-.5)
a, b = T('F3', -.3), T('G1', -.9); amb(lp(nz(b - a), 160), a, b, .06, 1, .3)
a, b = T('G1', -.9), T('M1', -.75); r = hp(nz(b - a), 900) * .5 + bp(nz(b - a), 400, 2500) * .6; amb(r, a, b, .05, .15, .3); amb(np.roll(r, 9999), a, b, .035, .15, .3, .7)
for t in np.sort(rng.uniform(a, b, 160)): fx(modes([(rng.uniform(900, 2600), 1, .012)], .05), t, rng.uniform(.01, .035), rng.uniform(-.8, .8))
a, b = T('M1', -.75), E_('G7', 1.4); amb(lp(nz(b - a), 700), a, b, .032, .4, .6)
for i, t in enumerate(np.arange(a + .4, b, 1.)): fx(modes([(1700 if i % 2 else 1350, .6, .01), (3000, .3, .006), (380, .4, .02)], .1), t, .035, .25)
a, b = E_('G7', 1.4), DUR; amb(wind(b - a, 500), a, b, .025, .4, 1.5)
for t in np.arange(a + .4, b - 2, .83): fx(modes([(rng.uniform(800, 1500), 1, .03)], .1), t + rng.uniform(0, .3), .03, rng.uniform(-.8, .8))
# ---- street
fx(whoosh(1.2, 260, 1500, .6), .05, .4); fx(coin(2300), 1.75, .05, .2); walk(.2, 2.2, 2.2, g=.05, pan=(.8, 0))
fx(paper(), T('A2', 1.75), .22); fx(paper(), T('A2', 2.4), .18)
t = T('A3', -.1)
while t < E_('A3'): d = rng.uniform(.05, .12); fx(bp(nz(d), 1500, 5200) * np.sin(np.pi * tt(d) / d), t, .07); t += d + rng.uniform(.02, .06)
u0, u1 = T('A4', -.55), T('A5', -.3)
for i in range(7): fx(modes([(1500 if i % 2 else 1200, .6, .012), (400, .5, .02)], .1), u0 + (u1 - u0) * i / 7.2, .13); fx(pop(420 + i * 40), u0 + (u1 - u0) * i / 7.2, .05)
walk(T('A5', -.3), T('A5', 1.2), 3.4, g=.15, pan=(.8, .2))
for i in range(3): fx(modes([(900 + i * 130, .6, .09), (2400 + i * 300, .3, .05)], .3), T('N1', 1.35 + i * .22), .1, -.3 + i * .3); fx(pop(500 + i * 90), T('N1', 1.33 + i * .22), .07)
fx(whoosh(.4, 400, 1400, .5), T('A6', 1.25), .22, .5); fx(paper(.2), T('U1', .8), .22)
fx(whoosh(1.6, 180, 520, .9), T('A7', -.4), .22)
for i in range(3): fx(paper(.2), T('A9', -.05 + i * (V['A9']['d'] + .1) / 3), .14, -.4 + i * .4); fx(coin(1700 + i * 260), T('A9', .1 + (i + .75) * (V['A9']['d'] + .1) / 3), .06, -.4 + i * .4)
fx(stamp(), T('A10', 1.15), .85); fx(coin(1400), T('A10', 1.18), .1)
b = E_('A10', .55); [fx(stamp(), b + i * .13 + .04, .4 + .1 * (i == 4)) for i in range(5)]; chip([72, 76, 79, 84, 88], .06, .045, b + .7)
# ---- study
for a, b in SEC['study'][:1]: [fx(key(), t, .1, .1) for t in np.arange(a + .4, b - .3, .125) if rng.random() < .75]
chip([76, 71], .09, .05, T('B2', .75)); chip([72, 71, 70, 69, 68, 67], .18, .03, T('D1', 1.4)); 
for i in ('C1', 'E1', 'F1'): [fx(key(), T(i, -.7) + k * .1, .07, .1) for k in range(4)]
# ---- co-op
fx(whoosh(1.4, 200, 700, .5), T('B3', -.4), .16); walk(T('B4', .2), T('B4', 1.7), 3.2, g=.12, pan=(0, -.7)); walk(T('B4', 1.4), T('B4', 2.6), 3, g=.12, pan=(.7, 0))
for o, n in ((0, 72), (.35, 76), (.6, 79)): fx(pop(400 * 2 ** ((n - 72) / 12)), T('B5', o), .09)
def flut(a, b, r, g=.05): [fx(paper(rng.uniform(.06, .16), 2200), t, rng.uniform(.4, 1) * g, rng.uniform(-.8, .8)) for t in np.sort(rng.uniform(a, b, int((b - a) * r)))]
flut(T('B6'), E_('B7', .3), 12); [fx(pop(520 + i * 45), T('B6', .5 + i * .08), .05, (-.4, .4)[i % 2]) for i in range(6)]
[fx(pop(460 + 70 * i), T('B8', -.32) + i * (V['B8']['d'] + .6) / 3, .09) for i in range(3)]
[fx(ring_(.45), T('B9', .1 + i * .19), .035, (-.6, .6)[i % 2]) for i in range(6)]; [fx(pop(560 + 60 * i), T('B9', .15 + i * .19), .06, (-.5, .5)[i % 2]) for i in range(6)]
fx(modes([(330, .6, .1), (247, .4, .2)], .5), E_('B10', .05), .08); LT = [0, 3, 4, 1, 5, 2]
for i, k in enumerate(LT): fx(modes([(210, .8, .05), (1300, .5, .02), (2900, .4, .01)], .25), T('B12', -.1 + k * .24), .42, (-.4, .4)[i % 2])
q = tt(1.5); fx(fade(np.sin(2 * np.pi * np.cumsum(180 * np.exp(-q * .9)) / SR) * .8, .02, .4), T('B12', 1.2), .1)
[fx(stamp(), T('B14', .15 + i * .42), .5) for i in range(3)]; [fx(paper(.3, 1500), T('B15', .05 + i * .1), .15) for i in range(3)]
a = T('B16', 1.3); chip([60, 64, 67, 72, 76, 79], .06, .05, a - .1); flut(a, E_('B17', .3), 11); [fx(modes([(210, .8, .05), (1500, .5, .02)], .2), a + .8 + i * .15, .22, (-.4, .4)[i % 2]) for i in range(6)]; walk(T('B17', -.2), E_('B17', .3), 5, g=.09, pan=(-.5, .6))
flut(T('B18', -.7), T('C1', -.9), 20, .07); fx(whoosh(2.2, 160, 900, .8), T('B18', -.3), .22); [fx(ring_(.5), T('B19', .1 + i * .42), .04, (-.6, .6, -.2, .3)[i % 4]) for i in range(7)]
RU = lambda t: (chip([79, 84, 88, 91], .075, .05, t), fx(coin(2093), t + .28, .05))
RU(E_('B19', -.6)); RU(E_('C15', -.8)); RU(E_('D12', -.1)); RU(E_('E12', -.3))
# ---- camp
fx(pop(480), T('C2', .52), .12); [fx(modes([(130, .9, .05), (300, .5, .03)], .2) + lp(nz(.2), 800) * ex(.2, .02) * .5, T('C3', 1.0 + i * .3), .35, -.3 + i * .3) for i in range(3)]; fx(whoosh(.5, 500, 1100, .5), E_('C4', -.7), .12); fx(coin(1500), E_('C4', -.1), .05)
walk(T('C5', -.35), T('C7', -.25), 2.3, snow, .13); [fx(modes([(130, .9, .05), (300, .5, .03)], .2), T('C7', o), g) for o, g in ((.0, .2), (.75, .2), (1.55, .45))]; chip([72, 79, 84], .07, .05, T('C7', 1.65))
t = T('C8', -.1)
while t < E_('C8', -.2): d = rng.uniform(.06, .12); fx(bp(nz(d), 1800, 5200) * np.sin(np.pi * tt(d) / d), t, .06, -.4); t += d + rng.uniform(.03, .1)
fx(pop(600), T('C9', .25), .1); fx(pop(560), T('C10', 1.6), .08); fx(pop(380), T('C11', .1), .08); fx(stamp(), T('C12', .4), .4)
a = T('C13', -.55); boom = lambda d=2.2: lp(nz(d), 130) * ex(d, .55) * 4 + lp(nz(d), 500) * ex(d, .12)
for o, g in ((.5, .30), (1.5, .24), (1.72, .3), (3.0, .2)): fx(boom(), a + o, g, rng.uniform(-.5, .5))
q = tt(4.4); fx(fade(np.sin(2 * np.pi * np.cumsum(330 + 110 * np.sin(2 * np.pi * .23 * q - 1.4)) / SR) * .7 + .2 * np.sin(4 * np.pi * np.cumsum(330 + 110 * np.sin(2 * np.pi * .23 * q - 1.4)) / SR), .8, 1.2), a, .018, -.5)
for i in range(4): fx(hp(nz(.35), 2500) * ex(.35, .09), T('C13', 1.6 + i * .3), .1, (-.4, .4, -.2, .2)[i])
[fx(pop(700 - i * 90), T('C14', .92 + i * .09), .08) for i in range(4)]; t = T('C15')
while t < E_('C15'): d = rng.uniform(.05, .13); fx(bp(nz(d), 1600, 5000) * np.sin(np.pi * tt(d) / d), t, .045); t += d + rng.uniform(.04, .14)
# ---- town
fx(paper(.25), E_('D4', -1.5), .2); [fx(stamp(), T('D5', 1.7 + o), .45) for o in (0, .5, .9)]; fx(modes([(190, .8, .12), (140, .6, .2)], .4), T('D6', .15), .16); walk(T('D7', -.2), E_('D7', .3), 11, g=.12, pan=(-.7, .7)); [fx(coin(rng.uniform(1500, 2600)), T('D7') + i * .17, .035, rng.uniform(-.7, .7)) for i in range(int(V['D7']['d'] / .17))]
for i in range(3): t = T('D8', -.1) + (V['D8']['d'] + .1) / 3.15 * (i + .85); fx(paper(.14), t - .12, .14); fx(coin((1568, 1760, 2093)[i]), t, .08, -.3 + i * .3)
wood = lambda: modes([(380, .8, .03), (850, .5, .02), (1500, .25, .01)], .15)
for i in range(4): fx(wood(), T('D9', .05 + i * .17 + .25), .3, -.4); fx(wood(), T('D9', .1 + i * .17 + .25), .3, .4)
a, b = T('D9', -.2), T('D10', -.25); amb(bp(nz(b - a), 300, 1800), a, b, .05, .15, .15); chip([67, 72, 76, 79, 84], .07, .045, T('D9', 1.5)); fx(modes([(1300, .5, .015), (2600, .4, .01)], .1), T('D10', 1.2), .2)
a = T('D11', -.8); amb(lp(nz(T('E1', -.8) - a), 130), a, 0, .14, 1.2, .3); hv = lambda: modes([(62, 1, .12), (110, .6, .06)], .5) + lp(nz(.5), 600) * ex(.5, .03) * .6
[fx(hv(), t, .55, .5 - i * .1) for i, t in enumerate(np.arange(a + .5, a + 2.6, .56))]; fx(hv(), T('K1', -.2), .6); fx(stamp(), T('D12', .95), 1.0); fx(hv(), T('D12', .95), .6)
# ---- mooncakes
fx(whoosh(1.1, 300, 1200, .5), T('E2', -.2), .14)
for i, (s, n) in enumerate((('E4', 1), ('E5', 2), ('E6', 3), ('E7', 4))): fx(whoosh(.7, 240, 800, .5), T(s, -.25), .13); fx(paper(.2), E_(s, -.95), .16); fx(coin(1500 + 180 * i), E_(s, -.5), .1); fx(modes([(2400, .6, .06), (3600, .4, .05)], .3), E_(s, -1.12), .05)
q = tt(.6); fx(bp(np.sign(np.sin(2 * np.pi * np.cumsum(70 + 40 * q) / SR)), 600, 2600) * np.sin(np.pi * q / .6), T('E9', -.6), .06); fx(modes([(160, .8, .08), (420, .4, .04)], .3), T('E9', -.3), .22); w = tt(1.6); fx(fade(bp(nz(1.6), 300, 900) * (np.sin(2 * np.pi * 22 * w) > 0), .3, .4), T('E9', .5), .035, .3)
[(fx(coin(1700 + 200 * i), T('E10', o), .1, (0, .4, -.4)[i]), fx(pop(600 + 80 * i), T('E10', o), .07)) for i, o in enumerate((.7, 1.9, 3.1))]; fx(pop(520), T('E12', .5), .09); fx(pop(400), T('E12', 1.9), .09)
# ---- the line
for i in range(17): t = T('F4', -.1) + (i + .6) / 1.25 if i < 3 else T('F5', -.35) + (i + .6 - 3) / 3.2; (fx(modes([(440 * 2 ** (([62, 65, 69, 72, 74, 77, 81, 84][min(7, i // 2)] - 69) / 12), .8, .4), (880 * 2 ** (([62, 65, 69, 72, 74, 77, 81, 84][min(7, i // 2)] - 69) / 12), .3, .2)], 1.0), t, .05, np.sin(i * .62) * .6) if t < T('F6', -.4) else None)
fx(whoosh(.7, 220, 900, .8), T('F7', -.25), .22); fx(stamp(), T('F7', .4), .5); [fx(key(), T('F8') + i * (V['F8']['d'] - .3) / 33, .05) for i in range(33)]
d = T('F9', 1.0); fx(modes([(180, .8, .15), (120, .7, .25)], .6), d - .1, .2); [fx(modes([(210 - i * 5, .8, .05), (1300, .4, .02)], .2), d + i * .13, .3 * .93 ** i, np.sin(i * .62) * .6) for i in range(17)]
# ---- rain, home
walk(T('G1', -.9), E_('G1', .2), 4.2, lambda: step() * .8 + bp(nz(.09), 900, 4200) * ex(.09, .02) * .4, .2); [fx(modes([(280, .8, .03), (620, .5, .02)], .15), T('M1', -.62 + i * .17), .34) for i in range(2)]
q = tt(.5); fx(bp(np.sign(np.sin(2 * np.pi * np.cumsum(80 + 50 * q) / SR)), 500, 2200) * np.sin(np.pi * q / .5), T('M1', -.3), .03); fx(paper(.55, 900), T('G4', .35), .3); fx(whoosh(.6, 300, 900, .5), T('G4', .4), .14)
a = T('G5', -.8); [fx(modes([(rng.uniform(900, 2300), .7, .02), (3300, .4, .012)], .1), t, .12, -.1) for t in np.sort(rng.uniform(a + .2, a + 2.3, 11))]; fx(modes([(60, .9, .3), (120, .7, .3), (1000, .2, .08)], .8), a + 2.4, .16); fx(blip(988, .22), a + 2.75, .06)
a = E_('G5', .7); [fx(bp(nz(.05), 500, 2600) * ex(.05, .02), t, .05, .1) for t in np.arange(a + .3, a + 2.2, .11)]; amb(sine(120, 3.4) * .5 + sine(180, 3.4) * .3, a, 0, .012, .5, 1)
fx(paper(.5, 1200), T('G6', .9), .5); fx(paper(.3, 2000), T('G6', 1.15), .3); walk(E_('G7', 1.5), DUR - 3, 2.3, g=.12, pan=(.3, -.1))
# ================= score: one tune (the coupon's), passed from hand to hand like the coupon
S.seed(12); Ev = []; n = lambda t, i, p, d, v, pan=0., g=1.: Ev.append((t, i, p, d, v, pan, g)) if 0 <= t < DUR - .3 else None; M = S.midi
TUNE = [(0, 'G4', .5), (.5, 'A4', .5), (1, 'C5', 1), (2, 'E5', .5), (2.5, 'D5', .5), (3, 'C5', 1), (4, 'A4', .5), (4.5, 'C5', .5), (5, 'D5', 1.5), (7, 'G4', 1), (8, 'G4', .5), (8.5, 'A4', .5), (9, 'C5', 1), (10, 'G5', .5), (10.5, 'E5', .5), (11, 'D5', 1), (12, 'E5', .5), (12.5, 'D5', .5), (13, 'C5', 2.5)]
CH = [('C3', 'E4', 'G4'), ('A2', 'C4', 'E4'), ('F2', 'C4', 'A4'), ('G2', 'B3', 'D4')]
def tune(t0, t1, inst, bt, tr=0, v=.4, pan=0., reg=0, only=None, stac=1.):
    t = t0
    while t < t1:
        for b, p, d in TUNE:
            if t + b * bt < t1 - .1: n(t + b * bt, inst, M(p) + tr + reg, d * bt * stac, v * rng.uniform(.9, 1.08), pan)
        t += 16 * bt
def groove(t0, t1, bt, tr=0, bass='contrabass_pizz', pl='ukulele', v=.4, minor=False):
    ch = [('A2', 'C4', 'E4'), ('F2', 'C4', 'A4'), ('D3', 'D4', 'F4'), ('E2', 'B3', 'E4')] if minor else CH; k = 0; t = t0
    while t < t1 - .15:
        c = ch[(k // 4) % 4]; q = k % 4
        if q in (0, 2): n(t, bass, M(c[0]) + tr + (7 if q == 2 else 0), bt * .8, v * 1.05, 0)
        else: [n(t + j * .012, pl, M(x) + tr, bt * .5, v * .62, .3) for j, x in enumerate(c[1:])]
        t += bt; k += 1
UK, MB, GL, CL, AC, TB, KO, PN = 'violins_pizz', 'marimba', 'glockenspiel', 'clarinet', 'harmonica', 'tuba_stac', 'dan_tranh', 'upright'; R = S.REG
B = .5; 
groove(.1, T('A7', -.45), B, pl=UK, v=.42); tune(4 * B + .1, T('A7', -.45), MB, B, v=.42, reg=0, pan=-.2)
[n(T('A7', -.3 + i * .32), 'contrabass_pizz', M('E2') - i, .3, .45) for i in range(5)]; tune(T('A8'), T('A10', -.3), UK, B, v=.3, reg=0)
b = E_('A10', .55); [n(b + i * .13, 'timpani', ('C3', 'C3', 'C3', 'G2', 'C3')[i], .6, .5) for i in range(5)]; [n(b + .66, 'trombone', p, 1.1, .5, .2) for p in ('C3', 'G3', 'E4')]; [n(b + .66 + i * .07, GL, p, 1, .4, -.2) for i, p in enumerate(('C5', 'E5', 'G5', 'C6'))]
def pad(a, b, ps, v=.2, inst='cellos'): [n(a, inst if M(p) < 59 else 'violins', p, b - a, v, (-.3, .3)[j % 2]) for j, p in enumerate(ps)]
def arp(a, b, ps, st=.25, v=.22, inst='vibraphone'): [n(t, inst, ps[i % len(ps)], st * 2.5, v, .25 * (-1) ** i) for i, t in enumerate(np.arange(a, b, st))]
arp(T('B1', -.4), T('B3', -.5), ('A3', 'E4', 'C5', 'E4', 'G3', 'D4', 'B4', 'D4')); n(T('B2', .75), 'contrabass_pizz', 'A2', 1, .5)
# co-op: brushed little swing on piano; it runs out of notes when the coupons stop
bt = .46; t0 = T('B3', -.4); groove(t0, T('B8', -.4), bt, tr=5, pl=PN, v=.4); tune(t0 + 4 * bt, T('B8', -.4), CL, bt, tr=5, v=.34, reg=0, pan=-.3)
groove(T('B8', -.3), T('B10', -.2), bt * 1.12, tr=5, pl=PN, v=.33, minor=True); [n(T('B10', -.1) + i * bt * 1.5, 'contrabass_pizz', ('A2', 'E2', 'A2', 'E2')[i], .5, .3) for i in range(4)]; [n(T('B11') + i * .72, PN, ('E4', 'C4', 'A3')[i], 1.4, .28) for i in range(3)]
pad(T('B12', .9), T('B14', -.5), ('A2', 'E3', 'C4'), .22); [n(T('B14', .1 + i * .42), TB, ('F2', 'E2', 'D#2')[i], .3, .45) for i in range(3)]; n(T('B15', .2), TB, 'A1', .9, .4)
a = T('B16', 1.25); groove(a, T('B18', -.7), bt, tr=5, pl=PN, v=.44); tune(a, T('B18', -.7), 'violins', bt, tr=5, v=.32, pan=-.3)
k = 0; t = T('B18', -.3)
while t < T('C1', -1.4): n(t, PN, M('F3') + (k * 5) % 24, .18, .3 + .008 * min(k, 25), (-.4, .4)[k % 2]); n(t, 'contrabass_pizz', M('F2') + k % 7, .2, .3) if k % 2 == 0 else None; t += max(.13, .34 - k * .012); k += 1
# camp: bare, low; harmonica-ish tune, stops dead for the raid
arp(T('C1', -.7), T('C2', -.2), ('A3', 'E4', 'C5', 'E4')); bt = .62; pad(T('C2'), T('C3', -.3), ('D3', 'A3'), .2); groove(T('C3', -.3), T('C5', -.35), bt, tr=-3, pl=UK, v=.32, minor=True); tune(T('C3', -.3) + bt, T('C5', -.35), AC, bt, tr=-3, v=.26, pan=-.2)
bt = .435; groove(T('C5', -.35), T('C7', 1.6), bt, tr=-3, pl=UK, v=.36); tune(T('C5', -.35), T('C7', 1.6), 'bassoon', bt, tr=-3, v=.36, reg=-12); [n(T('C7', 1.65), 'violins', p, .9, .32) for p in ('A4', 'C#5', 'E5')]
bt = .55; groove(T('C8', -.3), T('C13', -.6), bt, tr=-3, pl=UK, v=.33, minor=True); tune(T('C8', -.3) + 2 * bt, T('C13', -.6), AC, bt, tr=-3, v=.24, pan=-.2)
pad(T('C13', -.4), T('C14', -.2), ('D2', 'A2', 'D#3'), .28); pad(T('C14'), T('D1', -.9), ('D3', 'A3', 'F4'), .2); tune(T('C14', .3), T('D1', -.9), PN, .5, tr=-3, v=.24)
# town: an oom-pah that gets faster as the money does
arp(T('D1', -.7), T('D3', -.4), ('A3', 'E4', 'C5', 'E4')); t = T('D3', -.2); k = 0; e = T('D11', -.85)
while t < e:
    sp = np.interp(t, [T('D3'), T('D6'), T('D7'), T('D9'), e], [.56, .5, .36, .33, .42]); c = CH[(k // 3) % 4]; q = k % 3
    n(t, TB if q == 0 else AC, M(c[0]) + 2 if q == 0 else M(c[1]) + 2, sp * .7, .42 if q == 0 else .22, 0 if q == 0 else .3); n(t, AC, M(c[2]) + 2, sp * .6, .2, .3) if q else None
    m = TUNE[(k // 1) % len(TUNE)]; n(t, CL if t < T('D7', -.2) else 'violins', M(m[1]) + 2 + (12 if t > T('D9', -.2) else 0), sp * .9, .33, -.3); t += sp; k += 1
[n(T('D11', -.7) + i * .56, 'contrabass_pizz', ('D2', 'D2', 'C#2', 'C2')[i], .5, .5) for i in range(4)]; pad(T('D11'), T('D12', .9), ('D2', 'A2', 'D#3', 'G#3'), .3); [n(T('K1', -.2), 'trombone', p, 1.6, .55) for p in ('D2', 'A2')]
# mooncakes: plucked, sly, the same tune in pentatonic; silence for the empty box
arp(T('E1', -.7), T('E2', -.3), ('A3', 'E4', 'C5', 'E4')); bt = .5; groove(T('E2', -.2), T('E8', -.6), bt, tr=-5, pl=KO, v=.36); tune(T('E2', -.2) + 4 * bt, T('E8', -.6), KO, bt, tr=-5, v=.4, reg=0, pan=-.2)
n(T('E9', .1), 'contrabass_pizz', 'C2', 1, .4); n(T('E9', .55), 'contrabass_pizz', 'G1', 1.2, .35); groove(T('E10', -.2), T('E11', -.2), bt, tr=-5, pl=KO, v=.36); [n(T('E11') + i * .5, 'contrabass_pizz', ('A2', 'G2', 'F2', 'E2', 'D2')[i], .4, .4) for i in range(5)]; tune(T('E12'), T('F1', -.9), KO, .62, tr=-5, v=.3)
# the line: the tune at last whole, strings joining one by one
arp(T('F1', -.7), T('F3', -.3), ('A3', 'E4', 'C5', 'E4'), .3); a, b = T('F3', -.3), T('F6', -.4); q = (b - a) / 4; [pad(a + i * q, a + (i + 1.12) * q, c, .16 + .045 * i) for i, c in enumerate((('C3', 'G3'), ('A2', 'E3', 'C4'), ('F2', 'C3', 'A3', 'F4'), ('G2', 'D3', 'B3', 'D4', 'G4')))]; tune(a, b, PN, q / 5.2, v=.34)
[pad(T('F6', -.4), T('F7', -.3), ('A2', 'E3', 'C4'), .2), pad(T('F7', -.2), T('F9', -.5), ('F2', 'C3', 'A3'), .2), pad(T('F9', -.5), T('F9', .85), ('G2', 'D3', 'B3'), .2)]; pad(T('F10', -.3), T('G1', -1), ('A2', 'E3'), .16); [n(T('F10', .2) + i * .9, PN, ('E4', 'C4', 'A3')[i], 1.8, .26) for i in range(3)]
# rain → home: piano alone; the photograph gets the full tune
bt = .4; arp(T('G1', -.8), T('M1', -.8), ('A2', 'E3', 'A3', 'C4', 'E4', 'C4', 'A3', 'E3'), .2, .3, PN); tune(T('M1', -.6), T('G5', -.9), PN, .74, v=.2); arp(T('G5', -.7), E_('G5', .5), ('F2', 'C3', 'A3', 'C4', 'G2', 'D3', 'B3', 'D4'), .28, .22, PN)
a = E_('G5', 1.0); bt = .62; [pad(a + i * 4 * bt, a + (i + 1.1) * 4 * bt, c, .24) for i, c in enumerate((('C3', 'G3', 'E4'), ('A2', 'E3', 'C4')))]; tune(a, T('G6', -.2), PN, bt, v=.42); tune(a + 4 * bt, T('G6', -.2), 'violins', bt, v=.16)
pad(T('G6'), T('M3', -.5), ('F2', 'C3', 'A3'), .15); tune(T('M3'), E_('G7', 1.2), PN, .72, v=.24); a = E_('G7', 1.3); groove(a, DUR - 1.6, .52, pl=UK, v=.36); tune(a, DUR - 1.8, MB, .52, v=.34); tune(a, DUR - 1.8, 'violins', .52, v=.18, reg=0); [n(DUR - 1.6, i, p, 1.5, .34) for i, p in ((PN, 'C3'), (PN, 'G4'), (GL, 'C6'), (PN, 'E5'))]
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
    x, sr = sf.read(f"{H}/voice/out/{v['id']}.wav"); x = x if x.ndim == 1 else x.mean(1); x = soxr.resample(x, sr, SR); x = hp(x, 75); x = compress(x / (np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2)) + 1e-9) * .12, .2, 2.6); x *= {'M1': 1.05, 'M2': 1.0, 'M3': 1.05, 'K1': 1.15}.get(v['id'], 1.)
    if v['id'] == 'K1': y = np.pad(x, (0, int(.6 * SR))); [y.__setitem__(slice(int(o * SR), int(o * SR) + len(x)), y[int(o * SR):int(o * SR) + len(x)] + x * k) for o, k in ((.09, .22), (.19, .14), (.31, .08))]; x = y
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

"""Sound for the 15 s sample: foley, two rooms, a small noir band, voices → out/mix.wav (all times from story.js)"""
import sys, os, json, re, numpy as np, soundfile as sf, soxr
H = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
src = open(H + '/story.js', encoding='utf-8').read(); DUR = float(re.search(r'DUR = ([\d.]+)', src)[1])
VO = [(a, float(b)) for a, b in re.findall(r"\['(\w+)', ([\d.]+)\]", src)]
arr = lambda n: [float(x) for x in re.search(n + r" = \[([^\]]+)\]", src)[1].split(',')]
LAMP, RING, TOSS = arr('LAMP'), arr('RING'), arr('TOSS'); SHRUG = float(re.search(r'SHRUG = ([\d.]+)', src)[1]); LAND = .62
rng = np.random.default_rng(11); N = int((DUR + .1) * SR); FX = np.zeros((N, 2)); MU = np.zeros((N, 2)); VX = np.zeros((N, 2))
nz = lambda d: rng.standard_normal(int(round(d * SR))); tt = lambda d: np.arange(int(round(d * SR))) / SR; ex = lambda d, k: np.exp(-tt(d) / k); sine = lambda f, d: np.sin(2 * np.pi * f * tt(d))
def modes(fs, d): return sum(a * sine(f, d) * ex(d, k) for f, a, k in fs)
def fade(x, a=.01, b=.05): n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
# rooms
d = 3.1; hum = (.5 * sine(50, d) + .35 * sine(100, d) + .1 * sine(300, d)) * .02 + bp(nz(d), 80, 400) * .012; add(FX, fade(hum, .4, .3), 0, 1); add(FX, fade(bp(np.sign(sine(100, 2.6)) * (1 + .5 * lp(nz(2.6), 9) * 8), 1800, 5200) * .012, .05, .3), .43, 1, .6)
add(FX, fade(hum[:int(2.3 * SR)], .05, .05), 7.9, .9)
for a, b in ((4.8, 7.9), (10.1, 18.6), (52.6, 62)): add(FX, fade(lp(nz(b - a), 500) * .012 + hp(nz(b - a), 5000) * .0012, .1, .1), a, 1); 
for i, t in enumerate(np.arange(5.0, 62, .5)):
    if not (7.9 <= t < 10.1 or 18.2 <= t < 52.6): add(FX, modes([(1900 if i % 2 else 1500, .6, .008), (3300, .3, .005), (420, .4, .02)], .1), t, .05, -.55)
# lamp switch, flicker
for i, t in enumerate(LAMP): add(FX, modes([(210, .7, .05), (1300, .5, .02), (2900, .4, .012)], .3) + hp(nz(.3), 2500) * ex(.3, .004) * .5, t, (.5, .16, .42)[i]); add(FX, modes([(2100, .4, .25), (3170, .25, .3), (4630, .15, .2)], 1.0), t, .05, .2)
# whip into the line, the rush, the arrival
def whoosh(d, f0, f1, peak=.6): x = nz(d); q = tt(d) / d; f = f0 * (f1 / f0) ** q; ph = np.cumsum(f) / SR * 2 * np.pi; y = lp(x * np.cos(ph), 380) * 3 + bp(x, 200, 900) * .5; e = np.where(q < peak, (q / peak) ** 2, ((1 - q) / (1 - peak)) ** 1.4); return y * e
add(FX, whoosh(.62, 300, 2600, .55), 2.68, .55); r = tt(1.85); w = bp(nz(1.85), 120, 1400) * (.35 + .65 * (r / 1.85) ** 2) + .25 * np.sin(2 * np.pi * np.cumsum(70 + 160 * (r / 1.85) ** 2) / SR); pul = .6 + .4 * np.sin(2 * np.pi * np.cumsum(9 + 16 * r) / SR); add(FX, fade(w * pul, .05, .04), 2.95, .3)
for k in range(26): t = 3.0 + 1.7 * (k / 26) ** .8; add(FX, modes([(rng.uniform(900, 2400) * (1 + k / 40), 1, .01)], .06), t, .045, np.sin(k * 1.7) * .8)
add(FX, whoosh(.5, 700, 4200, .85), 4.32, .5)
# bell: two gongs struck 22×/s, starts before the cut (J-cut)
def bell(d): 
    y = np.zeros(int((d + .9) * SR)); 
    for i in range(int(d * 22)): f = (1180, 1410)[i % 2]; s = modes([(f, .8, .28), (f * 2.76, .35, .12), (f * 5.4, .16, .05)], .8) * rng.uniform(.8, 1); a = int(i / 22 * SR); y[a:a + len(s)] += s[:len(y) - a]
    return y
add(FX, lp(bell(.36), 2200), RING[0], .045); add(FX, bell(.38), RING[1], .1, .05)
# handset jump and small Bakelite knocks on nods
def knock(v=1, p=1): return modes([(640 * p, .8, .018), (1450 * p, .5, .01), (2700 * p, .25, .006), (190 * p, .5, .03)], .12) * v
def creak(d, f): q = tt(d); return bp(np.sign(np.sin(2 * np.pi * np.cumsum(f + 60 * np.sin(9 * q)) / SR)), 700, 3000) * np.sin(np.pi * q / d) * .3
for t, v in ((5.16, 1), (5.25, .5), (6.75, .35), (7.23, .35), (7.60, .35)): add(FX, knock(v), t, .3)
add(FX, creak(.25, 90), 7.5, .1); add(FX, creak(.3, 60), 1.62, .16); add(FX, modes([(62, 1, .16), (110, .4, .08)], .6), 1.74, .55)
# dial: ratchet out, governor purr back
for i in range(12): add(FX, knock(1, 2.2), 8.16 + i * .062, .11, .1)
q = tt(.76); add(FX, fade((bp(nz(.76), 1400, 4200) * .5 + .3 * np.sin(2 * np.pi * 420 * q)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 26 * q))), .02, .04), 8.9, .11, .1); add(FX, knock(1, 1.1), 9.66, .3)
# rummaging in the bag
t = 10.15
while t < SHRUG - .2: L = rng.uniform(.06, .19); x = nz(L); add(FX, (bp(x, 500, 2600) + hp(x, 3500) * .25) * np.sin(np.pi * tt(L) / L), t, rng.uniform(.03, .1), .4); t += L + rng.uniform(.0, .06)
metal = lambda b, k: [(b, .8, k), (b * 1.51, .5, k * .8), (b * 2.63, .4, k * .6), (b * 4.1, .2, k * .4)]
hits = [modes(metal(3100, .12), .5), modes([(1700, .9, .012), (3900, .5, .008)], .1), modes([(900, .7, .015), (2300, .5, .01)], .1), modes([(120, 1, .05)], .25) + lp(nz(.25), 500) * ex(.25, .03) * .6, modes(metal(4200, .35), 1.0)]
for i, T in enumerate(TOSS): 
    add(FX, whoosh(.3, 500 + i * 120, 1500 + i * 200, .3), T, .1, .3); p = (-.1, .5, .2, -.3, .35)[i]; add(FX, hits[i], T + LAND, (.2, .3, .28, .5, .13)[i], p); add(FX, hits[i], T + LAND + .3, (.09, .13, .12, .2, .06)[i], p)
for k in range(9): add(FX, hits[4][:int(.2 * SR)], TOSS[4] + LAND + .36 + .5 * (1 - .8 ** k) * .9, .035, .35) if TOSS[4] + LAND + .36 < SHRUG else None
add(FX, whoosh(.4, 300, 900, .4), SHRUG - .12, .16, .1); add(FX, knock(1, .9), SHRUG + .27, .3); 
for t in (SHRUG + .1, 14.06, 14.36): add(FX, modes([(1250, .9, .012), (2500, .4, .008)], .08), t, .13)
num = lambda n: float(re.search(n + r' = ([\d.]+)', src)[1]); LID, PICKUP, HANGUP, DARK, WAKE, STOP = (num(n) for n in ('LID', 'PICKUP', 'HANGUP', 'DARK', 'WAKE', 'STOP')); PR = arr('PICRING')
# ---- the machine: lid pops, lamps wake with small relay ticks and a hum
add(FX, creak(.35, 120), LID - .33, .2); add(FX, modes(metal(620, .25), 1.0) + knock(1, .6)[:1] if 0 else modes(metal(620, .25), 1.0), LID, .16, -.1); add(FX, modes(metal(380, .3), 1.2), LID + .78, .13, .5)
for i in range(46): add(FX, modes([(rng.uniform(2200, 5200), 1, .006)], .04), LID + .18 + .5 * rng.random() + i * .055, .035 * rng.uniform(.5, 1.2), rng.uniform(-.7, .7))
x = (sine(100, 2.9) * .5 + sine(200, 2.9) * .3 + sine(301, 2.9) * .12) * .05; add(FX, fade(x, .5, .08), LID + .2, 1); add(FX, whoosh(.75, 200, 3800, .85), 17.95, .55)
# ---- the meadow: breeze, birds, crickets after sunset
d = 11.4; w = lp(nz(d), 900) * (.6 + .4 * np.sin(2 * np.pi * .23 * tt(d))); add(FX, fade(w * .05, .15, .25), 18.55, 1, -.2); add(FX, fade(lp(nz(d), 700) * .03, .15, .25), 18.55, 1, .5)
def chirp(f, n): return np.concatenate([np.concatenate([np.sin(2 * np.pi * np.cumsum(np.linspace(f, f * rng.uniform(1.15, 1.5), int(.055 * SR))) / SR) * np.hanning(int(.055 * SR)), np.zeros(int(.035 * SR))]) for _ in range(n)])
for t, f, n_, pn in ((18.8, 3400, 3, -.6), (19.5, 4100, 2, .7), (21.35, 3700, 4, .5), (23.6, 3300, 2, -.7), (26.2, 3900, 3, .6)): add(FX, chirp(f, n_), t, .035, pn)
cr = np.sin(2 * np.pi * 4300 * tt(2.6)) * (np.sin(2 * np.pi * 17 * tt(2.6)) > .2) * (np.sin(2 * np.pi * 1.4 * tt(2.6)) > -.3); add(FX, fade(lp(cr, 6000), .8, .2), 27.2, .012, .6)
for t in (PR[0], PR[0] + .6): add(FX, bell(.36), t, .06, .05)
add(FX, knock(1), PICKUP, .3)
# the two small ones giggle: tiny bells and squeaks on every hop
for i in range(17):
    t = 24.45 + i * .245
    if t < 28.4: f = (1560, 1980, 1760, 2090)[i % 4]; add(FX, modes([(f, .8, .07), (f * 2.76, .3, .03)], .3), t, .05, (-.55, .55)[i % 2]); q = tt(.09); add(FX, np.sin(2 * np.pi * np.cumsum(900 + 500 * np.sin(np.pi * q / .09)) / SR) * np.hanning(len(q)), t + .05, .025, (-.55, .55)[i % 2])
add(FX, knock(1.2, .9), HANGUP, .45); add(FX, modes([(1180, .5, .5), (3257, .2, .2)], 1.2), HANGUP, .05)
# ---- the list: paper running off the desk, the lamp dies
d = 36.6 - 29.9; add(FX, fade(np.tile(hum, 3)[:int(d * SR)], .06, .1), 29.9, .9); x = hp(nz(4.7), 1800) * (.35 + .65 * (np.sin(2 * np.pi * 11 * tt(4.7)) > 0)) ; add(FX, fade(x, .2, .5), 30.0, .035, .1)
for i in range(38): add(FX, knock(1, 2.6), 30.05 + i * .12, .05, .1)
add(FX, creak(.4, 70), 32.3, .16); add(FX, modes([(210, .7, .05), (1300, .5, .02), (2900, .4, .012)], .3), DARK, .55); add(FX, modes([(2100, .4, .25), (3170, .25, .3)], 1.0), DARK, .05)
# ---- the wall: every phone that wakes gives a lamp click and one note of a D-minor eleventh, climbing
wakes = [WAKE + n * .5 if n < 3 else WAKE + 1.4 + 5.0 * ((n - 3) / 45) ** .62 for n in range(48)]; sc = [62, 65, 69, 72, 74, 76, 79, 81, 84, 86]
for i, t in enumerate(wakes): pn = np.sin(i * 2.4) * .8; add(FX, modes([(260, .7, .04), (1500, .5, .015), (3100, .3, .008)], .2), t, .3 if i < 3 else .11, 0 if i < 3 else pn); f = 440 * 2 ** ((sc[min(9, i // 5 + i % 3)] - 69) / 12); add(FX, modes([(f, .8, .35), (f * 2.76, .22, .12)], .9), t + .03, .06 if i < 3 else .035, pn)
d = 46.2 - 39; mum = sum(bp(nz(d), a, a * 1.5) * np.clip(np.sin(2 * np.pi * (2.2 + k * .37) * tt(d) + k) * np.sin(2 * np.pi * (.7 + k * .21) * tt(d) + 2 * k), 0, 1) for k, a in enumerate((260, 380, 520, 700, 950, 1300))); add(FX, fade(mum * np.linspace(.2, 1, len(mum)), .5, .15), 39, .05, -.4); add(FX, fade(np.roll(mum, 9000) * np.linspace(.2, 1, len(mum)), .5, .15), 39, .05, .4)
for i in range(26): L = rng.uniform(.08, .2); x = nz(L); add(FX, bp(x, 900, 5000) * np.sin(np.pi * tt(L) / L), 43.3 + i * .11, .045, rng.uniform(-.8, .8))
# ---- the bank: slips slide into the slot, a small stamp closes it
add(FX, whoosh(.3, 500, 2200, .5), 46.05, .25)
for i in range(11):
    t = 46.2 + i * .22 + .62
    if t < 48.9: x = nz(.16); add(FX, hp(x, 1500) * np.sin(np.pi * tt(.16) / .16), t - .12, .06, (-.4, .4, 0)[i % 3]); add(FX, modes(metal(900, .05), .3), t + .06, .07, (-.4, .4, 0)[i % 3])
# ---- rage against applause: hard cuts, a dead stop
for a, b in ((49.0, 50.0), (50.6, 51.2), (51.72, STOP)):
    q = tt(b - a); g_ = np.sign(np.sin(2 * np.pi * np.cumsum(150 + 60 * np.sin(2 * np.pi * 6.5 * q) + 30 * np.sin(2 * np.pi * 17 * q)) / SR)); x = np.tanh((bp(g_, 380, 1100) + .7 * bp(g_, 1500, 2700)) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 4.1 * q))) * 3); add(FX, fade(x, .01, .01), a, .11); add(FX, lp(bell(b - a), 5000)[:int((b - a) * SR)], a, .035)
    for k in range(int((b - a) / .083)): add(FX, knock(1, rng.uniform(.6, 1.2)), a + k * .083, .2, rng.uniform(-.3, .3))
for a, b in ((50.0, 50.6), (51.2, 51.72)):
    for k in range(int((b - a) * 95)): t = a + rng.random() * (b - a - .02); add(FX, bp(nz(.03), 900, 3200) * ex(.03, .007), t, rng.uniform(.06, .2), rng.uniform(-.9, .9))
    for k in range(5): add(FX, modes([(1570 * (1, 1.19, 1.5)[k % 3], .8, .1)], .3), a + k * .11, .05, (-.6, .6)[k % 2])
add(FX, whoosh(.45, 400, 1500, .4), 51.72, .2); add(FX, lp(nz(.2), 700) * ex(.2, .04), STOP + .02, .5); add(FX, creak(.35, 55), STOP + .05, .14)
# ---- granny again
add(FX, creak(.25, 80), 56.8, .1); 
for t in (60.9, 61.2): add(FX, modes([(1250, .9, .012), (2500, .4, .008)], .08), t, .1)
# band: 120 BPM, D minor; stops dead when she looks at us
S.seed(5); E = []
n = lambda t, i, p, d, v, pan=0, g=1: E.append((t, i, p, d, v, pan, g))
n(.45, 'contrabass_pizz', 'D2', 1.6, .6, 0, 1.5); n(.45, 'cellos', 'D2', 2.3, .16, -.2); n(.45, 'cellos', 'G#2', 2.3, .1, .2); n(1.74, 'bassoon', 'D2', .9, .5, -.1, .9); n(1.74, 'timpani', 'D2', 1.2, .5, 0, 1.6); n(1.74, 'contrabass_pizz', 'D2', 1, .8, 0, 1.6); n(1.74, 'vibraphone_hard', 'G#4', 1.3, .4, .3, .9); n(1.74, 'vibraphone_hard', 'C#5', 1.3, .4, .3, .9)
for i in range(7): n(3.1 + i * .22, 'violins', S.midi('A4') + i, .3, .13 + .02 * i, (-1) ** i * .4)
bass = ['D2', 'F2', 'A2', 'C3', 'B2', 'A2', 'G#2', 'E2']
for i, t in enumerate(np.arange(5.5, SHRUG - .3, .5)): n(t, 'contrabass_pizz', bass[i % 8], .45, .62, -.05, 1.5); n(t + (.25 if i % 2 else 0), 'hihat:closed' if 0 else 'vibraphone', ('F4', 'A4', 'D5', 'C5', 'G#4', 'B4', 'E5', 'C#5')[i % 8], .5, .2 if i % 2 else .13, .35, .8)
for t, p, d in ((5.75, 'A4', .22), (6.0, 'D5', .2), (6.25, 'C5', .2), (6.5, 'A4', .45), (7.25, 'F4', .2), (7.5, 'G#4', .35), (10.5, 'D5', .15), (10.75, 'C5', .15), (11.0, 'A4', .3), (11.5, 'B4', .15), (11.75, 'C5', .15), (12.0, 'D5', .3), (12.5, 'E5', .12), (12.63, 'F5', .12), (12.75, 'G#5', .25)): n(t, 'clarinet', p, d, .3, .25, .42)
for t, p in ((8.0, 'D3'), (8.5, 'C#3'), (9.0, 'C3'), (9.5, 'B2')): n(t, 'bassoon_stac', p, .3, .55, -.3, .9)
n(14.28, 'glockenspiel', 'A6', 1.2, .35, -.2, 1.3); n(14.32, 'vibraphone', 'D5', 1.2, .35, -.1, 1.1); n(14.5, 'contrabass_pizz', 'D2', .6, .6, 0, 1.5)
MU[:] = 0; # meadow waltz-less stroll in F: pizz and clarinet, thinning out as the sun goes
for i, t in enumerate(np.arange(18.6, 28.6, .5)): b = ('F2', 'C3', 'A2', 'C3', 'D2', 'A2', 'G2', 'C3')[i % 8]; n(t, 'contrabass_pizz', b, .4, .5, -.05, 1.3); 
for i, t in enumerate(np.arange(18.85, 28.4, .5)): n(t, 'vibraphone', ('A4', 'C5', 'F5', 'E5', 'D5', 'F5', 'B4', 'E5')[i % 8], .5, .2, .35, .75)
for t, q, d in ((18.6, 'C5', .4), (19.0, 'F5', .4), (19.5, 'A5', .9), (21.6, 'G5', .3), (22.0, 'F5', .3), (22.5, 'D5', .7), (23.6, 'C5', .25), (24.6, 'A4', .15), (24.85, 'C5', .15), (25.1, 'F5', .15), (25.35, 'A5', .3), (26.1, 'G5', .15), (26.35, 'F5', .15), (27.2, 'D5', .6), (28.0, 'C5', .8)): n(t, 'clarinet', q, d, .32, .25, .42)
# den: low cellos, one step up at the question
for t, q in ((30.0, 'D2'), (31.6, 'D2'), (33.1, 'F2'), (34.6, 'G#2')): n(t, 'cellos', q, 1.7, .22, -.2); n(t, 'contrabass_pizz', q, .8, .6, 0, 1.4)
for t, q in ((30.8, 'D3'), (31.3, 'C#3'), (32.4, 'C3'), (33.9, 'B2')): n(t, 'bassoon_stac', q, .3, .5, -.3, .8)
# the wall: ostinato that adds a voice every two bars
W0 = 37.3
for i, t in enumerate(np.arange(W0 + 1.5, 46.0, .25)): k = (t - W0 - 1.5) / 7.2; n(t, 'contrabass_pizz' if i % 2 == 0 else 'bassoon_stac', ('D2', 'D3', 'F2', 'D3', 'A2', 'D3', 'C3', 'A2')[i % 8], .22, .4 + .3 * k, -.1, 1.1 + .4 * k); 
for j, (t, ch) in enumerate(((39.8, ('D3', 'A3')), (41.8, ('F3', 'C4')), (43.8, ('A#3', 'D4', 'F4')), (45.0, ('A3', 'C#4', 'E4', 'A4')))): [n(t, 'violins' if S.midi(c) > 58 else 'cellos', c, (2.0, 2.0, 1.2, 1.2)[j], .24 + .09 * j, .3 * (-1) ** q) for q, c in enumerate(ch)]
for t in (39.8, 41.8, 43.8, 45.0): n(t, 'timpani', 'D2' if t < 44.5 else 'A2', 1.0, .4 + (t - 39) * .05, 0, 1.4)
for i, t in enumerate(np.arange(46.2, 48.9, .25)): n(t, 'contrabass_pizz', ('D2', 'A2', 'F2', 'A2')[i % 4], .2, .6, 0, 1.4); n(t, 'vibraphone_hard', ('D5', 'F5', 'A5', 'C#5')[i % 4], .2, .25, .3, .7)
for i, t in enumerate(np.arange(49.0, 51.75, .125)): n(t, 'contrabass_pizz' if i % 2 == 0 else 'bassoon_stac', S.midi('D2') + i // 2 % 12, .11, .75, 0, 1.4)
for i, t in enumerate(np.arange(49.0, 52.1, .5)): n(t, 'timpani', 'D2', .4, .6, 0, 1.4)
# granny's coda: the opening theme, slower, resolving to D major on the last look
for i, t in enumerate(np.arange(53.1, 56.9, .5)): n(t, 'contrabass_pizz', bass[i % 8], .45, .5, -.05, 1.3); n(t + .25, 'vibraphone', ('F4', 'A4', 'D5', 'C5')[i % 4], .5, .17, .35, .75)
for t, q, d in ((53.1, 'A4', .3), (53.6, 'D5', .3), (54.1, 'C5', .3), (54.6, 'A4', .7), (55.6, 'F4', .3), (56.1, 'E4', .6)): n(t, 'clarinet', q, d, .26, .25, .42)
for q, t in (('D2', 60.95), ('D3', 60.95)): n(t, 'contrabass_pizz', q, 1.6, .6, 0, 1.5)
for k, q in enumerate(('F#4', 'A4', 'D5', 'F#5')): n(61.0 + k * .07, 'vibraphone', q, 3.2, .36, -.2 + k * .15, 1.0)
for q in ('D3', 'A3', 'F#4'): n(61.0, 'cellos' if q != 'F#4' else 'violins', q, 3.6, .17, .1)
m = S.render(E, DUR + .1); m = m[:N]; MU[:len(m)] += m
for i, t in enumerate(np.concatenate([np.arange(5.5, SHRUG - .3, .25), np.arange(18.6, 28.5, .25), np.arange(39.8, 49, .25), np.arange(53.1, 56.8, .25)])):   # brushes
    L = .16 if i % 2 == 0 else .07; add(MU, bp(nz(L), 2200, 8000) * np.sin(np.pi * tt(L) / L) ** 1.5, t + (.04 if i % 2 else 0), .035 if i % 4 != 2 else .06, -.25)
cut = int((SHRUG - .12) * SR); c2 = int(14.2 * SR); k = np.ones(N); k[cut:cut + 2400] = np.linspace(1, 0, 2400); k[cut + 2400:c2] = 0; k[int(14.95 * SR):int(17.9 * SR)] *= np.concatenate([np.linspace(1, 0, 4800), np.zeros(int(17.9 * SR) - int(14.95 * SR) - 4800)]); k[int((HANGUP - .05) * SR):int(29.9 * SR)] = 0; k[int(STOP * SR):int(53.0 * SR)] = 0; k[int(56.95 * SR):int(60.85 * SR)] = 0; MU *= k[:, None]
MU = S.room(MU, .45, .16); MU = (MU if MU.ndim == 2 else np.stack([MU, MU], 1))[:N]; MU = np.pad(MU, ((0, N - len(MU)), (0, 0)))
# voices
for id, t in VO:
    x, sr = sf.read(os.environ.get('D2_WAV') if id == 'D2' and os.environ.get('D2_WAV') else f'{H}/voice/out/{id}.wav'); x = soxr.resample(x, sr, SR); x = x / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) * .12
    if id == 'D1': x = np.tanh(hp(x, 110) * 2.4) * .42 + bp(x, 500, 3000) * .35; x = np.concatenate([x, np.zeros(int(.5 * SR))]); x = x + .2 * np.roll(lp(x, 1800), int(.043 * SR)) + .12 * np.roll(lp(x, 1400), int(.081 * SR))
    if id in ('D2', 'D3'): x = hp(x, 150)   # 老太太由 tools/qwen_voice.py、qwen_clone.py 生成
    add(VX, compress(hp(x, 80), .2, 3), t, {'D1': 1.15, 'D2': 1.05, 'D3': 1.1, 'L13': 1.15, 'L14': 1.15}.get(id, 1.0), 0)
env = uniform_filter1d(np.abs(VX).max(1), int(.12 * SR)); duck = 1 - .62 * np.clip(env / .05, 0, 1); busy = np.ones(N); [busy.__setitem__(slice(int((t - .1) * SR), int((t + 2.7) * SR)), .3 if i in ('L13', 'L14') else .5) for i, t in VO if i in ('L11', 'L12', 'L13', 'L14', 'L15')]; duck = uniform_filter1d(duck * busy, int(.1 * SR))   # denser scenes duck harder
r = lambda a: float(20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)); MU *= 10 ** ((-29.5 - r(MU)) / 20); FX *= .72; out = VX * 1.15 + FX * (1 - .75 * (1 - duck))[:, None] + MU * duck[:, None]
print('rms dB: voice %.1f  fx %.1f  music %.1f' % (r(VX), r(FX), r(MU)))
for id, t in VO: a, b = int(t * SR), int((t + 1.2) * SR); print(id, 'voice over bed %.1f dB' % (r(VX[a:b]) - r(out[a:b] - VX[a:b])), end='; ')
os.makedirs(H + '/out', exist_ok=True); sf.write(os.environ.get('MIX_OUT', H + '/out/mix.wav'), np.stack([limit(c, .46) for c in out[:int(DUR * SR)].T * 1.3], 1), SR)

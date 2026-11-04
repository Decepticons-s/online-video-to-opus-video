"""Mix: narration + score (music/score.wav) + foley synthesised per material (water, paper, ink, stone, wood, cloth) + ambience.
Times come from events.json (exported from the page). Run from the library root: .venv/bin/python <film>/mix.py
→ out/mix.wav (48 kHz stereo, not normalised: mux.sh brings the film to −14 LUFS)"""
import sys, os, json
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import uniform_filter1d
from scipy.signal import lfilter, resample_poly
from core.audio.sfx import SR, t_, noise, bp, lp, hp, brown, compress, add

D = os.path.dirname(os.path.abspath(__file__))
EV = json.load(open(os.path.join(D, 'events.json')))
DUR, E = EV['dur'], EV['ev']
N = int(DUR * SR)
rng = np.random.default_rng(23)

# ---------- foley, by material ----------
def crash(v=1.):         # the storm's wave falls: a long noisy break + low surge
    d = 2.6; t = t_(d)
    return (bp(noise(d), 200, 5000) * np.exp(-t / .5) * (1 - np.exp(-t / .04)) + lp(brown(d), 400) * np.exp(-t / .9) * 2.2) * v
def brush(d=.4, v=1.):   # a loaded brush on paper: band-passed air with bristle grain
    t = t_(d); x = bp(noise(d), 900, 5500)
    grain = (rng.random(len(t)) < .02) * rng.standard_normal(len(t)) * 2
    return (x + bp(grain, 1500, 7000) * .4) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * v * .5
def drip(v=1.):          # a drop of ink on paper: a short falling "tink" and a soft wet thud
    d = .5; t = t_(d); f = 1250 * np.exp(-t / .02) + 360
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .05) * .6 + lp(noise(d), 900) * np.exp(-t / .03) * .5) * v
def step(v=1.):          # straw sandal on a mountain path
    d = .25; t = t_(d)
    return (bp(noise(d), 300, 2500) * np.exp(-t / .03) + lp(noise(d), 200) * np.exp(-t / .02) * .5) * v * .5
def seal(v=1.):          # the court seal lands: a deep wooden boom, paste and paper
    d = 2.0; t = t_(d)
    boom = np.sin(2 * np.pi * (48 + 70 * np.exp(-t / .03)) * t) * np.exp(-t / .5)
    knock = bp(noise(d), 400, 2200) * np.exp(-t / .02)
    paper = bp(noise(d), 2500, 9000) * np.exp(-t / .12) * .25
    return (boom * 1.2 + knock * .8 + paper) * v
def swish(v=1.):         # the staff cutting the air
    d = .3; t = t_(d)
    return bp(noise(d), 700, 6000) * np.sin(np.pi * t / d) ** 2 * (t / d) * v * .8
def staff(v=1.):         # the blow: a dull crack on cloth and a body-low thud
    d = 1.4; t = t_(d)
    crack = bp(noise(d), 500, 4000) * np.exp(-t / .015) * 1.2
    thud = np.sin(2 * np.pi * (60 + 50 * np.exp(-t / .02)) * t) * np.exp(-t / .25)
    cloth = bp(noise(d), 300, 2500) * np.exp(-t / .15) * .3
    return (crack + thud * 1.1 + cloth) * v
def splatter(v=1.):      # ink flecks landing
    d = .8; x = np.zeros(len(t_(d)))
    for k in range(30):
        s = int(rng.random() ** 1.5 * (d - .05) * SR); L = int(.016 * SR); tt = np.arange(L) / SR
        x[s:s + L] += bp(rng.standard_normal(L), 1500, 7000) * np.exp(-tt / .004) * (.3 + rng.random() * .7)
    return x * v * .45
def cloth(v=1.):
    d = .6; t = t_(d)
    return bp(noise(d), 300, 3000) * np.sin(np.pi * t / d) * v * .35
def stamp(v=1.):         # a seal pressed on paper: wooden thump and fine paper crackle
    d = .7; t = t_(d)
    thud = np.sin(2 * np.pi * (115 + 80 * np.exp(-t / .01)) * t) * np.exp(-t / .08)
    return (thud + bp(noise(d), 600, 2400) * np.exp(-t / .012) * .6 + bp(noise(d), 3000, 9000) * np.exp(-t / .06) * .15) * v

FX = dict(crash=crash, drip=drip, step=step, seal=seal, swish=swish, staff=staff, cloth=cloth, stamp=stamp)
PAN = dict(step=.1, seal=-.05, stamp=.25)

def amb_bed(kind, d):
    t = t_(d)
    if kind == 'storm': return lp(brown(d), 700) * (.7 + .3 * np.sin(2 * np.pi * t / 1.7)) * 2.2 + bp(noise(d), 500, 4000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * t / 1.3))) * .35
    if kind == 'lap': return bp(noise(d), 180, 1200) * (.35 + .65 * np.abs(np.sin(2 * np.pi * t / 3.1))) * .25
    if kind == 'stone': return lp(brown(d), 250) * .9
    if kind == 'wind': return hp(lp(brown(d), 900), 150) * (.55 + .45 * np.sin(2 * np.pi * t / 6.1)) * 1.1
    if kind == 'river': return bp(noise(d), 200, 1500) * (.6 + .4 * np.abs(np.sin(2 * np.pi * t / 2.7))) * .14
    if kind == 'room': return lp(brown(d), 300) * .7
    if kind == 'hall': return lp(brown(d), 400) * .8 + bp(noise(d), 300, 2000) * .03
    if kind == 'air': return hp(lp(brown(d), 1200), 200) * .9
    return np.zeros(len(t))

fx = np.zeros((N, 2), np.float32); amb = np.zeros((N, 2), np.float32); late = np.zeros((N, 2), np.float32)
for e in E:
    k = e['type']
    if k == 'brush': add(fx, brush(e.get('dur', .4) + .15, e.get('gain', 1)).astype(np.float32), e['t'], .5, 0)
    elif k == 'staff': add(fx, staff(e.get('gain', 1)).astype(np.float32), e['t'], .7, 0); add(fx, splatter().astype(np.float32), e['t'] + .03, .5, .1)
    elif k == 'drip' and e.get('gain', 1) >= 1: add(late, drip(1).astype(np.float32), e['t'], .5, .15)   # the one sound inside the silence
    elif k in FX: add(fx, FX[k](e.get('gain', 1)).astype(np.float32), e['t'], .5, PAN.get(k, 0))
    elif k == 'amb':
        d = e['t1'] - e['t0']; x = amb_bed(e['kind'], d); f = int(min(.6, d / 3) * SR)
        x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        add(amb, x.astype(np.float32), e['t0'], .35, 0)

# ---------- narration ----------
def rotate(y, fc=200, n=8):   # phase rotator: all-pass chain, same sound, the lopsided male-voice peaks come down ~2 dB
    k = np.tan(np.pi * fc / SR); a = (k - 1) / (k + 1)
    for _ in range(n): y = lfilter([a, 1], [1, a], y)
    return y.astype(np.float32)

vo = np.zeros((N, 2), np.float32); vmask = np.zeros(N)
for e in E:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(D, 'voice', 'out', e['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR).astype(np.float32)
    y = rotate(hp(y, 70)); y = y / np.abs(y).max() * .8
    y = compress(y, thr=.22, ratio=3.2)
    parts = [(y, e['t'])]
    if 'cut' in e:   # [seconds into the line, film time]: the rest of the line comes in later, 5 ms fades at the cut
        c, f = int(e['cut'][0] * SR), int(.005 * SR)
        a, b = y[:c].copy(), y[c:].copy(); a[-f:] *= np.linspace(1, 0, f); b[:f] *= np.linspace(0, 1, f)
        parts = [(a, e['t']), (b, e['cut'][1])]
    for p, t in parts:
        add(vo, p, t, 1.0, 0)
        s = int(t * SR); vmask[s:s + len(p)] = 1

# ---------- score, ducked ~8 dB under the voice (ambience too) ----------
mu, sr = sf.read(os.path.join(D, 'music', 'score.wav'))
if sr != SR: mu = soxr.resample(mu, sr, SR)
mus = np.zeros((N, 2), np.float32); n = min(N, len(mu)); mus[:n] = mu[:n]
dk = np.clip(uniform_filter1d(vmask, int(.5 * SR)) * 1.6, 0, 1)
mus *= (1 - .6 * dk)[:, None]; amb *= (1 - .55 * dk)[:, None]

# ---------- balance ----------
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
vo *= .16 / rms(vo[vmask > 0])
F = int(.03 * SR)
for e in E:   # near-silences: music and ambience drop out, voice and foley stay
    if e['type'] == 'silence' and e.get('near'):
        a, b = int(e['t0'] * SR), int(e['t1'] * SR)
        for x in (mus, amb): x[a - F:a] *= np.linspace(1, 0, F)[:, None]; x[a:b] = 0
mix = vo + mus * 1.9 + fx * .9 + amb * .6
for e in E:   # silences: everything to zero, tails included
    if e['type'] == 'silence' and not e.get('near'):
        a, b = int(e['t0'] * SR), int(e['t1'] * SR)
        mix[a - F:a] *= np.linspace(1, 0, F)[:, None]; mix[a:b] = 0
mix += late * .9
def tp_limit(x, ceil, look=.005):   # look-ahead limiter on the 4× oversampled (true) peak: noisy foley overshoots between samples
    from scipy.ndimage import maximum_filter1d
    pk = np.abs(resample_poly(x, 4, 1))[:4 * len(x)].reshape(-1, 4).max(1)
    n = int(look * SR); m = maximum_filter1d(pk, size=2 * n + 1)
    return x * uniform_filter1d(np.minimum(1, ceil / np.maximum(m, 1e-9)), size=n)
# true-peak ceiling −2.5 dB (with the rotator above): mux.sh only normalises linearly (no pumping) when
# true peak − loudness ≤ 12.8 dB, and AAC adds a few tenths on top, so the peaks are shaved here
for c in range(2): mix[:, c] = tp_limit(mix[:, c], .75)
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
sf.write(os.path.join(D, 'out', 'mix.wav'), mix.astype(np.float32), SR)

seg = lambda a, b: 20 * np.log10(rms(mix[int(a * SR):int(b * SR)]) + 1e-9)
print('mix.wav', mix.shape, 'peak', round(20 * np.log10(np.abs(mix).max()), 2), 'dBFS')
for e in E:
    if e['type'] == 'sec': print(f"  {e['id']:8s} {seg(e['t0'], e['t1']):7.1f} dB")
print('  voice rms', round(20 * np.log10(rms(vo[vmask > 0])), 1), 'dB | music under voice', round(20 * np.log10(rms((mus * 1.9)[vmask > 0])), 1), 'dB')

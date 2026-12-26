"""Mix: foley (paper, pen, beams of light, mirrors, a vacuum pump, tin drops) + narration + score (ducked under the voice) → out/mix.wav
Every sound sits on an event the page exported (events.json, from window.EV).   $LIB/.venv/bin/python mix.py
Foley recipes adapted from the Lemo-Opuscar Blueprint demo (MIT)."""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, bp, lp, hp, norm, add, compress, limit
from scipy.ndimage import uniform_filter1d
import soxr
rng = np.random.default_rng(7)
ev = json.load(open(os.path.join(HERE, 'events.json'), encoding='utf-8'))
st = json.load(open(os.path.join(HERE, 'story.json'), encoding='utf-8'))
DUR = ev['dur'] + .6
N = int(DUR * SR)
FX = np.zeros((N, 2)); VO = np.zeros((N, 2))
def nz(d): return rng.standard_normal(int(round(d * SR)))
def tt(d): return np.arange(int(round(d * SR))) / SR
def ex(d, tau): return np.exp(-tt(d) / tau)
def fit(x, d): n = int(round(d * SR)); return np.pad(x, (0, max(0, n - len(x))))[:n]
# ——— paper and drafting tools ———
def pen(d, v=1.0):
    """technical pen on paper: 2–6 kHz grain, the paper fibres make the level uneven; length = stroke length"""
    d = max(d, .05); x = bp(nz(d), 1800, 6500, 2)
    grain = np.clip(lp(rng.standard_normal(len(x)), 60) * 6 + 1, .2, 2)
    e = np.minimum(1, tt(d) / .015) * np.minimum(1, (d - tt(d)) / .03)
    return norm(x * grain * e) * .5 * v
def letter(d, v=1.0):
    """lettering: a run of short strokes"""
    out = np.zeros(int(d * SR) + SR // 10); p = 0.0
    while p < d:
        L = rng.uniform(.04, .11); s = pen(L, rng.uniform(.5, 1)); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += L + rng.uniform(.02, .07)
    return out * v
def hatchs(d, v=1.0):
    out = np.zeros(int(d * SR) + SR // 10); p = 0.0
    while p < d:
        s = pen(.05, rng.uniform(.6, 1)); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += 1 / 13
    return out * v
def compass(d, v=1.0):
    x = pen(d, .8); q = tt(d)
    sq = np.sin(2 * np.pi * (2600 + 80 * np.sin(2 * np.pi * 5 * q)) * q) * .05 * np.sin(np.pi * q / d)
    return (x + sq) * v
def slide(d, v=1.0, f=900):
    """a paper slip sliding over paper"""
    q = tt(d); x = lp(nz(d), f) * (1 + .3 * np.sin(2 * np.pi * 23 * q)) + hp(nz(d), 3000) * .15; e = np.sin(np.pi * np.minimum(1, q / d)) ** .7
    return norm(x * e) * .5 * v
def rustle(d, v=1.0):
    """tracing paper: crackle bursts over a soft swish"""
    q = tt(d); x = hp(nz(d), 1500) * (np.abs(lp(rng.standard_normal(len(q)), 30)) * 5) + lp(nz(d), 600) * .4
    e = np.sin(np.pi * np.minimum(1, q / d)) ** .6
    return norm(x * e) * .45 * v
def woodclick(v=1.0, p=1.0):
    """small wooden click (a chef's station, a flip card)"""
    d = .06; q = tt(d)
    x = hp(nz(d), 2000) * ex(d, .0015) + sum(a * np.sin(2 * np.pi * f * p * q) * ex(d, tau) for f, a, tau in [(1900, .5, .01), (3300, .35, .006)])
    return norm(x) * v
def tick(v=1.0):
    d = .05; q = tt(d)
    return norm(np.sin(2 * np.pi * 2400 * q) * ex(d, .006) * .6 + hp(nz(d), 3000) * ex(d, .002)) * v
def dot(v=1.0):
    """a drop of data arriving: a tiny soft tick"""
    d = .04; q = tt(d)
    return norm(np.sin(2 * np.pi * rng.uniform(3000, 4200) * q) * ex(d, .004) + hp(nz(d), 4000) * ex(d, .001) * .3) * v
def paperpuff(v=1.0):
    d = .5; q = tt(d); x = lp(nz(d), 250) * np.sin(np.pi * q / d) ** 2 + hp(nz(d), 3000) * ex(d, .05) * .15
    return norm(x) * .5 * v
def swell(d, v=1.0):
    q = tt(d); x = bp(nz(d), 200, 1200) * np.sin(np.pi * q / d) ** 2; return norm(x) * .22 * v
def thunk(v=1.0):
    """the triangle bouncing off the chip: a hollow wooden knock"""
    d = .35; q = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * q) * ex(d, tau) for f, a, tau in [(310, .9, .06), (620, .35, .04), (1250, .2, .02)]) + lp(nz(d), 1800) * ex(d, .01) * .6
    return norm(x) * v
def land(v=1.0):
    d = .12; q = tt(d); return norm(lp(nz(d), 1500) * ex(d, .015) + np.sin(2 * np.pi * 520 * q) * ex(d, .02) * .4) * v
def rubberstamp():
    d = .5; x = fit(sfx.thump(1, 60), d) + hp(nz(d), 800) * ex(d, .01) * .7 + lp(nz(d), 1500) * ex(d, .04) * .3
    return norm(x)
def cap():
    d = .06; q = tt(d); return norm(hp(nz(d), 2000) * ex(d, .003) + np.sin(2 * np.pi * 2400 * q) * ex(d, .01) * .5) * .8
def room(d):
    """the drafting room: a very low air bed"""
    q = tt(d); e = np.minimum(1, q / .4) * np.minimum(1, (d - q) / .4)
    return norm(lp(sfx.brown(d), 380) + hp(nz(d), 5000) * .01)[:len(q)] * .022 * e
def pop(nch, v=1.0):
    """a burst of lettering: the characters of one token written in a blink"""
    d = .1 + .035 * nch; out = np.zeros(int((d + .1) * SR)); p = 0.0
    while p < d:
        L = rng.uniform(.025, .05); x = pen(L, rng.uniform(.6, 1)); i = int(p * SR); out[i:i + len(x)] += x[:len(out) - i]; p += L + rng.uniform(.005, .02)
    return out * v
def flick(v=1.0):
    """one page squeezing through the door: a short paper flutter"""
    d = .16; q = tt(d); x = hp(nz(d), 1200) * (np.abs(np.sin(2 * np.pi * 38 * q)) ** 3) + lp(nz(d), 700) * .3
    return norm(x * np.sin(np.pi * q / d) ** .8) * .45 * v
def strike(v=1.0):
    """a hard pen stroke across the drawing (the fridge struck out)"""
    d = .26; x = bp(nz(d), 900, 5200, 2) * np.minimum(1, tt(d) / .01) * np.exp(-tt(d) / .16)
    return norm(x + lp(nz(d), 300) * ex(d, .03) * .5) * .8 * v
def punch(v=1.0):
    """a hole punched in the schedule strip: a crisp snap with a little body"""
    d = .09; q = tt(d)
    x = hp(nz(d), 2500) * ex(d, .004) + np.sin(2 * np.pi * 1450 * q) * ex(d, .012) * .5 + lp(nz(d), 900) * ex(d, .01) * .4
    return norm(x) * v
def ratchet(v=1.0):
    """the strip advancing one row: a soft clockwork tick"""
    d = .04; q = tt(d); return norm(np.sin(2 * np.pi * 3600 * q) * ex(d, .003) + hp(nz(d), 4500) * ex(d, .0012) * .5) * v
def fold(v=1.0):
    """a fan-fold of paper laid on the pile"""
    d = .14; q = tt(d); x = hp(nz(d), 1800) * (np.abs(lp(rng.standard_normal(len(q)), 60)) * 4) * np.exp(-q / .05) + lp(nz(d), 500) * ex(d, .03) * .4
    return norm(x) * .5 * v
def sawspin(d, v=1.0):
    """the dicing saw spinning: a thin whine with a slow wobble, low-passed so it never covers a consonant"""
    q = tt(d); f0 = 1350 + 40 * np.sin(2 * np.pi * 3 * q)
    x = np.sin(2 * np.pi * np.cumsum(f0) / SR) * .25 + bp(nz(d), 900, 2600, 2) * .6
    e = np.minimum(1, q / .5) * np.minimum(1, (d - q) / .3)
    return lp(norm(x * e), 3000) * .35 * v
def bite(v=1.0):
    """the blade entering the lane: a gritty burst"""
    d = .12; q = tt(d); return norm(bp(nz(d), 1500, 6000, 2) * np.exp(-q / .03) + lp(nz(d), 500) * np.exp(-q / .02) * .5) * v
def grind(d, v=1.0):
    """the cut along the lane: grit that fades"""
    q = tt(d); x = bp(nz(d), 1200, 5000, 2) * (np.abs(lp(rng.standard_normal(len(q)), 90)) * 4 + .3)
    return norm(x * np.exp(-q / (d * .7))) * .35 * v
def shutter(v=1.0):
    """one field exposed: a soft mechanical click with a little air"""
    d = .07; q = tt(d)
    return norm(hp(nz(d), 2500) * ex(d, .003) + np.sin(2 * np.pi * 1800 * q) * ex(d, .008) * .3 + lp(nz(d), 900) * ex(d, .02) * .25) * v
def erase(d, v=1.0):
    """an eraser rubbing out a drawing: strokes back and forth, rubber on paper"""
    q = tt(d); env = np.abs(np.sin(2 * np.pi * 7 * q)) ** .7 * np.minimum(1, q / .03) * np.minimum(1, (d - q) / .05)
    x = bp(nz(d), 300, 2400, 2) * env + hp(nz(d), 3000) * env * .15
    return norm(x) * .55 * v
def stitchrun(d, v=1.0):
    """the stitches across the lanes: a run of tiny pen ticks"""
    out = np.zeros(int(d * SR) + SR // 10); p = 0.0
    while p < d:
        s = pen(.018, rng.uniform(.5, 1)); i = int(p * SR); out[i:i + len(s)] += s[:len(out) - i]; p += rng.uniform(.03, .06)
    return out * v
def water(d, v=1.0):
    """water moving in the cold plate: a soft low trickle"""
    q = tt(d); x = bp(nz(d), 300, 1400) * (np.abs(lp(rng.standard_normal(len(q)), 12)) * 3 + .4)
    e = np.minimum(1, q / .4) * np.minimum(1, (d - q) / .5)
    return norm(x * e) * .3 * v
def wave(d, v=1.0):
    """the light crossing the wafer: a slow low air rising and falling"""
    q = tt(d); x = lp(nz(d), 700) * np.sin(np.pi * q / d) ** 2 + bp(nz(d), 2000, 5000) * np.sin(np.pi * q / d) ** 4 * .06
    return norm(x) * .3 * v
# ——— AI-04: electricity ———
def switch(v=1.0):
    """a knife switch closing or opening: a bright metal snap with a short spring ring"""
    d = .14; q = tt(d)
    x = hp(nz(d), 2500) * ex(d, .0025) + sum(a * np.sin(2 * np.pi * f * q) * ex(d, tau) for f, a, tau in [(2150, .35, .02), (3900, .2, .012), (980, .25, .03)]) + lp(nz(d), 700) * ex(d, .008) * .5
    return norm(x) * v
def needle(v=1.0):
    """a meter movement swinging: a soft whirr that brakes, a tiny tick at the stop"""
    d = .5; q = tt(d)
    x = bp(nz(d), 1500, 4500, 2) * np.exp(-q / .12) * .25 + np.sin(2 * np.pi * (520 + 300 * np.exp(-q / .1)) * q) * np.exp(-q / .18) * .08
    i = int(.36 * SR); k = tick(.6); x[i:i + len(k)] += k[:len(x) - i] * .6
    return norm(x) * .7 * v
def hum(d, v=1.0):
    """current flowing: a faint mains hum (50 Hz, mostly its harmonics so it reads on small speakers), low enough to sit under the voice"""
    q = tt(d); e = np.minimum(1, q / .3) * np.minimum(1, (d - q) / .5)
    x = sum(a * np.sin(2 * np.pi * f * q) for f, a in [(50, .12), (100, .2), (150, .4), (250, .25), (350, .12)])
    return x / 1.1 * e * .05 * v
def zap(d, v=1.0):
    """a voltage pulse travelling along a row: a quick filtered swish, high to higher"""
    q = tt(d); x = bp(nz(d), 2500, 7000, 2) * np.sin(np.pi * np.minimum(1, q / d)) ** 2 + np.sin(2 * np.pi * np.cumsum(1800 + 1800 * q / d) / SR) * .03 * np.sin(np.pi * q / d)
    return norm(x) * .25 * v
def flow(d, v=1.0):
    """currents joining down a column: a soft rising air that thickens"""
    q = tt(d); e = (q / d) ** 1.4 * np.minimum(1, (d - q) / .3)
    z = nz(d); k = q / d
    return norm((lp(z, 600) * (1 - k) + lp(z, 2000) * k) * e) * .3 * v
def pour(d, v=1.0):
    """light pouring down every column: a broad rising air with a little shimmer"""
    q = tt(d); e = np.sin(np.pi / 2 * np.minimum(1, q / d)) ** 2
    z = nz(d); k = q / d
    x = (lp(z, 500) * (1 - k) + lp(z, 3000) * k) * e + bp(nz(d), 4000, 9000) * e ** 3 * .08
    return norm(x) * .35 * v
def buzz(d, v=1.0):
    """noise in the analog result: a faint crackle that comes and goes"""
    q = tt(d); x = hp(nz(d), 2000) * (np.abs(lp(rng.standard_normal(len(q)), 25)) > .5) * np.minimum(1, q / .3) * np.minimum(1, (d - q) / .4)
    return x * .12 * v
def waterdrop(v=1.0):
    """a drop on the cyanotype: a soft damped pat"""
    d = .25; q = tt(d)
    return norm(lp(nz(d), 1100) * ex(d, .012) + np.sin(2 * np.pi * (900 + 600 * np.exp(-q / .02)) * q) * ex(d, .03) * .4) * v
def bloom(d, v=1.0):
    """the stain spreading: a slow low wash"""
    q = tt(d); return norm(lp(nz(d), 400) * np.sin(np.pi * q / d) ** 2) * .25 * v
def powerdown(d, v=1.0):
    """the switch opened: the hum sinks and dies"""
    q = tt(d); f = 50 * (1 - .5 * q / d); ph = 2 * np.pi * np.cumsum(f) / SR; e = np.exp(-q / (d * .35))
    x = (np.sin(ph) * .12 + np.sin(3 * ph) * .4 + np.sin(5 * ph) * .25) * e
    return x * .08 * v
# ——— AI-05: light ———
def lamp(v=1.0):
    """a light source switching on: a small relay click and a faint rising tone"""
    d = .35; q = tt(d)
    x = hp(nz(d), 2500) * ex(d, .002) * .8 + np.sin(2 * np.pi * np.cumsum(1800 + 1400 * np.minimum(1, q / .2)) / SR) * np.exp(-q / .12) * .05
    return norm(x) * v
def beam(d, v=1.0):
    """a beam travelling: a thin bright air, high and clean, that thins out as it goes"""
    q = tt(d); e = np.minimum(1, q / .05) * np.exp(-q / (d * .9 + .05)) * np.minimum(1, (d - q) / .08 + .2)
    x = bp(nz(d), 5000, 11000, 2) * e + np.sin(2 * np.pi * np.cumsum(3200 + 900 * q / d) / SR) * e * .02
    return norm(x) * .35 * v
def glasstap(v=1.0):
    """light meeting a glass: a soft glassy tick with a short ring"""
    d = .4; q = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * q) * ex(d, tau) for f, a, tau in [(2650, .5, .06), (4100, .3, .04), (6200, .15, .025)]) + hp(nz(d), 4000) * ex(d, .002) * .4
    return norm(x) * v
def detect(v=1.0):
    """light landing on a detector: a tiny electronic blip"""
    d = .12; q = tt(d); return norm(np.sin(2 * np.pi * 1960 * q) * ex(d, .03) * (q < .06) + np.sin(2 * np.pi * 2940 * q) * ex(d, .02) * .4) * v
def lightsup(d, v=1.0):
    """the room lights coming up: a soft electrical bloom (no mains hum: these are not the lights of AI-04)"""
    q = tt(d); e = np.sin(np.pi / 2 * np.minimum(1, q / (d * .6))) ** 2 * np.minimum(1, (d - q) / .6)
    return norm(lp(nz(d), 900) * e + bp(nz(d), 3000, 7000) * e * .1) * .25 * v
def converge(d, v=1.0):
    """four beams bending to one point: an air that narrows from wide to a single high whistle"""
    q = tt(d); k = q / d; e = np.sin(np.pi * np.minimum(1, k)) ** 1.5
    x = bp(nz(d), 800, 9000) * (1 - k) * e + np.sin(2 * np.pi * np.cumsum(2200 + 600 * k) / SR) * k * e * .15
    return norm(x) * .3 * v
def shimmer(d, v=1.0, f=1.0):
    """a wavelength drawn into the beam: a faint shimmering band, its own pitch"""
    q = tt(d); e = np.sin(np.pi * np.minimum(1, q / d)) ** 2
    x = bp(nz(d), 3000 * f, 4200 * f, 2) * (1 + .6 * np.sin(2 * np.pi * 9 * f * q)) * e
    return norm(x) * .25 * v
def shine(d, v=1.0):
    """the light made real: a wide rising air with a fine high glitter"""
    q = tt(d); e = np.sin(np.pi / 2 * np.minimum(1, q / d)) ** 2; z = nz(d); k = q / d
    x = (lp(z, 700) * (1 - k) + lp(z, 4000) * k) * e + bp(nz(d), 6000, 12000) * e ** 3 * (np.abs(lp(rng.standard_normal(len(q)), 40)) * 3) * .1
    return norm(x) * .35 * v
def fan(d, v=1.0):
    """the prism sorting the colours: four short glides spreading apart"""
    out = np.zeros(int(d * SR)); q = tt(d)
    for k, (f0, f1) in enumerate(((2400, 1500), (2400, 2100), (2400, 2900), (2400, 3900))):
        e = np.sin(np.pi * np.minimum(1, q / d)) ** 2
        out += np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * np.minimum(1, q / (d * .5))) / SR) * e * .04 + bp(nz(d), f1 * .9, f1 * 1.1) * e * .08
    return norm(out) * .3 * v
def zapdown(d, v=1.0):
    """a conversion that costs: a short downward crackle"""
    q = tt(d); x = bp(nz(d), 1500, 5000, 2) * (np.abs(lp(rng.standard_normal(len(q)), 60)) > .4) * np.exp(-q / (d * .5)) + np.sin(2 * np.pi * np.cumsum(900 - 500 * q / d) / SR) * np.exp(-q / (d * .4)) * .1
    return norm(x) * .4 * v
def pulses(d, v=1.0, rate=4.0):
    """data in the fibres: a soft train of tiny light ticks (rate per second), a little irregular"""
    out = np.zeros(int(d * SR) + SR // 10); p = 0.0
    while p < d:
        x = dot(rng.uniform(.5, 1)); i = int(p * SR); out[i:i + len(x)] += x[:len(out) - i]; p += rng.uniform(.6, 1.4) / rate
    return out * v
def rise(d, v=1.0):
    """the answer carried up the fibre: a long slow rising air"""
    q = tt(d); k = q / d; e = np.sin(np.pi * np.minimum(1, k)) ** 1.2; z = nz(d)
    return norm((lp(z, 500) * (1 - k) + lp(z, 3500) * k) * e) * .3 * v
# ——— from AI-06 ———
def murmur(d, v=1.0):
    """two thousand slow wires at once: a soft broad rustle of tiny ticks, no single one to be heard"""
    q = tt(d); x = bp(nz(d), 1400, 6000) * (np.abs(lp(rng.standard_normal(len(q)), 45)) * 3 + .5) + lp(nz(d), 500) * .3
    return norm(x * np.minimum(1, q / .5) * np.minimum(1, (d - q) / .6)) * .22 * v
def fillup(d, v=1.0):
    """a bin filling: rising grain, brighter as it gets full"""
    q = tt(d); k = q / d; z = nz(d); x = (lp(z, 500) * (1 - k) + bp(z, 600, 2600) * k) * (.35 + .65 * k) * np.minimum(1, q / .2) * np.minimum(1, (d - q) / .12)
    return norm(x) * .3 * v
def floor(v=1.0, k=0):
    """a thin silicon floor set down on the one below: a dry stony clack, a little higher each time"""
    d = .28; q = tt(d); p = 2 ** (k / 14)
    x = sum(a * np.sin(2 * np.pi * f * p * q) * ex(d, tau) for f, a, tau in [(240, .9, .05), (720, .4, .03), (1900, .22, .018)]) + hp(nz(d), 2500) * ex(d, .004) * .6
    return norm(x) * v
def heat(d, v=1.0):
    """heat held in: a low slow breathing"""
    q = tt(d); x = lp(nz(d), 420) * (.6 + .4 * np.sin(2 * np.pi * .7 * q)) * np.minimum(1, q / 1.0) * np.minimum(1, (d - q) / 1.0)
    return norm(x) * .3 * v
# ——— from AI-07 ———
def ball(v=1.0, k=0):
    """a small round thing landing: a soft wooden-glass drop, one pitch per step"""
    d = .5; q = tt(d); f0 = 587.33 * 2 ** (k / 12)
    x = sum(a * np.sin(2 * np.pi * f0 * m_ * q) * ex(d, tau) for m_, a, tau in [(1, 1, .11), (2.76, .3, .04), (5.4, .12, .018)]) + hp(nz(d), 3000) * ex(d, .003) * .25
    return norm(x) * .5 * v
def kettle(d, v=1.0):
    """many kettles coming to the boil: hiss, then rolling bubbles"""
    q = tt(d); k = np.minimum(1, q / (d * .7)); b = np.abs(lp(rng.standard_normal(len(q)), 24)); b = b / (b.max() + 1e-9)
    x = bp(nz(d), 1800, 6000) * .35 * k + lp(nz(d), 700) * (.3 + 1.6 * b) * k ** 2
    return norm(x * np.minimum(1, (d - q) / .5)) * .35 * v
# ——— from AI-08 ———
def surge(d, v=1.0):
    """tens of thousands of chips drawing power at once: a transformer hum that jumps up, holds, and lets go"""
    q = tt(d + .25); a = np.minimum(1, q / .09) * np.where(q < d, 1, np.maximum(0, 1 - (q - d) / .25))
    x = sum(np.sin(2 * np.pi * 100 * k * q + k) * w for k, w in ((1, .55), (2, .55), (3, .3), (4, .2), (6, .12), (8, .06))) + bp(nz(d + .25), 300, 1400) * .25
    return norm(x * a) * .3 * v
def pentrace(d, v=1.0):
    """a recorder: the motor, and the pen dragging over moving paper"""
    q = tt(d); x = bp(nz(d), 2500, 7000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * .5 * q)) ** 3) * .5 + np.sin(2 * np.pi * 12 * q) ** 8 * bp(nz(d), 700, 1600) * .4
    return norm(x * np.minimum(1, q / .1) * np.minimum(1, (d - q) / .15)) * .22 * v
# ——— AI-09: light, mirrors, a vacuum, tin ———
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
    d = 1.1; q = tt(d); st = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][int(k) % 12]; f0 = 587.33 * 2 ** (st / 12)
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
G = {'pen': .5, 'letter': .45, 'hatch': .4, 'compass': .45}
for e in ev['ev']:
    t, ty, v, d, pan = e['t'], e['type'], e.get('v', 1.0), e.get('d', .5), e.get('pan', 0)
    if ty == 'pen': add(FX, pen(d, v), t, G['pen'], pan)
    elif ty == 'letter': add(FX, letter(d, v), t, G['letter'], pan)
    elif ty == 'hatch': add(FX, hatchs(d, v), t, G['hatch'], pan)
    elif ty == 'compass': add(FX, compass(d, v), t, G['compass'], pan)
    elif ty == 'section': add(FX, pen(d, .8), t, .5)
    elif ty == 'clack': add(FX, woodclick(v, rng.uniform(.8, 1.3)), t, .35, pan)
    elif ty == 'whoosh': add(FX, lp(sfx.whoosh(.35, v), 2500), t, .3, pan)
    elif ty == 'slide': add(FX, slide(d, v), t, .7, pan)
    elif ty == 'click': add(FX, lp(woodclick(v, 1.5), 3000), t, .08, pan)
    elif ty == 'tick': add(FX, lp(tick(v), 3500), t, .1, pan)
    elif ty == 'flip': add(FX, lp(rustle(d, .5), 2200), t, .25, 0)
    elif ty == 'rustle': add(FX, rustle(d, v), t, .6, pan)
    elif ty == 'dot': add(FX, dot(v), t, .25, pan)
    elif ty == 'puff': add(FX, paperpuff(v), t, .8)
    elif ty == 'swell': add(FX, swell(d), t, .7)
    elif ty == 'thunk': add(FX, thunk(), t, .75, -.4)
    elif ty == 'drop': add(FX, land(v), t, .5, pan)
    elif ty == 'stampair': add(FX, lp(sfx.whoosh(.25, .5), 2500), t, .5)
    elif ty == 'stamp': add(FX, rubberstamp(), t, 1.0)
    elif ty == 'cap': add(FX, cap(), t, .8)
    elif ty == 'pop': add(FX, pop(e.get('n', 1), v), t, .5, pan)
    elif ty == 'flick': add(FX, flick(v), t, .45, pan)
    elif ty == 'strike': add(FX, strike(v), t, .75, pan)
    elif ty == 'punch': add(FX, punch(v), t, .32, pan)
    elif ty == 'ratchet': add(FX, lp(ratchet(v), 5000), t, .09, pan)
    elif ty == 'fold': add(FX, fold(v), t, .5, pan)
    elif ty == 'sawspin': add(FX, sawspin(d, v), t, .2, .2)
    elif ty == 'bite': add(FX, bite(v), t, .5, pan)
    elif ty == 'grind': add(FX, grind(d, v), t, .3, pan)
    elif ty == 'shutter': add(FX, lp(shutter(v), 6000), t, .16, pan)
    elif ty == 'erase': add(FX, erase(d, v), t, .8, pan)
    elif ty == 'stitchrun': add(FX, stitchrun(d, v), t, .45, 0)
    elif ty == 'water': add(FX, water(d, v), t, .5, 0)
    elif ty == 'wave': add(FX, wave(d, v), t, .7, 0)
    elif ty == 'switch': add(FX, lp(switch(v), 7000), t, .55, pan)
    elif ty == 'needle': add(FX, needle(v), t, .35, pan)
    elif ty == 'hum': add(FX, hum(d, v), t, 1.0)
    elif ty == 'zap': add(FX, lp(zap(d, v), 6000), t, .35, pan)
    elif ty == 'flow': add(FX, flow(d, v), t, .6)
    elif ty == 'pour': add(FX, pour(d, v), t, .7)
    elif ty == 'buzz': add(FX, buzz(d, v), t, .5)
    elif ty == 'waterdrop': add(FX, waterdrop(v), t, .5, pan)
    elif ty == 'bloom': add(FX, bloom(d, v), t, .6)
    elif ty == 'powerdown': add(FX, powerdown(d, v), t, 1.0)
    elif ty == 'lamp': add(FX, lamp(v), t, .35, pan)
    elif ty == 'beam': add(FX, lp(beam(d, v), 9000), t, .45, pan)
    elif ty == 'glass': add(FX, glasstap(v), t, .3, pan)
    elif ty == 'detect': add(FX, detect(v), t, .25, pan)
    elif ty == 'lightsup': add(FX, lightsup(d, v), t, .6)
    elif ty == 'converge': add(FX, converge(d, v), t, .5)
    elif ty == 'shimmer': add(FX, shimmer(d, v, e.get('f', 1)), t, .4, pan)
    elif ty == 'shine': add(FX, shine(d, v), t, .7)
    elif ty == 'fan': add(FX, fan(d, v), t, .6)
    elif ty == 'zapdown': add(FX, zapdown(d, v), t, .4, pan)
    elif ty == 'pulses': add(FX, pulses(d, v, e.get("rate", 4)), t, .3, -.45)
    elif ty == 'rise': add(FX, rise(d, v), t, .6)
    elif ty == 'murmur': add(FX, murmur(d, v), t, .5, .2)
    elif ty == 'fillup': add(FX, fillup(d, v), t, .6, .2)
    elif ty == 'floor': add(FX, floor(v, e.get('k', 0)), t, .6)
    elif ty == 'ball': add(FX, ball(v, e.get('k', 0)), t, .42, pan)
    elif ty == 'kettle': add(FX, kettle(d, v), t, .6)
    elif ty == 'surge': add(FX, surge(d, v), t, .55)
    elif ty == 'pentrace': add(FX, pentrace(d, v), t, .5, .1)
    elif ty == 'beam': add(FX, beam(d, v), t, .4)
    elif ty == 'fizz': add(FX, fizz(d, v), t, .5, pan)
    elif ty == 'ping': add(FX, ping(v, e.get('k', 0)), t, .55, pan)
    elif ty == 'pumpdown': add(FX, pumpdown(d, v), t, .6)
    elif ty == 'snap': add(FX, snap(v), t, .5, .2)
    elif ty == 'burst': add(FX, burst(v), t, .6)
    elif ty == 'heat': add(FX, heat(d, v), t, .6)
    elif ty == 'room': add(FX, np.repeat(room(d)[:, None], 1, 1)[:, 0], t, 1.0)
FX = np.stack([hp(FX[:, c], 70) for c in range(2)], 1)     # the room tone and hum stay out of the sub-bass
# ——— narration: compressed first, then balanced by RMS (a line can carry its own gain_db in voice/lines.json) ———
LG = {l['id']: l.get('gain_db', 0) for l in json.load(open(os.path.join(HERE, 'voice/lines.json'), encoding='utf-8'))}
spans = []
for e in ev['ev']:
    if e['type'] != 'vo': continue
    y, sr = sf.read(os.path.join(HERE, 'voice/out', e['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y, sr, SR)
    y = hp(y, 80); y = compress(norm(y, .9), thr=.18, ratio=4)
    add(VO, y, e['t'], 10 ** (LG.get(e['id'], 0) / 20)); spans.append((e['t'], e['t'] + len(y) / SR))
# ——— score, ducked under the voice ———
mus, msr = sf.read(os.path.join(HERE, 'music/score.wav'))
if msr != SR: mus = soxr.resample(mus, msr, SR)
M = np.zeros((N, 2)); M[:min(N, len(mus))] = mus[:N]
duck = np.ones(N)
for a, b in spans:
    i0, i1 = int((a - .15) * SR), int((b + .25) * SR); duck[max(0, i0):i1] = .17
duck = uniform_filter1d(duck, int(.25 * SR))
M *= duck[:, None]
fxd = 1 - (1 - duck) * 1.07         # foley drops to about a tenth under the voice (pen noise masks Chinese initials)
def rms(x, mask=None):
    x = x if mask is None else x[mask]
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
speech = np.zeros(N, bool)
for a, b in spans: speech[int(a * SR):int(b * SR)] = True
# voice about 14 dB above the music while it speaks
gv = 10 ** ((rms(M, speech) + 14 - rms(VO, speech)) / 20)
mix = M + FX * .55 * fxd[:, None] + VO * gv
# master: bring the mix to about −14 LUFS here and hold inter-sample peaks under −2 dBTP (4× oversampled look-ahead limiter),
# so mux.sh's two-pass loudnorm only has to make a small linear correction and the film stays under its −1.2 dB true-peak ceiling
import subprocess, tempfile
from scipy.signal import resample_poly
from scipy.ndimage import maximum_filter1d
def lufs(x):
    with tempfile.NamedTemporaryFile(suffix='.wav') as tf:
        sf.write(tf.name, x.astype(np.float32), SR)
        r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', tf.name, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(r.split('Summary:')[1].split('I:')[1].split('LUFS')[0])
def tp_limit(x, ceil_db=-2.8, look=.005, rel=.06):
    ceil = 10 ** (ceil_db / 20)
    env = np.max(np.abs(np.stack([resample_poly(x[:, c], 4, 1) for c in range(2)])), 0).reshape(-1, 4).max(1)[:len(x)]
    n = int(look * SR); g = np.minimum(1, ceil / np.maximum(maximum_filter1d(env, 2 * n + 1), 1e-9))
    a = np.exp(-1 / (rel * SR)); out = g.copy()                     # instant attack (look-ahead), smooth release
    for i in range(1, len(out)): out[i] = min(g[i], a * out[i - 1] + (1 - a) * g[i])
    return x * uniform_filter1d(out, n)[:, None]
mix = mix / max(1e-9, np.abs(mix).max()) * .5
for _ in range(3):
    mix *= 10 ** ((-14.0 - lufs(mix)) / 20)
    mix = tp_limit(mix)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out/mix.wav'), mix.astype(np.float32), SR)
# checks: the two silences hold no music or voice; band balance of the low end
B = st['beat']
for k in ('sil1', 'sil2'):
    a, b = st['sec'][k]; seg_ = slice(int((a * B + .6) * SR), int(b * B * SR))
    print(f'{k}: music {rms(M[seg_]):.1f} dB  voice {rms(VO[seg_]):.1f} dB  foley {rms(FX[seg_] * .55):.1f} dB')
from scipy.signal import welch
f_, P = welch(mix.mean(1), SR, nperseg=8192)
low = 10 * np.log10(P[(f_ >= 20) & (f_ < 120)].mean()); mid = 10 * np.log10(P[(f_ >= 120) & (f_ < 4000)].mean())
print(f'mix {mix.shape[0] / SR:.1f}s  voice gain {gv:.2f}  music {rms(M, speech):.1f} / voice {rms(VO * gv, speech):.1f} dB under speech  · low band − mid band {low - mid:+.1f} dB')

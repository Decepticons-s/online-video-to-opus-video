"""不止一颗芯 · original score, written to the film's beat grid (story.json: 108 BPM, 4/4, everything in beats).
D major, the brightest key of the series. The idea is addition: the question is two notes, rising, left open. Every station on the road adds one
small line of its own (fiber: harp; the hall and the GPU: plucked cellos; memory: violas; words: marimba; the other ways: vibraphone; mirrors:
bells; water: clarinet; power: a held bass) and each line is written over the same four chords, so that when the camera pulls back and the light
runs the whole road they can all play at once. At the end the two notes come back alone, and are answered.
Instruments: VCSL harp, marimba, vibraphone, glockenspiel, tubular bells; VSCO 2 CE clarinet, bassoon, horn, strings, timpani.
    $LIB/.venv/bin/python music/score.py        (writes music/score.wav)"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR

st = json.load(open(os.path.join(HERE, 'story.json'), encoding='utf-8'))
BEAT, DUR, HIT, SEC = st['beat'], st['dur'], st['hit'], st['sec']
S.seed(110)
EV = []
# per-instrument balance, measured (one note at velocity .3, RMS over 1.2 s): xylophone -40, violas pizz -42, marimba -36, tubular bells -35;
# clarinet and oboe -25, soft organ -21 are loud
GAIN = {'xylophone': 2.2, 'marimba': 1.8, 'glockenspiel': 1.8, 'violins_pizz': 2.0, 'violas_pizz': 2.4, 'vibraphone': 1.4, 'horn': .7, 'violas': 3.0, 'timpani': 2.2,
        'violins': 1.5, 'contrabass_pizz': .6, 'cellos': .7, 'cellos_pizz': .9, 'bassoon': .6, 'clarinet': .45, 'oboe': .4, 'organ_soft': .3, 'tubular_bells': 1.1, 'harp': 1.0, 'flute': .5}
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain * GAIN.get(inst, 1.0)))
CH = (('D2', 'A2', 'F#3', 'D4', 'A4'), ('B1', 'F#2', 'D3', 'B3', 'F#4'), ('G1', 'D2', 'B2', 'G3', 'D4'), ('A1', 'E2', 'C#3', 'A3', 'E4'))   # four beats each
m = S.midi
def ch(b, a0): return CH[int((b - a0) // 4) % 4]
def rnd01(i): x = np.sin(i * 12.9898) * 43758.5453; return float(x - np.floor(x))
# the lines, one per station; each runs from a to z over the chords counted from a0
def fiber(a, z, a0, v):
    for i, b in enumerate(np.arange(a, z, .5)): n(float(b), 'harp', m(ch(b, a0)[(2, 3, 4, 3)[i % 4]]) + 12, .8, v * (1 if i % 4 == 0 else .7), -.4)
def pulse(a, z, a0, v):
    for b in np.arange(a, z, 1.): n(float(b), 'cellos_pizz', m(ch(b, a0)[0]) + 12, .7, v, -.15); n(float(b) + .5, 'cellos_pizz', m(ch(b, a0)[1]) + 12, .4, v * .55, -.15)
def wires(a, z, a0, v):
    for b in np.arange(a, z, .25): n(float(b), 'violas_pizz', ch(b, a0)[2 + int(b * 4) % 2], .25, v * (1.2 if (b % 1) == 0 else .7), .2)
def words(a, k, a0, v):
    for i in range(k): n(a + i * 2, 'marimba', ('F#5', 'D5', 'B4', 'C#5', 'D5', 'E5')[i % 6], 1.2, v, 0); n(a + i * 2 + .02, 'marimba', m(ch(a + i * 2, a0)[3]), 1, v * .5, .1)
def ways(a, z, a0, v):
    for i, b in enumerate(np.arange(a, z, 1.5)): n(float(b), 'vibraphone', m(ch(b, a0)[(4, 3, 2)[i % 3]]) + 12, 1.6, v, .3)
def bells(a, k, v, st=.5):
    for i in range(k): n(a + i * st, 'glockenspiel', ('A6', 'F#6', 'D6', 'B5', 'A5', 'F#5', 'D5')[i % 7], 1.2, v * .88 ** (i % 7), -.4 + .13 * (i % 7))
def water(a, z, a0, v):
    for b in np.arange(a, z, 2.): c = ch(b, a0); n(float(b), 'clarinet', c[3], 1.1, v, .35); n(float(b) + 1, 'clarinet', c[4], 1, v * .85, .35)
def ground(a, z, a0, v):
    for b in np.arange(a, z, 4.): c = ch(b, a0); d = min(4.1, z - b); n(float(b), 'cellos', m(c[0]) + 12, d, v, -.2); n(float(b), 'violas', c[2], d, v * .7, .2); n(float(b), 'contrabass_pizz', c[0], 1, v * 3, 0)
def ask(b, v=.24, i='vibraphone'): n(b, i, 'A4', .9, v, -.1); n(b + .9, i, 'E5', 2.6, v, .1)
# 1. the question: two notes, left open
ask(.6); n(.6, 'cellos', 'D3', 6, .05, -.2); ask(6.4, .2, 'harp')
for k, b in enumerate((8.2, 9.7, 11.2, 12.7)): n(b, 'harp', ('E5', 'B4', 'G4', 'E4')[k], 1.6, .15 * .86 ** k, .2)
n(8.2, 'cellos', 'G2', 7, .06, -.2); n(8.2, 'violas', 'D3', 7, .045, .2)
for i, p in enumerate(('A4', 'B4', 'D5', 'E5', 'G5')): n(16.25 + i * .75, 'marimba', p, .8 if i < 4 else 2.4, .22, -.1)
n(16.25, 'cellos', 'A2', 6, .08, -.2); n(19.25, 'horn', 'E3', 3, .08, .1)
# 2. down the fiber; each station adds its line
fiber(23.5, 38.5, 23.5, .17); pulse(31.5, 38.5, 23.5, .17); ground(23.5, 38.5, 23.5, .055)
pulse(39.5, 57.5, 39.5, .2); fiber(43.5, 57.5, 39.5, .07); ground(39.5, 57.5, 39.5, .06); wires(47.5, 57.5, 39.5, .09); n(41.5, 'harp', 'A5', 1, .16); n(43, 'timpani', 'D2', 1.5, .2)
pulse(58, 73, 58, .12); words(60.4, 5, 58, .24); wires(66, 71.5, 58, .07); ground(58, 73, 58, .05)
ways(74.3, 86, 74, .2); pulse(74, 86, 74, .15); ground(74, 86, 74, .055); wires(81.6, 86, 74, .07)
bells(91, 6, .15); fiber(88, 97, 88, .12); ground(88, 97, 88, .06); ways(88, 91, 88, .12); pulse(92, 97, 88, .12)
water(98.5, 106.5, 98.5, .1); fiber(100, 106.5, 98.5, .09); ground(98.5, 106.5, 98.5, .055)
# power: ragged first, then level
for i, b in enumerate(np.arange(108, 111, .5)): n(float(b), 'cellos_pizz', 'G2' if i % 2 else 'D3', .3, .22 * (1 if i % 2 else .6), -.2)
n(111, 'cellos', 'A2', 4.4, .09, -.2); n(111, 'violas', 'E3', 4.4, .07, .2); n(111, 'horn', 'C#4', 4.4, .05)
# 3. the whole road: a lift, then every line at once
for i, p in enumerate(('A3', 'C#4', 'E4', 'A4', 'C#5', 'E5')): n(115.5 + i * .5, 'harp', p, 1.4, .14 + .02 * i, -.4 + .15 * i)
n(115.5, 'timpani', 'A2', 3, .16); n(115.5, 'violins', 'E5', 3, .05, .2)
A = 118.5
fiber(A, A + 10, A, .19); pulse(A, A + 10, A, .24); wires(A, A + 10, A, .1); words(A + .5, 5, A, .26); ways(A, A + 10, A, .2); bells(A, 7, .17, 9 / 7); water(A, A + 10, A, .12); ground(A, A + 12, A, .14)
for b, p, d in ((0, 'A4', 1), (1, 'E5', 3), (4, 'D5', 1.5), (5.5, 'F#5', 2.5), (8, 'E5', 1), (9, 'D5', 3.2)): n(A + b, 'violins', p, d, .13, .15); n(A + b, 'horn', m(p) - 12, d, .1, -.15)
n(A, 'timpani', 'D2', 2, .34); n(A, 'tubular_bells', 'D5', 4, .26, -.2); n(A + 9, 'timpani', 'D2', 2, .2)
# 4. what it costs: almost nothing, then very many
ask(135.5, .16, 'harp'); n(135, 'cellos', 'B2', 6, .055, -.2); n(141, 'marimba', 'F#5', 2, .24); n(141, 'vibraphone', 'D5', 2.5, .16, .2); n(141, 'cellos', 'G2', 6, .06, -.2); n(141, 'violas', 'D3', 6, .05, .2)
for k in range(5): n(151.5 + k * .5, 'glockenspiel', ('D6', 'B5', 'A5', 'F#5', 'D5')[k], 1, .1, .1 + .1 * k)
n(147.5, 'cellos', 'A2', 8, .055, -.2); n(148, 'harp', 'C#5', 1.5, .13); n(149, 'harp', 'E5', 1.5, .12)
for i, b in enumerate(np.arange(156.5, 167, .25)): n(float(b), 'marimba' if i % 3 else 'violas_pizz', m(ch(b, 156.5)[2 + i % 3]) + (12 if i % 2 else 0), .3, .05 + .07 * i / 42, -.4 + .8 * rnd01(i))
ground(156.5, 167, 156.5, .06)
# 5. home: the two notes again, and this time an answer; the cadence on the seal
ask(171, .2, 'harp'); n(171, 'cellos', 'G2', 6.2, .07, -.2); n(171, 'violas', 'D3', 6.2, .055, .2); n(174.5, 'horn', 'B3', 3.4, .08)
for i, p in enumerate(('E5', 'C#5', 'D5')): n((175.6, 176.6, 177.6)[i], 'vibraphone', p, 1 if i < 2 else 3, .22, .1)
for p, i, v in (('D3', 'cellos', .13), ('A3', 'violas', .11), ('F#4', 'clarinet', .1), ('D4', 'horn', .12), ('A4', 'violins', .1)): n(178.6, i, p, 5, v)
n(178.6, 'timpani', 'D2', 2, .3); n(178.6, 'tubular_bells', 'D5', 3, .25); n(178.6, 'contrabass_pizz', 'D2', 1, .4)
for k in range(6): n(179.3 + k * .6, 'harp', ('F#4', 'A4', 'D5', 'F#5', 'A5', 'D6')[k], 1.6, .16 * .88 ** k, -.3 + .12 * k)
# 6. coda: every instrument signs off once
E0 = SEC['end'][0]
for k, (i, p) in enumerate((('harp', 'D4'), ('marimba', 'A4'), ('vibraphone', 'D5'), ('harp', 'F#5'), ('glockenspiel', 'A5'), ('vibraphone', 'E5'), ('harp', 'D5'))): n(E0 + k * .9, i, p, 2.4, .15 * .95 ** k, -.4 + .13 * k)
n(E0, 'cellos', 'D3', 8, .06, -.1); n(E0, 'violas', 'A3', 8, .05, .1); n(E0 + 7, 'glockenspiel', 'D6', 2, .08)

mix = S.render(EV, dur=DUR + 1.5)
from core.audio.sfx import hp
mix = np.stack([hp(mix[:, c], 70) for c in range(2)], 1)     # keep the low end in check (the bass speaks through its harmonics)
mix = S.room(mix, size=.45, mix=.2)
peak = float(np.abs(mix).max())
if peak > 0: mix = mix / peak * .9
sf.write(os.path.join(HERE, 'music', 'score.wav'), mix.astype(np.float32), SR)
used = sorted({e[1] for e in EV})
json.dump(used, open(os.path.join(HERE, 'music', 'instruments.json'), 'w'))
print('score', mix.shape, f'{len(EV)} notes', 'instruments:', ', '.join(used))

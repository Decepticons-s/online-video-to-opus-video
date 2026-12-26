"""不用镜头的相机 · original score, written to the film's beat grid (story.json: 100 BPM, 4/4, everything in beats).
B flat minor turning to D flat major. The idea is the reflection: a note is struck, and every mirror gives it back one step higher and a third
weaker (the same loss as the light, softened so that the last one can still be heard). At first the note is swallowed and nothing answers. In the
mirrors it is handed on eleven times. The tin drops are a steady plucked pulse, each with a flash on top. At the end the phrase that died in the
glass goes around it and arrives.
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
S.seed(97)
EV = []
# per-instrument balance, measured (one note at velocity .3, RMS over 1.2 s): xylophone -40, violas pizz -42, marimba -36, tubular bells -35;
# clarinet and oboe -25, soft organ -21 are loud
GAIN = {'xylophone': 2.2, 'marimba': 1.8, 'glockenspiel': 1.8, 'violins_pizz': 2.0, 'violas_pizz': 2.4, 'vibraphone': 1.4, 'horn': .7, 'violas': 3.0, 'timpani': 2.2,
        'violins': 1.5, 'contrabass_pizz': .6, 'cellos': .7, 'cellos_pizz': .9, 'bassoon': .6, 'clarinet': .45, 'oboe': .4, 'organ_soft': .3, 'tubular_bells': 1.1, 'harp': 1.0, 'flute': .5}
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain * GAIN.get(inst, 1.0)))
SCALE = ('Bb3', 'C4', 'Db4', 'Eb4', 'F4', 'Gb4', 'Ab4', 'Bb4', 'C5', 'Db5', 'Eb5', 'F5')
def pad(a, d, ps, vel, insts=('cellos', 'violas', 'clarinet')):
    for p, i, x in zip(ps, insts, (-.25, .2, .05)): n(a, i, p, d, vel, x)
# 1. hook: a bright note goes in and is swallowed, twice
for b, v in ((.4, .26), (3.5, .2)):
    for i, p in enumerate(('F5', 'Bb4', 'F4', 'Db4')): n(b + i * .25, 'vibraphone', p, .7, v * .62 ** i, -.3 + .15 * i)
pad(.4, 6.5, ('Bb2', 'F3'), .06); n(4.2, 'contrabass_pizz', 'Bb1', 1, .22)
for i, p in enumerate(('F5', 'Db5', 'Bb4', 'Gb4', 'F4', 'Db4')): n(9 + i * .75, 'harp', p, 1.2, .2 * .72 ** i, -.3 + .1 * i)
pad(8.5, 6, ('Gb2', 'Db3'), .05)
# 2. the question
for i, p in enumerate(('Bb4', 'Db5', 'F5', 'Gb5', 'A5')): n(15.75 + i * .75, 'marimba', p, .8 if i < 4 else 2.5, .24, -.1)
n(15.75, 'cellos', 'F2', 5.5, .08, -.2); n(18.75, 'bassoon', 'C3', 2.4, .13, .1)
# 3. printing with light: a little machine; the long wave slow, the short one fast
for b in np.arange(22.5, 36.5, .5): n(float(b), 'violas_pizz' if int(b * 2) % 2 else 'cellos_pizz', ('Bb2', 'F3', 'Db3', 'F3', 'Gb2', 'Db3', 'Bb2', 'Db3')[int(b * 2) % 8], .4, .13, -.2)
for q, ps in enumerate((('Bb4', 'F4'), ('Db5', 'Ab4'), ('C5', 'F4'))): n(24 + q * 4, 'clarinet', ps[0], 2.5, .07, .25); n(26 + q * 4, 'clarinet', ps[1], 1.8, .06, .25)
for i, p in enumerate(('Gb2', 'Db3', 'Bb3', 'Gb3')): n(37 + i, 'harp', p, 2, .18, -.2)
for i in range(20): n(42.5 + i * .25, 'glockenspiel' if i % 4 == 0 else 'marimba', ('F5', 'Gb5')[i % 2], .3, .1, .3)
pad(37, 9, ('Gb2', 'Db3', 'Bb3'), .05)
for i, p in enumerate(('F5', 'Db5', 'Bb4', 'F4')): n(49 + i * .5, 'vibraphone', p, .8, .2 * .6 ** i, 0)
pad(49, 5, ('F2', 'C3'), .06)
# 4. the vacuum: voices leave one by one; then the mirrors are set, one plucked note each
for i, (p, inst) in enumerate((('Bb2', 'cellos'), ('F3', 'violas'), ('Db4', 'clarinet'), ('Ab4', 'violins'))): n(55, inst, p, 6 - i * 1.3, .06, -.3 + .2 * i)
for k in range(11): n(61 + k * .3, 'harp', SCALE[k], 1.2, .15, -.5 + .1 * k)
for q in range(3):
    a = 65.5 + q * 3.2
    for k in range(5): n(a + k * .45, 'marimba', SCALE[(k + q * 2) % 12], .8, .2 * .78 ** k, -.4 + .2 * k)
pad(65, 9, ('Eb2', 'Bb2', 'Gb3'), .05); pad(74.5, 10, ('F2', 'C3', 'A3'), .05)
for k in range(8): n(77.5 + k * .6, 'harp', SCALE[k + 3], 1, .2 * .8 ** k, -.4 + .1 * k)
# 5. the light passage: struck once, given back eleven times, one step up and weaker; the band breathes under it
for k in range(12):
    b = 85.5 + k * .9; v = .34 * .87 ** k
    n(b, 'vibraphone', SCALE[k], 1.6, v, -.6 + .1 * k); n(b, 'glockenspiel', S.midi(SCALE[k]) + 12, 1.2, v * .55, -.6 + .1 * k); n(b + .45, 'harp', S.midi(SCALE[k]) - 12, 1.2, v * .5, -.5 + .1 * k)
for a, d, ps in ((85.5, 3.5, ('Gb2', 'Db3', 'Bb3', 'Db4')), (89.1, 3.5, ('Db2', 'Ab2', 'F3', 'Ab4')), (92.7, 4.2, ('Ab2', 'Eb3', 'C4', 'Eb4'))):
    for p, i, vl in zip(ps, ('cellos', 'violas', 'horn', 'violins'), (.12, .1, .1, .09)): n(a, i, p, d, vl * (1 if a < 92 else .75), .1)
    n(a, 'contrabass_pizz', ps[0], 1, .35)
n(85.5, 'timpani', 'Gb2', 2, .32); n(85.5, 'tubular_bells', 'Bb4', 4, .26, -.2)
# 6. the lamp: a steady pluck for every drop; from the laser on, a flash on top
for b in np.arange(103, 127, .5): n(float(b), 'violas_pizz', ('Bb3', 'F3')[int(b * 2) % 2], .3, .09, -.3)
for q in range(10):
    b = 108 + q * 2; n(b, 'cellos_pizz', ('Bb2', 'Gb2', 'Eb2', 'F2')[(q // 2) % 4], 1, .2, -.2)
    if b >= 116: n(b + 1, 'marimba', 'F5', .6, .22, .1); n(b + 1, 'glockenspiel', 'C6', .8, .13, .3); n(b + 1.25, 'marimba', 'Db5', .5, .13, .2); n(b + 1, 'timpani', 'Bb1', .8, .14)
# 7. how flat: one long level line
n(127.5, 'violins', 'Db5', 10.5, .055, .2); n(127.5, 'cellos', 'Gb2', 5, .07, -.2); n(132.5, 'cellos', 'Ab2', 5.5, .07, -.2); n(127.5, 'violas', 'Bb3', 5, .05); n(132.5, 'violas', 'C4', 5.5, .05)
n(134.5, 'glockenspiel', 'F6', 2, .13, 0)
# 8. finer: the figure twice, the second time at double speed
for i in range(8): n(139 + i * .5, 'marimba', ('Bb3', 'Db4', 'F4', 'Db4')[i % 4], .5, .16, -.3)
for i in range(22): n(143 + i * .25, 'vibraphone' if i % 2 else 'marimba', ('Db4', 'F4', 'Ab4', 'F4')[i % 4], .4, .11, .3)
pad(139, 9, ('Eb2', 'Bb2', 'Gb3'), .055); n(148.5, 'horn', 'F3', 3, .1); n(151.5, 'horn', 'C3', 2.6, .09); pad(148.5, 5.6, ('F2', 'C3'), .05)
# 9. the answer: the phrase goes around the glass, and arrives on the seal
for i, p in enumerate(('F4', 'Ab4', 'Db5', 'F5')): n(158.95 + i * .7, 'vibraphone', p, 1.6, .24 * .92 ** i, -.4 + .3 * i)
pad(159, 5.4, ('Gb2', 'Db3', 'Bb3'), .07); n(162, 'cellos', 'Ab2', 2.4, .07)
for p, i, vl in (('Db3', 'cellos', .13), ('Ab3', 'violas', .11), ('F4', 'clarinet', .1), ('Db4', 'horn', .12), ('Ab4', 'violins', .1)): n(164.5, i, p, 5, vl)
n(164.5, 'timpani', 'Db2', 2, .28); n(164.5, 'tubular_bells', 'Db5', 3, .25); n(164.5, 'contrabass_pizz', 'Db2', 1, .4)
for k in range(6): n(165.2 + k * .6, 'harp', ('F4', 'Ab4', 'Db5', 'F5', 'Ab5', 'Db6')[k], 1.6, .17 * .85 ** k, -.3 + .12 * k)
# 10. coda: last echoes
E0 = SEC['end'][0]
for r in range(2):
    for k in range(5): n(E0 + r * 3.5 + k * .6, 'harp', ('Db4', 'F4', 'Ab4', 'Db5', 'F5')[k], 2.5, .17 * .8 ** k * (1 - .35 * r), -.3 + .15 * k)
n(E0, 'cellos', 'Db3', 8, .06, -.1); n(E0, 'violas', 'Ab3', 8, .05, .1); n(E0 + 7, 'glockenspiel', 'Db6', 2, .08)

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

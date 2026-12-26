"""不冰的水 · original score, written to the film's beat grid (story.json: 96 BPM, 3/4, everything in beats).
B minor turning to D major: a barcarolle, because the subject is water. The idea is the film's staircase: every phrase falls, and on every
landing of a ball of heat the tune comes to rest one step lower (F sharp on the water, D outdoors). When the steps are complete the falling
figure runs in canon through the whole band. Then the water is chilled: the bass drops out of reach, the falling line gets stuck on its last
note and repeats it, piling up into a cluster, while a bassoon hauls single notes upward. The step comes back and the pile runs off downhill.
Instruments: VCSL harp, marimba, vibraphone, glockenspiel, tubular bells; VSCO 2 CE clarinet, oboe, bassoon, horn, strings, timpani.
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
S.seed(71)
EV = []
# per-instrument balance, measured (one note at velocity .3, RMS over 1.2 s): xylophone -40, violas pizz -42, marimba -36, tubular bells -35;
# clarinet and oboe -25, soft organ -21 are loud
GAIN = {'xylophone': 2.2, 'marimba': 1.8, 'glockenspiel': 1.8, 'violins_pizz': 2.0, 'violas_pizz': 2.4, 'vibraphone': 1.4, 'horn': .7, 'violas': 3.0, 'timpani': 2.2,
        'violins': 1.5, 'contrabass_pizz': .6, 'cellos': .7, 'cellos_pizz': .9, 'bassoon': .6, 'clarinet': .45, 'oboe': .4, 'organ_soft': .3, 'tubular_bells': 1.1, 'harp': 1.0, 'flute': .5}
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain * GAIN.get(inst, 1.0)))
def rock(a, bars, ch, vel=.15):
    """the barcarolle: bass on one, harp on two and three"""
    for q in range(bars):
        c = ch[q % len(ch)]; b = a + q * 3
        n(b, 'cellos_pizz', c[0], 1.6, vel * 1.35, -.1); n(b + 1, 'harp', c[1], 1.2, vel, .15); n(b + 1.5, 'harp', c[2], 1.2, vel * .8, .2); n(b + 2, 'harp', c[3], 1.4, vel * .9, .25); n(b + 2.5, 'harp', c[2], 1, vel * .7, .2)
Bm, G, D, A, Em, Fs = ('B2', 'F#3', 'B3', 'D4'), ('G2', 'D3', 'B3', 'D4'), ('D3', 'A3', 'D4', 'F#4'), ('A2', 'E3', 'C#4', 'E4'), ('E2', 'B3', 'E4', 'G4'), ('F#2', 'A#3', 'C#4', 'E4')
def fall(a, ps, step, inst, vel, pan=0, hold=1.5):
    for i, p in enumerate(ps): n(a + i * step, inst, p, step * 1.1 if i < len(ps) - 1 else hold, vel * (1 - .02 * i), pan)

# 1. hook: the needle climbs (a rising scale), the water rocks
for i, p in enumerate(('F#4', 'A4', 'B4', 'D5', 'F#5')): n(.3 + i * .3, 'marimba', p, .5, .2 + .03 * i, -.2)
rock(0, 5, [Bm, G, Bm, Em, Fs], .14); n(3, 'clarinet', 'B3', 6, .08, .2); fall(9, ('D5', 'C#5', 'B4', 'F#4'), .75, 'vibraphone', .2, .1, 3)
# 2. the question: the fall is turned upward and stops open
for i, p in enumerate(('F#4', 'B4', 'C#5', 'D5', 'E5', 'A#5')): n(15.75 + i * .5, 'marimba', p, .6 if i < 5 else 2, .28, -.1)
n(15.75, 'cellos', 'F#3', 4.5, .08, -.2); n(18.5, 'bassoon', 'F#2', 2, .16, .1)
# 3. the load: a machine pulse; the kettles come to the boil (tremolo rising through the strings)
for b in np.arange(21, 35, .5): n(float(b), 'violas_pizz', ['B3', 'D4', 'B3', 'F#4', 'B3', 'D4'][int(b * 2) % 6], .4, .13 + .05 * (b % 3 == 0), -.2)
for q in range(5): n(21 + q * 3, 'cellos_pizz', ['B2', 'B2', 'G2', 'E2', 'F#2'][q], 1.5, .22)
for i, p in enumerate(('B3', 'D4', 'F#4', 'A4', 'C#5')): n(30 + i * .7, 'violins', p, 5.2 - i * .7, .05 + .01 * i, .3 - .1 * i)
# 4. air: one thin flute-like clarinet note over nothing; water: the dots fill up the whole harp
n(36, 'clarinet', 'F#5', 5.5, .07, -.3); n(38, 'glockenspiel', 'F#6', 2, .12, -.3); rock(36, 2, [Em, Em], .08)
for q in range(20): n(43 + q * .25, 'harp', ['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5'][q % 10], 1.2, .12 + .004 * q, -.3 + .03 * q)
n(43, 'cellos', 'G2', 6.5, .08, -.2); n(45, 'violas', 'D4', 4.5, .06, .2); n(48, 'timpani', 'G2', 1.5, .2); n(48, 'tubular_bells', 'D5', 2, .2, .2)
# 5. the plate: the barcarolle in full, D major shows its face
rock(51, 6, [D, A, Bm, G, D, A], .15); n(51, 'violas', 'F#3', 6, .05, .2); n(57, 'violas', 'D4', 5.5, .05, .2); n(63, 'cellos', 'A3', 5, .06, -.2)
fall(56.5, ('A5', 'F#5', 'E5', 'D5'), .5, 'vibraphone', .2, .2, 2); fall(64.5, ('B5', 'A5', 'F#5', 'E5'), .5, 'vibraphone', .18, .2, 2)
# 6. the steps: every ball falls F sharp → D (landing on the beat with the picture)
rock(69, 6, [D, G, D, A, Bm, G], .13)
for i, b in enumerate(range(72, 84)): n(b + 2, 'marimba', 'F#5', .8, .18, 0); n(b + 4, 'marimba', 'D5', 1, .16, .3)
for b, p, d in ((75, 'D3', 6), (81, 'G2', 5.5)): n(b, 'cellos', p, d, .06, -.2)
# 7. signature: the fall runs in canon through the whole band; the strong beat at 90
LINE = ('D6', 'C#6', 'B5', 'A5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'F#4', 'E4', 'D4')
for v, (inst, dly, tr, vel, pan) in enumerate((('glockenspiel', 0, 0, .16, .3), ('vibraphone', .5, 0, .22, .1), ('marimba', 1, 0, .24, -.1), ('harp', 1.5, -12, .24, -.3))):
    for r in range(3):
        for i, p in enumerate(LINE):
            b = 87 + dly + r * 3 + i * .25
            if b < 96: n(b, inst, S.midi(p) + tr, .8, vel * (1 - .15 * (r == 2)) * (1.15 if i % 4 == 0 else .9), pan)
for p, i, vl in (('D2', 'cellos', .13), ('A2', 'cellos', .12), ('F#3', 'violas', .12), ('D4', 'clarinet', .12), ('A4', 'violins', .12), ('F#4', 'horn', .13), ('D5', 'violins', .11)): n(90, i, p, 6, vl, .1)
for p, i in (('G2', 'cellos'), ('D3', 'violas'), ('B3', 'clarinet')): n(87, i, p, 2.9, .09)
n(90, 'timpani', 'D3', 3, .4); n(90, 'contrabass_pizz', 'D2', 1, .4); n(90, 'tubular_bells', 'D5', 4, .3, -.2); n(90.02, 'tubular_bells', 'A4', 4, .2, .3)
for q in range(2): n(93 + q * 3 * .5, 'cellos_pizz', ('A2', 'D3')[q], 1, .2)
# 8. silence; 9. the pit: the fall sticks on its last note and piles up
for i, b in enumerate(np.arange(100.5, 102.6, .5)): n(float(b), 'marimba', ['D5', 'B4', 'F#4', 'D4', 'A#3'][i], .6, .22, -.1)
n(102.5, 'contrabass_pizz', 'E1', 1.5, .4); n(102.5, 'timpani', 'E2', 2, .2)
for i, b in enumerate(np.arange(104.5, 124, 1)): n(float(b), 'violas_pizz', 'E3', .5, .16 + .004 * i, .05)
for i, (p, inst) in enumerate((('E3', 'cellos'), ('F3', 'violas'), ('G3', 'clarinet'), ('A#3', 'violins'), ('B3', 'violins'))): n(105 + i * 3, inst, p, 124 - 105 - i * 3 - .2, .05, -.3 + .15 * i)
for b in np.arange(109, 122, 2):
    for i, p in enumerate(('E2', 'G2', 'A#2')): n(float(b) + i * .45, 'bassoon', p, .4, .12 + .02 * i, .3)
# 10. the step rises; the pile runs off downhill
for i, p in enumerate(('E3', 'G3', 'A3', 'C#4', 'E4', 'G4', 'A4', 'C#5')): n(124 + i * .25, 'harp', p, 1, .2 + .01 * i, -.2)
n(124, 'cellos', 'A2', 2, .1); n(126, 'timpani', 'D3', 1.5, .25); n(126, 'tubular_bells', 'D5', 2, .2)
fall(126.5, LINE, .25, 'marimba', .18, .2, 1); rock(126, 3, [D, G, Em], .14); n(130, 'oboe', 'F5', 3.5, .06, .2); n(130, 'violas', 'A#3', 3.5, .05)
# 11. channels in the chip: small, quick, inward
for b in np.arange(136, 143.5, .25): n(float(b), 'glockenspiel' if int(b * 4) % 8 == 0 else 'marimba', ['F#5', 'A5', 'B5', 'A5', 'E5', 'A5', 'D5', 'A5'][int(b * 4) % 8], .3, .1, .2 * (-1) ** int(b * 4))
n(135, 'cellos', 'G2', 4.5, .08, -.2); n(139.5, 'cellos', 'A2', 4, .08, -.2); n(135, 'violas', 'B3', 4.5, .05, .2); n(139.5, 'violas', 'C#4', 4, .05, .2)
# 12. silence; 13. the answer: the barcarolle returns, and comes to rest on the seal
rock(147, 2, [G, A], .15); n(147, 'cellos', 'G2', 3, .08, -.2); n(150, 'cellos', 'A2', 3, .08, -.2); n(147, 'violas', 'D4', 3, .05, .2); n(150, 'violas', 'C#4', 3, .05, .2)
for p, i, vl in (('D3', 'cellos', .12), ('F#3', 'violas', .11), ('A3', 'clarinet', .11), ('D4', 'horn', .12), ('F#4', 'violins', .11)): n(153, i, p, 4, vl)
n(153, 'timpani', 'D3', 2, .28); n(153, 'tubular_bells', 'D5', 3, .26); n(153, 'contrabass_pizz', 'D2', 1, .4); fall(153.5, LINE[:9], .5, 'vibraphone', .16, .2, 2)
# 14. coda: the last ball rolls down and stops
E0 = SEC['end'][0]
b, st = E0, .25
for i, p in enumerate(('A5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'F#4', 'E4', 'D4')): n(b, 'harp', p, 2.5, .2 - .008 * i, .2 - .05 * i); b += st; st *= 1.28
n(E0, 'cellos', 'D3', 8, .07, -.1); n(E0, 'violas', 'A3', 8, .05, .1); n(E0 + 2, 'clarinet', 'F#4', 5.5, .06, .2)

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

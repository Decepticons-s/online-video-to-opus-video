"""不抖的电 · original score, written to the film's beat grid (story.json: 120 BPM, 4/4, everything in beats).
F minor turning to A flat major. The idea is the film's own: the same notes, together or spread out. When the chips move in step the whole band
strikes one chord on every fourth beat and falls silent between; the city plays the very same notes one at a time, evenly, and the sum is a calm
stream. The swing is a two-note figure that grows with every push. The cure takes the band's chord apart, note by note, until nothing jumps.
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
S.seed(83)
EV = []
# per-instrument balance, measured (one note at velocity .3, RMS over 1.2 s): xylophone -40, violas pizz -42, marimba -36, tubular bells -35;
# clarinet and oboe -25, soft organ -21 are loud
GAIN = {'xylophone': 2.2, 'marimba': 1.8, 'glockenspiel': 1.8, 'violins_pizz': 2.0, 'violas_pizz': 2.4, 'vibraphone': 1.4, 'horn': .7, 'violas': 3.0, 'timpani': 2.2,
        'violins': 1.5, 'contrabass_pizz': .6, 'cellos': .7, 'cellos_pizz': .9, 'bassoon': .6, 'clarinet': .45, 'oboe': .4, 'organ_soft': .3, 'tubular_bells': 1.1, 'harp': 1.0, 'flute': .5}
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain * GAIN.get(inst, 1.0)))
CH = {'Fm': ('F2', 'C3', 'Ab3', 'C4', 'F4', 'Ab4', 'C5'), 'Db': ('Db2', 'Ab2', 'F3', 'Db4', 'F4', 'Ab4', 'Db5'), 'Ab': ('Ab2', 'Eb3', 'C4', 'Eb4', 'Ab4', 'C5', 'Eb5'), 'Eb': ('Eb2', 'Bb2', 'G3', 'Bb3', 'Eb4', 'G4', 'Bb4'), 'C': ('C2', 'G2', 'E3', 'C4', 'E4', 'G4', 'Bb4')}
BAND = ('cellos_pizz', 'cellos', 'violas', 'marimba', 'clarinet', 'harp', 'vibraphone')
def strike(b, ch, vel, d=2.7):
    """all together, then nothing: the load in step"""
    for i, (p, inst) in enumerate(zip(CH[ch], BAND)): n(b, inst, p, d if inst in ('cellos', 'violas', 'clarinet') else 1.2, vel * (.55 if inst in ('cellos', 'violas', 'clarinet') else 1), -.3 + .1 * i)
    n(b, 'timpani', CH[ch][0], 1.5, vel * .9)
def stream(a, z, chs, vel, step=.5, insts=('harp', 'marimba')):
    """the same notes, one at a time and evenly: the sum is flat"""
    o = (0, 3, 5, 2, 4, 6, 3, 5)
    for k, b in enumerate(np.arange(a, z, step)):
        ch = CH[chs[int((b - a) // 4) % len(chs)]]; n(float(b), insts[k % len(insts)], ch[o[k % 8]], 1, vel, -.35 + .7 * ((k * 3) % 8) / 8)

# 1. hook: the band strikes with the pen
for q, ch in enumerate(('Fm', 'Fm', 'Db', 'C')): strike(q * 4, ch, .17)
# 2. the question: a climbing figure left open
for i, p in enumerate(('F4', 'Ab4', 'C5', 'Db5', 'E5')): n(17 + i * .75, 'marimba', p, .8 if i < 4 else 2.5, .25, -.1)
n(17, 'cellos', 'F2', 5, .08, -.2); n(20, 'bassoon', 'C3', 2.4, .13, .1)
# 3. in step: soft strikes; when they compare answers, small quick notes pass between two instruments
for q in range(8):
    b = 24 + q * 4; strike(b, ('Fm', 'Fm', 'Db', 'Db', 'Ab', 'Eb', 'Db', 'C')[q], .11)
    if b >= 32:
        for i, p in enumerate(('C5', 'F5', 'C5')): n(b + 2.8 + i * .33, ('glockenspiel', 'vibraphone')[i % 2], p, .4, .09, (-.4, .4, -.4)[i])
# 4. the light: the strike at full height, one more voice each time
for q, ch in enumerate(('Fm', 'Db', 'Ab', 'Eb')):
    b = 56 + q * 4; strike(b, ch, .24 + .04 * q, 2.7)
    for i, inst in enumerate(('horn', 'violins', 'glockenspiel')[:q + 1] if q < 3 else ('horn', 'violins', 'glockenspiel')): n(b, inst, S.midi(CH[ch][4 + i % 3]) + (12 if inst != 'horn' else 0), 2.6, .13, (.2, -.2, .4)[i])
    n(b, 'tubular_bells', CH[ch][6], 3, .2, .2); n(b, 'contrabass_pizz', CH[ch][0], 1, .4)
n(70, 'cellos', 'Ab2', 2.5, .08)
# 5. the city: the same notes, spread out
stream(73, 84, ('Ab', 'Db', 'Eb'), .13); n(73, 'violas', 'C4', 5.5, .05, .2); n(78.5, 'violas', 'Bb3', 5.2, .05, .2); n(76, 'clarinet', 'Eb4', 6, .05, -.2)
# 6. made = used: two voices in exact octaves; then the strikes pull them along
for q in range(5): n(85 + q * 2, 'cellos_pizz', ('Ab2', 'C3', 'Db3', 'Eb3', 'F3')[q], 1.5, .17, -.3); n(85 + q * 2, 'harp', ('Ab3', 'C4', 'Db4', 'Eb4', 'F4')[q], 1.5, .13, .3)
for q in range(2): strike(96 + q * 4 - 0, ('Fm', 'C')[q], .12)
# 7. the swing: two notes, each push wider and stronger
for q in range(5):
    b = 102 + q * 2; lo, hi = (('E4', 'G4'), ('E4', 'Bb4'), ('E4', 'Db5'), ('C4', 'E5'), ('C4', 'G5'))[q]
    n(b, 'marimba', lo, 1, .13 + .025 * q, -.4); n(b + 1, 'marimba', hi, 1, .13 + .025 * q, .4); n(b, 'cellos', 'C2', 1.9, .05 + .012 * q)
n(110, 'timpani', 'C2', 1.5, .25)
# 8. sixty sites: a held machine chord, cut off in the middle
for p, i in (('F2', 'cellos'), ('C3', 'bassoon'), ('Ab3', 'violas'), ('Db4', 'clarinet')): n(112, i, p, 9.1, .07, 0)
for b in np.arange(112, 121, .5): n(float(b), 'violas_pizz', ('F3', 'C4')[int(b * 2) % 2], .4, .11, .2)
for i, p in enumerate(('Db5', 'Ab4', 'F4', 'C4', 'Ab3', 'F3')): n(121 + i * .15, 'marimba', p, .5, .2 - .015 * i, .3 - .1 * i)
n(121.9, 'timpani', 'F1', 2, .35); n(121.9, 'contrabass_pizz', 'F1', 2, .4); n(125, 'bassoon', 'F2', 3, .08); n(129, 'cellos', 'Db2', 5.5, .07); n(129, 'violas', 'F3', 5.5, .04)
# 9. fake math: the gaps are stuffed with a dumb repeated note
for q in range(3):
    b = 140 + q * 4 - 0
    if b < 150: strike(b, 'Fm', .11)
    for k in range(4):
        if b + 2.7 + k * .33 < 150 and b >= 142: n(b + 2.7 + k * .33, 'marimba', 'F3', .3, .17, 0)
# 10. the capacitor: strikes shrink as the stream takes their notes over
for q, v in enumerate((.1, .1, .07, .045, .02)): strike(152 + q * 4, ('Db', 'Fm', 'Db', 'Ab', 'Ab')[q], v)
for q, v in enumerate((.05, .08, .1, .115, .12, .12)): stream(156 + q * 4, 160 + q * 4, (('Fm', 'Db', 'Ab', 'Eb', 'Db', 'Eb')[q],), v)
n(158, 'violas', 'Ab3', 6, .045, .2); n(164, 'violas', 'C4', 7.5, .05, .2); n(172, 'violas', 'Bb3', 6.3, .05, .2); n(172, 'cellos', 'Eb3', 6.3, .06, -.2)
# 11. the answer: one last strike, and then the stream, level, to the seal
stream(185, 191, ('Db', 'Eb'), .12); n(185, 'cellos', 'Db3', 3.5, .07, -.2); n(188.5, 'cellos', 'Eb3', 2.6, .07, -.2); n(185, 'violas', 'F3', 6, .045, .2)
for p, i, vl in (('Ab2', 'cellos', .13), ('Eb3', 'violas', .11), ('C4', 'clarinet', .1), ('Ab3', 'horn', .12), ('Eb4', 'violins', .1)): n(191, i, p, 5.5, vl)
n(191, 'timpani', 'Ab2', 2, .28); n(191, 'tubular_bells', 'Eb5', 3, .24); n(191, 'contrabass_pizz', 'Ab1', 1, .4); stream(192, 197, ('Ab',), .1)
# 12. coda: the stream thins out, perfectly even
E0 = SEC['end'][0]
for k in range(9): n(E0 + k, 'harp', ('Ab4', 'Eb4', 'C5', 'Eb4', 'Ab4', 'C4', 'Eb4', 'Ab3', 'Ab2')[k], 2.5, .15 - .008 * k, .2 - .05 * k)
n(E0, 'cellos', 'Ab2', 9, .06, -.1); n(E0, 'violas', 'Eb3', 9, .05, .1)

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

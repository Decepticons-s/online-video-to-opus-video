"""不切的晶圆 · original score, written to the film's beat grid (story.json: 100 BPM, everything in beats).
C minor → E-flat major. A high tremolo for the spinning saw and a stab for every cut → pizzicati as the cables join the chips → a
harpsichord question left on the dominant → the stepper: a marimba note for every exposed field, slow then a shimmer, a bassoon walking
under it → off-key glockenspiel pings for the defects, a held tritone for the big chip, the scrap falling in the bassoon → silence →
E-flat major in the winds as the saw is rubbed out; the stepper figure as a canon (flute, oboe, clarinet, bassoon: identical fields
joining); harp plucks for the stitches → detail A: one low note for the big core, a run of tiny ones; the detour: the flute skips a note
and carries on → everyone on one pulse while the lanes glow, the horn sings the figure in long notes → fast harpsichord scales for the
bandwidth → the figure four times, lower each time (four wafers), a timpani roll for the heat → silence → bassoon reads, flute writes →
steady eighths, a full cadence on the seal → the marimba plays the figure once more, slowly.
Instruments: VCSL marimba, harpsichord, harp, glockenspiel, xylophone, vibraphone; VSCO 2 CE winds, horn, strings, timpani.
    $LIB/.venv/bin/python music/score.py        (writes music/score.wav)"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR

st = json.load(open(os.path.join(HERE, 'story.json'), encoding='utf-8'))
BEAT, DUR, HIT, EXPOSE = st['beat'], st['dur'], st['hit'], st['expose']
S.seed(31)
EV = []
# per-instrument balance (measured: the oboe samples sit ~12 dB above the other winds, marimba and horn well below)
GAIN = {'oboe': .35, 'oboe_stac': .25, 'harp': .6, 'marimba': 2.5, 'horn': 2.0, 'horn_stac': 2.0}
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    """a note at beat b lasting dur_b beats"""
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain * GAIN.get(inst, 1.0)))
M = S.midi
def up(p, k): return M(p) + k if isinstance(p, str) else p + k
FIG = ['Eb5', 'G5', 'Bb5', 'G5']                         # the stepper figure (E-flat major)

# ——— 1. the saw (b0–11): a high tremolo while it spins, a stab for every cut, pizzicati as the cables join the chips ———
n(.25, 'violins_trem', 'G5', 4.9, .09, .25); n(.25, 'violins_trem', 'Ab5', 4.9, .08, .35)
for i, b in enumerate(HIT['cut']):
    n(b, 'contrabass_pizz', 'C2', .8, .3, -.1)
    for p in (['C4', 'Db4', 'G4'] if i % 2 == 0 else ['B3', 'C4', 'F#4']): n(b, 'harpsichord', p, .3, .18, .15)
n(HIT['drift'], 'cellos', 'C2', 4.5, .18, -.1)
SC = ['C5', 'D5', 'Eb5', 'F5', 'G5', 'Ab5', 'Bb5', 'C6']
for i in range(22): n(HIT['cables'] + i * 2.75 / 22, 'violins_pizz' if i % 2 else 'violas_pizz', SC[i % 8] if i % 2 else up(SC[i % 8], -12), .5, .24, -.4 + (i % 5) * .2)

# ——— 2. the question (b11–16.5): a harpsichord figure that climbs and stops on the dominant ———
for i, p in enumerate(['C4', 'Eb4', 'G4', 'Bb4', 'D5']): n(12 + i * .5, 'harpsichord', p, .45 if i < 4 else 1.6, .32, -.15)
n(15.5, 'harpsichord', 'G3', 1, .3, -.1); n(15.5, 'harpsichord', 'B3', 1, .26, -.05); n(11.5, 'cellos', 'G2', 5, .14, -.1)

# ——— 3. the wafer (b16.5–43.5): a marimba note for every exposed field; a bassoon walking under it; defects; the big chip; scrap ———
for i, p in enumerate(('C3', 'G3', 'C4', 'Eb4')): n(16.5 + i / 6, 'harp', p, 3, .24, -.2 + .1 * i)
ARP = ['C4', 'Eb4', 'G4', 'C5', 'Eb5', 'G5', 'C6', 'G5', 'Eb5', 'C5', 'G4', 'Eb4']
for i, b in enumerate(EXPOSE): n(b, 'marimba', ARP[i % len(ARP)], .5 if i < 4 else .25, .28 if i < 4 else (.04 if 22.9 < b < 24.75 else .09 + .04 * (i % 4 == 0)), -.3 + .6 * ((i * 7) % 13) / 12)
WALK = ['C3', 'G2', 'Ab2', 'G2', 'F2', 'G2', 'Eb2', 'G2', 'C3', 'D3', 'Eb3', 'D3']
for k, p in enumerate(WALK): n(17.5 + k, 'bassoon_stac', p, .5, .3, -.15)
for p, v in (('C3', .2), ('G3', .16), ('Eb4', .14)): n(29, 'harp', p, 4, v, 0)
n(29, 'cellos', 'C3', 5.5, .15, -.1); n(29, 'violas', 'G3', 5.5, .12, .1)
PINGS = ['F#6', 'B6', 'C#7', 'A6', 'E7', 'D#7', 'G#6', 'F7', 'A#6', 'C#7', 'E6', 'B6']
for i, p in enumerate(PINGS): n(HIT['defects'] + i * 1.5 / 12, 'glockenspiel', p, .6, .14, -.5 + i * .09)
n(HIT['bigChip'], 'cellos', 'Ab2', 3.6, .26, -.1); n(HIT['bigChip'] + .5, 'violas', 'D4', 3.1, .16, .2)
n(43, 'bassoon_stac', 'C3', .4, .24, 0)   # the scrap falls after the line, one low note before the silence
n(42, 'contrabass_pizz', 'C2', 1.2, .45, 0)

# ——— 4. silence (b43.5–47) ———
# ——— 5. the wafer-scale engine (b47–62.5): E-flat major in the winds as the saw is rubbed out; the figure as a canon; stitches ———
E = HIT['erase']
for inst, p, v in (('horn', 'Eb3', .3), ('bassoon', 'Eb2', .26), ('clarinet', 'G4', .22), ('oboe', 'Bb4', .22), ('flute', 'Eb5', .22)): n(E, inst, p, .9, v, {'horn': -.3, 'bassoon': -.15, 'clarinet': .1, 'oboe': .25, 'flute': .35}[inst])
for i, p in enumerate(('Eb3', 'Bb3', 'Eb4', 'G4')): n(E + i / 8, 'harp', p, 3, .26, -.1 + .08 * i)
for k, (inst, sh, pan) in enumerate((('flute', 0, .35), ('oboe', -5, .2), ('clarinet', -12, -.05), ('bassoon', -24, -.25))):
    for rep in range(1):
        for j, p in enumerate(FIG): n(HIT['fields'] + k + j * .5, inst + '_stac', up(p, sh), .45, .14, pan)
HS = ['Eb4', 'F4', 'G4', 'Bb4', 'C5', 'Eb5', 'F5', 'G5', 'Bb5']
for i in range(18): n(HIT['stitch'] + i * 2.2 / 18, 'harp', HS[i % 9], 1, .11, -.4 + i * .045)
W0 = HIT['whole']
for inst, p, v in (('cellos', 'Eb3', .18), ('violas', 'Bb3', .15), ('violins', 'G4', .14), ('violins', 'Eb5', .12), ('horn', 'Eb3', .15), ('clarinet', 'Bb4', .12)): n(W0, inst, p, 1.6, v, 0)
n(W0, 'timpani', 'Eb3', 1.2, .24, 0); n(W0, 'contrabass_pizz', 'Eb2', 1.5, .32, 0)
n(HIT['gpuGhost'], 'bassoon_stac', 'Bb1', .5, .35, -.3)
n(61.5, 'glockenspiel', 'E7', .5, .12, .3)

# ——— 6. detail A (b62.5–83.5): one low note for the big core, a run of tiny ones; the defect; the detour skips a note ———
n(63, 'clarinet', 'Bb3', 4, .16, -.1)
n(HIT['cmp'], 'bassoon', 'Eb2', 1.6, .3, -.3)
for i, p in enumerate(['Eb6', 'F6', 'G6', 'Ab6', 'Bb6', 'C7', 'Bb6', 'G6', 'F6', 'Eb6']): n(HIT['cmp'] + 1 + i * .125, 'marimba', p, .25, .16, .35)
D0 = HIT['drop']
n(D0 + .5, 'glockenspiel', 'E7', .6, .22, 0); n(D0 + .85, 'contrabass_pizz', 'E1', 1, .45, -.3); n(D0 + 1.1, 'xylophone', 'C7', .3, .14, .3)
for i, p in enumerate(('Eb4', 'G4', 'Bb4', 'Eb5', 'G5', 'Bb5', 'Eb6', 'G6')): n(73 + i * .14, 'harp', p, 1, .18, -.3 + i * .08)
for p in ('Eb4', 'G4', 'Bb4'): n(HIT['spares'], 'vibraphone', p, 3.5, .14, .2)
n(HIT['defect2'] + .5, 'glockenspiel', 'E7', .5, .18, .1)
for j, (p, d) in enumerate([('Eb5', .5), ('F5', .5), ('G5', .5), (None, .5), ('Bb5', .5), ('Ab5', .5), ('G5', .5), ('F5', .5), ('Eb5', 1.5)]):   # the gap is the dead core
    if p: n(HIT['route'] + j * .5, 'flute', p, d, .3, .2)
n(82.5, 'cellos', 'Bb2', 2, .2, -.1); n(82.5, 'violas', 'F3', 2, .16, .1)

# ——— 7. the one real thing (b83.5–92.5): everyone on one pulse; the horn sings the figure in long notes; a harp sweep with the wave ———
A0 = HIT['lift']
PROG = [(84.5, 'Eb', ['Eb', 'G', 'Bb']), (86.5, 'C', ['C', 'Eb', 'G']), (88.5, 'Ab', ['Ab', 'C', 'Eb']), (90.5, 'Bb', ['Bb', 'D', 'F']), (91.5, 'Eb', ['Eb', 'G', 'Bb'])]
for b0, root, ch in PROG:
    dur = 2 if b0 < 90.5 else 1
    for e in range(int(dur * 4)):                   # marimba sixteenths
        b = b0 + e / 4; n(b, 'marimba', ch[e % 3] + ('4' if e % 6 < 3 else '5'), .25, .26 + .06 * (e % 4 == 0), -.2 + .1 * (e % 4))
    for e in range(int(dur * 2)): n(b0 + e / 2, 'harpsichord', ch[(e + 1) % 3] + '3', .4, .3, .2)
    for e in range(int(dur * 2)): n(b0 + e / 2, 'violins_spic', ch[e % 3] + '5', .3, .24, .3); n(b0 + e / 2, 'violas_pizz', ch[(e + 2) % 3] + '4', .4, .22, .1)
    n(b0, 'contrabass_pizz', root + '2' if root not in ('Ab', 'Bb') else root + '1', 1.5, .5, 0)
    n(b0, 'timpani', 'Eb3' if root in ('Eb', 'C') else 'Bb2' if root == 'Bb' else 'Ab2', .8, .32, 0)
    for inst, oc, v in (('clarinet', '4', .24), ('oboe', '5', .2), ('flute', '5', .2), ('bassoon', '3', .26)): n(b0, inst, ch[{'clarinet': 1, 'oboe': 2, 'flute': 0, 'bassoon': 0}[inst]] + oc, dur, v, {'clarinet': -.1, 'oboe': .25, 'flute': .35, 'bassoon': -.25}[inst])
    n(b0, 'cellos', root + '2', dur, .24, -.15); n(b0, 'violins', ch[2] + '5', dur, .16, .3)
for b, p, d in ((84.5, 'Eb4', 2), (86.5, 'G4', 2), (88.5, 'Ab4', 2), (90.5, 'Bb4', 1), (91.5, 'Eb5', 1.25)): n(b, 'horn', p, d, .36, -.3)
for i, p in enumerate(('Eb3', 'G3', 'Bb3', 'Eb4', 'G4', 'Bb4', 'Eb5', 'G5', 'Bb5', 'Eb6', 'G6', 'Bb6')): n(85.5 + i * .12, 'harp', p, 1.2, .24, -.4 + i * .07)

# ——— 8. SRAM (b92.5–104.5): fast harpsichord scales, pizzicato bass ———
ESC = ['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D']
def run(b0, o0, steps, v=.24, step=.25):
    for i in range(steps): n(b0 + i * step, 'harpsichord', ESC[i % 7] + str(o0 + i // 7), step * 1.4, v, -.2 + .4 * i / steps)
run(HIT['sram'], 3, 22, .22); run(HIT['bw'], 4, 16, .24, .125)
for k, p in enumerate(['Eb2', 'Bb1', 'C2', 'Ab1', 'Eb2', 'Bb1', 'G1', 'Ab1', 'Bb1', 'Eb2', 'Bb1']): n(93 + k, 'contrabass_pizz', p, .8, .34, 0)
n(93, 'violas', 'G3', 11, .1, .1); n(93, 'cellos', 'Eb3', 11, .1, -.1)

# ——— 9. the costs (b104.5–120.5): the figure four times, each lower; a timpani roll and low horn for the heat ———
n(HIT['model'], 'cellos', 'Eb2', 4, .22, -.1)
for k, (inst, sh) in enumerate((('flute', 0), ('clarinet', -12), ('bassoon_stac', -24), ('contrabass_pizz', -36))):
    for j, p in enumerate(FIG): n(HIT['four'] + k * .6 + j * .15, inst, up(p, sh), .3, .1, -.4 + k * .25)
n(110, 'violas', 'Bb3', 5, .08, .1)
for e in range(int(3 * 4)): n(HIT['heat'] + e / 4, 'timpani', 'Eb3', .3, .08 + .2 * e / 12, 0)
n(HIT['section'], 'horn', 'Bb2', 4.5, .22, -.3); n(HIT['section'], 'cellos', 'Eb2', 4.8, .26, -.1); n(HIT['heat'], 'contrabass', 'Eb2', 2.8, .22, 0)

# ——— 10. silence (b120.5–123.5) ———
# ——— 11. the partner (b123.5–136): the bassoon reads, the flute writes; the wafers multiply in a pulse that thickens ———
for j, p in enumerate(['Bb2', 'C3', 'D3', 'Eb3']): n(HIT['prefill'] - 1 + j * .5, 'bassoon', p, .5, .13, -.3)
for j, p in enumerate(['Eb5', 'D5', 'C5', 'Eb5']): n(HIT['decode'] + j * .4, 'flute', p, .4 if j < 3 else 1, .2, .3)
for i, p in enumerate(('Eb3', 'Bb3', 'G4')): n(124 + i / 8, 'harp', p, 4, .12, 0)
S0 = HIT['scale']
for e in range(18):
    b = S0 + (e * .5 if e < 4 else 2 + (e - 4) * .25 if e < 12 else 4 + (e - 12) * .125)
    if b < 136: n(b, 'marimba', ['Eb5', 'G5', 'Bb5'][e % 3], .3, .2, -.2 + .03 * e)
    if e >= 8 and b < 136: n(b, 'glockenspiel', ['Bb6', 'Eb7', 'G6'][e % 3], .3, .1, .3)

# ——— 12. the answer (b136–145): steady eighths, a V7 and a full cadence on the seal ———
for e in range(int(137 * 2), int(141.5 * 2)):
    b = e / 2; ch = ['Eb', 'G', 'Bb'] if b < 138.5 else (['Ab', 'C', 'Eb'] if b < 140 else ['Bb', 'D', 'F', 'Ab'])
    n(b, 'harpsichord', ch[e % len(ch)] + '4', .3, .17 if b < 140.5 else .24, -.2)
    if e % 2 == 0: n(b, 'cellos_pizz', ch[0] + '2', .6, .3, -.1)
n(140, 'horn', 'F3', 2, .2, -.3); n(140, 'bassoon', 'Bb2', 2, .22, -.1)
ST = HIT['stamp']
for inst, p, v in (('horn', 'Eb3', .34), ('bassoon', 'Eb2', .34), ('clarinet', 'G4', .28), ('oboe', 'Bb4', .26), ('flute', 'Eb5', .26),
                   ('cellos', 'Eb3', .34), ('violas', 'G3', .3), ('violins', 'Bb4', .28), ('violins', 'Eb5', .24)): n(ST, inst, p, 3, v, 0)
for p in ('Eb2', 'Bb2', 'Eb3', 'G3', 'Bb3', 'Eb4'): n(ST, 'harpsichord', p, 3, .5, 0)
n(ST, 'contrabass_pizz', 'Eb2', 2, .55, 0); n(ST, 'timpani', 'Eb3', 1.5, .45, 0)
for i, p in enumerate(('Eb3', 'Bb3', 'Eb4', 'G4', 'Bb4', 'Eb5')): n(ST + i / 6, 'harp', p, 3, .32, -.2 + .08 * i)

# ——— 13. coda (b145–156): the marimba plays the stepper figure once more, slowly, and stops on the tonic ———
CODA = ['Eb5', 'G5', 'Bb5', 'Eb6', 'D6', 'Bb5', 'G5', 'F5', 'Eb5']
b, d = 145.25, .75
for i, p in enumerate(CODA):
    n(b, 'marimba', p, 1.5 if i < len(CODA) - 1 else 4, .34 - .01 * i, -.2 + .05 * i)
    if i >= 4: d *= 1.1
    b += d
for i, p in enumerate(('Eb3', 'Bb3', 'Eb4', 'G4')): n(b - d + .1 + i / 6, 'harp', p, 4, .2, 0)
n(145.5, 'cellos', 'Eb3', 10, .12, -.1); n(145.5, 'violas', 'Bb3', 10, .1, .1)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.38, mix=.16)
peak = float(np.abs(mix).max())
if peak > 0: mix = mix / peak * .9
sf.write(os.path.join(HERE, 'music', 'score.wav'), mix.astype(np.float32), SR)
used = sorted({e[1] for e in EV})
json.dump(used, open(os.path.join(HERE, 'music', 'instruments.json'), 'w'))
print('score', mix.shape, f'{len(EV)} notes', 'instruments:', ', '.join(used), f'· coda ends at b{b:.1f} (film ends b{DUR / BEAT:.1f})')

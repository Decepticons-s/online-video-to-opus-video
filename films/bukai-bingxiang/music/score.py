"""不开冰箱的厨房 · original score, written to the film's beat grid (story.json: 96 BPM, everything in beats).
D minor → D major. The question broken into bursts with silence between them (the header popping out) → a quote of the last film's
glockenspiel coda → one chord for "the whole question at once" → a trudging bass for the pages through the door, with a split-second
harpsichord run when the chefs finally cook → two voices pulling apart (compute leaps, bandwidth creeps) into a wide dissonance, cut
→ silence → D major: harp as the pages spread out, a high long note against a short low one → the music box: every hole in the strip
is a note, eight stations = an eight-note arpeggio per character → the ensemble joins the strip → the music box alone, then multiplied
across octaves for the rack → a low note that keeps growing → silence → trudge and music box together → steady eighths, a full
cadence on the seal → the music box plays the opening question without the gaps and runs down.
Instruments: VCSL harpsichord, harp, glockenspiel, mbira (as the music box comb), woodblock; VSCO 2 CE bassoon, strings, timpani.
    $LIB/.venv/bin/python music/score.py        (writes music/score.wav)"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR

st = json.load(open(os.path.join(HERE, 'story.json'), encoding='utf-8'))
BEAT, DUR, HIT = st['beat'], st['dur'], st['hit']
STEP, NST, DEC0, CYC = st['step'], st['stations'], st['dec0'], st['cycle']
S.seed(23)
EV = []
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    """a note at beat b lasting dur_b beats"""
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain))
def hit(b, inst, var, vel=.6, pan=0.0, gain=1.0):
    EV.append((b * BEAT, inst, var, None, vel, pan, gain))
M = S.midi
def box(b, pitch, vel=.4, pan=0.0):
    """the music box: a plucked steel tine (mbira) with a bell on top (glockenspiel, an octave up, quieter)"""
    n(b, 'mbira', pitch, 1.2, vel, pan); n(b, 'glockenspiel', M(pitch) + 12 if isinstance(pitch, str) else pitch + 12, .8, vel * .45, pan)

# ——— 1. the question, in bursts (b0–b7.5): each burst lands with a token of the header, silence between ———
BURSTS = {0: ['D4', 'F4', 'A4'], 1: ['A4', 'C5'], 2.25: ['D5'], 2.75: ['C5', 'A4', 'F4'], 4: ['E4', 'G4'], 4.5: ['Bb4'], 5.5: ['A4', 'G4'], 6.25: ['F4', 'E4'], 7: ['A4']}
for b, ps in BURSTS.items():
    for i, p in enumerate(ps): n(b + i * .25, 'harpsichord', p, .3 if p != 'A4' or b != 7 else 1.6, .5, -.15)
n(0, 'harp', 'D2', 3, .32, 0); n(7, 'harpsichord', 'A2', 1.6, .4, .1); n(7, 'cellos', 'A2', 1.2, .22, -.1)

# ——— 2. the last film, recalled (b7.5–13.5): its glockenspiel coda over a soft D major ———
for b, p, d in ((12.5, 'A6', .5), (12.9, 'F#6', .5), (13.3, 'D6', 1.2)): n(b, 'glockenspiel', p, d, .24, -.1)   # its first three notes, after the line
for i, p in enumerate(('D3', 'A3', 'D4', 'F#4')): n(8 + i / 6, 'harp', p, 3, .26, -.1 + .06 * i)
n(8, 'cellos', 'D3', 5.5, .18, -.1)
# reading the question: the nineteen characters fall (a harp run down), every chef cooks on the same beat (one chord, everyone)
for i, p in enumerate(('A5', 'F5', 'D5', 'A4', 'F4', 'D4')): n(HIT['prefill'] + i * .2, 'harp', p, 1, .2, .3 - .1 * i)
T0 = HIT['tutti']
for p in ('D3', 'A3', 'D4', 'F4', 'A4'): n(T0, 'harpsichord', p, 1.2, .55, 0)
n(T0, 'violins_pizz', 'D5', .6, .5, .3); n(T0, 'violas_pizz', 'A4', .6, .45, .15); n(T0, 'cellos_pizz', 'D3', .8, .5, -.1); n(T0, 'contrabass_pizz', 'D2', 1, .5, 0)
n(T0, 'timpani', 'D3', .8, .4, 0)

# ——— 3. writing the answer (b16.75–34): pages trudge through the door (bassoon and bass, a step a beat), the chefs wait (a held cello),
#     then the cooking takes a split second (a harpsichord run), the character pops (a glockenspiel note) ———
WALK = ['D2', 'E2', 'F2', 'G2']
POP = ['A5', 'C6', 'D6', 'F6']
for i in range(4):
    s0 = DEC0 + i * CYC
    if s0 >= 33: break
    for k, p in enumerate(WALK):
        if s0 + k >= 34: break
        q = .75 if i == 0 else .6 if i == 3 else 1   # softer under "写答案时" and "慢的是搬"
        n(s0 + k, 'contrabass_pizz', p, .9, .5 * q, 0); n(s0 + k + .02, 'bassoon_stac', M(p) + 12, .5, .38 * q, .1)
    n(s0, 'cellos', 'A2', 3.8, .2, -.15)
    if s0 + 4 < 34:
        for j, p in enumerate(('D4', 'F4', 'A4', 'C5', 'D5', 'F5', 'A5', 'C6')): n(s0 + 4 + j / 16, 'harpsichord', p, .12, .34, -.2 + .05 * j)
        if i != 2: n(s0 + 4.75, 'glockenspiel', POP[i], 1.2, .26, -.3)      # the third pop falls on "慢的是搬": no bell over it
        n(s0 + 4, 'violins_pizz', 'D5', .3, .28, .3)

# ——— 4. the memory wall (b34–44.75): compute leaps up (violins), bandwidth creeps (cellos); the gap held as a dissonance, then cut ———
for b, p in ((35.25, 'D4'), (36, 'A4'), (36.75, 'D5'), (37.5, 'A5'), (38.25, 'C#6')):
    n(b, 'violins_spic', p, .4, .4, .3); n(b + .5, 'violins_spic', p, .3, .28, .3)
n(43.5, 'violins', 'C#6', 1.25, .22, .3)                # the high voice waits out "而内存的带宽，只涨了" and comes back for the gap
for b, p in ((40.5, 'D3'), (41.25, 'D#3'), (42, 'E3'), (42.75, 'F3')):
    n(b, 'cellos', p, .8, .34, -.2); n(b, 'bassoon', M(p) - 12, .8, .32, -.1)
n(43.5, 'cellos', 'F3', 1.25, .32, -.2); n(43.5, 'bassoon', 'F2', 1.25, .3, -.1); n(43.5, 'violas', 'G#4', 1.25, .18, .1)
for b in (34.5, 36.5, 38.5, 40.5): n(b, 'timpani', 'D2' if b < 40 else 'A2', .6, .26, 0)        # none on "只涨"
# silence b44.75–47.75

# ——— 5. LPU (b47.75–71.5): D major. The strike, then light; harp as the pages spread out; one long high note (150 TB/s), one short low (22) ———
n(47.75, 'timpani', 'D3', 1, .5, 0); n(47.75, 'contrabass_pizz', 'D2', 1.5, .55, 0)
for p in ('D3', 'A3', 'D4', 'F#4', 'A4'): n(47.75, 'harpsichord', p, 2, .45, 0)       # with the strike, before "LPU"
for i, p in enumerate(('D3', 'A3', 'D4', 'F#4', 'A4', 'D5')): n(47.75 + i / 8, 'harp', p, 2.5, .3, -.15 + .06 * i)
PROG = [(52, ['D3', 'F#3', 'A3']), (56, ['B2', 'D3', 'F#3']), (60, ['G2', 'B2', 'D3']), (64, ['A2', 'C#3', 'E3']), (68, ['D3', 'F#3', 'A3'])]
for b0, ch in PROG:
    for k in range(4):
        n(b0 + k, 'cellos_pizz', ch[0], .7, .38, -.1)
        if k % 2: n(b0 + k + .5, 'harpsichord', M(ch[1]) + 12, .3, .26, -.2); n(b0 + k + .5, 'harpsichord', M(ch[2]) + 12, .3, .24, -.2)
for i in range(8):    # the pages spreading out: a harp arpeggio, station by station (after "参数", on "摊")
    n(HIT['pagesFly'] + i * .18, 'harp', ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6'][i], 1.2, .22, -.4 + .1 * i)
n(HIT['bar150'], 'violins', 'A5', 4.5, .22, .3); n(HIT['bar150'], 'violas', 'D5', 4.5, .16, .2)
n(HIT['bar22'], 'cellos_pizz', 'D2', .6, .55, -.2); n(HIT['bar22'], 'contrabass_pizz', 'D2', .6, .45, 0)

# ——— 6. the strip (b71.5–94.75): the roll and comb are drawn over a bass clock; then every hole is a note of the music box ———
for b in np.arange(72, 84, 1.0): n(b, 'contrabass_pizz', 'D2' if b % 2 == 0 else 'A1', .7, .36, 0)
for b in (74, 78, 82): k = .05 if b == 74 else 1; n(b, 'harpsichord', 'F#4', .5, .22 * k, -.2); n(b, 'harpsichord', 'A4', .5, .2 * k, -.2)   # silent on "排好" (kept, so the sampler's draws stay in step)
RUN, SETTLE = HIT['run'], HIT['settle']
HARM = [['D', 'F#', 'A'], ['B', 'D', 'F#'], ['G', 'B', 'D'], ['A', 'C#', 'E'], ['D', 'F#', 'A'], ['D', 'F#', 'A']]
def arp(ch, oct0=5):
    """eight stations, eight notes: up through the chord over two octaves"""
    base = [M(ch[0] + str(oct0)), M(ch[1] + str(oct0)), M(ch[2] + str(oct0))]
    base = [p if p >= base[0] else p + 12 for p in base]
    return [base[0], base[1], base[2], base[0] + 12, base[1] + 12, base[2] + 12, base[0] + 24, base[2] + 12]
rows = int(round(((SETTLE + 1.5) - RUN) / STEP))
for r in range(rows):
    k, c = divmod(r, NST)
    b = RUN + r * STEP + .05 * STEP
    p = arp(HARM[min(k, len(HARM) - 1)])[c]
    box(b, p, (.42 if c else .5) * (.6 if b < 87.4 else 1), -.5 + c * .14)    # quieter while "不会忽快忽慢" is said
    if 88 <= b < SETTLE + .5:                     # the strip is alive: the ensemble plays the same holes
        n(b, 'harpsichord', p - 12, .22, .34, -.25)
        if c in (0, 4): n(b, 'violins_pizz', p - 12, .4, .34, .35)
        if c == 0:
            n(b, 'contrabass_pizz', M(HARM[min(k, 5)][0] + '2'), 1.6, .5, 0); n(b, 'cellos', M(HARM[min(k, 5)][0] + '3'), 1.9, .26, -.1)
            n(b, 'timpani', 'D3' if HARM[min(k, 5)][0] in ('D', 'A') else 'A2', .5, .3, 0)
            for i, q in enumerate(arp(HARM[min(k, 5)], 3)[:4]): n(b + i / 10, 'harp', q, 1.6, .3, -.2 + .1 * i)
for b in (88, 90, 92): n(b, 'violins', 'A5' if b != 92 else 'C#6', 1.9, .2, .3); n(b, 'violas', 'F#4', 1.9, .18, .1)

# ——— 7. the cost (b94.5–109): the music box alone, slow; multiplied over octaves when the rack appears; a low note that keeps growing ———
for b, p in ((95, 'A5'), (96, 'F#5'), (97.5, 'D5')): box(b, p, .34, -.1)
GRID0, GRID1 = HIT['gridDraw'], HIT['gridDraw'] + 3.5
for i in range(28):                                   # many chips: the same arpeggio at five octaves, entering one after another
    b = GRID0 + i * .125; o = 3 + (i % 5)
    p = arp(['D', 'F#', 'A'], 3)[i % 8] + 12 * (i % 3)
    inst = ['harp', 'glockenspiel', 'mbira', 'harpsichord', 'harp'][i % 5]
    n(b, inst, min(p, M('A6')), 1.2, .15 + .004 * i, -.6 + (i % 7) * .2)
n(GRID1, 'harp', 'D3', 3, .3, 0); n(GRID1, 'cellos', 'D3', 3, .16, -.1)
n(HIT['pile'], 'cellos', 'D2', 3.25, .2, -.1, 1.0); n(HIT['pile'] + 1, 'cellos', 'D2', 2.25, .3, -.1); n(HIT['pile'] + 2, 'contrabass', 'D1', 1.25, .32, 0)
# silence b109–112

# ——— 8. together (b112–127): the trudging bass from act one under the music box, fitting together ———
TOG = [(112.5, ['D', 'F#', 'A']), (116.5, ['B', 'D', 'F#']), (120.5, ['G', 'B', 'D']), (124.5, ['A', 'C#', 'E'])]
for b0, ch in TOG:
    root = M(ch[0] + '2')
    for k in range(4):
        n(b0 + k, 'contrabass_pizz', root + [0, 2, 4, 5][k] if ch[0] == 'D' else root + [0, 0, 7, 0][k], .9, .42 if b0 < 120 else .34, 0)
        n(b0 + k + .02, 'bassoon_stac', root + 12 + ([0, 2, 4, 5][k] if ch[0] == 'D' else [0, 0, 7, 0][k]), .5, .3, .1)
    for j in range(8):   # the music box an octave lower and without its bell here: the voice is speaking over it
        if j % 2 == 0 or b0 >= 120: n(b0 + j * .5, 'mbira', arp(ch, 4)[j], 1.2, .3 if b0 < 120 else .22, -.4 + j * .1)
for b in np.arange(HIT['shuttle'], 127, 1.0): n(b, 'harp', 'A5' if (b - HIT['shuttle']) % 2 == 0 else 'D5', .5, .16, .3)

# ——— 9. the answer (b127–136.5): steady eighths with the characters, then the cadence on the seal ———
for e in range(int(129 * 2), int(133.5 * 2)):         # from after "卡住": nothing bright under the first word
    b = e / 2; ch = ['D', 'F#', 'A'] if b < 130.5 else (['G', 'B', 'D'] if b < 132 else ['A', 'C#', 'E'])
    n(b, 'harpsichord', M(ch[(e % 3)] + '4'), .3, .3, -.2)
    if e % 2 == 0: n(b, 'cellos_pizz', M(ch[0] + '2'), .6, .36, -.1)
n(132, 'bassoon', 'A2', 1.4, .3, .1); n(132.5, 'violins', 'G5', 1, .18, .3)
ST = HIT['stamp']
for p in ('D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4'): n(ST, 'harpsichord', p, 3, .6, 0)
n(ST, 'cellos', 'D3', 3, .36, -.1); n(ST, 'violas', 'F#3', 3, .3, .1); n(ST, 'violins', 'A4', 3, .28, .25); n(ST, 'violins', 'D5', 3, .24, .3)
n(ST, 'contrabass_pizz', 'D2', 2, .55, 0); n(ST, 'timpani', 'D3', 1.5, .45, 0)
for i, p in enumerate(('D3', 'A3', 'D4', 'F#4', 'A4', 'D5')): n(ST + i / 6, 'harp', p, 3, .34, -.2 + .08 * i)

# ——— 10. coda (b136.5–146.5): the music box plays the opening question without the gaps, in D major, and runs down ———
CODA = ['D5', 'F#5', 'A5', 'A5', 'B5', 'D6', 'B5', 'A5', 'F#5', 'E5', 'G5', 'B5', 'A5', 'G5', 'F#5', 'E5', 'D5']
b, d = 136.75, .375
for i, p in enumerate(CODA):
    box(b, p, .36 - .008 * i, -.2 + .025 * i)
    if i >= 8: d *= 1.12                                # winding down
    b += d
n(137, 'cellos', 'D3', 9, .14, -.1); n(137, 'violas', 'A3', 9, .12, .1)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.38, mix=.16)
peak = float(np.abs(mix).max())
if peak > 0: mix = mix / peak * .9
sf.write(os.path.join(HERE, 'music', 'score.wav'), mix.astype(np.float32), SR)
used = sorted({e[1] for e in EV})
json.dump(used, open(os.path.join(HERE, 'music', 'instruments.json'), 'w'))
print('score', mix.shape, f'{len(EV)} notes', 'instruments:', ', '.join(used), f'· coda ends at b{b:.1f} (film ends b{DUR / BEAT:.1f})')

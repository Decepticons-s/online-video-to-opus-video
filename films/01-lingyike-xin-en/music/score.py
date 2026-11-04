"""另一颗芯 · original score, written to the film's beat grid (story.json: 96 BPM, everything in beats).
D minor. A questioning figure that stops on the dominant → a kitchen of independent voices → one unison two-note figure ("multiply, add")
→ a woodblock clock → rising sequence → silence → a heartbeat under a four-voice canon in D major, each voice entering one beat after the
last (data moving through the array) → thinning, the heart slows → bright F major for the revisions → a bassoon alone → silence →
the question again, answered by a deceptive cadence on the stamp → D major on the last word → glockenspiel coda.
Instruments: VCSL harpsichord, harp, glockenspiel, woodblock; VSCO 2 CE bassoon, strings (pizzicato, spiccato, sustained), timpani.
    $LIB/.venv/bin/python music/score.py        (writes music/score.wav)"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR

st = json.load(open(os.path.join(HERE, 'story.json'), encoding='utf-8'))
BEAT, DUR = st['beat'], st['dur']
HB = st['hb']
S.seed(11)
EV = []
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    """a note at beat b lasting dur_b beats"""
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain))
def hit(b, inst, var, vel=.6, pan=0.0, gain=1.0):
    EV.append((b * BEAT, inst, var, None, vel, pan, gain))
rng = np.random.default_rng(5)

# ——— 1. the question (b0–b7.5): stops on the dominant ———
QUESTION = [(0, 'D4', .5), (.5, 'F4', .5), (1, 'A4', .5), (1.5, 'D5', .5), (2, 'C#5', 1.5), (3.5, 'E5', .5), (4, 'A4', 2.5)]
def question(b0, vel=.62, bass=True):
    for o, p, d in QUESTION: n(b0 + o, 'harpsichord', p, d + .2, vel, -.1)
    if bass:
        n(b0, 'harpsichord', 'D3', 2, vel * .8, .15); n(b0 + 2, 'harpsichord', 'A2', 2, vel * .75, .15)
        for p in ('A2', 'E3', 'C#4'): n(b0 + 4, 'harpsichord', p, 2.5, vel * .7, .15)
n(0, 'harpsichord', 'D3', 1, .55, .1); n(0, 'harp', 'D2', 3, .4, 0)
question(1)

# ——— 2. the kitchen (b8–b20): everyone busy with something different ———
KCH = {8: ('D', ['D4', 'F4', 'A4'], 'D2'), 12: ('Bb', ['D4', 'F4', 'Bb4'], 'Bb1'), 16: ('Gm', ['D4', 'G4', 'Bb4'], 'G1'), 18: ('A7', ['C#4', 'E4', 'G4'], 'A1')}
def chord_at(b):
    k = max(x for x in KCH if x <= b); return KCH[k]
for b16 in range(8 * 4, 20 * 4):                      # harpsichord: a sixteenth-note broken chord
    b = b16 / 4; _, tones, _ = chord_at(b)
    pat = [tones[0], tones[2], tones[1], tones[2]][b16 % 4]
    n(b, 'harpsichord', pat, .3, .42 + .08 * (b16 % 4 == 0), -.25)
for bar in range(8, 20, 2):                           # pizzicato violins: 3+3+2 against the beat
    for off in (0, .75, 1.5):
        b = bar + off; _, tones, _ = chord_at(b)
        up = S.midi(tones[int((off * 4) % 3)]) + 12
        n(b, 'violins_pizz', up, .5, .5, .35)
for b2 in range(8 * 2, 20 * 2):                       # bassoon: off-beat staccato
    if b2 % 2 == 1:
        b = b2 / 2; _, tones, root = chord_at(b)
        n(b, 'bassoon_stac', S.midi(root) + 12 + (7 if b2 % 4 == 3 else 0), .4, .42, .1)
for b in range(8, 20, 2):                             # cello pizzicato roots
    _, _, root = chord_at(b); n(b, 'cellos_pizz', S.midi(root) + 12, 1, .5, .05)
for k in range(22):                                   # glockenspiel: someone else's timer going off
    b = 8 + rng.integers(0, 48) / 4; _, tones, _ = chord_at(b)
    n(b, 'glockenspiel', S.midi(tones[rng.integers(0, 3)]) + 24, .5, .22 + .1 * rng.random(), rng.uniform(-.6, .6))

# ——— 3. one dish (b20–b28): all voices fold into the same two notes, in octaves ———
for e in range(20 * 2, 24 * 2):
    b = e / 2; p = 'A3' if e % 2 == 0 else 'D4'
    if b < 20.75: n(b, 'harpsichord', p, .45, .4, -.15)      # the harpsichord states it, then leaves room for the voice
    if 22.5 <= b < 24: continue                                # the music says ×+, then rests while the voice says 乘法加法
    if b >= 20.5: n(b, 'bassoon_stac', S.midi(p) - 12, .4, .34, .1)
    if b >= 21.5: n(b, 'violins_pizz', S.midi(p) + 12, .4, .3, .35)
for p in ('D2', 'A2', 'D3', 'F3', 'A3'): n(24, 'harpsichord', p, 2.5, .4, 0)     # the count settles: one soft chord (the voice is mid-line)
n(24, 'cellos_pizz', 'D3', 2, .45, 0)
n(24, 'cellos', 'D3', 3.8, .32, -.1)

# ——— 4. the 2013 ledger (b27–b40): a woodblock clock, bassoon counting ———
for e in range(27 * 2, 46 * 2):
    b = e / 2
    if b >= 44 or 38 <= b < 39.5: continue                  # the clock holds its breath on "翻倍"
    hit(b, 'woodblock', 'a' if e % 2 == 0 else 'b', .32 + .08 * (e % 4 == 0), .5)
n(28, 'cellos', 'D3', 8, .3, -.1); n(36, 'cellos', 'D3', 1, .3, -.1)
COUNT = ['D3', 'F3', 'A3', 'D4', 'C4', 'A3', 'F3', 'G3', 'Bb3', 'A3', 'G3', 'F3']
for i, p in enumerate(COUNT): n(28 + i, 'bassoon_stac', p, .6, .42, .1)
for b, ps in ((28, ('D3', 'F3', 'A3')), (32, ('D3', 'G3', 'Bb3')), (34, ('D3', 'F3', 'Bb3'))):
    for p in ps: n(b, 'harpsichord', p, 1.5, .45, -.2)
# "doubles": the second building turns solid
for p in ('A2', 'E3', 'A3', 'C#4'): n(37, 'harpsichord', p, 2.5, .46, 0)
n(37, 'bassoon', 'A2', 2.6, .38, .1); n(37, 'cellos', 'A2', 2.8, .34, -.1); n(37, 'violas', 'C#4', 2.6, .24, .2)
n(39, 'harpsichord', 'G3', 1, .45, -.2); n(39, 'harpsichord', 'E3', 1, .45, -.2)

# ——— 5. fifteen months (b40–b46): a rising sequence, faster and louder, then nothing ———
SCALE = ['D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5']
for beat in range(40, 46):
    k = beat - 40
    for s in range(4):
        p = SCALE[min(len(SCALE) - 1, k + s)]
        n(beat + s / 4, 'harpsichord', p, .3, .34 + .04 * k, -.15)
    n(beat, 'bassoon_stac', S.midi(SCALE[k]) - 12, .5, .45 + .04 * k, .1)
    n(beat + .5, 'violins_spic', S.midi(SCALE[k]) + 7, .3, .3 + .04 * k, .3)
    n(beat, 'cellos_pizz', 'D3' if k % 2 == 0 else 'A2', .8, .5, 0)
for e in range(44 * 4, 46 * 4): hit(e / 4, 'woodblock', 'c' if e % 2 else 'a', .22 + .02 * (e - 176), .5)
# silence b46–b49

# ——— 6. the array (b49–b71): a heartbeat, and a canon whose voices enter one beat apart ———
for b in HB:
    if b > 70: continue
    soft = .8 if 59 <= b < 66 else .5 if 53 <= b < 59 else .65
    n(b, 'timpani', 'D3', .6, .62 * soft + .1, 0); n(b, 'contrabass_pizz', 'D2', .8, .6 * soft + .1, 0)
    n(b + .5, 'timpani', 'D3', .4, .4 * soft + .05, 0)
CANON = ['D5', 'F#5', 'A5', 'G5', 'F#5', 'E5', 'D5', 'A4']   # chord tones on every strong eighth, whichever voice it lines up with
def canon_voice(start, end, inst, shift, vel, pan, dur=.45):
    e = 0
    while start + e / 2 < end:
        n(start + e / 2, inst, S.midi(CANON[e % 8]) + shift, dur, vel * (1 + .12 * (e % 8 == 0)), pan); e += 1
canon_voice(53, 70, 'harpsichord', 0, .45, -.25)
canon_voice(54, 69, 'bassoon_stac', -24, .44, .15)
canon_voice(55, 68, 'violins_spic', -12, .38, .4)
canon_voice(56, 66, 'glockenspiel', 12, .2, -.45, .6)
for b in (59, 61, 63):                                  # the one real thing: strings breathe with the heart, harp on each beat
    for p, v in (('D4', .26), ('F#4', .24), ('A4', .24), ('D5', .2)): EV.append((b * BEAT, 'violins' if p != 'D4' else 'violas', p, 2.1 * BEAT, v, .2, 1.0))
    for i, p in enumerate(('D3', 'A3', 'D4', 'F#4', 'A4', 'D5')): n(b + i / 8, 'harp', p, 2, .38, -.1 + .05 * i)
n(65, 'violins', 'A4', 1.8, .2, .2); n(65, 'violas', 'F#4', 1.8, .2, .2)
for i, p in enumerate(('D3', 'A3', 'F#4', 'A4')): n(65 + i / 8, 'harp', p, 2, .3, 0)
n(66, 'cellos', 'D3', 4, .25, -.1)
# the heart slows; the canon stops on D
for p in ('D3', 'A3', 'D4'): n(70, 'harpsichord', p, 2, .4, 0)

# ——— 7. only one thing (b71–b76) ———
for b in HB:
    if b > 70: n(b, 'timpani', 'D3', .6, .42, 0); n(b, 'contrabass_pizz', 'D2', .8, .4, 0); n(b + .5, 'timpani', 'D3', .4, .25, 0)
for i, p in enumerate(('D3', 'C#3', 'C3', 'B2', 'Bb2', 'A2')): n(72 + i * .5, 'bassoon', p, .55, .36, .1)
n(75, 'harp', 'A2', 2, .35, 0)

# ——— 8. today (b76–b99): F major. Each revision row gets a chord as its lettering settles; the texture breathes out at the start of
#     every line so the names (Anthropic, 谷歌, Gemini) come through clean ———
TODAY = {76: ['F2', 'C3', 'F3', 'A3', 'C4'], 79.5: ['E2', 'C3', 'G3', 'C4', 'E4'], 83.25: ['D2', 'A2', 'D3', 'F3', 'A3'], 87: ['Bb1', 'F2', 'Bb2', 'D3', 'F3'],
         93.5: ['C2', 'G2', 'C3', 'E3', 'G3'], 95.5: ['F2', 'C3', 'F3', 'A3', 'C4'], 97: ['A1', 'E2', 'A2', 'C#3', 'G3']}
BREATH = [(76.75, 78.5), (83.75, 86), (90.75, 92.5)]          # around the starts of L12, L13, L14
quiet = lambda b: any(a <= b < z for a, z in BREATH)
keys = sorted(TODAY)
for i, b in enumerate(keys):
    nxt = keys[i + 1] if i + 1 < len(keys) else 99
    ch = TODAY[b]
    for p in ch[1:]: n(b, 'harpsichord', S.midi(p) + 12, 1.2 if b != 83.25 else .6, .5 if b != 76 else .4, -.15)
    n(b, 'cellos_pizz', S.midi(ch[0]) + 12, 1, .55, 0); n(b, 'bassoon_stac', S.midi(ch[0]) + 12, .6, .42, .1)
    e = 1
    while b + e / 2 < nxt:                              # spiccato eighths on the chord, harpsichord answers on the off-beats
        bb = b + e / 2
        if not quiet(bb):
            sp = S.midi(ch[1 + e % 4]) + 12; sp += 12 if sp < S.midi('G3') else 0
            n(bb, 'violins_spic', sp, .3, .3 + .06 * (e % 2 == 0), .35)
            if e % 2 == 1: n(bb, 'harpsichord', S.midi(ch[2 + e % 3]) + 12, .35, .32, -.3)
            if e % 4 == 2: n(bb, 'bassoon_stac', S.midi(ch[0]) + 19, .4, .34, .1)
        e += 1
for b in (79.5, 87, 93.5): n(b, 'glockenspiel', 'C7' if b != 87 else 'A6', 1, .25, -.3)

# ——— 9. the other side (b99–b115): a bassoon alone ———
n(99, 'cellos', 'D3', 15.5, .28, -.1); n(100, 'contrabass_pizz', 'D2', 2, .55, 0); n(108, 'contrabass_pizz', 'D2', 2, .5, 0)
SOLO = [(100, 'A3', 1.5), (101.5, 'G3', .5), (102, 'F3', 1), (103, 'E3', 1), (104, 'D3', 2), (106, 'F3', 1), (107, 'E3', .5), (107.5, 'D3', .5),
        (108, 'C#3', 1.5), (109.5, 'D3', .5), (110, 'E3', 1), (111, 'A2', 1), (112, 'D3', 2.5)]
for b, p, d in SOLO: n(b, 'bassoon', p, d * .95, .44, .1)
for b in (102, 103): n(b, 'harpsichord', 'D3', .5, .35, -.2)
for b in st['hit']['sheets']: n(b, 'harpsichord', 'D2', .8, .32, -.2)
for p in ('D2', 'A2', 'D3'): n(113, 'harpsichord', p, 2, .35, 0)
# silence b115–b118

# ——— 10. the answer (b118–b132): the same question, then the cadence that does not go where you expect ———
question(118, vel=.6)
DEC = ['Bb1', 'F2', 'Bb2', 'D3', 'F3', 'Bb3', 'D4']
for p in DEC[1:]: n(122, 'harpsichord', p, 3, .7, 0)
n(122, 'cellos', 'Bb2', 3, .5, -.1); n(122, 'violas', 'F3', 3, .42, .1); n(122, 'violins', 'D4', 3, .38, .25); n(122, 'violins', 'F4', 3, .34, .3)
n(122, 'bassoon', 'Bb2', 3, .5, .1); n(122, 'timpani', 'F2', 1.5, .6, 0); n(122, 'contrabass_pizz', 'Bb1', 2, .6, 0)
for i, p in enumerate(('Bb2', 'F3', 'Bb3', 'D4', 'F4', 'Bb4')): n(122 + i / 6, 'harp', p, 3, .42, -.15 + .06 * i)
for b, ch in ((125, ['G2', 'D3', 'G3', 'Bb3']), (127, ['A2', 'E3', 'G3', 'C#4']), (129, ['A2', 'E3', 'G3', 'C#4'])):
    for p in ch: n(b, 'harpsichord', p, 1.8 if b < 129 else 2, .34, 0)
    n(b, 'cellos', ch[0], 1.9 if b < 129 else 2, .28, -.1)
n(125, 'bassoon', 'G2', 1.9, .36, .1); n(127, 'bassoon', 'A2', 3, .36, .1)
FIN = ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4']
for p in FIN: n(131, 'harpsichord', p, 4, .6, 0)
n(131, 'cellos', 'D3', 6, .4, -.1); n(131, 'violas', 'F#3', 6, .34, .1); n(131, 'violins', 'A4', 6, .3, .25); n(131, 'violins', 'D5', 6, .26, .3)
n(131, 'contrabass_pizz', 'D2', 3, .55, 0); n(131, 'timpani', 'D3', 2, .45, 0)
for i, p in enumerate(('D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5')): n(131 + i / 6, 'harp', p, 4, .4, -.2 + .06 * i)

# ——— 11. coda (b132–b142.4): the question turned downwards, ending on the tonic ———
for b, p, d in ((132.5, 'A6', 1), (133.5, 'F#6', 1), (134.5, 'D6', 1), (135.5, 'E6', 1.5), (137, 'C#6', 1), (138, 'D6', 4)): n(b, 'glockenspiel', p, d, .3, -.1)
n(132.5, 'violins', 'F#4', 9, .2, .25); n(132.5, 'violas', 'D4', 9, .2, .1); n(132.5, 'cellos', 'D3', 9, .22, -.1)
for i, p in enumerate(('D3', 'A3', 'D4', 'F#4', 'A4')): n(138 + i / 6, 'harp', p, 4, .32, -.1 + .05 * i)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.38, mix=.16)
peak = float(np.abs(mix).max())
if peak > 0: mix = mix / peak * .9
sf.write(os.path.join(HERE, 'music', 'score.wav'), mix.astype(np.float32), SR)
used = sorted({e[1] for e in EV})
json.dump(used, open(os.path.join(HERE, 'music', 'instruments.json'), 'w'))
print('score', mix.shape, f'{len(EV)} notes', 'instruments:', ', '.join(used))

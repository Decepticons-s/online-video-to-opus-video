"""不搬的参数 · original score, written to the film's beat grid (story.json: 90 BPM, everything in beats).
A minor → A major. The idea: analog against digital. The analog voice is continuous and a little unsteady (glass harp, bowed
vibraphone: tones that swell rather than strike); the digital voice is plucked and exact (harpsichord, pizzicato).
The switch closes → one glass tone swells, the harp answers with a rising fifth as the needle swings (one multiplication) → a harpsichord
question that stops on the dominant → the shuttle: every trip a pizzicato thrown hard left to right, over a descending bass, faster and
faster while the model writes; a glockenspiel ping for the multiply, a long low note growing under the 640 pJ bar; three harp chords as
the multiplier hops closer → silence → F major in glass and vibraphone as the switch closes again (the first sound after the silence) →
the crossbar: harp for the grid, glockenspiel for the conductances, spiccato runs for the pulses, pizzicato drops for the currents; down
one column a chord is built by addition, one voice per row → the one real thing: eight columns, eight voices pouring in, all landing on
one C major chord on the downbeat → the glass sings for the IBM chip → the costs: glass tones detuned against each other (noise), sinking by
cents (drift), then the harpsichord quantises them into steps (the ADCs); a flurry for 2000 chips → silence → the hook's fifth, tiny and
high, for the earbud; the harpsichord plays it in strict eighths for the digital card → V7 under the answer; the switch opens and the
chord sinks with the lights; a soft A major cadence on the seal → the glass harp plays the fifth once more, slowly.
Instruments: a glass harp synthesised here (partials with a slow bowed attack; exact microtones for the detuning), VCSL bowed vibraphone,
harpsichord, harp, glockenspiel; VSCO 2 CE strings, bassoon, clarinet, horn, timpani.
    $LIB/.venv/bin/python music/score.py        (writes music/score.wav)"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR

st = json.load(open(os.path.join(HERE, 'story.json'), encoding='utf-8'))
BEAT, DUR, HIT = st['beat'], st['dur'], st['hit']
S.seed(41)
EV = []
# per-instrument balance, measured (one note at velocity .3, RMS against the harp's −33 dB): violas −48, timpani −49, bowed vibraphone and
# tremolo violins −40…−42 sit low; clarinet −25, double bass −27, bassoon and horn −30 sit high; the synthesised glass is −20
GAIN = {'violas': 3.0, 'timpani': 2.5, 'vibraphone_bowed': 1.8, 'violins_trem': 1.8, 'violins': 1.5, 'violins_spic': 1.5,
        'contrabass': .25, 'contrabass_pizz': .6, 'cellos': .7, 'cellos_pizz': .8, 'clarinet': .45, 'bassoon': .65, 'horn': .65, 'glass': .2}
GL = []            # glass harp notes, synthesised below (no sampled glass harp in the installed libraries)
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    """a note at beat b lasting dur_b beats"""
    if inst == 'glass': GL.append((b * BEAT, S.midi(pitch) if isinstance(pitch, str) else pitch, dur_b * BEAT, vel, pan)); return
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain * GAIN.get(inst, 1.0)))
M = S.midi
def up(p, k): return M(p) + k if isinstance(p, str) else p + k

# ——— 1. hook (b0–10.5): one glass tone swells when the switch closes; the harp's rising fifth as the needle swings ———
C, W = HIT['close'], HIT['swing']
n(C, 'glass', 'A5', 4.2, .32, .1); n(C + .1, 'vibraphone_bowed', 'E4', 4.4, .2, -.2); n(C + .1, 'vibraphone_bowed', 'C4', 4.4, .16, -.25)   # released before "欧姆定律"
n(9.75, 'glass', 'E5', 1.5, .2, .1)
n(W, 'harp', 'A2', 3, .4, -.1); n(W + .35, 'harp', 'E3', 3, .34, 0); n(W + .7, 'harp', 'A3', 3, .3, .1)
n(W, 'contrabass_pizz', 'A1', 1.5, .38, 0)
n(1.5, 'cellos', 'A2', 3.7, .12, -.1); n(1.5, 'violas', 'E3', 3.7, .1, .1); n(7, 'cellos', 'A2', 3.5, .1, -.1)
for i, p in enumerate(('C5', 'E5', 'A5')): n(9.75 + i * .25, 'harpsichord', p, .5, .2, .2)       # I = G × U, after the line (under it the voice needs the room)

# ——— 2. the question (b10.5–15.5): the harpsichord falls and climbs, stops on the dominant ———
for i, p in enumerate(['A3', 'E4', 'D4', 'B3', 'C4', 'E4', 'G#4']): n(11 + i * .5, 'harpsichord', p, .45 if i < 6 else 1.6, .3, -.15)
n(14, 'harpsichord', 'E3', 1.5, .28, -.1); n(14, 'harpsichord', 'B3', 1.5, .24, -.05); n(11, 'cellos', 'E2', 4.5, .14, -.1)

# ——— 3. the shuttle (b15.5–39.5): a pizzicato thrown left → right on every trip, over a descending bass ———
trips, b = [], HIT['trips']
while b < HIT['hops'][0] - .25:
    d = 1 if b < HIT['perWord'] else .5; trips.append((b, d)); b += d
for k, (b, d) in enumerate(trips):
    n(b, 'violas_pizz', 'A3' if k % 2 == 0 else 'C4', .5, .2 if d == 1 else .15, -.75)
    n(b + d * .82, 'violins_pizz', 'E5' if k % 2 == 0 else 'A5', .5, .2 if d == 1 else .15, .75)
LAMENT = ['A2', 'G2', 'F2', 'E2']
for k in range(int((HIT['hops'][0] - 16) // 2)): n(16 + 2 * k, 'bassoon', LAMENT[k % 4], 1.8, .2, -.2)
n(HIT['mulBar'] + .3, 'glockenspiel', 'E7', .6, .14, .5)                          # 3.7 pJ: a tiny ping
n(HIT['dramBar'], 'contrabass', 'A1', 4.6, .2, 0); n(HIT['dramBar'], 'cellos', 'A2', 4.6, .14, -.1)   # 640 pJ: a long low note
for e in range(16): n(HIT['dramBar'] + e * .27, 'timpani', 'A2', .3, .04 + .14 * e / 16, 0)
for i, (b0, ch) in enumerate(zip(HIT['hops'], (['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['A3', 'C4', 'E4']))):   # the multiplier hops closer
    for j, p in enumerate(ch): n(b0 + .5 + j * .08, 'harp', p, 1.2, .24, .4 - i * .3)

# ——— 4. silence (b39.5–43) ———
# ——— 5. the turn (b43–47.5): F major in glass and bowed vibraphone, a harp spray for the "×" in every cell ———
T0 = HIT['turn']
n(T0, 'glass', 'A5', 1.6, .34, .2); n(T0, 'glass', 'C6', 1.6, .26, -.2); n(T0, 'vibraphone_bowed', 'F4', 2, .22, 0); n(T0, 'vibraphone_bowed', 'C5', 2, .16, .1)   # short: the voice comes in half a beat later
n(T0, 'cellos', 'F2', 4.5, .08, -.1); n(T0, 'violas', 'C3', 4.5, .07, .1); n(T0, 'contrabass_pizz', 'F1', 1.5, .4, 0)
for i in range(12): n(T0 + i * .075, 'harp', ['F4', 'A4', 'C5', 'F5', 'A5', 'C6'][i % 6], 1, .1, -.4 + i * .07)

# ——— 6. the crossbar (b47.5–67.5): the grid, the conductances, the pulses, the drops; a chord built by addition down one column ———
for i, p in enumerate(['A2', 'E3', 'A3', 'C4', 'E4', 'A4', 'C5', 'E5']): n(HIT['rows'] + i * .125, 'harp', p, 1.5, .16, -.3 + i * .08)
for i, p in enumerate(['A2', 'E3', 'A3', 'C4', 'E4', 'A4', 'C5', 'E5'][::-1]): n(HIT['cols'] + i * .125, 'harp', p, 1.5, .12, .3 - i * .08)
n(47.5, 'cellos', 'A2', 10, .1, -.1); n(47.5, 'violas', 'E3', 10, .08, .1)
CONDS = ['B6', 'E7', 'G6', 'C7', 'A6', 'F#6', 'D7', 'E6']
for i, p in enumerate(CONDS): n(HIT['cond'] + i * .15, 'glockenspiel', p, .5, .1, -.5 + i * .14)
for i in range(8):                                                                      # pulses along the rows: spiccato runs, left to right
    for k, p in enumerate(['A4', 'C5', 'E5', 'A5']): n(HIT['pulse'] + i * .09 + k * .12, 'violins_spic', up(p, -12 if i % 2 else 0), .2, .12, -.7 + k * .45)
DROPS = ['E6', 'C6', 'A5', 'E5', 'C5', 'A4', 'E4', 'C4']
for k in range(16): n(HIT['drip'] + k * .125, 'violins_pizz', DROPS[k % 8], .4, .13, -.4 + (k % 8) * .1)
ADD = [('violins', 'E5'), ('violins', 'C5'), ('violas', 'A4'), ('violas', 'E4'), ('cellos', 'C4'), ('cellos', 'A3'), ('cellos', 'E3'), ('contrabass', 'A2')]
for i, (inst, p) in enumerate(ADD): n(HIT['merge'] + i * .4, inst, p, 4.6 - i * .4, .07 + .006 * i, .3 - i * .08)   # one voice per row, adding up

# ——— 7. the one real thing (b67.5–75): eight columns pour; eight voices pile in; one C major chord on the downbeat ———
F0, P0, K = HIT['fire'], HIT['pour'], HIT['kick']
n(F0, 'glass', 'E5', 4.5, .26, -.3); n(F0, 'glass', 'G5', 4.5, .22, .3); n(F0, 'vibraphone_bowed', 'C4', 4.5, .24, 0)
POUR = [('cellos', 'C3'), ('violas', 'G3'), ('violas', 'C4'), ('violins', 'E4'), ('violins', 'G4'), ('clarinet', 'C5'), ('violins', 'E5'), ('horn', 'G4')]
for j, (inst, p) in enumerate(POUR): n(P0 + j * (K - P0) * .7 / 8, inst, p, K - P0 - j * (K - P0) * .7 / 8 + .2, .1 + .015 * j, -.6 + j * .17)
for e in range(14): n(P0 + e * .26, 'timpani', 'C3', .3, .03 + .16 * e / 14, 0)
for inst, p, v in (('horn', 'C3', .32), ('horn', 'G3', .28), ('bassoon', 'C2', .3), ('clarinet', 'E4', .24), ('cellos', 'C2', .32), ('violas', 'G3', .26),
                   ('violins', 'C5', .26), ('violins', 'E5', .22), ('contrabass', 'C2', .3), ('vibraphone_bowed', 'G4', .3), ('glass', 'C6', .3), ('glass', 'E6', .24)):
    n(K, inst, p, 3.2, v, 0)
for p in ('C2', 'G2', 'C3', 'E3', 'G3', 'C4'): n(K, 'harpsichord', p, 2, .34, 0)
n(K, 'timpani', 'C3', 2, .45, 0); n(K, 'contrabass_pizz', 'C2', 2, .5, 0)
for i, p in enumerate(('C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6', 'E6', 'G6')): n(K + i * .09, 'harp', p, 2.4, .26, -.4 + i * .07)
for i, p in enumerate(('G6', 'E6', 'C6', 'G5')): n(HIT['settle'] + i * .25, 'glockenspiel', p, .6, .12, .3)

# ——— 8. done, the IBM chip (b75–88): harp arpeggios in C; the glass sings a long line ———
for k in range(6):
    for i, p in enumerate(['C3', 'G3', 'E4', 'G4'] if k % 2 == 0 else ['A2', 'E3', 'C4', 'E4']): n(75.5 + k * 2 + i * .25, 'harp', p, 1.5, .14 if k < 4 else .08, -.2 + i * .1)
for b, p, d in ((HIT['ibm'], 'E5', 1), (81.75, 'G5', .9), (82.75, 'C6', 1.2)): n(b, 'glass', p, d, .26, .2)   # stops before "估算省电十四倍"
n(81, 'cellos', 'C3', 7, .1, -.1); n(81, 'contrabass_pizz', 'C2', 1, .3, 0); n(85, 'contrabass_pizz', 'G1', 1, .3, 0)

# ——— 9. the costs (b88–110.5): glass detuned against itself (noise), sinking by cents (drift); the harpsichord quantises; 2000 chips ———
J = HIT['jitter']
n(J, 'glass', 'A5', 3.5, .26, -.3); n(J, 'glass', M('A5') + .28, 3.5, .22, .3)          # two tones a quarter-semitone apart: beating
n(J, 'violins_trem', 'A4', 3.5, .07, .2); n(J, 'violins_trem', 'Bb4', 3.5, .05, -.2)
n(HIT['wet'], 'harp', 'A1', 3, .3, 0); n(HIT['wet'], 'vibraphone_bowed', 'E4', 3.5, .22, 0)
for k in range(6): n(HIT['drift'] + k * .5, 'glass', M('E5') - .12 * k, .6, .2 - .015 * k, .2)   # each a little flatter
n(HIT['drift'], 'cellos', 'A2', 4, .12, -.1)
STEPS = ['A3', 'C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'E5']                                # the ADCs: exact steps, one per column
for j, p in enumerate(STEPS): n(HIT['adcs'] + j * .15, 'harpsichord', p, .3, .3, -.5 + j * .14)
n(HIT['adcs'] + 1.4, 'harpsichord', 'A3', .6, .26, 0); n(HIT['adcs'] + 1.4, 'harpsichord', 'E4', .6, .22, 0)
n(HIT['split'], 'bassoon', 'E3', 1, .22, -.2); n(HIT['split'] + 1, 'bassoon', 'A2', 1.6, .22, .2)
n(HIT['split'], 'cellos', 'A2', 5, .1, -.1)
CH = HIT['chips']
for e in range(40):                                                                      # 2000 chips: a flurry that keeps coming
    b = CH + e * 3 / 40; n(b, 'violins_pizz' if e % 2 else 'violas_pizz', ['A4', 'E5', 'C5', 'A5', 'E4'][e % 5], .3, .08 + .04 * (e % 5 == 0), -.6 + (e % 9) * .15)
for inst, p, v in (('cellos', 'A2', .24), ('contrabass', 'A1', .22), ('bassoon', 'A2', .2), ('horn', 'E3', .14)): n(HIT['chipsLab'], inst, p, 2.4, v, 0)
n(HIT['chipsLab'], 'timpani', 'A2', 1.5, .25, 0)

# ——— 10. silence (b110.5–113.5) ———
# ——— 11. today (b113.5–128.5): the hook's fifth, tiny and high, for the earbud; the harpsichord in strict eighths for the card ———
B0 = HIT['budChip']
for i, p in enumerate(('A6', 'E7', 'A6', 'E7')): n(B0 + i * .5, 'glockenspiel', p, .6, .12, -.3)
n(B0, 'glass', 'E6', 3, .2, -.3); n(113.75, 'harp', 'A2', 3, .2, -.1); n(113.75, 'vibraphone_bowed', 'C4', 5, .16, 0)
for e in range(16): n(HIT['card'] + e * .5, 'harpsichord', ['A4', 'E5', 'A5', 'E5'][e % 4], .4, .18, .3)
for e in range(4): n(HIT['card'] + e * 2, 'contrabass_pizz', ['A1', 'F1', 'D2', 'E1'][e], 1.5, .32, 0)
for j, p in enumerate(['E3', 'G3', 'B3', 'D4']): n(HIT['gpu'] + j * .5, 'cellos_pizz', p, .5, .22, -.4)    # the GPU reads
n(119, 'violas', 'C4', 9, .08, .1); n(119, 'cellos', 'A2', 9, .1, -.1)

# ——— 12. the answer (b128.5–139): V7 under the line; the switch opens, the chord sinks with the lights; a soft A major cadence on the seal ———
for e in range(int(129 * 2), int(133 * 2)):
    b = e / 2; ch = ['A', 'C', 'E'] if b < 131 else ['E', 'G#', 'B', 'D']
    n(b, 'harp', ch[e % len(ch)] + '4', .6, .14, -.2)
    if e % 2 == 0: n(b, 'cellos_pizz', ch[0] + '2', .6, .24, -.1)
n(131, 'horn', 'E3', 2, .16, -.3); n(131, 'bassoon', 'E2', 2, .18, -.1); n(131, 'glass', 'B5', 2, .18, .2)
O = HIT['open']
for k in range(5): n(O + k * .5, 'vibraphone_bowed', M('B4') - .5 * k, .55, .2 - .03 * k, 0)    # sinking with the lights
n(O, 'contrabass', 'E2', 3, .14, 0)
ST = HIT['stamp']
for inst, p, v in (('horn', 'A3', .26), ('horn', 'C#4', .22), ('bassoon', 'A2', .26), ('clarinet', 'E4', .2), ('cellos', 'A2', .28), ('violas', 'E3', .24),
                   ('violins', 'C#4', .22), ('violins', 'A4', .2), ('contrabass', 'A1', .22), ('vibraphone_bowed', 'A4', .26), ('glass', 'C#6', .24), ('glass', 'A5', .26)):
    n(ST, inst, p, 3, v, 0)
n(ST, 'timpani', 'A2', 1.5, .34, 0); n(ST, 'contrabass_pizz', 'A1', 2, .45, 0)
for i, p in enumerate(('A2', 'E3', 'A3', 'C#4', 'E4', 'A4')): n(ST + i / 6, 'harp', p, 3, .28, -.2 + .08 * i)

# ——— 13. coda (b139–148): the glass harp plays the fifth once more, slowly; the harp answers; A major ———
E0 = st['end']
for b, p, d in ((E0 + .25, 'A5', 2), (E0 + 2.25, 'E6', 2.5), (E0 + 5, 'C#6', 1.5), (E0 + 6.5, 'A5', 2.5)): n(b, 'glass', p, d, .28, .1)
for i, p in enumerate(('A2', 'E3', 'A3', 'C#4')): n(E0 + 6.5 + i / 5, 'harp', p, 3, .2, 0)
n(E0, 'cellos', 'A2', 9, .1, -.1); n(E0, 'violas', 'E3', 9, .08, .1)

mix = S.render(EV, dur=DUR + 1.5)
def glass(m, d, vel):
    """a rubbed glass: a nearly pure tone with weak upper partials, a slow swell, a slow shimmer, a soft release"""
    f = 440 * 2 ** ((m - 69) / 12); L = int((d + .9) * SR); t = np.arange(L) / SR
    att = np.minimum(1, t / .14) ** 2; rel = np.clip((d + .9 - t) / .9, 0, 1) * np.where(t > d, 1, 1); env = att * np.exp(-t / 9) * np.where(t > d, np.clip(1 - (t - d) / .9, 0, 1), 1)
    ph = 2 * np.pi * f * (t + .0016 * np.sin(2 * np.pi * 4.6 * t) / (2 * np.pi * 4.6))
    x = np.sin(ph) + .12 * np.sin(2 * ph + .3) + .045 * np.sin(3 * ph + 1.1) + .018 * np.sin(4.02 * ph)
    return x * env * vel
gbuf = np.zeros_like(mix)
for t0, m, d, vel, pan in GL:
    x = glass(m, d, vel) * .5; i = int(t0 * SR); x = x[:max(0, len(gbuf) - i)]
    a = (pan + 1) * np.pi / 4; gbuf[i:i + len(x), 0] += x * np.cos(a); gbuf[i:i + len(x), 1] += x * np.sin(a)
mix = mix + gbuf * GAIN.get('glass', 1.0)
from core.audio.sfx import hp
mix = np.stack([hp(mix[:, c], 70) for c in range(2)], 1)     # keep the low end in check (the bass speaks through its harmonics)
mix = S.room(mix, size=.42, mix=.18)
peak = float(np.abs(mix).max())
if peak > 0: mix = mix / peak * .9
sf.write(os.path.join(HERE, 'music', 'score.wav'), mix.astype(np.float32), SR)
used = sorted({e[1] for e in EV} | ({'glass (synthesised)'} if GL else set()))
json.dump(used, open(os.path.join(HERE, 'music', 'instruments.json'), 'w'))
print('score', mix.shape, f'{len(EV)} notes', 'instruments:', ', '.join(used))

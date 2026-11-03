"""不算的光 · original score, written to the film's beat grid (story.json: 96 BPM, everything in beats).
E major, with the Lydian A♯ as the colour of light; C♯ minor while the machine waits. The idea: colours of light are wavelengths, and
the light motive (E B G♯ F♯ A♯ B) is played by four voices at four speeds at once, a prolation canon, the way four colours share one
beam without disturbing each other; the prism sorts them, each voice moves to its own side, and they land on one chord.
In the dark a single hand chime, a string harmonic dims by half at the grey glass, the harp answers at the detector; the strings come up
with the lights → a harpsichord question that climbs through the Lydian A♯ and stops on B → FIG. 2: a harp note per source, celesta for
the filters (as loud as each weight), four flute notes that converge to one unison at the focus; one quick run for the trip of light →
FIG. 3: the four voices enter one by one with the four colours; the harp fans out from a unison at the prism → the one real thing: the
canon at four speeds, centred, swelling over a timpani roll; at the fan the voices spread left to right; one E major chord on the downbeat
→ the flute sings the motive over the photonic processor, the band thins out bar by bar into silence → C♯ minor: a slow pizzicato clock,
the machine waiting; a celesta run falls away as the compute part vanishes, the bassoon shrugs at "not even twice"; the conversions
hand the motive from harpsichord (electric) to flute (light) and back, with two low stabs where they cost → the clock slows into silence
→ the switch: data as a pizzicato pulse that stumbles along the copper; the optics slide in on a harp glissando and the pulse becomes
steady spiccato sixteenths → up the fibre: the motive in augmentation, flute and horn, the strings climbing with the camera → B7 under the
answer; a soft E major cadence on the seal → the slowest voice of the canon alone, once more.
Instruments: VCSL hand chimes, celesta, vibraphone, harp, harpsichord, glockenspiel; VSCO 2 CE flute, strings, bassoon, horn, timpani.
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
S.seed(53)
EV = []
# per-instrument balance, measured (one note at velocity .3, RMS over 1.2 s against the harp's −28 dB): celesta −37, glockenspiel −36,
# violins spiccato −39, pizzicato −38, harpsichord −41 sit low; flute, hand chimes, vibraphone −33; horn −32
GAIN = {'celesta': 2.0, 'glockenspiel': 1.8, 'violins_spic': 2.5, 'violins_pizz': 2.0, 'violas_pizz': 2.0, 'harpsichord': 2.4, 'flute': 1.4,
        'hand_chimes': 1.5, 'vibraphone': 1.4, 'horn': .7, 'violas': 3.0, 'timpani': 2.5, 'violins': 1.5, 'violins_trem': 1.8,
        'contrabass': .25, 'contrabass_pizz': .6, 'cellos': .7, 'cellos_pizz': .9, 'bassoon': .65}
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    """a note at beat b lasting dur_b beats"""
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain * GAIN.get(inst, 1.0)))
M = S.midi
MOTIF = ['E', 'B', 'G#', 'F#', 'A#', 'B']           # the light motive: 1 5 3 2 ♯4 5
# the four voices of the canon (λ1…λ4): instrument, octave, note value in beats (1 : 1.5 : 2 : 3), velocity, pan once the prism sorts them
VOICES = [('celesta', 6, .5, .26, -.6), ('hand_chimes', 5, .75, .3, -.2), ('flute', 5, 1.0, .26, .2), ('vibraphone', 4, 1.5, .3, .6)]

# ——— 1. hook (b0–12): in the dark a hand chime; a string harmonic dims by half at the grey glass; the harp at the detector; the lights come up ———
F = HIT['fire']
n(F, 'hand_chimes', 'E6', 3, .34, 0)
n(F, 'violins', 'E6', HIT['filter'] - F + .1, .16, 0); n(HIT['filter'], 'violins', 'E6', 3.0, .08, 0)           # half as bright past the glass
n(HIT['det'], 'harp', 'B4', 2, .3, .1); n(HIT['det'] + .3, 'harp', 'E5', 2, .24, .15)
n(HIT['lights'], 'cellos', 'E3', 1.75, .1, -.2); n(HIT['lights'] + .25, 'violas', 'B3', 1.5, .08, .1); n(HIT['lights'] + .5, 'violins', 'G#4', 1.25, .07, .25)   # the lights come up (released before the question)
for i, p in enumerate(('E5', 'B5', 'G#5')): n(10.25 + i * .25, 'celesta', p, .5, .16, .2)          # after L2, before the question

# ——— 2. the question (b12–18): the harpsichord climbs through the Lydian A♯ and stops on B ———
for i, p in enumerate(['E4', 'F#4', 'G#4', 'A#4', 'B4', 'G#4', 'A#4']): n(12.25 + i * .5, 'harpsichord', p, .45 if i < 6 else 2.2, .23, -.15)
n(15.25, 'harpsichord', 'F#3', 2, .26, -.1); n(15.25, 'harpsichord', 'C#4', 2, .22, -.05); n(12.25, 'cellos', 'B2', 5.5, .1, -.1)

# ——— 3. FIG. 2 (b18–36): a harp note per source, celesta per filter (as loud as its weight), the lens, the convergence, the trip ———
X, Wt = [.9, .3, .6, .5], [.5, .8, .2, .6]
for i, p in enumerate(('E3', 'B3', 'E4', 'G#4')): n(HIT['fig2'] + i * .3, 'harp', p, 2, .18 + .14 * X[i], -.45 + .3 * i)
for i, p in enumerate(('B5', 'G#5', 'F#5', 'E5')): n(HIT['filters'] + i * .25, 'celesta', p, .6, .1 + .2 * Wt[i], -.45 + .3 * i)
n(HIT['lens'], 'vibraphone', 'E4', 3, .18, 0); n(HIT['lens'], 'vibraphone', 'B4', 3, .14, .1)
for b in range(18, 36, 2): n(b, 'contrabass_pizz', 'E2' if b < 28 else 'B1', 1, .2, 0); n(b + 1, 'cellos_pizz', 'B2' if b < 28 else 'F#2', 1, .14, -.1)
n(19, 'cellos', 'E3', 8, .08, -.2); n(19, 'violas', 'G#3', 8, .06, .2)
# the four beams bend to one point: four flute/chime lines converge on one B
C0 = HIT['converge']
for i, (a, z) in enumerate((('E4', 'B4'), ('G#4', 'B4'), ('E5', 'B4'), ('B5', 'B4'))):
    inst = 'flute' if i in (1, 2) else 'hand_chimes'
    n(C0 + i * .1, inst, a, 1, .16, -.45 + .3 * i); n(C0 + 1, inst, M(a) + (M(z) - M(a)) // 2, .9, .15, (-.45 + .3 * i) / 2); n(C0 + 2, 'flute' if i == 2 else inst, z, 1.5 if i == 2 else .6, .2 if i == 2 else .08, 0)
n(29.5, 'harp', 'B3', 2, .22, 0)                                                                         # after L5 (it sat on "亮度")
# one trip of light: a quick run, a chime where it lands
R = HIT['run']
for i, p in enumerate(('E5', 'F#5', 'G#5', 'A#5', 'B5', 'E6')): n(R + i * .25, 'celesta', p, .4, .16, -.3 + .12 * i)
n(R + 1.4, 'hand_chimes', 'B5', 2, .22, .3)
n(30.5, 'cellos', 'B2', 5.5, .08, -.2); n(30.5, 'violas', 'F#3', 5.5, .06, .2)

# ——— 4. FIG. 3 (b36–54): a harpsichord flourish for the rename; the four voices enter with the four colours; the prism fans a unison ———
for i, p in enumerate(('B4', 'E5', 'G#5')): n(HIT['rename'] + i * .2, 'harpsichord', p, .4, .22, -.3)
for j, (inst, octv, val, vel, pan) in enumerate(VOICES):
    b0 = HIT['waves'] + j * .5
    for k in range(4): n(b0 + k * val, inst, f"{MOTIF[k]}{octv}", val * .9, vel * .55, -.3 + .2 * j)
n(37, 'cellos', 'E3', 8.5, .08, -.2); n(37, 'violas', 'B3', 8.5, .06, .1); n(37, 'violins', 'G#4', 8.5, .05, .25)
n(HIT['prism'] + .9, 'hand_chimes', 'B5', 2, .24, 0); n(HIT['prism'] + .9, 'hand_chimes', 'E5', 2, .2, 0)
for j, p in enumerate(('E4', 'G#4', 'D#5', 'F#5')): n(HIT['outs'] + j * .3, 'harp', 'B4', .3, .14, -.45 + .3 * j); n(HIT['outs'] + j * .3 + .15, 'harp', p, 1.6, .2, -.45 + .3 * j)   # from one unison, fanned
for j, p in enumerate(('E5', 'G#5', 'B5', 'D#6')): n(HIT['answers'] + j * .3, 'celesta', p, .6, .2, -.45 + .3 * j)
n(46, 'cellos', 'E3', 8, .08, -.2); n(46, 'violas', 'B3', 8, .06, .1); n(50, 'flute', 'F#5', 4, .14, .1)          # Esus2: held before the light
n(50, 'violins', 'F#5', 4, .05, -.1); n(50, 'violins', 'B4', 4, .05, .1)

# ——— 5. the one real thing (b54–64): the canon at four speeds, centred; at the fan the voices spread; one E major chord on the downbeat ———
A, FAN, K = HIT['travel'], HIT['fan'], HIT['kick']
for j, (inst, octv, val, vel, pan) in enumerate(VOICES):
    b, k = A, 0
    while b < K - .05:
        p = pan * min(1, max(0, (b - FAN) / 2))       # centred while they share the beam, sorted at the prism
        n(b, inst, f"{MOTIF[k % 6]}{octv}", val * .95, vel * (.8 + .4 * (b - A) / (K - A)), p); b += val; k += 1
n(HIT['fire2'], 'timpani', 'E2', 6, .2, 0)
for q in range(12): n(A + q * .5, 'timpani', 'E2', .5, .08 + .02 * q, 0)                                   # a roll that grows to the downbeat
n(A, 'cellos', 'E3', 5.5, .1, -.2); n(A, 'violas', 'B3', 5.5, .08, .1); n(A + 1, 'violins', 'F#4', 4.5, .07, .2); n(A + 2, 'violins', 'A#4', 3.5, .07, -.2)   # Lydian, unresolved
for p, inst, v, pan in (('E2', 'contrabass_pizz', .4, 0), ('E3', 'cellos', .2, -.2), ('B3', 'violas', .16, .1), ('G#4', 'violins', .16, .25), ('E5', 'violins', .14, -.25),
                        ('E4', 'horn', .22, -.1), ('B4', 'flute', .26, .2), ('E6', 'celesta', .3, -.4), ('G#6', 'glockenspiel', .26, .4), ('B5', 'hand_chimes', .3, 0)):
    n(K, inst, p, 4 if inst not in ('contrabass_pizz',) else 1, v, pan)
n(K, 'timpani', 'E2', 3, .34, 0)
for i, p in enumerate(('E3', 'B3', 'E4', 'G#4', 'B4', 'E5', 'G#5', 'B5')): n(K + i * .125, 'harp', p, 3, .26, -.4 + .1 * i)
for i, p in enumerate(('B4', 'G#4', 'E4', 'B3')): n(HIT['settle'] + i * .5, 'harp', p, 2, .18, .1)

# ——— 6. the photonic processor (b64–76): the flute sings the motive; the band thins out bar by bar into silence ———
for i, p in enumerate(('E5', 'B5', 'G#5', 'F#5', 'A#5', 'B5')): n(64.5 + [0, 1, 2, 3, 4.5, 5.5][i], 'flute', p, [1, 1, 1, 1.5, 1, 3][i], .2, .15)
for b in range(64, 76): n(b, 'harp', ['E3', 'B3', 'G#3', 'B3'][b % 4], 1.2, .14 * (1 - (b - 64) / 14), -.1)
n(64, 'cellos', 'E3', 8, .08, -.2); n(64, 'violas', 'G#3', 8, .06, .2); n(72, 'cellos', 'C#3', 3.5, .07, -.2)

# ——— 7. silence (b76–80) ———
# ——— 8. the turn (b80–110): C♯ minor; a slow pizzicato clock, the machine waiting ———
for b in np.arange(80.5, 108.5, 1.5): n(float(b), 'cellos_pizz', 'C#3' if int((b - 80.5) / 1.5) % 2 == 0 else 'G#2', .5, .16, -.1)
n(80.5, 'cellos', 'C#3', 9, .07, -.2); n(80.5, 'violas', 'E3', 9, .05, .2); n(89.5, 'cellos', 'A2', 9, .07, -.2); n(89.5, 'violas', 'E3', 9, .05, .2)
SH = HIT['shrink']
for i, p in enumerate(('B6', 'G#6', 'E6', 'C#6', 'B5', 'G#5')): n(SH + i * .3, 'celesta', p, .4, .18 - .02 * i, .3)   # the compute part falls away
n(HIT['twoX'] + .6, 'bassoon', 'G#2', .7, .3, -.1); n(HIT['twoX'] + 1.4, 'bassoon', 'C#3', 1.4, .26, -.1)      # not even twice
# the conversions: harpsichord (electric) → flute (light) → harpsichord
CV = HIT['conv']
for k, (inst, p) in enumerate((('harpsichord', 'E4'), ('harpsichord', 'B4'), ('flute', 'B5'), ('flute', 'G#5'), ('harpsichord', 'E4'))): n(CV + k * .45, inst, p, .45 if inst == 'harpsichord' else .9, .22, -.5 + .25 * k)
n(98.5, 'cellos', 'F#2', 11, .07, -.2); n(98.5, 'violas', 'A3', 11, .05, .2)
for b, pan in zip(HIT['flash'], (-.25, .25)):                                                                          # what each conversion costs
    for p in ('C#3', 'D3', 'G#3'): n(b, 'cellos', p, .9, .14, pan)
    n(b, 'harpsichord', 'D4', .5, .2, pan)
for k, b in enumerate((106.5, 107.75, 109.25)): n(b, 'cellos_pizz', 'G#2', .5, .12 - .03 * k, -.1)                  # the clock slows into the silence

# ——— 9. silence (b110–113) ———
# ——— 10. the switch (b113–142): data as a pulse; it stumbles along the copper; the optics slide in; then steady sixteenths ———
P0, CPO = HIT['pulses'], HIT['cpo']
n(113.25, 'cellos', 'E3', 7, .08, -.2); n(113.25, 'violas', 'B3', 7, .06, .2)
n(120.25, 'cellos', 'A2', 10, .08, -.2); n(120.25, 'violas', 'C#4', 10, .06, .2)
b, k = P0, 0
while b < CPO:                                                       # halting: two eighths, a rest
    if k % 3 != 2: n(b, 'violins_pizz', 'B4' if k % 2 else 'E5', .4, .14, .3)
    b += .5; k += 1
for q in range(8): n(HIT['copper'] + q * .5, 'violas', 'D#3', .5, .035, -.3)                                     # the long copper: a dull drag
n(HIT['copper'], 'cellos', 'F#2', 4.5, .07, -.2)
for i, p in enumerate(('E4', 'G#4', 'B4', 'C#5', 'E5', 'G#5', 'B5', 'C#6', 'E6')): n(CPO + i * .2, 'harp', p, 2, .2, -.4 + .1 * i)   # the optics slide in
n(CPO + 2, 'hand_chimes', 'E6', 2, .2, 0)
n(130.25, 'cellos', 'C#3', 6, .08, -.2); n(130.25, 'violas', 'G#3', 6, .06, .2); n(136.25, 'cellos', 'B2', 6, .08, -.2); n(136.25, 'violas', 'F#3', 6, .06, .2)
b, k = CPO + 2, 0
while b < HIT['crane']:                                              # steady: sixteenths, light and quick
    n(b, 'violins_spic', ['E5', 'B4', 'G#5', 'B4'][k % 4], .24, .1 + .02 * (k % 4 == 0), .2 - .4 * (k % 2)); b += .25; k += 1
for b in range(int(CPO + 2), 142, 2): n(b, 'contrabass_pizz', 'C#2' if b < 136 else 'B1', 1, .2, 0)

# ——— 11. up the fibre (b142–150): the motive in augmentation, flute and horn; the strings climb with the camera ———
CR = HIT['crane']
for i, p in enumerate(('E', 'B', 'G#', 'F#', 'A#', 'B')):
    d = [1.5, 1.5, 1.5, 1, 1, 1.5][i]; b = CR + sum([1.5, 1.5, 1.5, 1, 1, 1.5][:i])
    n(b, 'flute', p + '5', d, .26, .15); n(b, 'horn', p + '4', d, .16, -.15)
for i, p in enumerate(('E3', 'F#3', 'G#3', 'A#3', 'B3', 'C#4', 'D#4', 'E4', 'F#4', 'G#4', 'A#4', 'B4', 'C#5', 'D#5', 'E5', 'F#5')): n(CR + i * .5, 'violins' if i > 6 else 'violas', p, .6, .08 + .005 * i, .2)
for b in np.arange(CR, CR + 8, .25): n(float(b), 'violins_spic', 'B4' if int(b * 4) % 2 else 'E5', .24, .08, -.2)
n(CR, 'cellos', 'E3', 8, .1, -.2); n(CR + 4, 'timpani', 'B1', 4, .1, 0)

# ——— 12. the answer (b150–158): B7 under the line; an E major cadence on the seal ———
AN, ST = HIT['answer'], HIT['stamp']
for b in np.arange(AN, ST - .1, .5): n(float(b), 'harp', ['B2', 'F#3', 'A3', 'D#4'][int((b - AN) * 2) % 4], .9, .14, 0)
n(AN, 'cellos', 'B2', ST - AN, .08, -.2); n(AN, 'violas', 'A3', ST - AN, .06, .2)
for p, inst, v, pan in (('E2', 'contrabass_pizz', .34, 0), ('E3', 'cellos', .14, -.2), ('B3', 'violas', .12, .1), ('G#4', 'violins', .12, .25), ('E4', 'horn', .16, -.1),
                        ('B4', 'flute', .18, .2), ('E6', 'celesta', .22, -.3), ('B5', 'hand_chimes', .24, 0), ('E5', 'vibraphone', .22, .3)):
    n(ST, inst, p, 3 if inst != 'contrabass_pizz' else 1, v, pan)
n(ST, 'timpani', 'E2', 2, .22, 0)

# ——— 13. coda (b158–166): the slowest voice of the canon alone, once more ———
E0 = SEC['end'][0]
for i, p in enumerate(('E', 'B', 'G#', 'F#', 'A#', 'B')): n(E0 + .5 + i * 1.25, 'vibraphone', p + '4', 1.5 if i < 5 else 2.5, .24, .1)
for i, p in enumerate(('E2', 'B2', 'E3', 'G#3')): n(E0 + 7 + i / 5, 'harp', p, 3, .2, 0)
n(E0 + 7.3, 'hand_chimes', 'E5', 2, .14, 0)
n(E0, 'cellos', 'E3', 8, .07, -.1); n(E0, 'violas', 'B3', 8, .05, .1)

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

"""不提速的内存 · original score, written to the film's beat grid (story.json: 90 BPM, everything in beats).
G major with a flat seventh for the machine, E minor when the price comes. The idea is the film's argument: one voice playing fast
against many voices playing slowly. A single xylophone repeats one quick note (the fast wire); the wide road answers with a chord of
long notes, many instruments, each unhurried. The tower is a stack: a two-beat ground in the bass, and every floor that lands adds one
more slow voice above it, twelve in all, until the whole house sounds together and the light falls through it. Then the price: the
stack is heard from the bottom, muffled, floor by floor it thins to silence. The second race sets the quick note against the full
stack again, and this time the wide road arrives first; a cadence on the seal.
Instruments: VCSL marimba, xylophone, harp, tubular bells, vibraphone, glockenspiel; VSCO 2 CE organ, clarinet, oboe, horn, bassoon, strings, timpani.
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
S.seed(61)
EV = []
# per-instrument balance, measured (one note at velocity .3, RMS over 1.2 s): xylophone -40, violas pizz -42, marimba -36, tubular bells -35;
# clarinet and oboe -25, soft organ -21 are loud
GAIN = {'xylophone': 2.2, 'marimba': 1.8, 'glockenspiel': 1.8, 'violins_pizz': 2.0, 'violas_pizz': 2.4, 'vibraphone': 1.4, 'horn': .7, 'violas': 3.0, 'timpani': 2.2,
        'violins': 1.5, 'contrabass_pizz': .6, 'cellos': .7, 'cellos_pizz': .9, 'bassoon': .6, 'clarinet': .45, 'oboe': .4, 'organ_soft': .3, 'tubular_bells': 1.1}
FL = [88.5 + (k if k < 4 else 4 + (k - 4) * .75 if k < 8 else 7 + (k - 8) * .5) for k in range(12)]
def n(b, inst, pitch, dur_b, vel=.6, pan=0.0, gain=1.0):
    EV.append((b * BEAT, inst, pitch, None if dur_b is None else dur_b * BEAT, vel, pan, gain * GAIN.get(inst, 1.0)))
def quick(a, b, vel, pitch='D6', pan=-.45):
    """the fast wire: one note, sixteenths, never stopping"""
    k = 0
    while a + k * .25 < b - .01: n(a + k * .25, 'xylophone', pitch, .2, vel * (1.15 if k % 4 == 0 else .85), pan); k += 1
def road(a, d, vel, ps=('G2', 'D3', 'G3', 'B3', 'D4', 'F4'), pan=.25):
    """the wide road: many slow voices at once"""
    for p, i in zip(ps, ('cellos', 'cellos', 'violas', 'clarinet', 'violins', 'violins')): n(a, i, p, d, vel, pan)

# 1. hook: one quick note alone; the wide road arrives under it
quick(0, 11.5, .13); quick(11.5, 17.5, .08)
n(0, 'cellos_pizz', 'G2', 1, .3); n(6, 'cellos_pizz', 'D2', 1, .24)
for k, b in enumerate((12, 13, 14, 15)): n(b, ['cellos', 'violas', 'clarinet', 'violins'][k], ['G2', 'D3', 'B3', 'F4'][k], 17.4 - b, .11, .3)
# 2. the question: a marimba figure that climbs and stops open
for i, p in enumerate(('G4', 'B4', 'D5', 'F5', 'E5', 'C5', 'D5')): n(19 + i * .5, 'marimba', p, .6 if i < 6 else 2, .3, -.1)
n(19, 'cellos', 'D3', 4.5, .09, -.2); n(22.5, 'bassoon', 'A2', 1.3, .2, .1)
# 3. FIG. 1 read: left the quick note, right the slow chord; the bins fill as the harmony widens
quick(25, 30, .08)
for b in range(24, 44, 2): n(b, 'cellos_pizz', ['G2', 'D3', 'C3', 'D3'][(b // 2) % 4], 1, .2, -.05)
road(30.5, 7.5, .09)
for b in np.arange(39, 44, 1): n(float(b), 'marimba', ['G4', 'D5', 'B4', 'D5', 'C5'][int(b - 39)], .8, .18, .1)
for k in range(6): n(HIT['fill'] + k * .9, ['cellos', 'violas', 'clarinet', 'violins', 'violins', 'oboe'][k], ['G2', 'D3', 'B3', 'D4', 'G4', 'B4'][k], HIT['full'] - HIT['fill'] - k * .9 + 1.4, .08 + .006 * k, -.3 + .12 * k)
n(HIT['full'], 'tubular_bells', 'G4', 2, .22, .2); n(HIT['full'], 'timpani', 'G2', 1.5, .2)
# 4. the board that has no room (stumbling pizzicato), then the silicon: a clean marimba stream
for i, b in enumerate((52.25, 53, 53.5, 54.5, 55, 55.5)): n(b, 'violas_pizz', ['E3', 'G3', 'A#3', 'E3', 'G3', 'A#3'][i], .4, .3, -.2)
n(HIT['strike'], 'bassoon', 'E2', .6, .3); n(HIT['strike'] + .6, 'bassoon', 'D#2', 1.2, .28)
for b in np.arange(59.25, 70, .5): n(float(b), 'marimba', ['C4', 'G4', 'E4', 'G4', 'D4', 'A4', 'F#4', 'A4'][int((b - 59.25) * 2) % 8], .5, .14, .15 - .3 * (int(b * 2) % 2))
n(59.25, 'cellos', 'C3', 5.5, .08, -.2); n(65, 'cellos', 'D3', 5, .08, -.2); n(59.25, 'violas', 'G3', 5.5, .05, .2); n(65, 'violas', 'F#3', 5, .05, .2)
n(HIT['move'] + 1.2, 'vibraphone', 'D5', 2, .26); n(HIT['fineLab'], 'harp', 'A5', 2, .2, .2)
# 5. the plot; the ground bass is laid alone
G0 = 70.5
for q in range(9): n(G0 + q * 2, 'cellos_pizz', 'G2', .9, .24, -.1); n(G0 + q * 2 + 1, 'cellos_pizz', 'D2' if q % 2 else 'D3', .9, .17, .05)
for i, p in enumerate(('G4', 'A4', 'B4', 'D5')): n(HIT['up'] + i * .5, 'harp', p, 1.5, .22, .1)
for i in range(6): n(HIT['thin'] + i * .45, 'violins_pizz', ['D5', 'C5', 'B4', 'A4', 'G4', 'F#4'][i], .3, .14, .2)
for i in range(8): n(HIT['holes'] + i * .25, 'xylophone', ['G5', 'B5', 'D6', 'B5'][i % 4], .2, .1, -.3 + .08 * i)
# 6. the tower: every floor adds a slow voice, bottom to top; it holds until the house is complete
VOICE = [('cellos', 'G2'), ('organ_soft', 'G2'), ('bassoon', 'D3'), ('violas', 'G3'), ('clarinet', 'B3'), ('organ_soft', 'D4'), ('horn', 'D4'), ('violins', 'G4'), ('oboe', 'B4'), ('violins', 'D5'), ('vibraphone', 'G5'), ('glockenspiel', 'B5')]
K = HIT['kick']
for k, (inst, p) in enumerate(VOICE):
    n(FL[k], inst, p, K - FL[k] - .1, .09 + .004 * k, (-.5 + k / 11) * .8)
    n(FL[k], 'marimba', S.midi(p) if S.midi(p) >= 48 else S.midi(p) + 12, 1, .26 + .012 * k, (-.5 + k / 11) * .8)      # the landing
n(HIT['close'], 'timpani', 'G2', 2, .3)
for q in range(8): n(HIT['pour'] + q * .25, 'harp', ['G6', 'D6', 'B5', 'G5', 'D5', 'B4', 'G4', 'D4'][q], 2, .2, .3 - .08 * q)                 # the light falls
for k, (inst, p) in enumerate(VOICE): n(K, inst, p, 4.2, .17 if inst not in ('organ_soft',) else .22, (-.5 + k / 11) * .8)               # the whole house
for p, v in (('G2', .4), ('D3', .3)): n(K, 'timpani', p, 3, v)
n(K, 'contrabass_pizz', 'G1', 1, .45); n(K, 'tubular_bells', 'G4', 4, .34, -.2); n(K + .02, 'tubular_bells', 'D5', 4, .24, .3)
for q in range(16): n(K + q * .25, 'marimba', ['G4', 'B4', 'D5', 'G5'][q % 4], .5, .2 - .007 * q, -.2 + .1 * (q % 4))
# 7. the energy: the ground bass, small again, thinning
for q in range(4): n(105.5 + q * 2, 'cellos_pizz', 'G2', .9, .18 - .03 * q, -.1); n(106.5 + q * 2, 'marimba', ['B4', 'D5', 'A4', 'G4'][q], 1, .16 - .025 * q, .1)
n(105.5, 'violas', 'B3', 7, .05, .2)
# 8. silence; 9. the price: E minor, the stack heard from the bottom, floors falling away
for q in range(3): n(117.5 + q * 2, 'cellos_pizz', 'E2', .9, .26); n(118.5 + q * 2, 'cellos_pizz', 'A#2', .9, .16)
n(117.5, 'organ_soft', 'E3', 5.4, .1, -.2); n(118.5, 'clarinet', 'G3', 4.4, .08, .2); n(119.5, 'cellos', 'B2', 3.4, .09)
n(HIT['w1'], 'marimba', 'E4', 1.5, .3, -.3)
for k, p in enumerate(('E4', 'G4', 'B4')): n(HIT['w3'] + k * .7, 'marimba', p, 1.5, .3, -.3 + .25 * k)
n(124, 'cellos', 'C3', 6, .08, -.2); n(124, 'violas', 'E3', 6, .05, .2); n(130, 'cellos', 'A2', 5, .08, -.2); n(130, 'violas', 'E3', 5, .05, .2)
for k, p in enumerate(('B4', 'A4', 'G4', 'E4')): n(HIT['gone'] + k * .6, 'oboe', p, .55, .14, .2)
for i, p in enumerate(('E4', 'F#4', 'G4', 'A4', 'B4', 'D5')): n(HIT['price'] + i * .36, 'violins_pizz', p, .4, .06 + .008 * i, .2)
n(137.75, 'bassoon', 'B2', 1.3, .14); n(135.5, 'cellos', 'B2', 3.6, .08, -.2)
# 10. silence; 11. the race again: the quick note against the whole stack, one voice every half beat; the wide road arrives
R0, F2 = HIT['rerun'], HIT['full2']
quick(R0, HIT['answer'], .1)
for k, (inst, p) in enumerate(VOICE): n(R0 + k * .42, inst, p, F2 - R0 - k * .42 + .6, .1 + .004 * k, (-.5 + k / 11) * .8)
for q in range(11): n(R0 + q * .5, 'cellos_pizz', 'G2' if q % 2 == 0 else 'D3', .45, .2 + .012 * q)
n(F2, 'timpani', 'G2', 1.5, .3); n(F2, 'tubular_bells', 'D5', 2, .28, .2); n(F2, 'marimba', 'G5', 1, .3)
# 12. the answer over D7, a G major cadence on the seal
A, ST = HIT['answer'], HIT['stamp']
for q in range(int((ST - A) * 2)): n(A + q * .5, 'harp', ['D3', 'A3', 'C4', 'F#4'][q % 4], 1, .15)
n(A, 'cellos', 'D3', ST - A, .08, -.2); n(A, 'violas', 'C4', ST - A, .05, .2)
for k, (inst, p) in enumerate(VOICE): n(ST, inst, p, 3.4, .13, (-.5 + k / 11) * .8)
n(ST, 'timpani', 'G2', 2, .26); n(ST, 'tubular_bells', 'G4', 3, .26); n(ST, 'contrabass_pizz', 'G1', 1, .4)
# 13. coda: the quick note slows down until it walks with the others
E0, b, step, k = SEC['end'][0], SEC['end'][0], .25, 0
while b < E0 + 6.2: n(b, 'xylophone', 'D6', .3, .11, -.2); b += step; step *= 1.16; k += 1
n(E0, 'cellos', 'G2', 7.5, .07, -.1); n(E0, 'violas', 'D3', 7.5, .05, .1); n(E0 + 2, 'clarinet', 'B3', 5.5, .07, .2)
for i, p in enumerate(('G2', 'D3', 'G3', 'B3', 'D4')): n(E0 + 6.5 + i * .12, 'harp', p, 2.5, .24)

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

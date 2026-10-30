"""Original score for 骨气没有沉在崖山 (D yu mode: D F G A C; guqin tuned C D F G A c d).
Guqin = core/audio/pluck.py (open and stopped strings, slides, yin-nao vibrato, harmonics); xiao = sampled flute in its low register,
low-passed, with breath noise following its envelope; big drum = gran_cassa + timpani; the seal = gong2 small; steps and kneeling = frame drum.
Every time comes from ../events.json (exported from the page), so picture and score share one timeline.
Run from the library root: .venv/bin/python <film>/music/score.py   → music/score.wav (48 kHz stereo)"""
import sys, os, json
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR, add

HERE = os.path.dirname(os.path.abspath(__file__))
EV = json.load(open(os.path.join(HERE, '..', 'events.json')))
DUR, E = EV['dur'], EV['ev']
sec = {e['id']: (e['t0'], e['t1']) for e in E if e['type'] == 'sec'}
at = lambda typ: [e['t'] for e in E if e['type'] == typ]
vo = {e['id']: e['t'] for e in E if e['type'] == 'vo'}
N = int(DUR * SR)
S.seed(5); rng = np.random.default_rng(5)
st = {k: np.zeros((N, 2), np.float32) for k in ('guqin', 'xiao', 'drums')}

def G(t, pitch, dur=None, vel=.6, pan=0., gain=1., **kw):
    add(st['guqin'], P.pluck('guqin', pitch, dur, vel, **kw), t, gain, pan)
def H(t, pitch, vel=.5, pan=0., gain=1., dur=1.4, **kw):   # harmonic
    G(t, pitch, dur, vel, pan, gain, harmonic=True, **kw)
def xiao(t, pitch, dur, vel=.5, pan=-.15, gain=1., att=.5):
    x = S.note('flute', pitch, dur, vel, release=.7, attack=att).astype(np.float64)
    x = sosfilt(butter(2, 2400, 'low', fs=SR, output='sos'), x)
    env = np.convolve(np.abs(x), np.ones(960) / 960, 'same')
    nz = sosfilt(butter(2, [700, 2800], 'band', fs=SR, output='sos'), rng.standard_normal(len(x)))
    add(st['xiao'], (x + nz * env * 1.7).astype(np.float32), t, gain, pan)
def D(t, inst, var, vel=.8, gain=1., pan=0., dur=None, env=None):
    x = S.hit(inst, var, vel, dur).astype(np.float64)
    if env is not None: n = min(len(x), len(env)); x = x[:n] * env[:n]
    add(st['drums'], x.astype(np.float32), t, gain, pan)

# 1–2 the storm, then the stroke ----------------------------------------------------------------
crash = at('crash')[0]
ramp = np.linspace(.15, 1, int(crash * SR)) ** 1.6
D(0.0, 'gran_cassa', 'roll', .85, 1.2, 0, env=ramp)                      # the roll swells under the waves
for k, tt in enumerate(np.arange(0.4, crash - .2, .55)): D(tt, 'timpani', 'drum1', .35 + .1 * (k % 2), .5, (-.3, .3)[k % 2])
D(crash, 'gran_cassa', 'hit', 1.0, 1.4); D(crash, 'timpani', 'drum2', .95, 1.0); D(crash + .02, 'gong', None, .55, .7)
stroke0 = min(t for t in at('brush') if t > crash)
G(stroke0, 'D2', None, .9, 0, 1.2)                                       # the spine is painted: the lowest open string
H(stroke0 + .7, 'A4', .5, .2, .9); H(stroke0 + 1.3, 'D5', .45, -.2, .8)
G(stroke0 + 2.8, 'G2', 1.8, .45, .1, .8, bend=[(0, 0), (.4, 0), (1.2, 2)])

# 3 the cell: one stopped note per window bar, then a held note with vibrato -----------------------
bars = [t for t in at('brush') if sec['song'][0] <= t < sec['song'][1]]
for t, p in zip(bars, ['D3', 'F3', 'G3', 'A3']): G(t, p, .5, .62, .1, .9)
G(bars[-1] + .5, 'A3', 3.0, .4, 0, .7, vib=(4.2, .2, .8))
G(vo['L3'] + 3.2, 'C4', 1.4, .45, -.1, .8, bend=[(0, 0), (.5, 0), (1.0, 2)])

# 4 into the mountains: the xiao's line over an open-string drone; frame drum on the climber's steps --------
y0 = sec['yuan'][0] + .6
for t0, p, d, g in [(y0, 'A4', 2.2, .5), (y0 + 2.4, 'G4', 1.4, .45), (y0 + 3.9, 'F4', 1.2, .45), (y0 + 5.2, 'D4', 2.4, .5)]: xiao(t0, p, d, .5, -.2, g, att=.45)
for tt in np.arange(sec['yuan'][0] + .2, sec['yuan'][1] - .5, 2.0): G(tt, 'D2', 2.2, .36, -.1, .7); G(tt + 1.0, 'A2', 1.4, .3, .1, .6)
for t in at('step'):
    if sec['yuan'][0] <= t < sec['yuan'][1]: D(t, 'frame_drum', 'small_muted', .32, .35, .15)

# 5 the handscroll: the theme, in the gaps between the lines --------------------------------------
a = sec['ya'][0] - .2
for dt, p, d, kw in [(0, 'D3', 1.0, {}), (.45, 'F3', .9, {}), (.85, 'G3', .9, {}), (1.3, 'A3', 1.6, dict(bend=[(0, 0), (.5, 0), (.9, 3)]))]: G(a + dt, p, d, .6, .05, .9, **kw)
b = vo['L6'] + 1.6
for dt, p, d, kw in [(0, 'A3', .7, {}), (.35, 'G3', .7, {}), (.7, 'F3', 1.4, dict(vib=(4.4, .2, .3)))]: G(b + dt, p, d, .5, -.05, .8, **kw)
c = vo['L7'] + 2.9
for dt, p, d in [(0, 'C4', .6), (.3, 'A3', .6), (.6, 'G3', .6), (.9, 'D3', 1.6)]: G(c + dt, p, d, .55, .05, .85)
H(c + 1.2, 'D5', .5, .2, .9, dur=2.0)
xiao(a + .4, 'D5', 2.6, .42, -.25, .45, att=.8); xiao(b - .3, 'A4', 2.4, .4, -.25, .4, att=.8)

# 7 the seal comes down: gong, drum, then a low roll under the line ---------------------------------
seal = at('seal')[0]
D(seal, 'gong2', 'small', .8, .9, -.1); D(seal, 'gran_cassa', 'hit', .9, 1.2); D(seal, 'timpani', 'drum1', .9, 1.0)
r = np.linspace(.6, .15, int(3.6 * SR))
D(seal + .9, 'gran_cassa', 'roll', .4, .45, 0, env=r)
G(sec['seal'][1] - .7, 'D2', 1.5, .4, 0, .75)

# 8 the staff: one blow out of the near-silence, a soft timpani roll on the close-up, low single notes ----
staff = at('staff')[0]
D(staff, 'bass_drum', None, 1.0, 1.3); D(staff, 'gran_cassa', 'hit', .95, 1.1); D(staff, 'timpani', 'drum1', .85, .9)
for k, tt in enumerate(np.arange(staff + .5, staff + 2.0, .12)): D(tt, 'timpani', 'drum1', .18 + .04 * np.sin(k), .35)
G(vo['L9'] + 1.1, 'A2', 1.6, .42, -.1, .75, bend=[(0, 0), (.8, 0), (1.5, -2)])
G(vo['L9'] + 2.6, 'F2', 2.0, .42, .1, .75)

# 9 the kneeling row: frame drum on the beat (60 BPM), an ostinato every two beats ----------------
for k, t in enumerate(at('beat')):
    D(t, 'frame_drum', 'large_muted', .62, .75, (-.2, .2)[k % 2])
    if k % 2 == 0: G(t, 'D2', 1.8, .42, -.05, .75); G(t + 1.0, 'A2', .9, .32, .05, .6)

# 10 the ink dries: sparse harmonics -----------------------------------------------------------------
d0 = sec['doubt'][0]
for dt, p, pan in [(.7, 'A4', .2), (2.2, 'D5', -.2), (3.6, 'G4', .1)]: H(d0 + dt, p, .45, pan, .8, dur=1.6)

# 11 one man stands: a rising line, the xiao comes in ---------------------------------------------
up = sec['rise'][0] + .5
for k, p in enumerate(['D3', 'F3', 'G3', 'A3', 'C4', 'D4']): G(up + k * .3, p, .8, .5 + k * .03, -.15 + k * .06, .85)
xiao(up + 2.2, 'D5', 3.4, .45, -.2, .5, att=.7)

# 12 back to the sea: the cadence on D; a harmonic on the stamp ------------------------------------
e0 = sec['end'][0]
G(e0 + .3, 'A3', 1.4, .5, 0, .85, bend=[(0, -2), (.3, 0)])
G(e0 + 1.5, 'F3', 1.0, .45, .05, .8, vib=(4.2, .2, .3))
G(e0 + 2.6, 'D3', 2.5, .55, 0, .9)
xiao(e0 + 1.2, 'A4', 2.8, .42, -.2, .45, att=.8)
stamp = at('stamp')[0]
H(stamp, 'D5', .55, .1, 1.0, dur=3.5, release=1.5); G(stamp, 'D2', None, .5, 0, .8)

# 13 sources: the last open string rings out ---------------------------------------------------------
G(sec['credits'][0] + .8, 'D2', None, .45, 0, .75); H(sec['credits'][0] + 1.6, 'A4', .35, .2, .6, dur=3.0)

# reverb, the silences (zeroed, tails included), fade at the end, bus ------------------------------
st['guqin'] = S.room(st['guqin'], size=.5, mix=.22); st['xiao'] = S.room(st['xiao'], size=.62, mix=.3); st['drums'] = S.room(st['drums'], size=.55, mix=.16)
mix = st['guqin'] * 1.0 + st['xiao'] * .8 + st['drums'] * .85
for e in E:
    if e['type'] != 'silence': continue
    i0, i1, f = int(e['t0'] * SR), int(e['t1'] * SR), int(.03 * SR)
    mix[i0 - f:i0] *= np.linspace(1, 0, f, dtype=np.float32)[:, None]; mix[i0:i1] = 0
nf = int(1.2 * SR); mix[-nf:] *= np.linspace(1, 0, nf, dtype=np.float32)[:, None] ** 2
pk = np.abs(mix).max(); mix *= .89 / pk
sf.write(os.path.join(HERE, 'score.wav'), mix.astype(np.float32), SR)
print('score.wav', round(DUR, 2), 's, peak', round(20 * np.log10(np.abs(mix).max()), 2), 'dBFS')

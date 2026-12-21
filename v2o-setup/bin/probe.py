# probe.py: loudness of single sampled notes per instrument at a given velocity
import sys, numpy as np
sys.path.insert(0, '/root/code/lemo-opuscar')
from core.audio import sampler as S
for inst, p in [('flute_stac', 'Eb5'), ('oboe_stac', 'Bb4'), ('clarinet_stac', 'Eb4'), ('bassoon_stac', 'Eb3'), ('harp', 'Eb5'), ('marimba', 'Eb5'), ('horn', 'Eb3'), ('clarinet', 'G4'), ('harpsichord', 'C4'), ('violins_spic', 'G5')]:
    for v in (.14, .3):
        m = S.render([(0.0, inst, p, .3, v, 0, 1)], dur=1.0, master=False)
        print(f'{inst:14s} {p:4s} v={v:.2f} peak {20*np.log10(np.abs(m).max()+1e-9):6.1f} dB rms {20*np.log10(np.sqrt(np.mean(m**2))+1e-9):6.1f}')

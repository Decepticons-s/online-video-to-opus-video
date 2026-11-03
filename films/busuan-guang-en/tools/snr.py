"""Voice-to-background ratio per narration line in the final mix: re-runs the mix stems (music ducked, foley) and the voice, line by line.
   $LIB/.venv/bin/python tools/snr.py"""
import os, sys, json, runpy, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
g = runpy.run_path(os.path.join(HERE, 'mix.py'))
M, FX, VO, fxd, gv, SR, spans = g['M'], g['FX'], g['VO'], g['fxd'], g['gv'], g['SR'], g['spans']
ev = [e for e in json.load(open(os.path.join(HERE, 'events.json')))['ev'] if e['type'] == 'vo']
bg = M + FX * .55 * fxd[:, None]
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for e, (a, b) in zip(ev, spans):
    s = slice(int(a * SR), int(b * SR))
    print(f"{e['id']:4s} voice/background {db(VO[s] * gv) - db(bg[s]):+5.1f} dB   music {db(M[s]):6.1f}  foley {db(FX[s] * .55):6.1f}")

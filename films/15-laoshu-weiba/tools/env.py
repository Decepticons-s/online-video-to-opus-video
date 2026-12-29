# voice loudness per 1/24 s → voice/env.json (drives the light behind the dial and the body language)
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = {}
for l in json.load(open(H + '/voice/lines.json', encoding='utf-8')):
    if not os.path.exists(f"{H}/voice/out/{l['id']}.wav"): continue
    x, sr = sf.read(f"{H}/voice/out/{l['id']}.wav"); n = sr // 24; e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x), n)]); e = np.clip(e / np.percentile(e, 92), 0, 1); out[l['id']] = [round(float(v), 3) for v in e]
json.dump(out, open(H + '/voice/env.json', 'w'))

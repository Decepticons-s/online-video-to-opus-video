# Re-transcribe English TTS lines with a domain-word prompt: if Whisper then hears the intended words, the audio is consistent with them
# (the plain check writes "Ohm's law" as "Home's law").   $LIB/.venv/bin/python tools/asr_prompt.py voice/lines.json voice/out [L2,L12]
import sys, json, os
from faster_whisper import WhisperModel
lines = json.load(open(sys.argv[1], encoding='utf-8'))
d = sys.argv[2]
only = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
m = WhisperModel('base.en', device='cpu', compute_type='int8')
prompt = "Ohm's law, conductance, voltage, current, weights, memory, multiplier, crossbar, in-memory computing, IBM, GPU, earbuds."
for L in lines:
    if only and L['id'] not in only: continue
    segs, _ = m.transcribe(os.path.join(d, L['id'] + '.wav'), language='en', initial_prompt=prompt, beam_size=5)
    print(L['id'], '|', L['text'], '→', ''.join(s.text for s in segs).strip())

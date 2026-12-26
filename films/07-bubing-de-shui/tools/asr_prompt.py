# Re-transcribe TTS lines with a domain-word prompt: if Whisper then hears the intended words,
# the audio is consistent with them (the plain check fails on tone-only homophones like 乘法/惩罚, 搬/班).
#   $LIB/.venv/bin/python tools/asr_prompt.py voice/lines.json voice/out [L2,L6]
import sys, json, os
from faster_whisper import WhisperModel
lines = json.load(open(sys.argv[1], encoding='utf-8'))
d = sys.argv[2]
only = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
m = WhisperModel('small', device='cpu', compute_type='int8')
prompt = '芯片、降温、泡澡水、一柜、千瓦、电水壶、空气、铜板、细水道、室外、一级一级、制冷机、机房、英伟达、水温抬到、微软、芯片背面。'
for L in lines:
    if only and L['id'] not in only: continue
    segs, _ = m.transcribe(os.path.join(d, L['id'] + '.wav'), language='zh', initial_prompt=prompt, beam_size=5)
    print(L['id'], '|', L['text'], '→', ''.join(s.text for s in segs).strip())

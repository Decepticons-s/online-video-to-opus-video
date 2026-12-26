# Re-transcribe TTS lines with a domain-word prompt: if Whisper then hears the intended words,
# the audio is consistent with them (the plain check fails on tone-only homophones like 乘法/惩罚, 搬/班).
#   $LIB/.venv/bin/python tools/asr_prompt.py voice/lines.json voice/out [L2,L6]
import sys, json, os
from faster_whisper import WhisperModel
lines = json.load(open(sys.argv[1], encoding='utf-8'))
d = sys.argv[2]
only = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
m = WhisperModel('small', device='cpu', compute_type='int8')
prompt = 'AI、几颗芯、光纤、机房、芯片、GPU、参数、内存、晶圆、电流、发烫、抹平、谷歌、0.24瓦时、九秒钟电视、五滴水、ChatGPT、25亿次、一整条路。'
for L in lines:
    if only and L['id'] not in only: continue
    segs, _ = m.transcribe(os.path.join(d, L['id'] + '.wav'), language='zh', initial_prompt=prompt, beam_size=5)
    print(L['id'], '|', L['text'], '→', ''.join(s.text for s in segs).strip())

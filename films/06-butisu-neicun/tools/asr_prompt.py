# Re-transcribe TTS lines with a domain-word prompt: if Whisper then hears the intended words,
# the audio is consistent with them (the plain check fails on tone-only homophones like 乘法/惩罚, 搬/班).
#   $LIB/.venv/bin/python tools/asr_prompt.py voice/lines.json voice/out [L2,L6]
import sys, json, os
from faster_whisper import WhisperModel
lines = json.load(open(sys.argv[1], encoding='utf-8'))
d = sys.argv[2]
only = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
m = WhisperModel('small', device='cpu', compute_type='int8')
prompt = '芯片、数据、一根根线、游戏显卡、内存、HBM、一片硅、走线、紧挨着、盖楼、磨薄、几十微米、小孔、灌满铜、叠起来、英伟达、比特、耗电、散热、美光、晶圆、内存条涨价、把路修宽。'
for L in lines:
    if only and L['id'] not in only: continue
    segs, _ = m.transcribe(os.path.join(d, L['id'] + '.wav'), language='zh', initial_prompt=prompt, beam_size=5)
    print(L['id'], '|', L['text'], '→', ''.join(s.text for s in segs).strip())

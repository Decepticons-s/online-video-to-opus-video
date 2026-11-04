# Re-transcribe TTS lines with a domain-word prompt: if Whisper then hears the intended words,
# the audio is consistent with them (the plain check fails on tone-only homophones like 乘法/惩罚, 搬/班).
#   $LIB/.venv/bin/python tools/asr_prompt.py voice/lines.json voice/out [L2,L6]
import sys, json, os
from faster_whisper import WhisperModel
lines = json.load(open(sys.argv[1], encoding='utf-8'))
d = sys.argv[2]
only = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
m = WhisperModel('small', device='cpu', compute_type='int8')
prompt = '光、灰玻璃、亮度、透光率、乘法、乘和加、几束光、颜色、光路、互不干扰、一趟、光处理器、创始人、芯片、一分电、数据、数要先变成光、变回电、费电、丢精度、光纤、搬数据、光模块、铜线、交换机、英伟达、它先替电去搬。'
for L in lines:
    if only and L['id'] not in only: continue
    segs, _ = m.transcribe(os.path.join(d, L['id'] + '.wav'), language='zh', initial_prompt=prompt, beam_size=5)
    print(L['id'], '|', L['text'], '→', ''.join(s.text for s in segs).strip())

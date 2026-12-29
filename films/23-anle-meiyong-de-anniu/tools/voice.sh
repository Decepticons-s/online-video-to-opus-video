#!/bin/sh
# 逐句配音（edge-tts 三路并行，断线重试；已配好的跳过）：voice.sh [id…]
F=$(cd "$(dirname "$0")/.." && pwd); export LIB=${LIB:-$F/../../lemo-opuscar} F; T=$F/out/tts; mkdir -p $T
python3 - "$@" <<'P' | xargs -P 3 -I{} sh -c 'id={}; for i in 1 2 3 4 5 6; do cd $LIB; timeout 30 .venv/bin/python core/tts/tts_zh.py $F/out/tts/$id.json $F/out/tts/$id --voice zh-CN-YunxiNeural --rate=+4% >/dev/null 2>&1 && cp $F/out/tts/$id/$id.wav $F/voice/out/ && exit 0; sleep 1; done; echo FAIL $id'
import json,os,sys
F=os.environ['F']
for l in json.load(open(F+'/voice/lines.json')):
    if l.get('engine') or (sys.argv[1:] and l['id'] not in sys.argv[1:]) or (not sys.argv[1:] and os.path.exists(f"{F}/voice/out/{l['id']}.wav")): continue
    json.dump([{k:v for k,v in l.items() if k in('id','text','say','voice','rate','pitch')}],open(f"{F}/out/tts/{l['id']}.json",'w')); print(l['id'])
P

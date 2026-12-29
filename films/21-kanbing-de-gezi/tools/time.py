"""台词排时间：每句 = 上一句结尾 + gap。写 times.json（画面、混音、字幕都读它）"""
import json, os, soundfile as sf
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); t = 0; o = []
for l in json.load(open(H + '/voice/lines.json', encoding='utf-8')):
    i = sf.info(f"{H}/voice/out/{l['id']}.wav"); t += l['gap']; o.append({'id': l['id'], 'who': l.get('who', ''), 'text': l['text'], 'sec': l.get('sec', ''), 't': round(t, 3), 'd': round(i.duration, 3)}); t += i.duration
D = round((t + 6.5) * 24) / 24; json.dump({'dur': D, 'vo': o}, open(H + '/times.json', 'w'), ensure_ascii=False, indent=0); print('片长 %.1f s' % D, {q['sec']: q['t'] for q in o if q['sec']})

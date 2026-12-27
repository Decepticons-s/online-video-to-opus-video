"""(Reused from films/00-guqi-yashan.) Whisper on the finished film: cut each narration line out of the final mix at its events.json time and compare it with the
script (or the line's `asr` text, for homophones Whisper writes differently). Run with the library's Python:
  $LIB/.venv/bin/python tools/final_asr.py <film.mp4>"""
import sys, os, json, subprocess, tempfile, difflib, re
from faster_whisper import WhisperModel
HERE = '/data/workspaces/online-video-to-opus-video/films/06-butisu-neicun'
film = sys.argv[1]
ev = json.load(open(os.path.join(HERE, 'events.json')))['ev']
lines = {l['id']: l for l in json.load(open(os.path.join(HERE, 'voice', 'lines.json'), encoding='utf-8'))}
dur = json.load(open(os.path.join(HERE, 'voice', 'out', 'dur.json')))
norm = lambda s: re.sub(r'[\s，。？！、,.?!·]', '', s)
m = WhisperModel(os.environ.get('WHISPER_MODEL', 'small'), device='cpu', compute_type='int8')
bad = 0
with tempfile.TemporaryDirectory() as td:
    for e in ev:
        if e['type'] != 'vo' or e['id'] not in ('L2','L7','L9','L11','L18'): continue
        lid, t = e['id'], e['t']; wav = os.path.join(td, lid + '.wav')
        end = e['cut'][1] + dur[lid] - e['cut'][0] if 'cut' in e else t + dur[lid]   # a split line ends later
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t - .1:.3f}', '-t', f'{end - t + .4:.3f}', '-i', film, '-ac', '1', '-ar', '16000', wav], check=True)
        # a generic simplified-Chinese prompt (not the script) stops Whisper switching to traditional characters
        heard = ''.join(s.text for s in m.transcribe(wav, language='zh', beam_size=5, initial_prompt='以下是普通话的句子：芯片、内存、电路板、晶圆、英伟达、美光、亿、比特。')[0])
        # the script, or what Whisper heard on the dry take (homophones), whichever is closer
        sim = max(difflib.SequenceMatcher(None, norm(heard), norm(w)).ratio() for w in (lines[lid]['text'], lines[lid].get('asr') or lines[lid]['text']))
        ok = sim >= .85; bad += not ok
        print(f"{'OK  ' if ok else 'DIFF'} {lid:4s} {sim:.2f} | {lines[lid]['text']} → {heard}")
print('mismatches:', bad)
sys.exit(1 if bad else 0)

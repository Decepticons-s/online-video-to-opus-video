"""免费本地配音（Qwen3-TTS VoiceDesign，Apache-2.0）：python qwen_voice.py jobs.json 输出目录
jobs.json：[{"id","text","instruct","seed"}]，instruct 用文字描述音色和演法。环境在 ~/.local/share/qwen-tts（venv + model）。"""
import sys, json, time, os, numpy as np, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
J = json.load(open(sys.argv[1])); O = sys.argv[2]; os.makedirs(O, exist_ok=True); torch.set_num_threads(int(os.environ.get('THREADS', 6))); t = time.time()
m = Qwen3TTSModel.from_pretrained(os.path.expanduser('~/.local/share/qwen-tts/model'), device_map='cpu', dtype=torch.bfloat16); print('loaded %.0fs' % (time.time()-t), flush=True)
for j in J:
    t = time.time(); torch.manual_seed(j.get('seed', 1)); w, sr = m.generate_voice_design(text=j['text'], language='English', instruct=j['instruct'], max_new_tokens=j.get('max', 110)); x = np.asarray(w[0], float); k = np.where(np.abs(x) > .01*max(1e-6, np.abs(x).max()/.5))[0]
    x = x[max(0, k[0]-int(.03*sr)):k[-1]+int(.1*sr)]; sf.write(f"{O}/{j['id']}.wav", x, sr); print(j['id'], '%.2fs audio, took %.0fs' % (len(x)/sr, time.time()-t), flush=True)

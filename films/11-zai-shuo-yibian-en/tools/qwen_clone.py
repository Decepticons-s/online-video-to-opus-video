"""用一条录好的台词克隆同一个嗓子念新台词：python qwen_clone.py 参考.wav 参考文字 新台词 输出前缀 seed…"""
import sys, os, time, numpy as np, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
ref, rt, text, out, *seeds = sys.argv[1:]; torch.set_num_threads(6)
m = Qwen3TTSModel.from_pretrained(os.path.expanduser('~/.local/share/qwen-tts/base'), device_map='cpu', dtype=torch.bfloat16); p = m.create_voice_clone_prompt(ref_audio=ref, ref_text=rt)
for s in seeds:
    t = time.time(); torch.manual_seed(int(s)); w, sr = m.generate_voice_clone(text=text, language='English', voice_clone_prompt=p, max_new_tokens=110); x = np.asarray(w[0], float); k = np.where(np.abs(x) > .02*np.abs(x).max())[0]; x = x[max(0, k[0]-int(.03*sr)):k[-1]+int(.1*sr)]; sf.write(f'{out}{s}.wav', x, sr); print(s, '%.2fs took %.0fs' % (len(x)/sr, time.time()-t), flush=True)

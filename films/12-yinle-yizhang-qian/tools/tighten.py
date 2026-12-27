"""收紧一句台词里的停顿：python tighten.py in.wav out.wav 最长停顿秒。打印每个字组的起止时间（对动作用）。"""
import sys, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); M = float(sys.argv[3]); h = sr//100; e = np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0, len(x)-h, h)]); on = e > .045*e.max(); runs = []; i = 0
while i < len(on):
    j = i
    while j < len(on) and on[j] == on[i]: j += 1
    runs.append([on[i], i, j]); i = j
out = np.zeros(0); marks = []; f = sr//200; ramp = np.linspace(0, 1, f)
for k, (o, a, b) in enumerate(runs):
    s = x[a*h:b*h].copy()
    if not o and 0 < k < len(runs)-1 and (b-a)/100 > M: c = int(M*sr/2); s = np.concatenate([s[:c], s[-c:]]); 
    if o and (b-a) > 6: marks.append((round(len(out)/sr, 2), round((len(out)+len(s))/sr, 2)))
    if len(out) > f and len(s) > f: out[-f:] = out[-f:]*(1-ramp)+s[:f]*ramp; s = s[f:]
    out = np.concatenate([out, s])
sf.write(sys.argv[2], out, sr); print('%.2f → %.2f s' % (len(x)/sr, len(out)/sr), marks)

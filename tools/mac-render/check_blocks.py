"""找局部黑块（GPU 算出 NaN 的痕迹）：python check_blocks.py 视频.mp4 [同片参考.mp4]
坏块是直边的纯黑矩形：找一条连续 ≥12 格（1 格 = 画宽/135）的水平或垂直直边，一侧全黑、另一侧明显有画面。
给了参考片（时间轴相同）就逐帧比：参考有画面而本片全黑的实心区域才算；最可靠，不给参考时暗场镜头会误报。有坏块退出码 1。"""
import sys, subprocess, numpy as np
from scipy.ndimage import uniform_filter
W, H = 135, 240
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout, np.uint8).reshape(-1, H, W).astype(float)
A = load(sys.argv[1]); R = load(sys.argv[2]) if len(sys.argv) > 2 else None; bad = []
def run(m):   # longest consecutive True run along axis 1
    best = np.zeros(len(m), int); c = best.copy()
    for x in range(m.shape[1]): c = (c + 1) * m[:, x]; best = np.maximum(best, c)
    return int(best.max())
for i, a in enumerate(A):
    if R is not None:
        if i < len(R) and (uniform_filter(((a < 4) & (R[i] > 14)).astype(float), 7) > .999).any(): bad.append(i)   # 实心 ≥7×7 格
        continue
    k = uniform_filter((a < 2.5).astype(float), 3) > .99
    for m, b in ((k, a), (k.T, a.T)):
        for s in (1, -1):
            j = np.roll(m, 2*s, 0) & (b > 14); j[:4] = j[-4:] = False   # dark cell two rows away, lit cell here
            if run(j) >= 12: bad.append(i); break
        else: continue
        break
print(f'{sys.argv[1].split("/")[-1]}: {len(A)} 帧，{len(bad)} 帧有黑块', bad[:12]); sys.exit(bool(bad))

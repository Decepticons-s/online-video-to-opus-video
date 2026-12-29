"""AI-16 声音：铜管小马戏团，大号打正拍，单簧管吹旋律。数数的地方音乐全停，只剩蹄子声"""
from foley import *; import foley
dv = lambda i, k: T(i, V[i]['d'] * k)
def stall(a, b): amb(wind(b - a, 520), a, b, .008); birds(a, b, .7, .014)
def yard(a, b): amb(wind(b - a, 420), a, b, .014); amb(bp(nz(b - a), 250, 900) * (.6 + .4 * np.sin(2 * np.pi * .4 * tt(b - a))), a, b, .006)
def snort(t, g=.12): d = .5; fx(bp(nz(d), 200, 1100) * np.sin(np.pi * tt(d) / d) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 24 * tt(d)))), t, g, .4)
def tail(a, b): [fx(lp(nz(.09), 900) * np.hanning(int(.09 * SR)), t, .12) for t in np.arange(a, b, .22)]
stall(0, T('A6', -.3)); yard(T('A6', -.25), T('B1', -.7)); yard(T('B1', -.5), T('D1', -.6)); hum(T('D1', -.5), T('E3', -.12), .02); yard(T('E3', -.12), T('F1', -.6)); stall(T('F1', -.5), DUR)
# ---- A
[fx(tick(i), .2 + i * .11, .1, -.6 + i * .05) for i in range(14)]; fx(bark(), T('A2', .85), .4); fx(bark(.8), dv('U1', .5), .4, -.3); [fx(wood(180) + 0, dv('A3', .3) + i * .34, .3, -.6 + .3 * i) for i in range(5)]; [fx(slosh(.25), dv('A3', .3) + i * .34 + .03, .2, -.6 + .3 * i) for i in range(5)]; [fx(ting(1319 * 2 ** (i * 2 / 12)), dv('A3', .3) + i * .34 + .08, .07, -.6 + .3 * i) for i in range(5)]; walk(T('A4', -.1), E_('A4', .2), 5, g=.1, pan=(-.6, .3)); [fx(coin(1600 + 100 * i), T('A4', .5 + i * .4), .06, .3) for i in range(3)]; fx(pop(420), T('A5', 1.4), .1); snort(T('A6', .2)); title(E_('A6', .1), 5)
# ---- B 蹄声
H0, HD = dv('B3', .5), .62; knock_ = lambda t, n_, dt, g=.55, p=.2: [fx(hoof(), t + (i + .55) * dt, g * rng.uniform(.9, 1.05), p) for i in range(n_)]
snort(T('B1', 1.2)); scrib(T('B2', -.1), T('B2', .5), .1); fx(wood(300), T('B2', .6), .2, -.5); knock_(H0, 5, HD, .75); fx(ting(1568), H0 + 5 * HD + .15, .16)
for k in (.02, .24, .46, .72): fx(pop(560 + 300 * k), dv('B4', k), .1); knock_(dv('B4', k) + .1, 3, .3, .22)
clap(T('B5', .1), T('B6', -.3), .05); [fx(paper(.2, 1600), dv('B6', k), .2, p) for k, p in ((.18, -.6), (.5, 0), (.76, .5))]; [fx(pop(520 + 90 * i), dv('B6', k), .1, -.5 + .5 * i) for i, k in enumerate((.36, .55, .78))]; fx(stamp(), dv('B7', .55), .55)
# ---- C
scrib(T('C1', .5), T('C1', 1.6), .07); fx(pop(400), dv('C2', .5), .1); knock_(T('C3'), 12, .3, .3); [fx(tick(i), T('C3', .15 + i * .025), .05) for i in range(31)]; fx(modes([(147, .7, .5), (139, .6, .5)], 1.), dv('C3', .62), .16); knock_(T('C4', .2), 6, .4, .35); [fx(blip(500 + 22 * i, .04), dv('C4', .66) + i * .03, .04) for i in range(29)]; fx(ting(2093), dv('C4', .66) + .9, .12); fx(paper(.25, 900), T('C5', .6), .3, .2); knock_(dv('C5', .7), 9, .28, .3); snort(T('C5', .9), .1)
fx(whoosh(1.2, 200, 600, .7), T('C6', -.2), .1)
# signature: 1 2 3 4 5, and the head lifts
[fx(hoof(), T('C7') + i * V['C7']['d'] * .13, .5, .3) for i in range(5)]; fx(ting(1760), dv('C7', .56), .16); fx(paper(.25, 2200), dv('C7', .56), .2); [fx(paper(.2, 2400), t + .5, .08) for t in np.arange(T('C8'), E_('C8'), 1.3)]; snort(dv('C9', .55), .1)
# ---- D
fx(blip(988, .12), T('D2', .1), .06); fx(ting(2093), dv('D2', .85), .14); fx(blip(330, .3), T('D3', .9), .14); fx(whoosh(.9, 250, 900, .6), dv('D4', .4), .12); [fx(blip(1175, .08), dv('D4', .55) + i * .16, .06) for i in range(2)]; fx(pop(500), dv('D5', .4), .1); fx(wood(320), dv('D6', .5), .3); q = tt(.6); fx(fade(np.sin(2 * np.pi * np.cumsum(300 + 900 * q) / SR), .02, .1), dv('D6', .6), .07); fx(blip(392, .3), dv('D6', .8), .12); fx(wood(340), T('D7', .1), .16); fx(stamp(), T('D8', .1), .5); fx(stamp(), dv('D8', .52), .6)
keys(T('E1', -.2), E_('E1'), 8, .08); [fx(paper(.2, 2200), dv('E2', .42) + i * .45, .3, (-.4, .4)[i]) for i in range(2)]; knock_(T('E3', .4), 2, .35, .3)
# ---- F
fx(wood(190), T('F1', .9), .12); [fx(tick(i), T('F2', .9 + i * .1), .1, .1) for i in range(5)]; fx(lp(nz(.12), 700) * ex(.12, .03), dv('F2', .52), .4)
for i in range(4): fx(modes([(150 + (30 if i == 3 else 8 * i), 1, .09), (320 + (60 if i == 3 else 0), .5, .05)], .25), dv('F3', .42 + i * .18), .7, -.4 + .28 * i); fx(modes([(150 + (30 if i == 3 else 8 * i), 1, .09), (320, .5, .05)], .25), dv('F3', .42 + i * .18) + .13, .5, -.4 + .28 * i)
a = dv('F5', .6); fx(bark(1.2), a, .7); fx(bark(1.), a + .35, .6); tail(T('F5'), a); tail(T('U2', .2), E_('U2')); fx(slosh(.3), T('F6', .1), .16); tail(dv('F7', .55), E_('F7', .3)); tail(T('F8'), E_('F8')); fx(wood(180), E_('F8', .1), .4, .4); fx(slosh(.3), E_('F8', .14), .24, .4); fx(bark(.8), E_('F8', 1.1), .4)
# ================= 曲子：降 B 大调，2/4 式的"嘣-恰"
TN = [(0, 'F4', .5), (.5, 'A#4', .5), (1, 'D5', 1), (2, 'C5', .5), (2.5, 'A#4', .5), (3, 'G4', 1), (4, 'F4', .5), (4.5, 'A#4', .5), (5, 'D5', .5), (5.5, 'F5', .5), (6, 'D#5', 1.5), (7.5, 'D5', .5), (8, 'C5', .5), (8.5, 'A4', .5), (9, 'C5', 1), (10, 'D#5', .5), (10.5, 'D5', .5), (11, 'C5', 1), (12, 'D5', .5), (12.5, 'C5', .5), (13, 'A#4', .5), (13.5, 'G4', .5), (14, 'A#4', 1.5)]
s = Song(TN, 16, [('A#2', 'D4', 'F4'), ('A#2', 'D4', 'F4'), ('F2', 'C4', 'D#4'), ('A#2', 'D4', 'F4')]); TU, TB = 'tuba_stac', 'trombone_stac'
def band(a, b, bt, lead=CL, v=.4, tr=0, off=0): s.comp(a, b, bt, tr=tr, bass=TU, pl=TB, v=v); s.tune(a, b, lead, bt, tr=tr, v=v * .9, pan=-.2, off=off)
band(.1, T('A5', -.2), .36); s.tune(T('A3'), T('A5', -.2), 'piccolo', .36, v=.2, reg=12); [n(T('A5', i * .55), CB, p, .4, .4) for i, p in enumerate(('A#2', 'D3', 'F3', 'E3', 'D#3', 'D3', 'C3'))]; [n(E_('A6', .1 + i * .1), 'timpani', 'A#2', .4, .4) for i in range(5)]; stab(E_('A6', .6), ('A#2', 'F3', 'D4')); pad(T('A6', -.2), E_('A6'), ('A#2', 'F3', 'D4'), .2, 'horn')
band(T('B1', -.3), T('B3', .6), .42, 'horn', .38); band(T('B4', -.1), T('C1', -.6), .38, CL, .4); s.tune(T('B5'), T('C1', -.6), 'trumpet', .38, v=.22, off=0); chord(H0 + 5 * HD + .15, ('A#3', 'D4', 'F4', 'A#4'), TB, .5, .4)
[n(T('C1', -.2 + i * .52), 'bassoon', p, .5, .34) for i, p in enumerate(('A#2', 'C3', 'D3', 'C3', 'A#2', 'A2', 'G2', 'A2'))]; s.tune(T('C2'), T('C3', -.2), 'bassoon', .44, v=.34, reg=-12, tr=-3); s.comp(T('C2'), T('C3', -.2), .44, tr=-3, v=.32); pad(T('C3', -.1), T('C5'), ('G2', 'D3', 'A#3'), .2); s.tune(T('C4', .1), T('C5'), CL, .42, v=.3); pad(T('C5', .1), T('C7', -.3), ('C#3', 'G3'), .2); [n(t, CB, 'C#3', .4, .3) for t in np.arange(T('C6', -.2), T('C7', -.4), .8)]
pad(dv('C7', .56), E_('C8', .3), ('A#2', 'F3', 'D4', 'A4'), .22); s.tune(T('C8'), T('D1', -.7), CL, .66, v=.32); s.comp(T('C9', -.2), T('D1', -.6), .66, v=.24, pl=VB)
arp(T('D1', -.3), T('D3', .8), ('G3', 'A#3', 'D4', 'F4'), .24, .22); pad(T('D3', .8), T('D4'), ('G2', 'C#3', 'A#3'), .22); arp(T('D4'), T('D8', -.4), ('G3', 'A#3', 'D4', 'C4', 'D#4', 'A#3'), .22, .2, MB); [n(t, CB, p, .6, .32) for t, p in zip(np.arange(T('D4'), T('D8', -.5), 1.32), ('G2', 'G2', 'C3', 'D3') * 6)]; stab(dv('D8', .52), ('D3', 'G#3', 'C4'), .34)
s.comp(T('E1', -.3), T('E3', .3), .42, v=.34, pl=UK); s.tune(T('E1', -.3), T('E3', .3), 'bassoon', .42, v=.34, reg=-12); band(T('F1', -.3), T('F2', .4), .4, CL, .36); [n(T('F2', .9 + i * .5), CB, p, .4, .36) for i, p in enumerate(('A#2', 'A2', 'G#2', 'G2', 'F2'))]
[n(T('F4', i * .4), 'bassoon', p, .4, .34) for i, p in enumerate(('F3', 'G3', 'A3', 'A#3', 'C4', 'D4'))]; band(T('F6', -.2), E_('F8', .2), .42, CL, .34); a = E_('F8', .4); band(a, DUR - 1.9, .34, 'trumpet', .4); s.tune(a, DUR - 1.9, 'piccolo', .34, v=.24, reg=12); s.tune(a, DUR - 1.9, 'xylophone', .34, v=.24); [n(DUR - 1.8, i, p, .5, .44) for i, p in ((TU, 'A#2'), (TB, 'D4'), (TB, 'F4'), ('trumpet_stac', 'A#4'), ('timpani', 'A#2'))]
finish()

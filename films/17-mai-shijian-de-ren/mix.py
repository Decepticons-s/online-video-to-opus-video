"""AI-17 声音：整集踩着秒针走，♩=60 的倍数。三口钟三个拍子，最后一起敲十二点"""
from foley import *; import foley
dv = lambda i, k: T(i, V[i]['d'] * k)
def ticks(a, b, st_=1., g=.1, p=0., f=0): [fx(tick(i + f), t, g, p) for i, t in enumerate(np.arange(a, b, st_))]
def street(a, b): amb(wind(b - a, 520), a, b, .008); birds(a, b, .7, .014)
def fog(a, b): amb(wind(b - a, 380), a, b, .016); [fx(bell(330, 3.), t, .012, rng.uniform(-.7, .7)) for t in np.arange(a + 1, b - 1, 5.3)]
BELL = lambda t, f, g, p=0.: fx(bell(f, 5.), t, g, p); rap = lambda t, g=.4: knock(t, 3, g, .3)
street(0, T('B1', -.7)); fog(T('B1', -.5), T('B5', -.2)); room(T('B5', -.15), T('C1', -.5), .012); fog(T('C1', -.45), T('C2', -.15)); room(T('C2', -.15), T('C4', -.2), .012); fog(T('C4', -.2), T('D1', -.6)); hum(T('D1', -.5), T('E2', -.25), .02); fog(T('E2', -.25), T('F1', -.6)); street(T('F1', -.5), DUR)
# ---- A：三口钟，拍子不一样
for p, st_, f in ((-.7, .97, 0), (0, .83, 1), (.7, 1.11, 0)): ticks(.1 + st_ * .3, T('N1', -.2), st_, .16, p, f)
ticks(T('N1'), E_('N1'), .83, .1); ticks(T('B0'), E_('B0'), .97, .1); fx(ting(1568), T('N1', .1), .12); fx(ting(1319), T('B0', .1), .12); fx(pop(420), T('U1', .5), .12); fx(blip(1319, .1), dv('A2', .5), .1); fx(blip(1760, .12), dv('A2', .5) + .1, .08); fx(pop(700), T('A2', .1), .1); ticks(T('U2'), T('A3', .8), 1, .08); title(E_('A3', .15), 5)
# ---- B
walk(T('B1', -.5), E_('B1', .4), 3.8, g=.12, pan=(-.6, .3)); walk(T('B2', -.2), T('B2', 3.1), 3.8, g=.1, pan=(-.6, -.1)); fx(creak(.5, 80), T('B2', 3), .06, .2); ticks(T('B2'), T('B4', -.2), 1, .12, -.4); fx(modes([(2400, .6, .03), (3600, .3, .02)], .12), T('B3', .6), .24); ratch(T('B3', 1.0), 8, 13, .1); fx(ting(2093), dv('B3', .66), .1); walk(T('B4', -.1), T('B4', 2.5), 3.8, g=.12, pan=(-.6, 0)); rap(T('B4', 2.65)); fx(creak(.4, 90), dv('B4', .8), .08, .3)
a, b = dv('B5', .2), dv('B5', .96); [fx(ting(1047 * 2 ** ((0, 2, 4, 7, 9)[i % 5] / 12 + (i // 5) % 3 / 1.)), a + (b - a) * (i + .9) / 40, .035, -.6 + .3 * (i % 5)) for i in range(40)]; ticks(T('B5', -.1), a, .31, .07, -.4); ticks(T('B5'), a, .43, .07, .4); ticks(b, T('B6', -.1), .5, .1)
ticks(T('B6'), E_('B6', .4), 1, .1); [fx(modes([(2400, .6, .03), (3600, .3, .02)], .12), t, .2, p) for t, p in ((T('B6', .2), -.6), (dv('B6', .56), 0), (dv('B6', .84), .6))]
# ---- C：电报
morse = lambda a, s_, g=.05: [fx(sine(880, .12 if c == '-' else .05) * np.hanning(int(round((.12 if c == '-' else .05) * SR))), a + i * .15, g, .5) for i, c in enumerate(s_) if c != ' ']
morse(T('C1', .6), '-.-. .-.. ... -.- .. -- .', .05); walk(T('C1', -.4), E_('C1', .3), 3.4, g=.1, pan=(-.4, .3)); ticks(T('C2'), E_('C2'), 1, .08); fx(stamp(), dv('C2', .8), .25); fx(paper(.4, 1400), T('C3', -.12), .35); [fx(creak(.2, 120), dv('C4', .5) + i * .22, .04, .4) for i in range(5)]; walk(dv('C4', .5), E_('C4', .5), 9, g=.1, pan=(.8, .2)); walk(T('C5', -.1), E_('C5', .1), 3., g=.11, pan=(-.3, .3)); fx(bp(nz(.9), 700, 2600) * np.hanning(int(.9 * SR)), dv('C5', .22), .07, -.4); fx(ring_(.8), dv('C5', .46), .07, .4)
a, b = T('C6', -.2), T('C7', -.25); q = tt(b - a); fx(fade(np.sin(2 * np.pi * np.cumsum(330 + 130 * np.sin(2 * np.pi * .23 * q - 1.5)) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(330 + 130 * np.sin(2 * np.pi * .23 * q - 1.5)) / SR), .6, .8), a, .022, -.3); [fx(lp(nz(.9), 120) * ex(.9, .3), a + .8 + i * 1.7, .4, .5 * (-1) ** i) for i in range(int((b - a) / 1.7))]; walk(a, dv('C6', .8), 2.4, g=.11); walk(T('C7', -.2), E_('C7', .5), 3, g=.1); walk(T('C7', -.1), E_('C7', .5), 3.1, g=.08); [fx(tick(i), t, .06) for i, t in enumerate(np.linspace(dv('C7', .4), dv('C7', .85), 34))]; BELL(E_('C7', .15), 262, .1)
# ---- D
for a, b in ((T('D2', -.1), E_('D3', .3)), (T('D6'), E_('D6'))): [fx(blip((988, 1319)[i % 2], .04), t, .035, (-.5, .5)[i % 2]) for i, t in enumerate(np.arange(a, b, .25))]
q = tt(2.); fx(fade(np.sin(2 * np.pi * 523 * q) + .5 * np.sin(2 * np.pi * 784 * q), .3, 1.2), dv('D3', .45), .05); keys(T('D4', -.1), dv('D4', .6), 8, .09); fx(ting(1568), dv('D4', .78), .12); keys(T('D5', -.1), E_('D5'), 9, .09); fx(stamp(), dv('D6', .6), .45); fx(modes([(98, .8, .6), (104, .6, .6)], 1.4), T('D7', .3), .1); [fx(coin(1700 + 200 * i), dv('D8', .5) + i * .14, .12) for i in range(3)]
ticks(T('E1', -.4), T('E2', -.3), 1, .12); [fx(tick(i), T('E2', -.25 + i * .42), .16, -.6 + .15 * i) for i in range(12)]; walk(T('E2', -.2), E_('E2', .4), 3.4, g=.1)
# ---- F
walk(T('F1', -.4), E_('F1'), 3.8, g=.12, pan=(-.5, .2)); rap(E_('F1', .05), .3)
for i in ('F2', 'F3'): ticks(T(i, -.1), dv(i, .45), .5, .12); [fx(tick(j), t, .12) for j, t in enumerate(np.linspace(dv(i, .45), dv(i, .95), 12))]; fx(wood(300), dv(i, .97), .25)
fx(dish(1900), T('F4', .15), .16, -.2); fx(pop(420), T('F5', .5), .08); fx(modes([(1800, .6, .02), (420, .5, .03)], .1), dv('F6', .72), .4, .3); [fx(tick(j), t, .13) for j, t in enumerate(np.linspace(dv('F6', .8), E_('F6', .4), 22))]
# 十二点：秒针越走越响，停一拍，三口钟一起
z = E_('F7', .05); [fx(tick(i), T('F7') - 5 + i, .09 + .02 * i) for i in range(6)]
for i in range(8):
    t = z + i * 1.5
    if t < DUR - .4: [BELL(t + d, f, g * (1 if i < 4 else .55), p) for f, g, p, d in ((196, .11, -.6, 0), (247, .1, 0, .012), (294, .09, .6, .02), (98, .05, 0, 0))]
[fx(whoosh(.5, 500, 1600, .4) * 1, z + .1 + i * .03, .06, rng.uniform(-.8, .8)) for i in range(5)]; clap(z + .8, z + 3.6, .03)
# ================= 曲子：C 大调，每拍都落在秒上（♩=120 / 60）
TN = [(0, 'E5', 1), (1, 'C5', 1), (2, 'D5', 1), (3, 'G4', 1), (4, 'G4', 1), (5, 'D5', 1), (6, 'E5', 1), (7, 'C5', 1), (8, 'A4', .5), (8.5, 'B4', .5), (9, 'C5', 1), (10, 'E5', 1), (11, 'D5', 1), (12, 'F5', .5), (12.5, 'E5', .5), (13, 'D5', 1), (14, 'C5', 2)]
s = Song(TN, 16, [('C3', 'G3', 'E4'), ('G2', 'G3', 'D4'), ('A2', 'A3', 'E4'), ('F2', 'A3', 'C4')]); tk = [(0, 'b', 1), (.5, 'c', .35), (1, 'c', .55), (1.5, 'c', .35), (2, '5', .8), (2.5, 'c', .35), (3, 'c', .55), (3.5, 'c', .35)]; HC, BB = 'hand_chimes', 'tubular_bells'
bt = .5; s.comp(.1, T('A3', -.2), bt, v=.36, pat=tk); s.tune(.1 + 4 * bt, T('A3', -.2), GL, bt, v=.3); s.tune(T('N1'), T('A3', -.2), MB, bt, v=.34, pan=-.2); pad(T('A3', -.1), E_('A3'), ('A2', 'E3', 'C4'), .2); stab(E_('A3', .7), ('C3', 'G3', 'E4')); [n(E_('A3', .15 + i * .1), 'timpani', 'C3', .4, .4) for i in range(5)]
s.comp(T('B1', -.4), T('B4', -.2), bt, v=.32, pl=PN); s.tune(T('B1', -.4) + 4 * bt, T('B4', -.2), CL, bt, v=.32, pan=-.2, reg=-12); s.tune(T('B2'), T('B4', -.2), GL, 1., v=.18); s.comp(T('B4', -.1), T('B6', -.3), bt, v=.36, pat=tk); s.tune(T('B4', -.1), T('B6', -.3), CL, bt, v=.34); s.tune(T('B5'), T('B6', -.3), 'violins', bt, v=.22)
pad(T('B6', -.2), T('C1', -.6), ('F2', 'C3', 'A3'), .18); s.tune(T('B6', -.1), T('C1', -.6), PN, .75, v=.3); s.comp(T('B6', -.1), T('C1', -.6), .75, v=.24, pl=VB)
s.comp(T('C1', -.3), T('C4', -.3), bt, tr=-3, v=.34, pl=UK, pat=tk); s.tune(T('C1', -.3), T('C4', -.3), 'bassoon', bt, tr=-15, v=.36); s.comp(T('C4', -.1), T('C6', -.3), bt, v=.36, pl=PN); s.tune(T('C4', -.1), T('C6', -.3), CL, bt, v=.34); s.tune(T('C4', 1), T('C6', -.3), 'violins', bt, v=.22, off=0); pad(T('C6', -.2), T('C7', -.3), ('A2', 'E3', 'C4'), .2); s.tune(T('C6'), T('C7', -.3), CL, 1., v=.26, reg=-12); s.comp(T('C7', -.2), T('D1', -.6), .5, v=.3, pl=PN); s.tune(T('C7', -.2), T('D1', -.6), 'violins', .5, v=.28); s.tune(T('C7', -.2), T('D1', -.6), GL, .5, v=.18)
arp(T('D1', -.3), T('D4', -.2), ('C4', 'G4', 'E4', 'G4', 'B3', 'G4', 'D4', 'G4'), .25, .22); pad(T('D2'), T('D4', -.2), ('C3', 'G3', 'E4'), .16); s.comp(T('D4', -.1), T('D6', -.2), bt, v=.32, pat=tk); s.tune(T('D4', -.1), T('D6', -.2), MB, bt, v=.34); pad(T('D6'), T('D8', -.1), ('A2', 'E3', 'C4'), .22); [n(T('D6', .2) + i, PN, p, 1., .28) for i, p in enumerate(('E4', 'D4', 'C4', 'B3', 'A3', 'G3', 'A3', 'E3', 'A3'))]; s.comp(T('D8'), T('E1', -.6), bt, v=.34); s.tune(T('D8'), T('E1', -.6), CL, bt, v=.32, reg=-12)
pad(T('E1', -.3), T('F1', -.6), ('F2', 'C3', 'A3', 'E4'), .2); s.tune(T('E2', -.2), T('F1', -.6), PN, 1., v=.32)
s.comp(T('F1', -.3), T('F6', .3), bt, v=.36, pat=tk); s.tune(T('F1', -.3), T('F6', .3), GL, bt, v=.26); s.tune(T('F1', -.3), T('F6', .3), MB, bt, v=.36, pan=-.2)
[n(z + i * 1.5, BB, p, 1.4, .3) for i, p in enumerate(('C4', 'G3', 'E4', 'D4', 'G3', 'D4', 'E4', 'C4')) if z + i * 1.5 < DUR - .6]; a = z + 1.5; s.comp(a, DUR - 2, .375, v=.36, pl=PN); [s.tune(a, DUR - 2, i, .375, v=v, off=0, reg=g) for i, v, g in (('violins', .32, 0), (GL, .26, 0), (CL, .28, -12))]; pad(z, DUR - .6, ('C3', 'G3', 'E4'), .24); [n(DUR - 1.9, i, p, 1.7, .36) for i, p in ((PN, 'C3'), (PN, 'G3'), (GL, 'C6'), ('violins', 'E5'))]
finish()

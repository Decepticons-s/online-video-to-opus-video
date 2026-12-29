"""AI-21 声音：G 大调啄米曲。木头声当鸽子的嘴，啄对了响一颗米；背题那段，曲子卡在同两小节里转"""
from foley import *; import foley
dv = lambda i, k: T(i, V[i]['d'] * k)
def street(a, b, g=.012): amb(wind(b - a, 420), a, b, g * .7); birds(a, b, .8, .014)
def end_(t, ps): [n(t, i, p, 1.6, .34) for i, p in zip((PN, PN, "violins", GL, "flute"), ps)]
coo = lambda t, g=.1, f=430, p=-.2: fx(fade(sine(f, .5) * (1 + .5 * sine(27, .5)) * np.hanning(int(.5 * SR)) + .3 * lp(nz(.5), 700) * np.hanning(int(.5 * SR)), .02, .1), t, g, p)
peck = lambda t, g=.3, p=0: fx(wood(520), t, g, p)
def grain(t, g=.16): [fx(modes([(2900, .6, .01), (1700, .4, .012)], .07), t + d, g * k, .2) for d, k in ((0, 1), (.13, .5), (.22, .28), (.29, .15))]
def flap(t, k=9): [fx(bp(nz(.09), 300, 1900) * np.hanning(int(.09 * SR)), t + i * .085, .3 * (1 - i / (k + 3)), -i / k * .7) for i in range(k)]
room(0, T('C1', -.4), .012); hum(T('C1', -.3), T('C2', -.15), .018); room(T('C2', -.12), T('D1', -.4), .012); hum(T('D1', -.3), T('E1', -.45), .018); street(T('E1', -.35), DUR)
coo(.1); peck(1.9); grain(2.05); coo(T('A2', -.05), .12, 390); title(E_('A2', .1), 5)
walk(T('B1', -.4), T('B1', .5), 3, g=.1, pan=(-.7, -.4)); [fx(tick(i), t, .1, .3) for i, t in enumerate(np.arange(T('B1'), E_('B1'), .83))]; [(peck(dv('B2', k), .34, p), fx(ting(1568), dv('B2', k) + .06, .07, p)) for k, p in ((.2, -.4), (.72, .4))]; peck(dv('B3', .25), .4); grain(dv('B3', .55) + .45, .24); fx(blip(196, .2), dv('B4', .5), .09); [fx(blip(330 * 2 ** (i / 15), .05), t, .06, -.4 + i * .05) for i, t in enumerate(np.linspace(T('B5'), dv('B5', .7), 15))]; fx(ting(2093), dv('B5', .73), .1); peck(dv('B6', .25), .34, .4); peck(dv('B6', .75), .34, -.4); [peck(dv('B7', .2 + i * .1), .3, -.6 + i * .4) for i in range(4)]; coo(E_('B7', -.4), .07)
fx(pop(560), T('C1', .1), .1); fx(whoosh(.3, 400, 1000, .5), T('C2', .4), .1); [peck(t, .2, rng.uniform(-.2, .2)) for t in np.arange(T('C3'), dv('C3', .5), .14)]; coo(T('C4', .2), .12, 360); fx(blip(262, .25), T('C4', .3), .08); [fx(tick(i), dv('C5', .05) + i * .1, .1, -.5 + i % 3 * .5) for i in range(12)]; fx(stamp(), dv('C5', .62), .55)
fx(ting(1319), T('D1', .2), .06); scrib(dv('D2', .1), dv('D2', .4), .07); scrib(dv('D2', .52), dv('D2', .7), .07); fx(blip(196, .35), dv('D2', .75), .1); keys(T('D3'), dv('D3', .4), 7, .06)
fx(bp(nz(.5), 2500, 7000) * ex(.5, .16), dv('E1', .5), .2); [peck(t, .13, rng.uniform(-.6, .1)) for t in np.sort(rng.uniform(dv('E1', .58), E_('E1'), 10))]; coo(T('E2', .1), .12, 400); coo(dv('E2', .6), .1, 350); [peck(t, .12, rng.uniform(-.6, .1)) for t in np.arange(T('E3'), dv('E3', .65), .15)]; flap(dv('E3', .72)); flap(dv('E3', .72) + .15, 11); fx(blip(196, .3), E_('E3', .6), .07)
TN = [(0, 'D5', .5), (.5, 'D5', .5), (1, 'B4', 1), (2, 'G4', .5), (2.5, 'A4', .5), (3, 'B4', 1), (4, 'C5', .5), (4.5, 'C5', .5), (5, 'A4', 1), (6, 'F#4', 1), (7, 'D4', 1), (8, 'E4', .5), (8.5, 'G4', .5), (9, 'C5', 1), (10, 'B4', .5), (10.5, 'A4', .5), (11, 'G4', 1), (12, 'A4', .5), (12.5, 'B4', .5), (13, 'A4', .5), (13.5, 'F#4', .5), (14, 'G4', 2)]
s = Song(TN, 16, [('G2', 'G3', 'B3'), ('G2', 'G3', 'B3'), ('D3', 'F#3', 'C4'), ('D3', 'F#3', 'C4'), ('C3', 'G3', 'E4'), ('G2', 'G3', 'B3'), ('D3', 'F#3', 'C4'), ('G2', 'G3', 'B3')])
bt = .4; s.comp(.1, E_('A2'), bt, pl=UK, v=.36); s.tune(.1, E_('A2'), CL, bt, v=.34, pan=-.2); stab(E_('A2', .5), ('G2', 'D3', 'B3'))
bt = .38; s.comp(T('B1', -.3), T('B4', -.1), bt, pl=PN, v=.34); s.tune(T('B1', -.3), T('B4', -.1), MB, bt, v=.36); arp(T('B4'), T('B5'), ('G3', 'D4'), .4, .2, MB); s.comp(T('B5'), T('C1', -.4), .34, pl=UK, v=.36); [s.tune(T('B5'), T('C1', -.4), i, .34, v=v) for i, v in ((MB, .34), ('flute', .24))]
[n(T('C1') + i * .4, 'bassoon_stac', p, .3, .34) for i, p in enumerate(('G3', 'F3', 'E3', 'D3'))]
lo = [q for q in TN if q[0] < 2]; k = Song(lo, 2, [('E2', 'G3', 'B3')]); k.comp(T('C2', -.1), T('D1', -.5), .4, pl=PN, v=.3); k.tune(T('C3', -.1), T('D1', -.5), MB, .4, tr=-3, v=.34); pad(T('C4'), T('D1', -.5), ('E3', 'B3'), .16)
bt = .42; s.comp(T('D1', -.2), T('E1', -.5), bt, pl=VB, v=.3); s.tune(T('D1', -.2), T('E1', -.5), CL, bt, v=.3, reg=-12); s.comp(T('E1', -.3), dv('E3', .7), bt, pl=UK, v=.35); s.tune(T('E1', -.3), dv('E3', .7), CL, bt, v=.32, pan=-.2); a = dv('E3', .72) + .7; s.comp(a, DUR - 1.9, .34, pl=PN, v=.38); [s.tune(a, DUR - 1.9, i, .34, v=v) for i, v in ((MB, .34), ('flute', .26))]; end_(DUR - 1.8, ('G2', 'D4', 'B4', 'G5', 'D5')); finish()

import os
Z,E=os.environ['Z'],os.environ['E']
h=open(Z+'/heat.js').read()
def r(s,a,b):
    assert a in s,a; return s.replace(a,b)
h=r(h,"const w = s.length * sz * (/[a-z]/.test(s) ? .3 : .55) + 22;","const w = textW(s, sz) / 2 + 14;"); h=r(h,"rect, text, arrow,","rect, text, textW, arrow,")
h=r(h,"if (on) for (let k = 0; k < 3; k++) wave(2600","if (on || (o.hot ?? 0) > .5) for (let k = 0; k < 3; k++) wave(2600")
h=r(h,"plate(low > 0 || (o.up ?? 0) > 0 ? '45–55°C' : '45–55°C',","plate('45–55°C',")
h=r(h,"lab(L.tin, 1650, 2366","lab(L.tin, 1672, 2366"); h=r(h,"lab(L.tout, 2850, 2366","lab(L.tout, 2828, 2366")
for D in (Z,E):
    open(D+'/heat.js','w').write(h)
    f=open(D+'/film.js').read()
    f=r(f,"[58, [2250, 2352, .91]], [61, [2250, 2320, .93]], [68, [2250, 2324, .95]]","[59, [2250, 2350, .9]], [68, [2250, 2346, .88]]")
    f=r(f,"[82, [2270, 3564, .91]], [87, [2140, 3440, 1.25]]","[85, [2270, 3562, .9]], [88, [2140, 3440, 1.2]]")
    open(D+'/film.js','w').write(f)
    s=open(D+'/music/score.py').read(); pre=s[s.index('import sys, os, json'):s.index('# per-instrument balance')].replace('S.seed(61)','S.seed(71)'); gain=s[s.index('# per-instrument balance'):s.index("FL = [")]; nf=s[s.index('def n(b, inst'):s.index('def quick')]; post=s[s.index('mix = S.render(EV'):]
    gain=gain.replace("'tubular_bells': 1.1}","'tubular_bells': 1.1, 'harp': 1.0, 'flute': .5}")
    body='''"""不冰的水 · original score, written to the film's beat grid (story.json: 96 BPM, 3/4, everything in beats).
B minor turning to D major: a barcarolle, because the subject is water. The idea is the film's staircase: every phrase falls, and on every
landing of a ball of heat the tune comes to rest one step lower (F sharp on the water, D outdoors). When the steps are complete the falling
figure runs in canon through the whole band. Then the water is chilled: the bass drops out of reach, the falling line gets stuck on its last
note and repeats it, piling up into a cluster, while a bassoon hauls single notes upward. The step comes back and the pile runs off downhill.
Instruments: VCSL harp, marimba, vibraphone, glockenspiel, tubular bells; VSCO 2 CE clarinet, oboe, bassoon, horn, strings, timpani.
    $LIB/.venv/bin/python music/score.py        (writes music/score.wav)"""
'''+pre+gain+nf+'''def rock(a, bars, ch, vel=.15):
    """the barcarolle: bass on one, harp on two and three"""
    for q in range(bars):
        c = ch[q % len(ch)]; b = a + q * 3
        n(b, 'cellos_pizz', c[0], 1.6, vel * 1.35, -.1); n(b + 1, 'harp', c[1], 1.2, vel, .15); n(b + 1.5, 'harp', c[2], 1.2, vel * .8, .2); n(b + 2, 'harp', c[3], 1.4, vel * .9, .25); n(b + 2.5, 'harp', c[2], 1, vel * .7, .2)
Bm, G, D, A, Em, Fs = ('B2', 'F#3', 'B3', 'D4'), ('G2', 'D3', 'B3', 'D4'), ('D3', 'A3', 'D4', 'F#4'), ('A2', 'E3', 'C#4', 'E4'), ('E2', 'B3', 'E4', 'G4'), ('F#2', 'A#3', 'C#4', 'E4')
def fall(a, ps, step, inst, vel, pan=0, hold=1.5):
    for i, p in enumerate(ps): n(a + i * step, inst, p, step * 1.1 if i < len(ps) - 1 else hold, vel * (1 - .02 * i), pan)

# 1. hook: the needle climbs (a rising scale), the water rocks
for i, p in enumerate(('F#4', 'A4', 'B4', 'D5', 'F#5')): n(.3 + i * .3, 'marimba', p, .5, .2 + .03 * i, -.2)
rock(0, 5, [Bm, G, Bm, Em, Fs], .14); n(3, 'clarinet', 'B3', 6, .08, .2); fall(9, ('D5', 'C#5', 'B4', 'F#4'), .75, 'vibraphone', .2, .1, 3)
# 2. the question: the fall is turned upward and stops open
for i, p in enumerate(('F#4', 'B4', 'C#5', 'D5', 'E5', 'A#5')): n(15.75 + i * .5, 'marimba', p, .6 if i < 5 else 2, .28, -.1)
n(15.75, 'cellos', 'F#3', 4.5, .08, -.2); n(18.5, 'bassoon', 'F#2', 2, .16, .1)
# 3. the load: a machine pulse; the kettles come to the boil (tremolo rising through the strings)
for b in np.arange(21, 35, .5): n(float(b), 'violas_pizz', ['B3', 'D4', 'B3', 'F#4', 'B3', 'D4'][int(b * 2) % 6], .4, .13 + .05 * (b % 3 == 0), -.2)
for q in range(5): n(21 + q * 3, 'cellos_pizz', ['B2', 'B2', 'G2', 'E2', 'F#2'][q], 1.5, .22)
for i, p in enumerate(('B3', 'D4', 'F#4', 'A4', 'C#5')): n(30 + i * .7, 'violins', p, 5.2 - i * .7, .05 + .01 * i, .3 - .1 * i)
# 4. air: one thin flute-like clarinet note over nothing; water: the dots fill up the whole harp
n(36, 'clarinet', 'F#5', 5.5, .07, -.3); n(38, 'glockenspiel', 'F#6', 2, .12, -.3); rock(36, 2, [Em, Em], .08)
for q in range(20): n(43 + q * .25, 'harp', ['G2', 'D3', 'G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5'][q % 10], 1.2, .12 + .004 * q, -.3 + .03 * q)
n(43, 'cellos', 'G2', 6.5, .08, -.2); n(45, 'violas', 'D4', 4.5, .06, .2); n(48, 'timpani', 'G2', 1.5, .2); n(48, 'tubular_bells', 'D5', 2, .2, .2)
# 5. the plate: the barcarolle in full, D major shows its face
rock(51, 6, [D, A, Bm, G, D, A], .15); n(51, 'violas', 'F#3', 6, .05, .2); n(57, 'violas', 'D4', 5.5, .05, .2); n(63, 'cellos', 'A3', 5, .06, -.2)
fall(56.5, ('A5', 'F#5', 'E5', 'D5'), .5, 'vibraphone', .2, .2, 2); fall(64.5, ('B5', 'A5', 'F#5', 'E5'), .5, 'vibraphone', .18, .2, 2)
# 6. the steps: every ball falls F sharp → D (landing on the beat with the picture)
rock(69, 6, [D, G, D, A, Bm, G], .13)
for i, b in enumerate(range(72, 84)): n(b + 2, 'marimba', 'F#5', .8, .18, 0); n(b + 4, 'marimba', 'D5', 1, .16, .3)
for b, p, d in ((75, 'D3', 6), (81, 'G2', 5.5)): n(b, 'cellos', p, d, .06, -.2)
# 7. signature: the fall runs in canon through the whole band; the strong beat at 90
LINE = ('D6', 'C#6', 'B5', 'A5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'F#4', 'E4', 'D4')
for v, (inst, dly, tr, vel, pan) in enumerate((('glockenspiel', 0, 0, .16, .3), ('vibraphone', .5, 0, .22, .1), ('marimba', 1, 0, .24, -.1), ('harp', 1.5, -12, .24, -.3))):
    for r in range(3):
        for i, p in enumerate(LINE):
            b = 87 + dly + r * 3 + i * .25
            if b < 96: n(b, inst, S.midi(p) + tr, .8, vel * (1 - .15 * (r == 2)) * (1.15 if i % 4 == 0 else .9), pan)
for p, i, vl in (('D2', 'cellos', .13), ('A2', 'cellos', .12), ('F#3', 'violas', .12), ('D4', 'clarinet', .12), ('A4', 'violins', .12), ('F#4', 'horn', .13), ('D5', 'violins', .11)): n(90, i, p, 6, vl, .1)
for p, i in (('G2', 'cellos'), ('D3', 'violas'), ('B3', 'clarinet')): n(87, i, p, 2.9, .09)
n(90, 'timpani', 'D3', 3, .4); n(90, 'contrabass_pizz', 'D2', 1, .4); n(90, 'tubular_bells', 'D5', 4, .3, -.2); n(90.02, 'tubular_bells', 'A4', 4, .2, .3)
for q in range(2): n(93 + q * 3 * .5, 'cellos_pizz', ('A2', 'D3')[q], 1, .2)
# 8. silence; 9. the pit: the fall sticks on its last note and piles up
for i, b in enumerate(np.arange(100.5, 102.6, .5)): n(float(b), 'marimba', ['D5', 'B4', 'F#4', 'D4', 'A#3'][i], .6, .22, -.1)
n(102.5, 'contrabass_pizz', 'E1', 1.5, .4); n(102.5, 'timpani', 'E2', 2, .2)
for i, b in enumerate(np.arange(104.5, 124, 1)): n(float(b), 'violas_pizz', 'E3', .5, .16 + .004 * i, .05)
for i, (p, inst) in enumerate((('E3', 'cellos'), ('F3', 'violas'), ('G3', 'clarinet'), ('A#3', 'violins'), ('B3', 'violins'))): n(105 + i * 3, inst, p, 124 - 105 - i * 3 - .2, .05, -.3 + .15 * i)
for b in np.arange(109, 122, 2):
    for i, p in enumerate(('E2', 'G2', 'A#2')): n(float(b) + i * .45, 'bassoon', p, .4, .12 + .02 * i, .3)
# 10. the step rises; the pile runs off downhill
for i, p in enumerate(('E3', 'G3', 'A3', 'C#4', 'E4', 'G4', 'A4', 'C#5')): n(124 + i * .25, 'harp', p, 1, .2 + .01 * i, -.2)
n(124, 'cellos', 'A2', 2, .1); n(126, 'timpani', 'D3', 1.5, .25); n(126, 'tubular_bells', 'D5', 2, .2)
fall(126.5, LINE, .25, 'marimba', .18, .2, 1); rock(126, 3, [D, G, Em], .14); n(130, 'oboe', 'F5', 3.5, .06, .2); n(130, 'violas', 'A#3', 3.5, .05)
# 11. channels in the chip: small, quick, inward
for b in np.arange(136, 143.5, .25): n(float(b), 'glockenspiel' if int(b * 4) % 8 == 0 else 'marimba', ['F#5', 'A5', 'B5', 'A5', 'E5', 'A5', 'D5', 'A5'][int(b * 4) % 8], .3, .1, .2 * (-1) ** int(b * 4))
n(135, 'cellos', 'G2', 4.5, .08, -.2); n(139.5, 'cellos', 'A2', 4, .08, -.2); n(135, 'violas', 'B3', 4.5, .05, .2); n(139.5, 'violas', 'C#4', 4, .05, .2)
# 12. silence; 13. the answer: the barcarolle returns, and comes to rest on the seal
rock(147, 2, [G, A], .15); n(147, 'cellos', 'G2', 3, .08, -.2); n(150, 'cellos', 'A2', 3, .08, -.2); n(147, 'violas', 'D4', 3, .05, .2); n(150, 'violas', 'C#4', 3, .05, .2)
for p, i, vl in (('D3', 'cellos', .12), ('F#3', 'violas', .11), ('A3', 'clarinet', .11), ('D4', 'horn', .12), ('F#4', 'violins', .11)): n(153, i, p, 4, vl)
n(153, 'timpani', 'D3', 2, .28); n(153, 'tubular_bells', 'D5', 3, .26); n(153, 'contrabass_pizz', 'D2', 1, .4); fall(153.5, LINE[:9], .5, 'vibraphone', .16, .2, 2)
# 14. coda: the last ball rolls down and stops
E0 = SEC['end'][0]
b, st = E0, .25
for i, p in enumerate(('A5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'F#4', 'E4', 'D4')): n(b, 'harp', p, 2.5, .2 - .008 * i, .2 - .05 * i); b += st; st *= 1.28
n(E0, 'cellos', 'D3', 8, .07, -.1); n(E0, 'violas', 'A3', 8, .05, .1); n(E0 + 2, 'clarinet', 'F#4', 5.5, .06, .2)

'''
    open(D+'/music/score.py','w').write(body+post)
    m=open(D+'/mix.py').read()
    m=r(m,"G = {'pen'",'''# ——— AI-07: water and heat ———
def ball(v=1.0, k=0):
    """a small round thing landing: a soft wooden-glass drop, one pitch per step"""
    d = .5; q = tt(d); f0 = 587.33 * 2 ** (k / 12)
    x = sum(a * np.sin(2 * np.pi * f0 * m_ * q) * ex(d, tau) for m_, a, tau in [(1, 1, .11), (2.76, .3, .04), (5.4, .12, .018)]) + hp(nz(d), 3000) * ex(d, .003) * .25
    return norm(x) * .5 * v
def kettle(d, v=1.0):
    """many kettles coming to the boil: hiss, then rolling bubbles"""
    q = tt(d); k = np.minimum(1, q / (d * .7)); b = np.abs(lp(rng.standard_normal(len(q)), 24)); b = b / (b.max() + 1e-9)
    x = bp(nz(d), 1800, 6000) * .35 * k + lp(nz(d), 700) * (.3 + 1.6 * b) * k ** 2
    return norm(x * np.minimum(1, (d - q) / .5)) * .35 * v
G = {'pen\'''')
    m=r(m,"    elif ty == 'heat'","    elif ty == 'ball': add(FX, ball(v, e.get('k', 0)), t, .42, pan)\n    elif ty == 'kettle': add(FX, kettle(d, v), t, .6)\n    elif ty == 'heat'")
    m=m.replace('packets on a wire, a wide road, a bin filling, silicon floors, heat)','water, kettles, balls of heat on the steps, a chiller)').replace('# ——— AI-06: the wide road, the tower ———','# ——— from AI-06 ———').replace('# ——— AI-07: the wide road, the tower ———','# ——— from AI-06 ———')
    open(D+'/mix.py','w').write(m)

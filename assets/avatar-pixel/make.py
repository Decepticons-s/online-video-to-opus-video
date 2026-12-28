"""像素数字形象：python make.py → 头像、走路帧、场景、总览图和动图。全部在原生像素上画，再最近邻放大。"""
import os, math
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__))
def h(s): return tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)
INK = h('1a1420'); SK = [h('a8563f'), h('d98a62'), h('f2b48a'), h('ffd3ad')]; HR = [h('6e1220'), h('a81c26'), h('d8352c'), h('f4683c')]
JK = [h('17161f'), h('262633'), h('3d3f52'), h('5d6178')]; TE = [h('a9adc0'), h('d5d8e2'), h('f6f5f2')]; DN = [h('1b2440'), h('2b3a63'), h('41558a')]
RD = [h('6d0f1c'), h('a81824'), h('dc2b30'), h('ff6a55')]; GR = [h('23232d'), h('4b4d5c'), h('8a8e9f'), h('cfd3de')]; SU = [h('1c2340'), h('2a3560'), h('3d4c80'), h('5a6ba5')]; WH = h('ffffff'); BR = h('6b3518'); CY = h('8fd3f0')
def new(w, hh): im = Image.new('RGBA', (w, hh)); return im, ImageDraw.Draw(im)
def outline(im, c=INK):
    w, hh = im.size; s = im.load(); o = im.copy(); d = o.load()
    for y in range(hh):
        for x in range(w):
            if s[x, y][3] == 0 and any(0 <= x+a < w and 0 <= y+b < hh and s[x+a, y+b][3] for a, b in ((1,0),(-1,0),(0,1),(0,-1))): d[x, y] = c
    return o
def rows(d, y, spans, c):
    for i, s in enumerate(spans):
        if s: d.line([s[0], y+i, s[1], y+i], fill=c)
def cap(d, pts, r, ramp):   # capsule limb, 3 tones, light from upper left
    def run(off, rr, c):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(1, int(max(abs(x1-x0), abs(y1-y0)) * 2))
            for i in range(n+1):
                x, y = x0+(x1-x0)*i/n+off, y0+(y1-y0)*i/n+off*.6
                d.ellipse([round(x-rr), round(y-rr), round(x+rr), round(y+rr)], fill=c)
    run(0, r, ramp[0]); run(-.7, r-.8, ramp[1])
    if len(ramp) > 2 and r > 2: run(-1.2, r-2, ramp[2])
# ---------- 64×64 portrait ----------
def portrait(ex='smile', blink=False):
    im, d = new(64, 64)
    d.polygon([(5,63),(7,56),(13,52),(24,48),(40,48),(51,52),(57,56),(59,63)], fill=JK[1]); d.polygon([(7,63),(9,57),(15,53),(22,51),(20,63)], fill=JK[2]); d.line([(10,57),(15,54),(21,52)], fill=JK[3])
    d.polygon([(25,48),(39,48),(42,63),(22,63)], fill=TE[1]); d.rectangle([24,57,36,63], fill=TE[2])
    for a, b in (((13,56),(15,63)), ((51,56),(49,63))): d.line([a, b], fill=RD[2], width=2)
    d.rectangle([26,42,38,51], fill=SK[1]); d.polygon([(26,46),(38,46),(37,50),(32,52),(27,50)], fill=SK[0]); d.polygon([(27,50),(32,53),(37,50),(37,51),(32,54),(27,51)], fill=SK[1])
    d.polygon([(25,46),(19,50),(22,58),(27,53)], fill=JK[0]); d.polygon([(39,46),(45,50),(42,58),(37,53)], fill=JK[0]); d.line([(24,47),(20,50),(23,57)], fill=JK[3]); d.line([(40,47),(44,50),(41,57)], fill=JK[2])
    d.line([(23,58),(23,63)], fill=GR[2]); d.line([(41,58),(41,63)], fill=GR[2])
    for x0, x1, c in ((15,19,SK[2]), (45,49,SK[1])): d.rounded_rectangle([x0,29,x1,37], 2, fill=c); d.line([(x0+x1)//2, 31, (x0+x1)//2, 35], fill=SK[0])
    f = [(18,46)]*15+[(18,46),(18,46),(19,45),(19,45),(20,44),(20,44),(21,43),(22,42),(23,41),(25,39),(27,37)]
    rows(d, 21, f, SK[2]); rows(d, 21, [(b-(3 if i < 16 else 4), b) for i, (a, b) in enumerate(f)], SK[1]); rows(d, 24, [(20,24)]*3, SK[3]); d.line([28,45,36,45], fill=SK[2]); d.rectangle([20,37,23,38], fill=h('f59a7c')); d.rectangle([39,37,42,38], fill=h('e88a6a'))
    # sides, then the swept quiff, lock by lock
    d.rectangle([17,18,19,29], fill=HR[0]); d.rectangle([45,18,47,29], fill=HR[0]); d.line([17,20,17,28], fill=HR[1])
    d.polygon([(16,23),(15,16),(18,10),(25,6),(34,4),(43,6),(48,11),(49,17),(48,23),(45,21),(40,22),(34,20),(28,22),(22,21),(19,24)], fill=HR[1])
    for q in ([(17,20),(17,13),(23,7),(25,11),(20,21)], [(21,20),(23,10),(31,4),(32,9),(26,20)], [(28,20),(30,9),(39,4),(39,9),(33,19)], [(35,19),(37,10),(45,7),(45,12),(40,20)]): d.polygon(q, fill=HR[2])
    for q in ([(18,17),(19,12),(23,8)], [(23,16),(25,10),(30,5)], [(30,15),(32,9),(38,5)], [(37,15),(39,11),(44,8)]): d.line(q, fill=HR[3]); d.line([(x+1, y) for x, y in q[1:]], fill=HR[3])
    for q in ([(22,3),(25,7),(20,8)], [(31,1),(35,5),(28,5)], [(41,2),(43,7),(37,5)], [(49,7),(48,12),(44,8)]): d.polygon(q, fill=HR[2])
    rows(d, 24, [(20,44)], SK[1])
    # brows + eyes
    up = {'grin': -1, 'wow': -2}.get(ex, 0); ser = ex == 'focus'
    for s in (-1, 1):
        X = lambda a, b: (32+s*a, 32+s*b) if s > 0 else (32+s*b, 32+s*a)
        for k, (a, b) in enumerate(((5,12), (4,13), (4,12) if not ser else (3,9))): y = 26+k+up; q = X(a, b); d.line([q[0], y, q[1], y], fill=HR[0] if k != 1 else h('8a1822'))
        if not ser: q = X(12,13); d.line([q[0], 28+up, q[1], 28+up], fill=HR[0])
        shut = blink or (ex == 'wink' and s > 0) 
        if shut: q = X(5,11); d.line([q[0],34,q[1],34], fill=INK); d.point([(X(4,4)[0],35),(X(12,12)[0],35)], fill=INK)
        else:
            q = X(4,12); d.line([q[0],30,q[1],30], fill=INK); q = X(5,11); d.rectangle([q[0],31,q[1],36], fill=WH); d.line([q[0],31,q[1],31], fill=GR[3]); cx = 32+s*8-(0 if s > 0 else 0)
            d.rectangle([cx-2,31,cx+2,36], fill=BR); d.rectangle([cx-1,32,cx+1,35], fill=INK); d.line([cx-1,36,cx+1,36], fill=h('b0692e')); d.rectangle([cx-2,31,cx-1,32], fill=WH); d.point((cx+1,35), fill=h('e0a060')); d.line([q[0]+1,37,q[1]-1,37], fill=SK[0])
            if ser: d.line([q[0],31,q[1],31], fill=INK)
    d.line([33,33,33,38], fill=SK[1]); d.line([31,40,34,40], fill=SK[0]); d.point((34,39), fill=SK[0]); d.line([31,34,31,38], fill=SK[3])
    if ex in ('grin', 'wink', 'wow'): d.polygon([(26,42),(38,42),(36,45),(33,46),(31,46),(28,45)], fill=h('6a1a20')); d.rectangle([27,42,37,43], fill=WH); d.point([(25,41),(39,41)], fill=SK[0]); d.line([30,46,34,46], fill=h('e0705f'))
    elif ex == 'focus': d.line([28,43,36,43], fill=h('8a3b30')); d.line([30,45,34,45], fill=SK[1])
    else: d.line([28,44,35,44], fill=h('8a3b30')); d.line([26,43,28,43], fill=h('8a3b30')); d.line([35,43,37,43], fill=h('8a3b30')); d.point([(25,42),(38,42)], fill=SK[0]); d.line([30,46,34,46], fill=SK[1])
    return outline(im)
# ---------- small heads (18×21), front and side ----------
def headF(d, x, y, blink=False):
    d.rounded_rectangle([x+2,y+5,x+15,y+18], 3, fill=SK[2]); d.rectangle([x+13,y+7,x+15,y+15], fill=SK[1]); d.line([x+5,y+19,x+12,y+19], fill=SK[1]); d.rectangle([x+1,y+10,x+1,y+13], fill=SK[1]); d.rectangle([x+16,y+10,x+16,y+13], fill=SK[0])
    d.polygon([(x+1,y+9),(x+1,y+4),(x+4,y+1),(x+9,y),(x+14,y+1),(x+17,y+4),(x+16,y+9),(x+14,y+6),(x+10,y+7),(x+6,y+6),(x+3,y+7)], fill=HR[1]); d.polygon([(x+3,y+5),(x+5,y+1),(x+9,y-1),(x+13,y),(x+11,y+5),(x+7,y+4)], fill=HR[2]); d.line([(x+5,y+3),(x+8,y)], fill=HR[3]); d.line([(x+9,y+3),(x+12,y)], fill=HR[3])
    for a in (4, 10): d.line([x+a,y+8,x+a+3,y+8], fill=HR[0]); d.rectangle([x+a,y+10,x+a+3,y+12], fill=WH); d.rectangle([x+a+1,y+10,x+a+2,y+12], fill=INK)
    if blink:
        for a in (4, 10): d.rectangle([x+a,y+10,x+a+3,y+12], fill=SK[2]); d.line([x+a,y+12,x+a+3,y+12], fill=INK)
    d.line([x+7,y+16,x+10,y+16], fill=h('8a3b30')); d.point([(x+6,y+15),(x+11,y+15)], fill=h('8a3b30'))
def headS(d, x, y, blink=False):   # facing right
    d.polygon([(x+3,y+6),(x+14,y+5),(x+15,y+11),(x+16,y+13),(x+15,y+14),(x+15,y+17),(x+13,y+19),(x+8,y+19),(x+4,y+15)], fill=SK[2]); d.polygon([(x+4,y+14),(x+8,y+17),(x+13,y+18),(x+12,y+19),(x+8,y+19)], fill=SK[1])
    d.polygon([(x+1,y+14),(x,y+6),(x+3,y+2),(x+9,y),(x+16,y+1),(x+18,y+4),(x+15,y+6),(x+10,y+6),(x+7,y+9),(x+5,y+14)], fill=HR[1]); d.polygon([(x+4,y+5),(x+8,y+1),(x+15,y),(x+18,y+3),(x+13,y+5)], fill=HR[2]); d.line([(x+7,y+3),(x+11,y+1),(x+15,y+1)], fill=HR[3]); d.rectangle([x+1,y+10,x+4,y+14], fill=HR[0]); d.rectangle([x+6,y+10,x+7,y+13], fill=SK[1])
    d.line([x+10,y+8,x+14,y+8], fill=HR[0]); d.rectangle([x+11,y+10,x+14,y+12], fill=WH); d.rectangle([x+13,y+10,x+14,y+12], fill=INK)
    if blink: d.rectangle([x+11,y+10,x+14,y+12], fill=SK[2]); d.line([x+11,y+12,x+14,y+12], fill=INK)
    d.line([x+11,y+16,x+14,y+16], fill=h('8a3b30')); d.point((x+10,y+15), fill=h('8a3b30'))
# ---------- full body 56×84, front ----------
def body(outfit='tee', pose='idle', blink=False, b=0):
    im, d = new(56, 88); x = 28
    suit = outfit == 'suit'
    for s in (-1, 1): cap(d, [(x+s*3,53),(x+s*4,65),(x+s*5,78)], 2.9, SU[:3] if suit else DN); d.rounded_rectangle([x+s*5-4,79,x+s*5+4,84], 2, fill=h('5a2f1c') if suit else WH); d.rectangle([x+s*5-4,79,x+s*5+4,81], fill=h('8a4a2a') if suit else RD[2]); d.line([x+s*5-4,84,x+s*5+4,84], fill=JK[0] if suit else GR[2])
    y = b; sl = SU if suit else JK if outfit == 'jacket' else SK; d.rectangle([x-3,y+22,x+3,y+28], fill=SK[1])
    L = [(x-10,y+31),(x-13,y+42),(x-12,y+53)]; R = [(x+10,y+31),(x+13,y+42),(x+12,y+53)]
    if pose == 'thumb': R = [(x+10,y+31),(x+15,y+42),(x+16,y+33)]
    if pose == 'flex': L = [(x-10,y+30),(x-20,y+31),(x-18,y+20)]; R = [(x+10,y+30),(x+20,y+31),(x+18,y+20)]
    if pose == 'point': R = [(x+10,y+31),(x+17,y+36),(x+23,y+27)]
    for q in (L, R):
        cap(d, q, 2.6, sl[:3]); 
        if outfit == 'tee': cap(d, [q[0], ((q[0][0]*.45+q[1][0]*.55), (q[0][1]*.45+q[1][1]*.55))], 3.1, JK[:3])
        d.ellipse([q[2][0]-2,q[2][1]-2,q[2][0]+2,q[2][1]+3], fill=SK[2])
    if pose == 'thumb': d.rectangle([R[2][0]-1,R[2][1]-6,R[2][0]+1,R[2][1]-1], fill=SK[2]); d.line([R[2][0]-2,R[2][1]+1,R[2][0]+2,R[2][1]+1], fill=SK[0])
    T = [(x-7,y+26),(x+7,y+26),(x+11,y+29),(x+10,y+38),(x+6,y+54),(x-6,y+54),(x-10,y+38),(x-11,y+29)]
    if outfit == 'tee':
        d.polygon(T, fill=JK[1]); d.polygon([(x-6,y+28),(x-9,y+30),(x-8,y+38),(x-5,y+52),(x-2,y+52),(x-1,y+30)], fill=JK[2]); d.line([(x-7,y+37),(x-3,y+38),(x,y+36),(x+3,y+38),(x+7,y+37)], fill=JK[0]); d.line([x,y+31,x,y+50], fill=JK[0])
        for k in (43, 47): d.line([x-3,y+k,x+3,y+k], fill=JK[0])
        d.polygon([(x-4,y+26),(x+4,y+26),(x,y+29)], fill=SK[1])
    else:
        d.polygon(T, fill=JK[1]); d.polygon([(x-7,y+27),(x-10,y+30),(x-9,y+39),(x-6,y+53),(x-4,y+53),(x-5,y+30)], fill=JK[2]); d.polygon([(x-4,y+26),(x+4,y+26),(x+4,y+53),(x-3,y+53)], fill=TE[2]); d.polygon([(x+2,y+28),(x+4,y+28),(x+4,y+53),(x+1,y+53)], fill=TE[1]); d.line([(x-5,y+27),(x-4,y+53)], fill=GR[2]); d.line([(x+5,y+27),(x+4,y+53)], fill=GR[2])
        for s in (-1, 1): d.line([(x+s*7,y+32),(x+s*6,y+43)], fill=RD[2], width=2); d.polygon([(x+s*3,y+24),(x+s*8,y+26),(x+s*5,y+31)], fill=JK[3 if s < 0 else 2])
    if suit:
        d.polygon(T, fill=SU[1]); d.polygon([(x-7,y+27),(x-10,y+30),(x-9,y+39),(x-6,y+53),(x-3,y+53),(x-5,y+30)], fill=SU[2]); d.polygon([(x-4,y+26),(x+4,y+26),(x,y+40)], fill=TE[2]); d.polygon([(x-1,y+27),(x+1,y+27),(x+1,y+36),(x,y+38),(x-1,y+36)], fill=RD[2])
        d.line([(x-5,y+26),(x-1,y+40)], fill=SU[3]); d.line([(x+5,y+26),(x+1,y+40)], fill=SU[0]); d.line([x,y+41,x,y+53], fill=SU[0]); d.point([(x+1,y+44),(x+1,y+48)], fill=h('d8a040')); d.line([x+5,y+34,x+7,y+34], fill=TE[2])
    d.rectangle([x-6,y+53,x+6,y+55], fill=GR[0]); d.rectangle([x-1,y+53,x+1,y+55], fill=GR[3]); headF(d, x-9, y+3, blink); return outline(im)
def walk(k):   # side view, 8 frames
    im, d = new(56, 88); a = k/8*2*math.pi; bob = -round(abs(math.sin(a))*1.4)+1; hx, hy = 28, 52+bob
    def leg(p, r): th = .55*math.sin(p); kn = max(0, math.cos(p))*.95; kx, ky = hx+13*math.sin(th), hy+13*math.cos(th); fx, fy = kx+14*math.sin(th-kn), ky+14*math.cos(th-kn); cap(d, [(hx,hy),(kx,ky),(fx,fy)], 3.7, r); fx, fy = round(fx), round(min(fy, 80)); d.rounded_rectangle([fx-3,fy,fx+6,fy+4], 1, fill=WH); d.line([fx-3,fy,fx+4,fy], fill=RD[2]); d.line([fx-3,fy+4,fx+6,fy+4], fill=GR[2])
    def arm(p, r): th = .6*math.sin(p); sx, sy = 27, 32+bob; ex, ey = sx+10*math.sin(th), sy+10*math.cos(th); wx, wy = ex+10*math.sin(th+.6), ey+10*math.cos(th+.6); cap(d, [(sx,sy),(ex,ey),(wx,wy)], 3.2, r); d.ellipse([round(wx)-2,round(wy)-1,round(wx)+3,round(wy)+3], fill=SK[2])
    arm(a, JK[:2]); leg(a+math.pi, DN[:2]); leg(a, DN); y = bob; d.rectangle([25,y+22,30,y+28], fill=SK[1]); d.polygon([(21,y+27),(33,y+26),(36,y+33),(33,y+54),(23,y+54),(20,y+36)], fill=JK[1]); d.polygon([(22,y+29),(29,y+28),(28,y+52),(24,y+52),(21,y+36)], fill=JK[2]); d.line([(34,y+29),(33,y+53)], fill=TE[2], width=2); d.rectangle([22,y+53,34,y+54], fill=GR[1]); arm(a+math.pi, JK[:3]); d.line([24,y+34,30,y+34], fill=RD[2], width=2); headS(d, 19, y+3); return outline(im)
# ---------- scenes 180×110 ----------
B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def sky(w, hh, cs):
    im = Image.new('RGBA', (w, hh)); p = im.load(); n = len(cs)-1
    for y in range(hh):
        v = y/hh*n; i = min(n-1, int(v))
        for x in range(w): p[x, y] = cs[i+1] if (v-i)*16 > B4[y%4][x%4]+.5 else cs[i]
    return im
def city(d, w, base, c, seed, off=0, win=None):
    x = -(off % 160)-20; i = 0
    while x < w: k = (i*7+seed*5) % 13; bw = 12+k % 7*2; bh = 14+k*3; d.rectangle([x,base-bh,x+bw,base], fill=c); i += 1; [d.point((x+a, base-b), fill=win) for a in range(2, bw-1, 3) for b in range(4, bh-2, 4) if win and (a*b+k+i) % 3 == 0]; x += bw+2
def wheel(d, x, y, r, k, rim=GR): d.ellipse([x-r,y-r,x+r,y+r], fill=INK); d.ellipse([x-r+2,y-r+2,x+r-2,y+r-2], fill=rim[1]); [d.line([x,y,round(x+(r-3)*math.cos(k*.5+i*2*math.pi/5)),round(y+(r-3)*math.sin(k*.5+i*2*math.pi/5))], fill=rim[3]) for i in range(5)]; d.ellipse([x-1,y-1,x+1,y+1], fill=rim[2])
def car(k):
    bg = sky(180, 110, [h('2a1b4a'), h('6b2a63'), h('c8455c'), h('ff9a5a'), h('ffd38a')]); d = ImageDraw.Draw(bg); d.ellipse([112,30,142,60], fill=h('ffe9a8')); city(d, 180, 74, h('4b2352'), 3, k*1, h('ffb765')); city(d, 180, 76, h('2b1838'), 8, k*2, h('ffd38a'))
    d.rectangle([0,74,180,110], fill=h('2c2a3a')); d.rectangle([0,74,180,76], fill=GR[2]); [d.rectangle([x,98,x+16,99], fill=h('ffe9a8')) for x in range(-((k*9) % 36), 180, 36)]
    im, c = new(180, 110); c.polygon([(17,86),(14,78),(15,70),(19,66),(40,63),(60,52),(72,48),(88,48),(104,53),(119,62),(146,65),(160,69),(165,75),(165,87)], fill=RD[1])
    c.polygon([(17,70),(22,67),(42,64),(118,63),(145,66),(158,70),(155,73),(18,73)], fill=RD[2]); c.line([(20,66),(41,64)], fill=RD[3]); c.line([(119,63),(145,66),(157,69)], fill=RD[3]); c.line([(24,76),(150,75)], fill=RD[2]); c.polygon([(15,81),(165,80),(165,88),(18,88)], fill=RD[0]); c.line([42,87,130,87], fill=JK[0], width=2)
    c.polygon([(61,52),(73,48),(88,48),(102,53)], fill=JK[1]); c.line([(66,50),(74,49),(87,49)], fill=JK[3])
    c.polygon([(48,63),(62,54),(74,52),(74,63)], fill=h('35506e')); c.polygon([(77,52),(89,52),(102,56),(112,63),(77,63)], fill=h('35506e')); c.line([(54,61),(64,55)], fill=CY); c.line([(47,63),(113,63)], fill=JK[0])
    c.line([(75,63),(74,84)], fill=RD[0]); c.line([(112,64),(113,78),(110,84)], fill=RD[0]); c.line([79,68,85,68], fill=RD[0]); c.polygon([(107,59),(113,59),(115,62),(108,63)], fill=JK[0]); c.polygon([(117,70),(126,69),(124,73),(118,74)], fill=JK[0]); c.line([119,71,124,71], fill=GR[2])
    c.polygon([(147,68),(159,71),(160,73),(150,72)], fill=WH); c.line([(149,70),(158,72)], fill=CY); c.polygon([(161,71),(165,74),(165,84),(161,83)], fill=JK[0]); [c.line([162,y,165,y], fill=GR[2]) for y in (74,77,80)]; c.polygon([(150,82),(160,82),(160,86),(152,86)], fill=JK[0])
    c.polygon([(15,70),(25,70),(23,73),(15,73)], fill=h('ff4a3a')); c.line([(17,65),(30,63)], fill=JK[0], width=2); c.rectangle([14,83,22,88], fill=JK[0]); c.rectangle([15,86,18,88], fill=GR[3])
    hd, q = new(20, 22); headS(q, 0, 1); im.alpha_composite(hd.crop((0,2,20,13)), (84, 52)); c.polygon([(77,51),(88,48),(104,53),(103,55),(89,51),(77,52)], fill=JK[1]); c.line([(102,55),(112,63)], fill=RD[1], width=2); c.line([(101,62),(104,57)], fill=INK, width=2)
    for x in (43, 138): c.ellipse([x-14,70,x+14,98], fill=JK[0])
    im = outline(im); c = ImageDraw.Draw(im); [wheel(c, x, 85, 12, k, (GR[0], h('2f303c'), h('d8a040'), GR[3])) for x in (43, 138)]; [c.arc([x-8,77,x+8,93], 200, 250, fill=h('3a7ad8'), width=2) for x in (43, 138)]; bg.alpha_composite(im, (0, (k//2) % 2))
    for i in range(4): x = (30-k*13+i*50) % 200-20; d.line([x,30+i*8,x+14,30+i*8], fill=h('ffd9a8'))
    return bg
def bike(k):
    bg = sky(180, 110, [h('123a5a'), h('1f6f8a'), h('58b4b0'), h('c8e6b8')]); d = ImageDraw.Draw(bg)
    for s, c, y, sp in ((1, h('2a6b78'), 58, 1), (5, h('1c4a56'), 68, 2)): d.polygon([(0,110)]+[(x, y-round(10*math.sin((x+k*sp)*2*math.pi/90*s**.3+s)+5*math.sin((x+k*sp)*.13))) for x in range(0, 182, 2)]+[(180,110)], fill=c)
    d.rectangle([0,86,180,110], fill=h('30323f')); d.line([0,86,180,86], fill=GR[2], width=2); [d.rectangle([x,102,x+14,103], fill=WH) for x in range(-((k*9) % 36), 180, 36)]
    im, c = new(180, 110); c.line([(62,84),(84,76)], fill=GR[2], width=4); c.line([(126,84),(114,56)], fill=GR[2], width=3); c.rounded_rectangle([82,66,104,83], 3, fill=GR[1]); [c.line([84,y,100,y], fill=GR[2]) for y in (69,72,75)]; c.line([(98,82),(78,88),(58,84)], fill=GR[3], width=3)
    c.polygon([(56,58),(64,60),(84,64),(82,68),(66,66)], fill=JK[1]); c.polygon([(84,64),(90,54),(108,53),(116,60),(110,70),(94,68)], fill=RD[1]); c.polygon([(87,61),(92,55),(107,54),(112,59)], fill=RD[2]); c.line([(92,56),(106,55)], fill=RD[3]); c.polygon([(112,54),(120,52),(124,60),(116,63)], fill=RD[2]); c.rectangle([121,54,124,59], fill=h('fff4c0')); c.line([(112,54),(107,48)], fill=GR[1], width=2); c.rectangle([54,58,58,60], fill=h('ff4a3a'))
    im = outline(im); c = ImageDraw.Draw(im); [wheel(c, x, 86, 13, k) for x in (62, 126)]
    r, q = new(180, 110); cap(q, [(80,58),(97,64),(88,78)], 4.2, DN); q.rounded_rectangle([85,79,95,83], 1, fill=WH); q.line([85,79,93,79], fill=RD[2]); q.polygon([(74,60),(75,48),(83,33),(92,32),(96,38),(88,60)], fill=JK[1]); q.polygon([(76,57),(78,47),(85,35),(90,35),(84,56)], fill=JK[2]); q.rectangle([87,28,92,34], fill=SK[1]); cap(q, [(89,38),(94,49),(107,48)], 3.3, JK[:3]); q.line([(88,43),(94,41)], fill=RD[2], width=2); q.ellipse([105,45,110,50], fill=JK[0])
    f = k % 2; q.ellipse([80,7,104,31], fill=RD[1]); q.ellipse([81,8,100,25], fill=RD[2]); q.line([(85,11),(91,8),(96,8)], fill=RD[3], width=2); q.polygon([(83,18),(90,17),(88,21),(82,22)], fill=WH)
    q.polygon([(92,14),(105,14),(105,23),(93,23)], fill=JK[0]); q.polygon([(94,15),(104,15),(104,22),(95,22)], fill=SK[2]); q.polygon([(94,15),(101,15),(98,17),(95,18)], fill=HR[2]); q.line([99,17,103,17], fill=HR[0]); q.rectangle([100,19,103,21], fill=WH); q.rectangle([102,19,103,21], fill=INK)
    q.polygon([(91,24),(107,23),(107,27),(101,31),(90,31)], fill=RD[1]); q.line([98,27,105,27], fill=JK[0]); q.polygon([(88,13),(93,6),(106,5),(105,8),(95,12)], fill=h('4d7fa6')); q.line([(94,8),(104,7)], fill=CY); q.ellipse([88,12,91,15], fill=GR[2])
    im.alpha_composite(outline(r)); bg.alpha_composite(im, (0, (k//2) % 2))
    for i in range(4): x = (30-k*15+i*50) % 200-20; d.line([x,30+i*14,x+12,30+i*14], fill=WH)
    return bg
def piano(k):
    bg = sky(180, 110, [h('1a1638'), h('2d2458'), h('3f3070')]); d = ImageDraw.Draw(bg); d.rectangle([14,10,58,58], fill=h('0f1733')); [d.point(((i*17) % 42+15, (i*29) % 40+12), fill=WH if (i+k//2) % 5 else h('5a6aa0')) for i in range(16)]; d.ellipse([40,15,50,25], fill=h('fff1c0')); d.rectangle([14,10,58,58], outline=h('7a5a8a')); d.line([36,10,36,58], fill=h('7a5a8a')); d.line([14,34,58,34], fill=h('7a5a8a')); d.rectangle([0,90,180,110], fill=h('54294a')); [d.line([0,y,180,y], fill=h('40203c')) for y in (95,102)]
    im, c = new(180, 110); c.polygon([(98,58),(112,50),(168,50),(170,68),(98,68)], fill=JK[0]); c.polygon([(114,50),(166,50),(162,20),(148,14),(132,22)], fill=JK[1]); c.polygon([(118,48),(132,24),(147,17),(150,20),(136,46)], fill=JK[2]); c.line([(152,50),(142,30)], fill=h('d8a040')); c.rectangle([98,62,170,69], fill=JK[1]); c.line([99,62,170,62], fill=JK[3]); c.rectangle([90,60,103,63], fill=WH); [c.line([x,60,x,61], fill=INK) for x in (92,95,98,101)]; c.rectangle([90,64,103,67], fill=JK[1])
    for x in (104, 162): c.polygon([(x,69),(x+5,69),(x+3,92),(x+1,92)], fill=JK[1]); c.rectangle([x+1,92,x+3,94], fill=h('d8a040'))
    c.line([(122,69),(122,90)], fill=h('d8a040')); c.rectangle([48,72,76,76], fill=RD[1]); c.line([48,72,76,72], fill=RD[3]); [c.rectangle([x,77,x+2,94], fill=JK[1]) for x in (51,71)]; im = outline(im)
    r, q = new(180, 110); sway = round(math.sin(k*math.pi/4)); y1 = (0,-3,0,-1)[k//2 % 4]; y2 = (-2,0,-3,0)[k//2 % 4]
    cap(q, [(76,41),(83,51),(97,57+y2)], 3, [SK[0],SK[1]]); cap(q, [(64,68),(83,70),(86,90)], 4.4, DN); q.rounded_rectangle([83,90,95,94], 1, fill=WH); q.line([83,90,92,90], fill=RD[2]); s = sway; q.polygon([(58,70),(59,52),(63+s,36),(73+s,34),(80+s,40),(76,56),(71,70)], fill=JK[1]); q.polygon([(60,67),(62,51),(66+s,38),(72+s,38),(70,56),(67,67)], fill=JK[2]); q.rectangle([69+s,29,74+s,36], fill=SK[1])
    cap(q, [(71+s,41),(77,54),(94,57+y1)], 3.4, SK[:3]); cap(q, [(71+s,41),(74+s,47)], 4, JK[:3]); q.ellipse([93,55+y1,98,59+y1], fill=SK[2]); headS(q, 62+s, 9, k in (6,)); im.alpha_composite(outline(r)); bg.alpha_composite(im); d = ImageDraw.Draw(bg)
    for i in range(3): t = (k+i*5) % 16; x, y = 112+i*13+round(3*math.sin(t*.8)), 44-t*2; c = (h('ffd86a'), h('8fd3f0'), h('ff8a7a'))[i]; d.ellipse([x,y,x+3,y+2], fill=c); d.line([x+3,y-6,x+3,y+1], fill=c); d.line([x+3,y-6,x+5,y-4], fill=c)
    return bg
def code(k):   # late night, three screens
    bg = sky(180, 110, [h('0d1024'), h('151a38'), h('1f2750')]); d = ImageDraw.Draw(bg); d.rectangle([0,96,180,110], fill=h('1a1730')); d.rectangle([8,12,40,44], fill=h('0a0f26')); [d.rectangle([9+i*8,43-(12,20,9,16)[i],15+i*8,43], fill=h('1a2348')) for i in range(4)]; [d.point((11+(i*7) % 28, 30+(i*5) % 12), fill=h('ffd38a')) for i in range(9) if (i+k//4) % 4]; d.rectangle([8,12,40,44], outline=h('3a3f6a')); d.line([24,12,24,44], fill=h('3a3f6a'))
    G = [h('7ee081'), h('8fd3f0'), h('ff8a7a'), h('ffd86a'), h('b79cf0')]; im, c = new(180, 110)
    for x, y, w, hh, m in ((96,34,42,30,0), (141,36,32,28,1), (108,6,48,24,2)):
        c.rounded_rectangle([x,y,x+w,y+hh], 1, fill=JK[2]); c.rectangle([x+2,y+2,x+w-2,y+hh-2], fill=h('0c1830'))
        if m == 0:
            for i in range(6): n = i+k//3; a = (0,2,4,4,2,0,2,4)[n % 8]; l = 6+(n*7) % 11; c.line([x+4+a*2,y+4+i*4,x+4+a*2+l,y+4+i*4], fill=G[n % 5]); c.line([x+6+a*2+l,y+4+i*4,x+8+a*2+l+(n*5) % 7,y+4+i*4], fill=G[(n+2) % 5])
            if k//2 % 2: c.rectangle([x+30,y+23,x+31,y+25], fill=WH)
        elif m == 1: [c.line([x+4,y+4+i*3,x+4+(i*5+k//4*3) % 20+3,y+4+i*3], fill=G[0]) for i in range(7)]
        else:
            q = [(x+4+i*4, y+17-round(i*.8+3*math.sin((i+k/2)*1.1))) for i in range(11)]; c.line(q, fill=G[3]); [c.line([a,y+20,a,b+3], fill=h('24406a')) for a, b in q if b+3 < y+20]
    c.rectangle([115,65,119,72], fill=GR[1]); c.rectangle([155,65,159,72], fill=GR[1]); c.rectangle([84,72,178,76], fill=h('7a4a3a')); c.line([84,72,178,72], fill=h('a86a4c')); [c.rectangle([x,77,x+3,97], fill=h('4a2c2c')) for x in (90,170)]; c.rectangle([90,69,107,71], fill=GR[2]); [c.point((x,70), fill=G[(x+k) % 5]) for x in range(91, 107, 2)]; c.rectangle([165,66,170,71], fill=RD[2]); c.line([(171,67),(172,69),(171,70)], fill=RD[1])
    c.polygon([(44,46),(50,44),(55,72),(49,74)], fill=JK[1]); c.rectangle([48,73,78,77], fill=JK[2]); c.rectangle([61,78,64,90], fill=GR[1]); c.line([51,92,75,92], fill=GR[1], width=2); [c.ellipse([x-2,93,x+2,97], fill=JK[0]) for x in (52,63,74)]; im = outline(im)
    r, q = new(180, 110); y1, y2 = ((0,-2),(-2,0),(0,-1),(-1,0))[k//2 % 4]; cap(q, [(74,42),(82,56),(97,66+y2)], 2.7, [SK[0],SK[1]]); cap(q, [(62,70),(82,72),(84,90)], 4, DN); q.rounded_rectangle([81,90,93,95], 1, fill=WH); q.line([81,90,90,90], fill=RD[2])
    q.polygon([(56,72),(57,54),(62,37),(72,35),(78,41),(74,58),(69,72)], fill=JK[1]); q.polygon([(58,69),(60,53),(65,39),(71,39),(68,58),(65,69)], fill=JK[2]); q.rectangle([68,30,73,37], fill=SK[1]); cap(q, [(69,42),(76,57),(94,66+y1)], 3, SK[:3]); cap(q, [(69,42),(72,49)], 3.6, JK[:3]); q.ellipse([93,64+y1,98,68+y1], fill=SK[2]); headS(q, 61, 10, k == 9)
    q.arc([63,8,77,26], 190, 330, fill=GR[2], width=2); q.ellipse([65,19,70,26], fill=RD[2]); q.ellipse([66,20,68,24], fill=RD[3])
    m = outline(r); px = m.load(); [px.__setitem__((x, y), CY) for y in range(110) for x in range(1, 178) if px[x, y] == INK and px[x+1, y][3] == 0 and x > 70 and y < 72]; im.alpha_composite(m); bg.alpha_composite(im); d = ImageDraw.Draw(bg); s = k//3 % 3; [d.point((167+(i+s) % 2, 63-i*2), fill=GR[3]) for i in range(3)]; return bg
def pitch(k):   # suit, whiteboard, growth plan
    bg = Image.new('RGBA', (180, 110), h('e0a878')); d = ImageDraw.Draw(bg); [d.line([x,0,x,92], fill=h('d89a6a')) for x in range(6, 180, 12)]; d.rectangle([0,92,180,110], fill=h('7a4a4a')); d.rectangle([0,90,180,92], fill=h('a8604c')); [d.line([0,y,180,y], fill=h('6a3c40')) for y in (99,)]
    im, c = new(180, 110); c.rectangle([66,8,172,72], fill=GR[2]); c.rectangle([68,10,170,70], fill=TE[2]); c.rectangle([90,72,150,74], fill=GR[1]); [c.rectangle([x,71,x+6,72], fill=q) for x, q in ((98,RD[2]),(108,h('3a7ad8')),(118,h('3aa060')))]
    B = h('3a7ad8'); n = min(6, k//2+1); c.line([(76,17),(76,54),(124,54)], fill=INK)
    for i in range(n): t = 5+i*i+i*2-(i > 4)*4; t = min(t, 34); c.rectangle([80+i*7,54-t,84+i*7,53], fill=B if i < 5 else RD[2]); c.line([80+i*7,54-t,84+i*7,54-t], fill=CY if i < 5 else RD[3])
    if k >= 10: c.line([(79,44),(92,38),(104,28),(117,14)], fill=RD[2], width=2); c.polygon([(119,11),(113,13),(119,18)], fill=RD[2])
    for i, (x, y) in enumerate(((132,15),(152,15),(142,34))): c.rectangle([x,y,x+13,y+10], fill=(h('ffd86a'), h('8fe0b0'), h('ff9a8a'))[i]); c.line([x+2,y+3,x+10,y+3], fill=INK); c.line([x+2,y+6,x+7,y+6], fill=INK)
    c.line([(139,26),(146,33)], fill=INK); c.line([(158,26),(152,33)], fill=INK); c.line([(148,45),(148,51)], fill=INK); c.polygon([(145,50),(151,50),(148,54)], fill=INK); c.ellipse([142,56,154,68], fill=h('f0b83a')); c.arc([142,56,154,68], 0, 360, fill=h('b07a1c')); c.line([148,59,148,65], fill=h('8a5a10'), width=2); [c.line([76,y,76+l,y], fill=GR[2]) for y, l in ((60,40),(64,28))]; bg.alpha_composite(outline(im))
    m = body('suit', 'point', k in (7,), (k//4) % 2); bg.alpha_composite(m, (22, 14)); d = ImageDraw.Draw(bg); d.line([(73,40+(k//4) % 2),(80+0*k,33)], fill=JK[0]); 
    for i, x in enumerate((104,130,156)): y = 97+(1 if (k//3+i) % 3 == 0 else 0); q, e = new(24, 24); e.ellipse([5,1,17,14], fill=(h('3a2a2a'), h('5a3a22'), h('2a2438'))[i]); e.rounded_rectangle([1,14,21,24], 4, fill=(h('3a6a7a'), h('7a4a7a'), h('4a6a4a'))[i]); bg.alpha_composite(outline(q), (x-11, y-10))
    return bg
if __name__ == '__main__':
    up = lambda im, n: im.resize((im.width*n, im.height*n), 0); EX = ['smile', 'grin', 'wink', 'focus', 'wow']
    for n in ('portrait', 'body', 'walk', 'scenes'): os.makedirs(f'{H}/{n}', exist_ok=True)
    for e in EX: portrait(e).save(f'{H}/portrait/{e}.png')
    portrait('smile', True).save(f'{H}/portrait/blink.png'); BO = [('tee','idle'), ('jacket','idle'), ('jacket','thumb'), ('tee','flex'), ('suit','idle'), ('suit','point')]
    for o, p in BO: body(o, p).save(f'{H}/body/{o}-{p}.png')
    for k in range(8): walk(k).save(f'{H}/walk/{k}.png')
    SC = {'car': car, 'bike': bike, 'piano': piano, 'code': code, 'pitch': pitch}
    for n, f in SC.items(): fr = [up(f(k), 4).convert('RGB') for k in range(16)]; f(0).save(f'{H}/scenes/{n}.png'); fr[0].save(f'{H}/scenes/{n}.gif', save_all=True, append_images=fr[1:], duration=90, loop=0)
    # overview at native 384×330 → ×4
    S = Image.new('RGBA', (384, 596), h('1f2138')); D = ImageDraw.Draw(S)
    def panel(x, y, w, hh, c='2c3054'): D.rectangle([x-1,y-1,x+w,y+hh], fill=h('6a72a8')); D.rectangle([x,y,x+w-1,y+hh-1], fill=h(c))
    panel(8, 8, 128, 128, '35507a'); S.alpha_composite(up(portrait('smile'), 2), (8, 8))
    for i, e in enumerate(EX[1:]): x, y = 144+(i % 2)*70, 8+(i//2)*66; panel(x, y, 64, 62, '4a3a6a' if i % 2 else '2f5a6a'); S.alpha_composite(portrait(e).crop((0,0,64,62)), (x, y))
    panel(286, 8, 90, 128); S.alpha_composite(body('tee', 'flex'), (303, 34))
    panel(8, 144, 368, 98); [S.alpha_composite(im, (8+i*61, 149)) for i, im in enumerate([body('tee'), body('jacket'), body('jacket', 'thumb'), body('tee', 'thumb'), body('suit'), body('suit', 'point')])]
    for i, f in enumerate([car, piano, bike]): x, y = (8, 250) if i == 0 else (196, 250) if i == 1 else (8, 366); panel(x, y, 180, 106); S.alpha_composite(f(2).crop((0, 4, 180, 110)), (x, y))
    panel(196, 366, 180, 106, '35507a'); [S.alpha_composite(walk(k), (196+k//2*43, 374)) for k in (0, 2, 4, 6)]
    for f, x in ((code, 8), (pitch, 196)): panel(x, 482, 180, 106); S.alpha_composite(f(14).crop((0, 4, 180, 110)), (x, 482))
    up(S, 4).convert('RGB').save(f'{H}/preview.png')

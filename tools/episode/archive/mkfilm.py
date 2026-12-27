import os
Z,E=os.environ['Z'],os.environ['E']
old=open(os.environ['R']+'/films/06-butisu-neicun/film.js').read()
cams='''const CAMS = [
  [0, trk([[0, [760, 1690, 1.45]], [7.5, [760, 1690, 1.38]], [10, [850, 1720, .88]], [15, [852, 1722, .89]]])],              // 1 the dial; pull out: the pipe runs to a chip
  [15, trk([[15, [830, 1230, .8]], [21, [832, 1236, .81]]])],                                                                // 2 the question
  [21, trk([[21, [700, 2880, 1.0]], [29, [704, 2884, 1.0]], [31.5, [880, 2900, .92]], [35.25, [880, 2904, .93]]])],           // 3 one rack, sixty kettles
  [35.25, trk([[35.25, [700, 3960, 1.0]], [41.5, [704, 3964, 1.0]], [44, [880, 3990, .92]], [50.5, [880, 3994, .94]]])],      // 4 a liter of air, a liter of water
  [50.5, trk([[50.5, [2250, 2350, .9]], [58, [2250, 2352, .91]], [61, [2250, 2320, .93]], [68, [2250, 2324, .95]]])],         // 5 the cold plate
  [68, trk([[68, [2270, 3560, .9]], [82, [2270, 3564, .91]], [87, [2140, 3440, 1.25]], [90.5, [2400, 3650, 1.35]], [93.5, [2560, 3780, 1.25]], [97, [2270, 3580, .9]], [100, [2270, 3580, .9]]])],   // 6 the steps; follow the light down; wide
  [100, trk([[100, [2270, 3580, .9]], [103, [2270, 3584, .9]], [108, [2280, 3640, .93]], [121, [2270, 3620, .92]], [135, [2270, 3570, .9]]])],   // 7 the pit, the chiller, the bar; the step comes back up
  [135, trk([[135, [2250, 2350, .9]], [144, [2250, 2380, .95]]])],                                                           // 8 channels in the chip
  [144, trk([[144, [760, 1700, 1.4]], [146.5, [760, 1700, 1.38]], [149.5, [850, 1230, .78]], [END, [852, 1230, .785]]])],     // 9 back to the dial; up to the answer
  [END, trk([[END, [2250, 4880, .88]], [167, [2250, 4884, .9]]])],                                                          // 10 end card
];
'''
ev='''export function buildEV() {
  EV.length = 0; const tb = T, d = id => DURS[id] || 2;
  // the hook: the needle climbs, water in the pipe
  ev(tb(HIT.needle), 'needle', { v: .9 }); ev(0, 'water', { d: T(14.8), v: .5 }); ev(tb(HIT.needle) + .9, 'tick', { v: .8 }); ev(tb(HIT.bath), 'letter', { d: .5, v: .1, pan: -.3 }); ev(tb(HIT.chip0), 'pen', { d: .7, v: .35, pan: .3 });
  ev(tb(HIT.header), 'letter', { d: d('L3') * .55, v: .3, pan: -.2 }); ev(tb(HIT.header) + d('L3') * .55 + .1, 'pen', { d: .5, v: .5 });
  // FIG. 2
  ev(tb(HIT.fig2), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.rack), 'pen', { d: 1.1, v: .3 }); ev(tb(HIT.rackLab), 'letter', { d: .6, v: .08, pan: -.3 });
  for (let k = 0; k < 10; k++) ev(tb(HIT.kettles) + k * T(.3), 'click', { v: .6, pan: -.1 + .06 * k }); ev(tb(HIT.kettles), 'kettle', { d: T(5.2), v: .8 }); ev(tb(HIT.kettleLab), 'letter', { d: .5, v: .08, pan: .3 });
  // FIG. 3
  ev(tb(HIT.fig3), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.wind), 'fan', { d: T(6.6), v: .45 }); ev(tb(HIT.airLab), 'dot', { v: .8, pan: -.3 });
  ev(tb(HIT.dots), 'fillup', { d: T(5), v: .6 }); ev(tb(HIT.dots + 5), 'thunk', {}); ev(tb(HIT.times), 'letter', { d: .6, v: .1, pan: .2 });
  // FIG. 4
  ev(tb(HIT.fig4), 'letter', { d: .4, v: .2 }); ev(tb(HIT.chip), 'pen', { d: .6, v: .25 }); ev(tb(HIT.plate), 'pen', { d: .8, v: .25 }); ev(tb(HIT.fins), 'hatch', { d: T(2), v: .3 }); ev(tb(HIT.plateLab), 'letter', { d: .6, v: .08 });
  ev(tb(HIT.water), 'flow', { d: T(2.2), v: .5 }); ev(tb(HIT.water + 1), 'water', { d: T(9.6), v: .5 }); ev(tb(HIT.inLab), 'letter', { d: .4, v: .08, pan: -.4 }); ev(tb(HIT.outLab), 'letter', { d: .4, v: .08, pan: .4 });
  // FIG. 5: every landing is a note going down
  ev(tb(HIT.fig5), 'letter', { d: .5, v: .2 }); ['chipStep', 'waterStep', 'outStep'].forEach((k, i) => ev(tb(HIT[k]), 'floor', { v: .5, k: 8 - 4 * i })); ['chipLab', 'waterLab', 'outLab2'].forEach((k, i) => ev(tb(HIT[k]), 'letter', { d: .3, v: .08, pan: -.3 + .3 * i }));
  BIRTHS.forEach((b, i) => { const v = b < 84 ? .35 : .8; ev(tb(b + 2), 'ball', { v, k: 5, pan: 0 }); ev(tb(b + 4), 'ball', { v: v * .85, k: 0, pan: .35 }); });
  ev(tb(HIT.real), 'whoosh', { v: .5 }); ev(tb(HIT.real), 'swell', { d: T(3) }); ev(tb(HIT.kick), 'puff', { v: .8 });
  // the pit
  ev(tb(HIT.old), 'slide', { d: T(1.6), v: .5 }); ev(tb(HIT.old + 2), 'floor', { v: .9, k: 0 }); ev(tb(HIT.old + 1), 'shimmer', { d: 1.6, v: .3, f: 1 });
  for (let b = 104.75; b < 124; b += 1) ev(tb(b), 'ball', { v: .3, k: -7, pan: .05 });
  ev(tb(HIT.chill), 'switch', { v: .7, pan: .3 }); ev(tb(HIT.chill), 'hum', { d: T(HIT.off - HIT.chill), v: .55 }); for (let b = 108.75; b < 122; b += 2) ev(tb(b), 'ratchet', { v: .5, pan: .3 }); ev(tb(HIT.bar), 'hatch', { d: T(2), v: .25 });
  ev(tb(HIT.raise), 'rise', { d: T(2), v: .7 }); ev(tb(HIT.raise + 2), 'floor', { v: .9, k: 5 }); ev(tb(HIT.off), 'powerdown', { d: 1, v: .6 });
  for (let k = 0; k < 14; k++) ev(tb(HIT.raise + 2.9 + k * .25), 'ball', { v: .55 - .02 * k, k: 2 - (k % 3), pan: .3 }); ev(tb(HIT.hot), 'heat', { d: T(4), v: .5 }); ev(tb(HIT.hot + .8), 'hum', { d: T(3), v: .4 });
  // channels in the chip
  ev(tb(HIT.etch), 'slide', { d: T(1), v: .25 }); ev(tb(HIT.etch + 1.2), 'grind', { d: T(1.6), v: .35 }); ev(tb(HIT.etch + 2.4), 'water', { d: T(5), v: .55 }); ev(tb(HIT.etchLab), 'letter', { d: .7, v: .08 }); ev(tb(HIT.etchLab2), 'letter', { d: .6, v: .08 });
  // silence: a clock-like needle; the answer; the seal
  ev(tb(144.5), 'tick', { v: .8 }); ev(tb(HIT.answer), 'letter', { d: d('L19') * .8, v: .08, pan: -.3 }); ev(tb(HIT.answer), 'water', { d: T(END - HIT.answer), v: .4 }); ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0] - SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

'''
figs='''  const u = (k, d = 1) => sb(t, HIT[k], HIT[k] + d), post = opt.poster, b = t / BEAT;
  // the needle: up to 45 with a small overshoot, then alive by a hair
  const q = clamp((t - T(HIT.needle)) / 1.1), Td = 22 + 23 * (1 - Math.pow(1 - q, 3)) + Math.sin(q * Math.PI * 2.5) * 3 * (1 - q) * (q > 0 ? 1 : 0) + (q >= 1 ? .22 * Math.sin(t * 5) * Math.sin(t * 1.7) : 0);
  drawFig1({ t, T: Td, bath: u('bath'), chip: u('chip0', 1.2) });
  drawFig2({ t, title: u('fig2', .7), rack: u('rack', 2), rackLab: u('rackLab'), kettles: u('kettles', 3.2), kettleLab: u('kettleLab') });
  drawFig3({ t, title: u('fig3', .7), wind: u('wind', 1.5), airLab: u('airLab'), dots: u('dots', 5), same: u('same'), times: u('times', .8) });
  drawFig4({ t, title: u('fig4', .7), chip: u('chip'), plate: u('plate', 1.4), plateLab: u('plateLab'), fins: u('fins', 2), water: u('water', 2.5), tin: u('inLab', .8), tout: u('outLab', .8), etch: u('etch', 1.8), etchLab: u('etchLab'), etchLab2: u('etchLab2') });
  drawFig5({ t, b, title: post ? 0 : u('fig5', .7), s1: u('chipStep', 1.2), s2: u('waterStep', 1.2), s3: u('outStep', 1.2), l1: u('chipLab', .6), l2: u('waterLab', .6), l3: u('outLab2', .6),
    down: u('old', 2), up: u('raise', 2), real: u('real', 2.5), settle: post ? 0 : u('settle', 2.5), chill: u('chill', 1.4), chillLab: u('chillLab', .7), off: u('off', .8), hot: u('hot', 1.2) * (1 - sb(t, HIT.hotEnd, HIT.hotEnd + .9)), bar: u('bar', 2) });
'''
for D in (Z,E):
    s=old
    s=s.replace("// 不提速的内存 (AI-06) on one","// 不冰的水 (AI-07) on one").replace('90 BPM grid','96 BPM grid')
    s=s.replace("import { drawFig1, drawFig2, drawFig3, drawFig4 } from './hbm.js';","import { drawFig1, drawFig2, drawFig3, drawFig4, drawFig5, BIRTHS } from './heat.js';").replace("STAMP, FLOORS }","STAMP }")
    i=s.index('const CAMS = ['); j=s.index('function camAt'); s=s[:i]+cams+s[j:]
    i=s.index('export function buildEV()'); j=s.index('// ——— the film ———'); s=s[:i]+ev+s[j:]
    s=s.replace("{ x: 880, y: 4290, z: 1.0 }","{ x: 2270, y: 3600, z: .9 }")
    i=s.index("  for (const b of [...FLOORS"); j=s.index("  setCam({"); s=s[:i]+s[j:]
    s=s.replace("header(t, T(HIT.header - .25), (DURS.L4 || 2.5) * .3)","header(t, T(HIT.header - .25), (DURS.L3 || 2) * .55)").replace("DURS.L21 || 2.2","DURS.L19 || 2.5")
    i=s.index("  const u = (k, d = 1)"); j=s.index("  // the seal\n"); s=s[:i]+figs+s[j:]
    i=s.index("seed: 31"); j=s.index("fade: clamp"); s=s[:i]+"seed: 37, wetBlur: 1, dim: .25 * sb(t, 97, 98.5) * (1 - sb(t, HIT.old, HIT.old + 1.5)), "+s[j:]
    if D==E:
        s=s.replace("{ x: 1150, y: 1050, s: 1.15 }","{ x: 1240, y: 1150, s: 1 }").replace("text: STAMP, ...b","text: STAMP.join(' '), ...b")
    else: s=s.replace("{ x: 1150, y: 1050, s: 1.15 }","{ x: 1260, y: 1230, s: 1.1 }")
    open(D+'/film.js','w').write(s)
    b=open(D+'/build.sh').read().replace(' 67.8 ',' 56.9 ').replace('poster_67.8','poster_56.9'); open(D+'/build.sh','w').write(b)

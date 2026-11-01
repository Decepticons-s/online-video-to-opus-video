// Design pages drawn with the film's real engine: ?test=sheet (model sheet)
import { scholar, POSE, mixPose, VERM } from './scholar.js';
import { mk, draw, mass, TONE } from './ink.js';
export function render(t, A, B, comp, mode) {
  A.clear();
  if (mode === 'sheet') {
    const c = A.cd;
    // row 1: the stroke alone, standing (cap), pressed by the seal, Ming hat, kneeling (Qing, queue), rising (hat fading), Republic bow
    const row1 = [
      ['stand', { hat: 'cap', p: 0, spineP: 1 }], ['stand', { hat: 'cap' }], ['bowed', { hat: 'cap' }], ['stand', { hat: 'ming' }],
      ['kneel', { hat: 'qing', queue: true }], [mixPose(POSE.kneel, POSE.stand, .6), { hat: 'qing', queue: true, hatAm: .35 }], ['bowRep', { hat: 'none' }],
    ];
    row1.forEach(([pose, X], i) => scholar(A.ink, pose, { x: 150 + i * 270, y: 560, s: 4.4, seed: 11, ...X }));
    // row 2: prone with the hat fallen, small walking figures (two drawings), a row of tiny kneeling men, palette
    scholar(A.ink, 'prone', { x: 360, y: 960, s: 4.2, hat: 'ming' });
    scholar(A.ink, 'walkA', { x: 820, y: 960, s: 1.6, seed: 3 }); scholar(A.ink, 'walkB', { x: 900, y: 960, s: 1.6, seed: 3 });
    for (let k = 0; k < 5; k++) scholar(A.ink, 'kneel', { x: 1010 + k * 50, y: 960, s: 1.1, hat: 'qing', queue: true, seed: 20 + k });
    const tones = [TONE.jiao, TONE.nong, TONE.zhong, TONE.dan, TONE.qing];
    tones.forEach((tn, i) => draw(A.ink, mk([[1330 + i * 95, 990], [1330 + i * 95, 880]], { w: 60, tone: tn, dry: .25, wet: .5, prof: 'even', seed: 900 + i })));
    A.cc.fillStyle = `rgb(${VERM.join(',')})`; A.cc.fillRect(1810, 885, 60, 60);
    c.save(); c.fillStyle = '#000'; c.globalAlpha = .75; c.font = '30px MaShanZheng';
    ['一笔', '站', '受压', '明', '跪 · 清', '起身', '鞠躬'].forEach((s, i) => c.fillText(s, 120 + i * 270, 640));
    c.fillText('伏地', 330, 1040); c.fillText('行', 840, 1040); c.fillText('一排', 1080, 1040); c.fillText('焦 浓 重 淡 清 · 朱', 1330, 1050);
    c.restore();
  }
  comp(A, null, { bleed: 5, rim: .8 });
}

// Subtitle file from the same timeline: node srt.mjs > zai-shuo-yibian-en.srt
import fs from 'fs'; import { VO, S } from './story.js';
const L = JSON.parse(fs.readFileSync('voice/lines.json')), E = JSON.parse(fs.readFileSync('voice/env.json')), f = t => new Date(t * 1000).toISOString().slice(11, 23).replace('.', ',');
VO.forEach(([id, t], i) => { let e = t + E[id].length / 24 + .35; if (id === 'L2') e = S.bag[0]; if (VO[i + 1]) { if (VO[i + 1][1] < t + E[id].length / 24) console.error('OVERLAP', id); e = Math.min(e, VO[i + 1][1] - .05); } if (e - t < 1.2) console.error('SHORT', id, (e - t).toFixed(2)); console.log(`${i + 1}\n${f(t - .05)} --> ${f(e)}\n${L.find(l => l.id === id).text}\n`); });

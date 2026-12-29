// node srt.mjs > kanbujian-de-huangdian.srt —— 字幕文件，时间来自 times.json
import fs from 'fs'; const { vo } = JSON.parse(fs.readFileSync('times.json')), f = t => new Date(Math.max(0, t) * 1000).toISOString().slice(11, 23).replace('.', ',');
vo.forEach((v, i) => { const n = vo[i + 1], e = Math.min(v.t + v.d + .4, n ? n.t - .04 : 1e9); if (n && n.t < v.t + v.d) console.error('OVERLAP', v.id); if (e - v.t < .7) console.error('SHORT', v.id, (e - v.t).toFixed(2)); console.log(`${i + 1}\n${f(v.t)} --> ${f(e)}\n${v.text}\n`); });

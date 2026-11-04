// Subtitle cues from the timeline: node cues.mjs > cues.json, then core/render/srt.py cues.json <name>.srt
import { VO } from './story.js';
process.stdout.write(JSON.stringify(VO.map(v => ({ t0: v.sub[0], t1: v.sub[1], text: v.text })), null, 1) + '\n');

# Say That Again? (English cut of AI-11)

Same shots, timing, score and foley as `../11-zai-shuo-yibian`. What changed:

- **Narration**: rewritten to fit each slot; edge-tts `en-US-AndrewNeural` +4%, scammer `en-US-ChristopherNeural`.
- **Granny**: a new English voice from the same kind of description (`voice/granny.json`, seed 11, pauses tightened, atempo 1.16). Cloning the approved Chinese take gave about 200 Hz in English against 133 Hz in the original, so it sounded too young. The closing line is cloned from the new one (`tools/qwen_clone.py`, seed 2).
- **Nods** follow the new "yes, yes, yes" (5.95, 6.65, 7.27 s).
- **Lettering**: Source Serif 4; subtitles wrap to at most three lines, last line at y 1500, clear of the app's buttons. Props read BANK, ACCOUNT, BANK CARD.
- Build with `sh tools/film.sh`; sound only: `sh tools/remix.sh`.

## Checks (2026-12-27)
- 1080×1920, 24 fps, 1584 frames, 66 s; −14.0 LUFS, peak −3.1 dBFS.
- Whisper small.en on the finished film: all 19 lines right, except "For" heard as "Over" in L8 (right in the dry take).
- Frames viewed every half second. `check_blocks.py` flagged 13 stretches: dark shadow or black background, no broken blocks.

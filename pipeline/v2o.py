#!/usr/bin/env python3
"""Online video → transcript → a film brief for Lemo-Opuscar.

    python -I pipeline/v2o.py search "<query>" [-n 8]
    python -I pipeline/v2o.py fetch <run> <url-or-youtube-id> [--from 10:26] [--to 12:19]
    python -I pipeline/v2o.py transcribe <run> [--model small]
    python -I pipeline/v2o.py brief <run> --question "<what the film should answer>" [--print-prompt]

Downloads are data: they stay under <run>/sources/<id>/, the code stays in pipeline/.
A source with a Chinese subtitle track is read from it; otherwise only its audio is downloaded and transcribed.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
YTDLP = [sys.executable, "-I", "-m", "yt_dlp", "--js-runtimes", "node", "--no-warnings"]
ZH_SUBS = ["zh-CN", "zh-Hans", "zh", "zh-Hant", "zh-TW", "zh-HK"]  # in order of preference


def secs(s):
    """'10:26' / '1:02:03.5' / '626' → seconds."""
    if s is None:
        return None
    t = 0.0
    for part in str(s).split(":"):
        t = t * 60 + float(part)
    return t


def stamp(t):
    t = int(t)
    return f"{t // 3600}:{t // 60 % 60:02d}:{t % 60:02d}" if t >= 3600 else f"{t // 60:02d}:{t % 60:02d}"


def video_id(ref):
    m = re.search(r"(?:v=|youtu\.be/|shorts/)([\w-]{11})", ref) or re.fullmatch(r"([\w-]{11})", ref)
    if m:
        return m.group(1), f"https://www.youtube.com/watch?v={m.group(1)}"
    m = re.search(r"(BV\w{10})", ref)
    if m:
        return m.group(1), ref
    sys.exit(f"can't name this source: {ref}")


def ytdlp(*args):
    r = subprocess.run(YTDLP + list(args), capture_output=True, text=True)
    return r.returncode, r.stdout, r.stderr


def subtitle(d):
    return next((d / f"src.{lang}.vtt" for lang in ZH_SUBS if (d / f"src.{lang}.vtt").exists()), None)


def sources(run):
    found = [(json.loads(p.read_text(encoding="utf-8")), p.parent) for p in (Path(run) / "sources").glob("*/source.json")]
    return sorted(found, key=lambda s: s[0]["fetched"])


# ── search ───────────────────────────────────────────────────────────────────

def cmd_search(a):
    fmt = "%(id)s\t%(duration_string)s\t%(view_count)s\t%(channel)s\t%(title)s"
    code, out, err = ytdlp(f"ytsearch{a.n}:{a.query}", "--flat-playlist", "--print", fmt)
    if code:
        sys.exit(err.strip()[-800:])
    for line in out.splitlines():
        vid, dur, views, channel, title = line.split("\t", 4)
        print(f"{vid}  {dur:>8}  {views:>9} views  {channel} | {title}")


# ── fetch ────────────────────────────────────────────────────────────────────

def cmd_fetch(a):
    vid, url = video_id(a.video)
    d = Path(a.run) / "sources" / vid
    d.mkdir(parents=True, exist_ok=True)
    info_path = d / "src.info.json"
    if not info_path.exists():
        code, _, err = ytdlp(url, "--skip-download", "--write-info-json", "-o", str(d / "src.%(ext)s"))
        if not info_path.exists():
            sys.exit(f"{vid}: no metadata\n{err.strip()[-800:]}")
    info = json.loads(info_path.read_text(encoding="utf-8"))
    start, end = secs(a.start), secs(a.end)

    # subtitles first (a failed track is not fatal); the audio only when there is nothing to read
    if not subtitle(d):
        ytdlp("--load-info-json", str(info_path), "--skip-download", "--write-subs",
              "--sub-langs", ",".join(ZH_SUBS), "-o", str(d / "src.%(ext)s"))
    vtt = subtitle(d)
    if vtt:
        text_from = vtt.name
    else:
        audio = next(d.glob("audio.*"), None)
        if not audio:
            args = ["-f", "bestaudio[ext=m4a]/bestaudio", "-o", str(d / "audio.%(ext)s")]
            if start or end:
                args += ["--download-sections", f"*{start or 0}-{end if end else 'inf'}"]
            code, _, err = ytdlp("--load-info-json", str(info_path), *args)
            audio = next(d.glob("audio.*"), None)
            if code or not audio:
                sys.exit(f"{vid}: audio download failed\n{err.strip()[-800:]}")
        text_from = audio.name

    src = {"id": vid, "url": info.get("webpage_url") or url, "title": info.get("title"),
           "channel": info.get("channel") or info.get("uploader"), "upload_date": info.get("upload_date"),
           "duration": info.get("duration"), "from": start, "to": end, "text_from": text_from,
           "fetched": time.strftime("%Y-%m-%dT%H:%M:%S")}
    old = d / "source.json"
    if old.exists():
        src["fetched"] = json.loads(old.read_text(encoding="utf-8"))["fetched"]
    old.write_text(json.dumps(src, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{vid}: {src['title']}\n  → {d} (text from {text_from})")


# ── transcribe ───────────────────────────────────────────────────────────────

def read_vtt(path):
    segs, t0, t1 = [], None, None
    for line in path.read_text(encoding="utf-8").splitlines():
        if "-->" in line:
            a, b = line.split("-->")
            t0, t1 = secs(a.strip()), secs(b.split()[0])
        elif line.strip() and t0 is not None:
            text = re.sub(r"<[^>]+>", "", line).strip()
            if text and not (segs and segs[-1]["text"] == text):  # rolling captions repeat lines
                segs.append({"t0": t0, "t1": t1, "text": text})
    return segs


def whisper(audio, model_name, offset):
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 4)
    segments, _ = model.transcribe(str(audio), language="zh", beam_size=5, vad_filter=True,
                                   initial_prompt="以下是普通话的讲话，用简体中文写出，加上标点。")
    segs = []
    for s in segments:
        segs.append({"t0": s.start + offset, "t1": s.end + offset, "text": s.text.strip()})
        print(f"  [{stamp(s.start + offset)}] {s.text.strip()}", flush=True)
    return segs


def paragraphs(segs, every=30):
    """Join short segments into paragraphs of about `every` seconds, each with its start time."""
    out, cur = [], None
    for s in segs:
        if cur is None or s["t0"] - cur["t0"] >= every:
            cur = {"t0": s["t0"], "parts": []}
            out.append(cur)
        cur["parts"].append(s["text"])
    return "\n\n".join(f"[{stamp(p['t0'])}] " + " ".join(p["parts"]) for p in out) + "\n"


def cmd_transcribe(a):
    for src, d in sources(a.run):
        if (d / "transcript.md").exists() and not a.force:
            print(f"{src['id']}: already transcribed")
            continue
        start, end = src["from"] or 0, src["to"] or float("inf")
        if src["text_from"].endswith(".vtt"):
            segs = read_vtt(d / src["text_from"])
        else:
            print(f"{src['id']}: Whisper {a.model} on {src['text_from']} ({src['title']})", flush=True)
            t = time.time()
            # a sectioned download starts at 0: shift it back to the video's own clock
            segs = whisper(d / src["text_from"], a.model, start if src["from"] else 0)
            print(f"  {time.time() - t:.0f} s", flush=True)
        segs = [s for s in segs if s["t1"] > start and s["t0"] < end]
        (d / "transcript.json").write_text(json.dumps(segs, ensure_ascii=False, indent=1), encoding="utf-8")
        (d / "transcript.md").write_text(paragraphs(segs), encoding="utf-8")
        print(f"{src['id']}: {len(segs)} segments → {d / 'transcript.md'}")


# ── brief ────────────────────────────────────────────────────────────────────

def style_list(lib):
    p = Path(lib).expanduser() / "AGENTS.md"
    m = p.exists() and re.search(r"<!-- style-list:start -->(.*?)<!-- style-list:end -->", p.read_text(encoding="utf-8"), re.S)
    if not m:
        sys.exit(f"no Lemo-Opuscar style list at {p}: pass --lib <library folder>")
    return m.group(1).strip()


def cmd_brief(a):
    run = Path(a.run)
    blocks = []
    for i, (src, d) in enumerate(sources(run), 1):
        if not (d / "transcript.md").exists():
            sys.exit(f"{src['id']}: not transcribed yet")
        span = f"{stamp(src['from'] or 0)}–{stamp(src['to'] or src['duration'] or 0)}"
        how = "平台字幕" if src["text_from"].endswith(".vtt") else "Whisper 自动转写，可能有错字"
        blocks.append(f"### 来源 {i}：{src['title']}\n"
                      f"- 发布者：{src['channel']}（{src['upload_date']}）\n- 链接：{src['url']}\n"
                      f"- 截取：{span}（时间戳是原视频里的时间）\n- 文字：{how}\n\n"
                      + (d / "transcript.md").read_text(encoding="utf-8"))
    prompt = (HERE / "prompts" / "distill.md").read_text(encoding="utf-8")
    prompt = (prompt.replace("{{QUESTION}}", a.question).replace("{{STYLES}}", style_list(a.lib))
              .replace("{{SOURCES}}", "\n\n".join(blocks)))
    (run / "prompt.md").write_text(prompt, encoding="utf-8")
    print(f"prompt: {run / 'prompt.md'} ({len(prompt)} characters, {len(blocks)} sources)")
    if a.print_prompt:
        return
    if os.environ.get("CLAUDECODE"):
        sys.exit("inside a Claude Code session: not starting a nested claude. Give prompt.md to this session, "
                 "or run the brief step from a plain terminal.")
    r = subprocess.run(["claude", "-p", "--model", a.model], input=prompt, capture_output=True, text=True)
    if r.returncode or not r.stdout.strip():
        sys.exit(r.stderr.strip()[-800:] or "claude returned nothing")
    (run / "brief.md").write_text(r.stdout, encoding="utf-8")
    print(f"brief: {run / 'brief.md'}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("search", help="search YouTube")
    s.add_argument("query")
    s.add_argument("-n", type=int, default=8)
    s.set_defaults(fn=cmd_search)
    s = sub.add_parser("fetch", help="download one source's metadata and subtitles, or its audio")
    s.add_argument("run")
    s.add_argument("video", help="URL or YouTube id")
    s.add_argument("--from", dest="start", help="keep only from this time (mm:ss)")
    s.add_argument("--to", dest="end", help="keep only up to this time (mm:ss)")
    s.set_defaults(fn=cmd_fetch)
    s = sub.add_parser("transcribe", help="subtitles or Whisper → transcript.md for every source")
    s.add_argument("run")
    s.add_argument("--model", default=os.environ.get("WHISPER_MODEL", "small"))
    s.add_argument("--force", action="store_true")
    s.set_defaults(fn=cmd_transcribe)
    s = sub.add_parser("brief", help="transcripts → brief.md (claude -p)")
    s.add_argument("run")
    s.add_argument("--question", required=True)
    s.add_argument("--lib", default=os.environ.get("LEMO_OPUSCAR_HOME", "~/lemo-opuscar"))
    s.add_argument("--model", default="opus")
    s.add_argument("--print-prompt", action="store_true", help="write prompt.md and stop")
    s.set_defaults(fn=cmd_brief)
    a = p.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()

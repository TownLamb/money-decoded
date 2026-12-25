#!/usr/bin/env python3
"""Render Slick & Dex (ToonPro/ToonKit) episodes.
Usage: python3 tools/voiceover_cast.py <id> ...   then   python3 tools/make_toon.py <id> ...
One file per episode, used for both TikTok and YouTube: videos/<id>.mp4"""
import json, math, pathlib, shutil, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
B = next((str(p) for p in pathlib.Path("/opt/pw-browsers").glob("chromium_headless_shell-*/*/chrome-headless-shell")), None)
BA = [f"--browser-executable={B}"] if B else []
run = lambda c: subprocess.run([str(x) for x in c], check=True, cwd=ROOT)
ids = sys.argv[1:]
out = ROOT / "out"; out.mkdir(exist_ok=True)
for i in ids:
    pub = ROOT / "public/episodes" / i
    if not (pub / "music.wav").exists():
        d = json.loads((ROOT / f"episodes/{i}/durations.json").read_text())
        tmp = out / i / "m"; (tmp / "music").mkdir(parents=True, exist_ok=True); (tmp / "sfx").mkdir(exist_ok=True)
        run([sys.executable, "audio-gen/toon_music.py", tmp / "music/music.wav", f"{sum(d.values()) + .45 * len(d) + 3:.2f}", json.loads((ROOT / f"episodes/{i}/episode.json").read_text())["music"], sum(map(ord, i))])
        shutil.move(str(tmp / "music/music.wav"), pub / "music.wav")
run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", "out/bundle", "--log=error"])
for i in ids:
    ep = ROOT / "episodes" / i
    props = out / i / "props.json"
    props.write_text(json.dumps(dict(platform="tiktok", episode=json.loads((ep / "episode.json").read_text()), durations=json.loads((ep / "durations.json").read_text()), mouth=json.loads((ep / "mouth.json").read_text()))))
    raw, fin = out / i / "raw.mp4", ROOT / "videos" / f"{i}.mp4"
    run(["npx", "remotion", "render", "out/bundle", "ToonPro", raw, f"--props={props}", "--crf=21", "--concurrency=2", "--log=error", *BA])
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-movflags", "+faststart", fin])
    raw.unlink()
    print(i, f"{fin.stat().st_size / 1e6:.1f} MB", flush=True)

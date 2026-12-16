#!/usr/bin/env python3
"""Make one Money Decoded video from episodes/<id>/episode.json.

Usage: python3 tools/make_episode.py <id> [--skip-voice]

Steps: voiceover (Kokoro) -> music -> render TikTok + YouTube versions -> loudness
-> videos/<id>-tiktok.mp4 and videos/<id>-youtube.mp4. Also writes a preview frame
per scene to out/<id>/ for checking.
"""
import json, os, pathlib, subprocess, sys, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL_DIR = pathlib.Path(os.environ.get("KOKORO_DIR", pathlib.Path.home() / ".cache" / "kokoro"))
MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
SPEED = "1.3"
FPS, PAD = 30, 0.5
# Use a preinstalled headless Chrome when there is one (Remotion's own download host may be blocked).
BROWSER = next((str(p) for p in pathlib.Path("/opt/pw-browsers").glob("chromium_headless_shell-*/*/chrome-headless-shell")), None)
BROWSER_ARGS = [f"--browser-executable={BROWSER}"] if BROWSER else []


def run(cmd, **kw):
    print("+", " ".join(str(c) for c in cmd)[:200], flush=True)
    return subprocess.run(cmd, check=True, **kw)


def ensure_model():
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        if not (MODEL_DIR / f).exists():
            print("downloading", f, flush=True)
            urllib.request.urlretrieve(MODEL_URL + f, MODEL_DIR / f)


def main():
    ep_id = sys.argv[1]
    ep_dir = ROOT / "episodes" / ep_id
    episode = json.loads((ep_dir / "episode.json").read_text())
    assert episode["id"] == ep_id
    pub = ROOT / "public" / "episodes" / ep_id
    (pub / "vo").mkdir(parents=True, exist_ok=True)

    dur_file = ep_dir / "durations.json"
    if "--skip-voice" not in sys.argv or not dur_file.exists():
        ensure_model()
        script = ep_dir / "voice-script.json"
        script.write_text(json.dumps([{k: s[k] for k in ("id", "text", "say") if k in s} for s in episode["scenes"]]))
        out = run([sys.executable, ROOT / "tools" / "voiceover.py", MODEL_DIR, script, pub / "vo", SPEED], capture_output=True, text=True)
        durations = json.loads(out.stdout.strip().splitlines()[-1])
        script.unlink()
        for f in (pub / "vo").glob("*.raw.wav"):
            f.unlink()
        dur_file.write_text(json.dumps(durations, indent=2) + "\n")
    durations = json.loads(dur_file.read_text())

    total = sum(durations[s["id"]] + PAD for s in episode["scenes"])
    seed = sum(ord(c) for c in ep_id)
    (pub / "music").mkdir(exist_ok=True)
    (pub / "sfx").mkdir(exist_ok=True)
    run([sys.executable, ROOT / "audio-gen" / "music.py", pub, f"{total + 1:.2f}", str(seed)])
    (pub / "music" / "music.wav").replace(pub / "music.wav")
    for d in ("music", "sfx"):
        for f in (pub / d).glob("*"):
            f.unlink()
        (pub / d).rmdir()

    out_dir = ROOT / "out" / ep_id
    out_dir.mkdir(parents=True, exist_ok=True)
    (ROOT / "videos").mkdir(exist_ok=True)
    for platform in ("tiktok", "youtube"):
        props = out_dir / f"props-{platform}.json"
        props.write_text(json.dumps({"platform": platform, "episode": episode, "durations": durations}))
        raw = out_dir / f"{platform}-raw.mp4"
        run(["npx", "remotion", "render", "src/index.ts", "Explainer", raw, f"--props={props}", "--crf=20", "--log=error", *BROWSER_ARGS], cwd=ROOT)
        final = ROOT / "videos" / f"{ep_id}-{platform}.mp4"
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
             "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", final])
        print(f"{final.relative_to(ROOT)}: {final.stat().st_size / 1e6:.1f} MB", flush=True)

    # one still per scene (middle of each scene's voice) for a visual check
    props = out_dir / "props-tiktok.json"
    t = 0.0
    for s in episode["scenes"]:
        frame = int((t + durations[s["id"]] * 0.8) * FPS)
        run(["npx", "remotion", "still", "src/index.ts", "Explainer", out_dir / f"still-{s['id']}.jpg", f"--props={props}", f"--frame={frame}", "--log=error", "--image-format=jpeg", "--scale=0.4", *BROWSER_ARGS], cwd=ROOT)
        t += durations[s["id"]] + PAD
    print("done:", json.dumps({"durations": durations, "seconds": round(total, 1)}))


if __name__ == "__main__":
    main()

"""Voices + lip sync for character episodes (ToonPro).
Usage: python voiceover_cast.py <episode id> [<episode id> ...]
Writes public/episodes/<id>/vo/*.wav and episodes/<id>/{durations,mouth}.json."""
import json, os, pathlib, re, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL = pathlib.Path(os.environ.get("KOKORO_DIR", pathlib.Path.home() / ".cache" / "kokoro"))
CAST = {"slick": ("am_onyx", 1.17), "dex": ("am_puck", 1.17)}
FPS = 30
# The voice spells these out letter by letter ("S-H-H-H"). Never let one through: reword the line.
BAD = re.compile(r"\b(sh+|ps+t+|h+m+|m+h+m+|zz+|tsk|pf+t|gr+|br+|ugh+)\b", re.I)
k = Kokoro(str(MODEL / "kokoro-v1.0.onnx"), str(MODEL / "voices-v1.0.bin"))
for ep in sys.argv[1:]:
    episode = json.loads((ROOT / "episodes" / ep / "episode.json").read_text())
    vo = ROOT / "public" / "episodes" / ep / "vo"
    vo.mkdir(parents=True, exist_ok=True)
    durations, mouth = {}, {}
    for s in episode["scenes"]:
        voice, speed = CAST[s["who"]]
        voice = s.get("voice", voice)  # guest voices, e.g. Grandma
        line = s.get("say", s["text"])
        assert not BAD.search(line), f"{ep} {s['id']}: voice will spell this out, reword it: {BAD.search(line)[0]!r}"
        x, sr = k.create(line, voice=voice, speed=s.get("speed", speed), lang="en-us", trim=False)
        # trim by hand and keep a little air: a tight trim eats soft first sounds ("So" became "Though")
        a = np.where(np.abs(x) > 0.0016)[0]; x = x[max(0, a[0] - int(sr * .05)): a[-1] + int(sr * .07)]
        raw, fin = vo / f"{s['id']}.raw.wav", vo / f"{s['id']}.wav"
        sf.write(raw, x, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
                        "afade=t=in:d=0.012,silenceremove=stop_periods=-1:stop_duration=0.24:stop_threshold=-55dB", fin], check=True)
        raw.unlink()
        x, sr = sf.read(fin)
        n = sr // FPS
        rms = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x), n)])
        e = np.clip(rms / (np.percentile(rms, 92) + 1e-9), 0, 1) ** 0.8
        e[e < 0.1] = 0
        durations[s["id"]] = round(len(x) / sr, 3)
        mouth[s["id"]] = [round(float(v), 2) for v in e]
    (ROOT / "episodes" / ep / "durations.json").write_text(json.dumps(durations, indent=2) + "\n")
    (ROOT / "episodes" / ep / "mouth.json").write_text(json.dumps(mouth) + "\n")
    print(durations, round(sum(durations.values()) + 0.45 * len(durations) + 1.2, 1))

import json, sys, subprocess, soundfile as sf
from kokoro_onnx import Kokoro
d, script, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.08
k = Kokoro(d+"/kokoro-v1.0.onnx", d+"/voices-v1.0.bin")
out = {}
for s in json.load(open(script)):
    say = s.get("say", s["text"])
    # dotted abbreviations make the voice pause between letters: U.S. -> US
    for a, b in {"U.S.": "US", "U.K.": "UK", "U.S.A.": "USA"}.items():
        say = say.replace(a, b)
    samples, sr = k.create(say, voice="am_michael", speed=speed, lang="en-us")
    raw = f"{outdir}/{s['id']}.raw.wav"; fin = f"{outdir}/{s['id']}.wav"
    sf.write(raw, samples, sr)
    # trim silence at start/end, shorten long internal pauses
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",raw,"-af",
      "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
      "silenceremove=stop_periods=-1:stop_duration=0.18:stop_threshold=-45dB", fin], check=True)
    out[s["id"]] = sf.info(fin).duration
print(json.dumps(out))

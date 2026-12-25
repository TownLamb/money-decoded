#!/usr/bin/env python3
"""Transcribe every voice line with Whisper and print the ones that differ from the script.
Usage: python3 tools/check_voice.py <whisper model dir> <id> ..."""
import sys, json, re, glob, pathlib, difflib, subprocess, numpy as np, sherpa_onnx
m = sys.argv[1]; g = lambda p: sorted(glob.glob(f"{m}/*{p}"))[0]
R = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=g("encoder.int8.onnx"), decoder=g("decoder.int8.onnx"), tokens=g("tokens.txt"), num_threads=2)
norm = lambda s: re.findall(r"[a-z0-9.]+", re.sub(r"(?<!\d)\.|\.(?!\d)", " ", s.lower().replace(",", "").replace("'", "")))
for i in sys.argv[2:]:
    E = json.load(open(f"episodes/{i}/episode.json"))
    for s in E["scenes"]:
        w = glob.glob(f"public/episodes/{i}/vo/{s['id']}.wav")[0]
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", w, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout
        a = np.concatenate([np.zeros(4000, "f4"), np.frombuffer(raw, "f4"), np.zeros(32000, "f4")])
        t = R.create_stream(); t.accept_waveform(16000, a); R.decode_stream(t)
        want, got = s.get("narration") or s.get("text"), t.result.text
        r = difflib.SequenceMatcher(None, " ".join(norm(want)), " ".join(norm(got))).ratio()
        if r < 0.97: print(f"{i[:3]} {s['id']} {r:.2f}\n   script: {want}\n   heard:  {got.strip()}", flush=True)

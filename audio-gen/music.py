"""Procedurally generated, copyright-free background music + SFX.
Usage: python3 music.py <out_dir> <seconds> [seed]
Writes music.wav (upbeat 110 BPM pop/hip-hop loop), and sfx/whoosh.wav, sfx/ching.wav."""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 44100
out, seconds = sys.argv[1], float(sys.argv[2])
rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 7)
BPM = 110
beat = 60 / BPM
N = int(SR * (seconds + 2))

def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)
def add(buf, x, at):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i : i + len(x)] += x

# --- instruments ---
def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 110 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
def clap():
    n = int(0.25 * SR)
    x = bp(rng.standard_normal(n), 900, 4000) * env(n, 0.002, 0.07)
    return x * 1.6
def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    return hp(rng.standard_normal(n), 7000) * env(n, 0.001, 0.06 if open_ else 0.015)
def saw(f, n, detune=0.0):
    t = np.arange(n) / SR
    return 2 * ((t * f * (1 + detune)) % 1) - 1
def pad(notes, n):
    x = sum(saw(mtof(m), n, d) for m in notes for d in (-0.004, 0.004))
    x = lp(x, 1400) / (2 * len(notes))
    t = np.arange(n) / SR
    return x * np.minimum(t / 0.08, 1) * np.minimum((n / SR - t) / 0.1, 1)
def bass(m, n):
    t = np.arange(n) / SR
    f = mtof(m)
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    return lp(x, 400) * np.minimum(t / 0.01, 1) * np.exp(-t / 0.5)
def pluck(m, n):
    t = np.arange(n) / SR
    f = mtof(m)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * 2 * f * t) * 0.3
    return lp(x, 3000) * env(n, 0.002, 0.12)

# --- song: I-V-vi-IV in C, one chord per bar ---
chords = [[60, 64, 67, 71], [55, 59, 62, 67], [57, 60, 64, 67], [53, 57, 60, 64]]  # Cmaj7 G Am F
roots = [36, 43, 45, 41]
arp = [0, 2, 1, 3, 2, 1, 3, 2]
bar = 4 * beat
mix = {k: np.zeros(N) for k in ["drums", "bass", "pad", "lead"]}
nbars = int(np.ceil(seconds / bar)) + 1
for b in range(nbars):
    t0 = b * bar
    c, r = chords[b % 4], roots[b % 4]
    intro = b == 0  # first bar: no kick, lighter
    add(mix["pad"], pad(c, int(bar * SR)), t0)
    for step in range(16):  # 16th notes
        ts = t0 + step * beat / 4 + (0.012 if step % 2 else 0)  # slight swing
        if not intro and step in (0, 7, 10):
            add(mix["drums"], kick(), ts)
        if step in (4, 12):
            add(mix["drums"], clap() * (0.6 if intro else 1), ts)
        add(mix["drums"], hat(open_=(step == 14)) * (0.18 if step % 4 else 0.32), ts)
        if not intro and step in (0, 3, 6, 8, 10, 14):
            add(mix["bass"], bass(r + (12 if step == 14 else 0), int(beat * 0.9 * SR)), ts)
    for i in range(8):  # 8th-note arpeggio, octave up
        add(mix["lead"], pluck(c[arp[i]] + 12, int(beat * 0.6 * SR)), t0 + i * beat / 2)

music = 0.9 * mix["drums"] + 0.8 * mix["bass"] + 0.45 * mix["pad"] + 0.28 * mix["lead"]
music = music[: int(seconds * SR)]
fade = int(1.2 * SR)
music[-fade:] *= np.linspace(1, 0, fade)
music /= np.max(np.abs(music)) / 0.9
sf.write(f"{out}/music/music.wav", np.stack([music, music], 1), SR)

# --- SFX ---
n = int(0.45 * SR); t = np.arange(n) / SR
noise = rng.standard_normal(n)
whoosh = np.zeros(n); chunk = 512
for i in range(0, n, chunk):  # band sweeping upward
    fc = 400 + 5000 * (i / n) ** 1.5
    seg = bp(noise[max(0, i - 2048): i + chunk], fc * 0.6, fc * 1.4)[-min(chunk, n - i):]
    whoosh[i : i + len(seg)] = seg
whoosh *= np.sin(np.pi * t / t[-1]) ** 2
sf.write(f"{out}/sfx/whoosh.wav", whoosh / np.max(np.abs(whoosh)) * 0.8, SR)

n = int(0.9 * SR); t = np.arange(n) / SR
ching = np.zeros(n)
for k, (f, d, at) in enumerate([(2093, 0.35, 0.0), (2637, 0.5, 0.07), (3136, 0.6, 0.07), (5274, 0.25, 0.07)]):
    i = int(at * SR); tt = t[: n - i]
    ching[i:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) * (0.6 if k == 3 else 1)
click = hp(rng.standard_normal(int(0.03 * SR)), 3000) * env(int(0.03 * SR), 0.001, 0.008)
ching[: len(click)] += click * 0.8
sf.write(f"{out}/sfx/ching.wav", ching / np.max(np.abs(ching)) * 0.8, SR)
print("ok")

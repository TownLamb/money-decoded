"""Christmas backing track (own arrangement of the public-domain 1857 tune Jingle Bells) + toon sound effects.
Usage: python xmas.py <music.wav> <seconds> <sfx dir>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 44100; out, secs, sfx = sys.argv[1], float(sys.argv[2]), sys.argv[3]
rng = np.random.default_rng(24)
BPM = 112; beat = 60 / BPM; bar = 4 * beat
def flt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def T(d): return np.arange(int(d * SR)) / SR
N = int((secs + 3) * SR); L = {k: np.zeros(N) for k in ("dr", "bs", "bell", "piz", "jing")}
def add(k, x, at, g=1.0):
    i = int(at * SR)
    if i < N: x = x[:N - i]; L[k][i:i + len(x)] += x * g
def bell(m, d=0.9):
    t = T(d); f = hz(m)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / dd) for r, a, dd in ((1, 1, .4), (2, .45, .25), (3.01, .25, .14), (5.4, .12, .06))) * np.minimum(t / .003, 1)
def piz(m):
    t = T(.3); f = hz(m)
    return flt(2 * ((t * f) % 1) - 1, 1800, "low") * np.exp(-t / .07)
def bass(m):
    t = T(.42); f = hz(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) * np.exp(-t / .22) * np.minimum(t / .008, 1)
def kick():
    t = T(.32); return np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t / .04)) / SR) * np.exp(-t / .14)
def clap():
    t = T(.22); return flt(rng.standard_normal(len(t)), [900, 4200], "band") * np.exp(-t / .06) * 1.5
def jing(d=.16):
    t = T(d); x = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) for f in (5200, 6370, 7450, 8900, 10300))
    return (x * .16 + flt(rng.standard_normal(len(t)), 6500, "high") * .5) * np.exp(-t / (d * .35)) * np.minimum(t / .002, 1)
E5, F5, G5, C5, D5 = 76, 77, 79, 72, 74
mel = [[(E5, 1), (E5, 1), (E5, 2)], [(E5, 1), (E5, 1), (E5, 2)], [(E5, 1), (G5, 1), (C5, 1.5), (D5, .5)], [(E5, 4)],
       [(F5, 1), (F5, 1), (F5, 1.5), (F5, .5)], [(F5, 1), (E5, 1), (E5, 1), (E5, .5), (E5, .5)], [(E5, 1), (D5, 1), (D5, 1), (E5, 1)], [(D5, 2), (G5, 2)],
       [(E5, 1), (E5, 1), (E5, 2)], [(E5, 1), (E5, 1), (E5, 2)], [(E5, 1), (G5, 1), (C5, 1.5), (D5, .5)], [(E5, 4)],
       [(F5, 1), (F5, 1), (F5, 1.5), (F5, .5)], [(F5, 1), (E5, 1), (E5, 1), (E5, .5), (E5, .5)], [(G5, 1), (G5, 1), (F5, 1), (D5, 1)], [(C5, 4)]]
C, F, G, D = (36, (60, 64, 67)), (41, (60, 65, 69)), (43, (59, 62, 67)), (38, (62, 66, 69))
ch = [C, C, C, C, F, C, D, G, C, C, C, C, F, C, G, C]
for b in range(int(secs / bar) + 1):
    t0 = b * bar; root, c = ch[b % 16]; t = t0
    for m, d in mel[b % 16]: add("bell", bell(m), t); add("bell", bell(m + 12, .5), t, .22); t += d * beat
    for q in range(4):
        add("bs", bass(root + (7 if q == 2 else 0)), t0 + q * beat) if q % 2 == 0 else [add("piz", piz(m), t0 + q * beat, .6) for m in c]
        add("piz", piz(c[q % 3] + 12), t0 + (q + .5) * beat, .4)
        for h in range(2): add("jing", jing(), t0 + (q + h / 2) * beat, 1 if h == 0 else .55)
        if b and q in (0, 2): add("dr", kick(), t0 + q * beat)
        if b and q in (1, 3): add("dr", clap(), t0 + q * beat, .6)
        if b and q == 2: add("dr", kick(), t0 + (q + .5) * beat, .6)
m = .8 * L["dr"] + .7 * L["bs"] + .34 * L["bell"] + .3 * L["piz"] + .3 * L["jing"]
m = m[:int(secs * SR)]; n = int(1.2 * SR); m[-n:] *= np.linspace(1, 0, n)
sf.write(out, np.stack([m, m], 1) / np.max(np.abs(m)) * .9, SR)
# effects
def save(name, x): sf.write(f"{sfx}/{name}.wav", x / np.max(np.abs(x)) * .8, SR)
def mixat(d, parts):
    b = np.zeros(int(d * SR))
    for x, at in parts: i = int(at * SR); x = x[:len(b) - i]; b[i:i + len(x)] += x
    return b
t = T(.14); save("pop", np.sin(2 * np.pi * np.cumsum(320 + 900 * t / t[-1]) / SR) * np.exp(-t / .05))
t = T(.18); save("beep", np.sin(2 * np.pi * 1500 * t) * np.minimum(t / .004, 1) * np.minimum((t[-1] - t) / .02, 1))
t = T(.5); save("thud", np.sin(2 * np.pi * np.cumsum(45 + 120 * np.exp(-t / .05)) / SR) * np.exp(-t / .16) + flt(rng.standard_normal(len(t)), 500, "low") * np.exp(-t / .05))
save("coins", mixat(.9, [(np.sin(2 * np.pi * f * T(.25)) * np.exp(-T(.25) / .06), a) for f, a in zip(rng.uniform(2600, 5200, 14), np.sort(rng.uniform(0, .6, 14)))]))
t = T(.35); save("scratch", flt(rng.standard_normal(len(t)), [700, 3500], "band") * np.abs(np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / t[-1]))
save("jingle", mixat(.9, [(jing(.3), a) for a in (0, .11, .22, .33, .5)]))
t = T(.4); save("splat", flt(rng.standard_normal(len(t)), 1400, "low") * np.exp(-t / .05) + .6 * np.sin(2 * np.pi * np.cumsum(180 * np.exp(-t / .1) + 40) / SR) * np.exp(-t / .1))
t = T(.45); save("slide", np.sin(2 * np.pi * np.cumsum(1300 - 1900 * t) / SR) * np.sin(np.pi * t / t[-1]) ** .6)

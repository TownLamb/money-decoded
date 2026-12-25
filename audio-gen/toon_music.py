"""Original cartoon backing tracks for Slick & Dex, one mood per episode (no samples, no copyrighted tunes).
Usage: python toon_music.py <out.wav> <seconds> <mood> [seed]   moods: heist swing surf disco miami chip spy march"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 44100; out, secs, mood = sys.argv[1], float(sys.argv[2]), sys.argv[3]; rng = np.random.default_rng(int(sys.argv[4]) if len(sys.argv) > 4 else 1)
def flt(x, f, k): return sosfilt(butter(2, f, k, fs=SR, output="sos"), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def T(d): return np.arange(int(d * SR)) / SR
def saw(f, t): return 2 * ((t * f) % 1) - 1
def sq(f, t, d=.5): return np.where((t * f) % 1 < d, 1., -1.)
ad = lambda t, a, d: np.minimum(t / a, 1) * np.exp(-t / d)
def pizz(m, d=.35): t = T(d); return flt(saw(hz(m), t) + .4 * sq(hz(m), t), 1700, "low") * ad(t, .002, .075)
def brass(m, d=.3): t = T(d + .08); v = 1 + .004 * np.sin(38 * t); x = sum(saw(hz(m) * v * k, t) for k in (1, 1.004, .5)); return flt(x, 2100, "low") * np.minimum(t / .025, 1) * np.minimum((t[-1] - t) / .07, 1) * .35
def tuba(m, d=.3): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .2 * np.sin(6 * np.pi * f * t)) * ad(t, .012, .2)
def bass(m, d=.3): t = T(d); return flt(saw(hz(m), t), 520, "low") * ad(t, .005, .2) * 1.7
def ubass(m, d=.4): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * ad(t, .006, .24)
def clar(m, d=.3): t = T(d + .05); f = hz(m) * (1 + .006 * np.sin(34 * t)); return sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((1, 1), (3, .4), (5, .2), (7, .08))) * np.minimum(t / .02, 1) * np.minimum((t[-1] - t) / .05, 1) * .6
def twang(m, d=.5): t = T(d); f = hz(m) * (1 + .02 * np.exp(-t / .03)); x = flt(saw(f, t) + sq(f, t, .3), 3200, "low") * ad(t, .002, .2); e = np.zeros(len(x) + 9000); e[:len(x)] = x; e[4400:4400 + len(x)] += .3 * x; return e * .7
def mar(m, d=.4): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / .03)) * ad(t, .002, .13)
def chip(m, d=.16): t = T(d); return sq(hz(m), t, .25) * ad(t, .002, .12) * .5
def org(m, d=.16): t = T(d); return sum(np.sin(2 * np.pi * hz(m) * k * t) / k for k in (1, 2, 3, 4)) * np.minimum(t / .006, 1) * np.minimum((t[-1] - t) / .02, 1) * .4
def kick(): t = T(.3); return np.sin(2 * np.pi * np.cumsum(48 + 120 * np.exp(-t / .035)) / SR) * np.exp(-t / .14)
def snare(): t = T(.2); return flt(rng.standard_normal(len(t)), [900, 5200], "band") * np.exp(-t / .055) * 1.4 + .3 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / .05)
def brush(): t = T(.16); return flt(rng.standard_normal(len(t)), 3000, "high") * np.sin(np.pi * t / t[-1]) * .5
def hat(o=0): t = T(.18 if o else .045); return flt(rng.standard_normal(len(t)), 7500, "high") * np.exp(-t / (.07 if o else .013))
def snap(): t = T(.08); return flt(rng.standard_normal(len(t)), [1600, 3600], "band") * np.exp(-t / .012) * 2.2
def shak(): t = T(.07); return flt(rng.standard_normal(len(t)), 6000, "high") * np.sin(np.pi * t / t[-1]) * .6
def cow(): t = T(.16); return (sq(562, t) + sq(845, t)) * np.exp(-t / .05) * .3
def tom(m): t = T(.28); return np.sin(2 * np.pi * np.cumsum(hz(m) * (1 + .5 * np.exp(-t / .03))) / SR) * np.exp(-t / .11)
m7 = lambda r: [r, r + 3, r + 7, r + 10]; M = lambda r: [r, r + 4, r + 7, r + 12]; mn = lambda r: [r, r + 3, r + 7, r + 12]; D7 = lambda r: [r, r + 4, r + 7, r + 10]
# bpm, swing, chords (bass root, notes), 8-bar lead as (step, note, len in 16ths)
S = dict(
 heist=(104, .16, [mn(57), mn(57), D7(52), mn(57), mn(62), mn(57), D7(52), mn(57)], [(0, 69, 2), (3, 72, 1), (4, 71, 2), (8, 69, 2), (10, 68, 2), (12, 69, 3)], [(0, 76, 2), (4, 75, 2), (8, 76, 1), (10, 72, 2), (13, 69, 2)]),
 swing=(138, .3, [M(60), D7(57), m7(62), D7(55), M(60), D7(53), m7(62), D7(55)], [(0, 76, 2), (3, 79, 2), (6, 76, 1), (8, 74, 2), (11, 72, 3)], [(2, 72, 2), (4, 74, 2), (6, 76, 2), (10, 79, 3), (14, 81, 1)]),
 surf=(150, 0, [mn(52), mn(52), M(48), M(50), mn(52), mn(57), M(59), mn(52)], [(0, 64, 1), (2, 64, 1), (3, 67, 1), (5, 66, 1), (7, 64, 1), (8, 71, 3), (12, 69, 2)], [(0, 76, 2), (3, 74, 2), (6, 71, 2), (8, 69, 1), (10, 67, 2), (13, 66, 2)]),
 disco=(118, 0, [m7(57), m7(57), D7(62), D7(62), m7(55), D7(60), M(53), D7(52)], [(0, 72, 1), (2, 72, 1), (3, 74, 1), (6, 76, 2), (10, 72, 1), (12, 69, 3)], [(0, 81, 2), (4, 79, 2), (7, 76, 1), (10, 74, 2), (14, 76, 1)]),
 miami=(108, 0, [mn(57), M(53), M(60), M(55), mn(57), M(53), M(55), D7(52)], [(0, 76, 1), (3, 76, 1), (6, 77, 1), (8, 76, 2), (11, 72, 2), (14, 74, 1)], [(0, 81, 2), (3, 79, 2), (6, 76, 2), (10, 77, 1), (12, 76, 3)]),
 chip=(132, 0, [M(60), M(55), mn(57), M(53), M(60), M(55), M(53), D7(55)], [(0, 72, 1), (2, 76, 1), (4, 79, 1), (6, 84, 2), (10, 79, 1), (12, 76, 2)], [(0, 84, 1), (1, 83, 1), (2, 84, 2), (6, 79, 2), (9, 81, 1), (12, 79, 3)]),
 spy=(96, .1, [mn(52), M(48), mn(45 + 12), D7(47), mn(52), M(48), M(54), D7(47)], [(0, 64, 2), (3, 67, 1), (6, 70, 4), (12, 69, 2)], [(0, 71, 3), (4, 70, 1), (5, 69, 1), (6, 67, 3), (10, 66, 2), (13, 64, 3)]),
 march=(122, .06, [M(60), M(60), D7(55), M(60), M(53), M(60), D7(55), M(60)], [(0, 72, 2), (3, 72, 1), (4, 76, 2), (8, 79, 2), (11, 76, 1), (12, 72, 3)], [(0, 81, 2), (4, 79, 2), (8, 77, 1), (10, 76, 1), (12, 74, 3)]))
bpm, sw, ch, l1, l2 = S[mood]; st16 = 60 / bpm / 4; bar = 16 * st16; N = int((secs + 3) * SR); L = {k: np.zeros(N) for k in ("d", "b", "c", "l")}
def at(b, s): return b * bar + (s + (sw * 2 if s % 4 == 2 else sw if s % 2 else 0)) * st16
def add(k, x, t, g=1.):
    i = int(t * SR)
    if 0 <= i < N: x = x[:N - i]; L[k][i:i + len(x)] += x * g
lead = dict(heist=clar, swing=brass, surf=twang, disco=brass, miami=mar, chip=chip, spy=twang, march=clar)[mood]
for b in range(int(secs / bar) + 2):
    c = ch[b % 8]; r = c[0] - 24 if c[0] >= 52 else c[0] - 12; full = b > 0; brk = b % 8 == 7
    for s in range(16):
        t = at(b, s)
        if mood in ("heist", "spy"):
            if s % 8 == 4: add("d", snap(), t, .8)
            if s % 4 == 2: add("d", brush(), t, .5)
            if full and s in (0, 7, 8): add("d", kick(), t, .7)
            if s % 4 == 0: add("b", ubass(r + [0, 3, 7, 5][s // 4]), t)
            if s % 4 == 2: [add("c", pizz(n), t, .5) for n in c[1:]]
            if mood == "spy" and s % 2 == 0: add("c", mar(c[(s // 2) % 4] + 12), t, .35)
        elif mood == "swing":
            if s in (0, 4, 8, 12): add("d", hat(1), t, .4); add("b", ubass(r + [0, 4, 7, 9][s // 4]), t)
            if s in (6, 14): add("d", hat(), t, .5)
            if full and s in (4, 12): add("d", snare(), t, .55)
            if full and s in (0, 8): add("d", kick(), t, .6)
            if s in (6, 10): [add("c", brass(n, .1), t, .35) for n in c[1:]]
        elif mood == "surf":
            if full and s in (0, 6, 8): add("d", kick(), t, .9)
            if full and s in (4, 10, 12): add("d", snare(), t, .7)
            if s % 2 == 0: add("d", hat(), t, .5); add("b", bass(r + (12 if s % 8 == 6 else 0), .18), t, .8)
            if s % 4 == 2: [add("c", twang(n, .12), t, .2) for n in c[:3]]
        elif mood == "disco":
            if s % 4 == 0: add("d", kick(), t, .95)
            if s % 4 == 2: add("d", hat(1), t, .55)
            if full and s in (4, 12): add("d", snare(), t, .7)
            if s % 2 == 0: add("b", bass(r + (12 if s % 4 == 2 else 0), .2), t, .9)
            if s in (3, 6, 11, 14): [add("c", org(n, .1), t, .5) for n in c]
        elif mood == "miami":
            if s in (0, 8): add("d", kick(), t, .9)
            if full and s in (3, 6, 11, 14): add("d", snare() if s in (6, 14) else tom(50), t, .6)
            add("d", shak(), t, .45 if s % 4 else .8)
            if s in (0, 3, 6, 8, 11, 14): add("b", ubass(r + (7 if s in (6, 14) else 0)), t, .9)
            if s in (2, 5, 7, 10, 13): [add("c", org(n, .09), t, .42) for n in c[1:]]
            if s in (0, 6, 12): add("d", cow(), t, .3)
        elif mood == "chip":
            if s % 4 == 0: add("d", kick(), t, .8)
            if full and s in (4, 12): add("d", snare(), t, .6)
            if s % 2 == 0: add("d", hat(), t, .4); add("b", chip(r + 12 + (12 if s % 4 else 0), .1), t, 1.1)
            add("c", chip(c[s % 4] + 12, .06), t, .35)
        else:
            if s in (0, 8): add("b", tuba(r + (7 if s else 0)), t); add("d", kick(), t, .6)
            if s in (4, 12): [add("c", pizz(n), t, .6) for n in c[1:]]; add("d", snare(), t, .5)
            if s in (6, 7, 14, 15) and full: add("d", snare(), t, .28)
        if brk and s >= 12: add("d", tom(57 - (s - 12) * 3), t, .7)
    if b % 4 != 3 or b < 2:
        shift = {0: 0}.get(b % 8, 0)
        for s, n, ln in (l1 if b % 2 == 0 else l2):
            near = min(range(n - 2, n + 3), key=lambda q: (min(abs((q - x) % 12) for x in c) > 0 and s % 4 == 0, abs(q - n)))  # land on chord tones
            add("l", lead(near + shift, ln * st16 * .9), at(b, s), .9)
m = .75 * L["d"] + .8 * L["b"] + .5 * L["c"] + .5 * L["l"]; m = np.tanh(m[:int(secs * SR)] * .8); n = int(1.0 * SR); m[-n:] *= np.linspace(1, 0, n)
sf.write(out, np.stack([m, m], 1) / np.max(np.abs(m)) * .9, SR)

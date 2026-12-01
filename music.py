# Story Creation Engine - royalty-free synthesized score: dark low pad in D minor, | by @ihpavanello (instagram.com/ihpavanello)
# drum pulse during battle sections and an optional swell. Usage:
#   python music.py <out.wav> <duration_s> [battle_start battle_end]
import sys, wave
import numpy as np

SR = 48000
out, dur = sys.argv[1], float(sys.argv[2])
g0, g1 = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else (None, None)
n = int(SR * dur); t = np.arange(n) / SR
rng = np.random.default_rng(3)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

def pad(freqs, a, b):
    s = np.zeros(n); m = (t >= a) & (t < b)
    env = np.clip(np.minimum((t - a) / 2.5, (b - t) / 2.5), 0, 1)
    for f in freqs:
        for det in (-0.12, 0, 0.12):
            s += np.sin(2 * np.pi * (f * (1 + det / 100)) * t + rng.random() * 6) * (0.6 if det else 1)
    return s * env * m / (len(freqs) * 2.2)

acordes = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]]  # Dm Bb C A
L = np.zeros(n); seg = 8.0; k = 0; a = 0.0
while a < dur:
    L += pad([midi(m) for m in acordes[k % 4]], a, min(dur, a + seg + 2.5)); a += seg; k += 1
L += 0.35 * np.sin(2 * np.pi * midi(38) * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.05 * t))  # drone grave
if g0 is not None:  # tambores de guerra
    for b in np.arange(g0, g1, 0.75):
        s = int(b * SR); k2 = np.arange(int(SR * 0.6)); tt = k2 / SR
        hit = np.sin(2 * np.pi * (45 + 60 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 6) * 0.9
        e = min(n, s + len(hit)); L[s:e] += hit[: e - s]
L *= np.clip(np.minimum(t / 2.0, (dur - t) / 3.0), 0, 1)
L = L / np.max(np.abs(L)) * 0.6
R = np.roll(L, int(SR * 0.012))
st = (np.stack([L, R], 1) * 32767).astype(np.int16)
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print("trilha ok", out, dur)

# Story Creation Engine - royalty-free synthesized sound effects (2-3 variations each). | by @ihpavanello (instagram.com/ihpavanello)
# Usage: python sfx.py <out-folder>   (build.mjs reads <story>/sfx/*.wav)
# Writes 48 kHz stereo WAV files.
import sys, os, wave
import numpy as np

SR = 48000
out = sys.argv[1] if len(sys.argv) > 1 else "sfx-pro"
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(42)

def t(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.uniform(-1, 1, int(SR * d))
def env(x, a=0.005, r=None, curve=4.0):
    n = len(x); e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r is None: e[na:] = np.exp(-np.linspace(0, curve, n - na))
    else:
        nr = int(r * SR); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return x * e
def lp(x, a):  # filtro passa-baixa de 1 polo (a: 0..1, menor = mais escuro)
    y = np.zeros_like(x); p = 0.0
    for i in range(len(x)): p += a * (x[i] - p); y[i] = p
    return y
def lp_var(x, a_arr):
    y = np.zeros_like(x); p = 0.0
    for i in range(len(x)): p += a_arr[i] * (x[i] - p); y[i] = p
    return y
def bp_var(x, a_arr):  # passa-faixa aproximado: lp(a) - lp(a/4)
    return lp_var(x, a_arr) - lp_var(x, a_arr * 0.25)
def sweep(f0, f1, d, shape=1.0):
    tt = t(d); k = (tt / d) ** shape; f = f0 + (f1 - f0) * k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def norm(x, peak=0.9): m = np.max(np.abs(x)) or 1; return x / m * peak
def stereo(x, width=0.0, delay_ms=0.0):
    d = int(delay_ms * SR / 1000); r = np.concatenate([np.zeros(d), x])[:len(x)]
    return np.stack([x * (1 - width / 2) + r * width / 2, r * (1 - width / 2) + x * width / 2], 1)
def pan_move(x, p0, p1):
    p = np.linspace(p0, p1, len(x)); return np.stack([x * (1 - np.clip(p, 0, 1)), x * (1 + np.clip(p, -1, 0))], 1)
def save(name, x, peak=0.9):
    if x.ndim == 1: x = stereo(x, 0.3, 7)
    x = norm(x, peak); x = np.int16(np.clip(x, -1, 1) * 32767)
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
    print(name, round(len(x) / SR, 2), "s")

# 1) impacto cinematográfico: sub drop + estalo de ruído + cauda
def boom(d=1.6, f0=110, f1=32):
    tt = t(d); sub = sweep(f0, f1, d, 0.35) * np.exp(-tt * 2.6)
    crack = env(lp(noise(0.25), 0.5), 0.001, None, 14); crack = np.pad(crack, (0, len(tt) - len(crack)))
    tail = lp(noise(d), 0.03) * np.exp(-tt * 3) * 0.6
    return np.tanh((sub * 1.2 + crack * 0.7 + tail) * 1.6)
save("boom", boom()); save("boom-curto", boom(0.7, 140, 45))

# 2) whooshes: ruído com filtro que abre e fecha + pan atravessando
def whoosh(d, top, side=1):
    n = int(SR * d); k = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
    a = 0.01 + top * k; x = bp_var(noise(d), a) * k
    return pan_move(x * 2.5, -0.7 * side, 0.7 * side)
save("whoosh-grave", whoosh(0.55, 0.08)); save("whoosh-medio", whoosh(0.4, 0.22, -1)); save("whoosh-agudo", whoosh(0.28, 0.5))
# whip: curtinho e seco, tipo chicote de câmera
def whip(d=0.18):
    n = int(SR * d); k = np.linspace(0, 1, n); e = np.exp(-((k - 0.35) ** 2) / 0.02)
    return pan_move(bp_var(noise(d), 0.05 + 0.6 * e) * e * 3, 0.8, -0.8)
save("whip", whip()); save("whip-2", whip(0.24))
# reverso (entra crescendo e corta seco)
def reverso(d=0.9):
    x = lp(noise(d), 0.25) * np.linspace(0, 1, int(SR * d)) ** 3
    x += sweep(300, 1800, d, 2) * np.linspace(0, 1, int(SR * d)) ** 4 * 0.3
    return x
save("reverso", reverso())

# 3) riser: ruído + senoide subindo, acelera no fim
def riser(d=1.4):
    tt = t(d); k = (tt / d)
    x = sweep(180, 1400, d, 2.2) * k ** 2 * 0.5 + bp_var(noise(d), 0.02 + 0.5 * k ** 2) * k ** 1.5 * 2
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(4 + 26 * k ** 2) / SR)
    return x * trem
save("riser", riser())

# 4) glitch digital: rajadas bitcrush + bipes quadrados aleatórios
def glitch(d=0.45, seed=1):
    g = np.random.default_rng(seed); n = int(SR * d); x = np.zeros(n); i = 0
    while i < n:
        L = int(SR * g.uniform(0.012, 0.05)); typ = g.integers(0, 3); seg = np.arange(min(L, n - i))
        if typ == 0: s = np.sign(np.sin(2 * np.pi * g.uniform(200, 2400) * seg / SR))
        elif typ == 1: s = np.repeat(g.uniform(-1, 1, len(seg) // 40 + 1), 40)[:len(seg)]
        else: s = np.zeros(len(seg))
        x[i:i + len(seg)] = s * g.uniform(0.3, 1); i += len(seg)
    return x * 0.6
save("glitch", glitch()); save("glitch-2", glitch(0.3, 7))

# 5) VHS: chiado de fita + zumbido 60 Hz + wow (oscilação)
def vhs(d=1.2):
    tt = t(d); hiss = lp(noise(d), 0.35) - lp(noise(d), 0.02) * 0.2
    hum = (np.sin(2 * np.pi * 60 * tt) + 0.5 * np.sin(2 * np.pi * 180 * tt)) * 0.25
    wob = sweep(900, 700, d) * 0.08 * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * tt))
    return env(hiss * 0.6 + hum + wob, 0.02, 0.2)
save("vhs", vhs())

# 6) tape stop: tom que desacelera (para "cai pra 330")
def tape_stop(d=0.8):
    tt = t(d); k = tt / d; f = 520 * (1 - k) ** 2 + 30
    ph = np.cumsum(f) / SR; x = (np.sin(2 * np.pi * ph) + 0.5 * np.sin(4 * np.pi * ph) + 0.3 * np.sign(np.sin(2 * np.pi * ph * 0.5)))
    return x * (1 - k) ** 0.6 * 0.6
save("tape-stop", tape_stop())

# 7) UI: clique, toque suave, tique de contador, tecla
def click(f=2400, d=0.03):
    tt = t(d); return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 260) + env(noise(d), 0.0005, None, 30) * 0.4
save("click", click()); save("click-2", click(1700, 0.035))
def tap(): tt = t(0.08); return np.sin(2 * np.pi * sweep(900, 400, 0.08).cumsum() * 0 + 2 * np.pi * 620 * tt) * np.exp(-tt * 70)
save("tap", tap())
save("tick", click(4200, 0.015), 0.5)
def teclas(n=6, gap=0.085, seed=3):
    g = np.random.default_rng(seed); x = np.zeros(int(SR * (n * gap + 0.1)))
    for k in range(n):
        c = click(g.uniform(1800, 3200), 0.04) * g.uniform(0.6, 1) + lp(env(noise(0.04), 0.0005, None, 40), 0.4) * 0.6
        s = int(SR * (k * gap + g.uniform(-0.01, 0.01))); s = max(0, s); x[s:s + len(c)] += c
    return x
save("teclas", teclas())

# 8) medidor digital subindo (bipes acelerando e subindo de tom)
def medidor(d=0.9, up=True):
    x = np.zeros(int(SR * d)); tt = 0.0; k = 0
    while tt < d - 0.03:
        frac = tt / d; f = (500 + 1600 * frac) if up else (2100 - 1600 * frac)
        b = np.sin(2 * np.pi * f * t(0.025)) * np.exp(-t(0.025) * 120); s = int(tt * SR); x[s:s + len(b)] += b
        tt += 0.09 * (1 - 0.75 * frac) if up else 0.03 + 0.09 * frac; k += 1
    return x
save("medidor-sobe", medidor()); save("medidor-desce", medidor(0.8, False))

# 9) sucesso (acorde maior subindo), notificação (3 notas), erro (buzz grave)
def nota(f, d, dec=6):
    tt = t(d); return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) + 0.1 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * dec)
def seq(notas, gap, d=0.5):
    x = np.zeros(int(SR * (gap * len(notas) + d)))
    for i, f in enumerate(notas): s = int(SR * gap * i); n = nota(f, d); x[s:s + len(n)] += n
    return x
save("sucesso", seq([659.3, 830.6, 987.8, 1318.5], 0.06, 0.7))
save("notificacao", seq([880, 1174.7, 1568], 0.09, 0.45))
def erro(d=0.35):
    tt = t(d); return np.sign(np.sin(2 * np.pi * 110 * tt)) * 0.5 * env(np.ones(len(tt)), 0.005, 0.08) * (1 + 0.3 * np.sin(2 * np.pi * 30 * tt))
save("erro", lp(erro(), 0.2))

# 10) pop de bolha e "thump" curto (punch-in de zoom)
def pop(f0=300, f1=1200, d=0.07):
    tt = t(d); return sweep(f0, f1, d, 0.5) * np.exp(-tt * 55)
save("pop", pop()); save("pop-2", pop(500, 1800, 0.06))
def thump(d=0.22):
    tt = t(d); return np.sin(2 * np.pi * sweep(160, 50, d).cumsum() * 0 + 2 * np.pi * np.cumsum(160 * np.exp(-tt * 25) + 45) / SR) * np.exp(-tt * 14)
save("thump", thump())

# 11) shimmer: brilho para revelar (Hi-Res), sino com reverb fake
def shimmer(d=1.2):
    x = np.zeros(int(SR * d))
    for i, f in enumerate([1568, 2093, 2637, 3136, 4186]):
        s = int(SR * i * 0.04); n = nota(f, d - i * 0.04, 3.5) * 0.4; x[s:s + len(n)] += n
    return x + lp(noise(d), 0.3) * np.exp(-t(d) * 4) * 0.05
save("shimmer", shimmer())

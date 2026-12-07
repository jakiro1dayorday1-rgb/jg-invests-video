"""Voice (Kokoro Heart) + synthesized sound effects for the 16.7 s What If motion test. No music.
Times are in seconds of the final clip (30 fps; hook holds 36 frames, so frames after 90 shift +1.2 s)."""
import sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt

SR = 48000
DUR = 500 / 30
VO = "/home/claude/slice-of-finance-pipeline/out/whatif-mock/vo/"
OUT = sys.argv[1]
rng = np.random.default_rng(7)
mix = np.zeros(int(DUR * SR) + SR)
sfx = np.zeros_like(mix)

def T(remapped_frame):           # clip-time of a remapped animation frame
    return (remapped_frame + (36 if remapped_frame >= 90 else 0)) / 30

def put(buf, t, x, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i] * g

def env(n, a=0.01, r=0.2):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r); return e

def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)

def whoosh(d=0.6, lo=300, hi=3000, up=True):
    n = int(d * SR); t = np.linspace(0, 1, n); noise = rng.standard_normal(n)
    out = np.zeros(n); k = 8
    for s in range(k):       # sweep the band across the sound
        a, b = s * n // k, (s + 1) * n // k
        c = lo * (hi / lo) ** ((s / k) if up else (1 - s / k))
        out[a:b] = band(noise, c * 0.7, min(c * 1.4, SR / 2 - 100))[a:b]
    shape = np.sin(np.pi * t) ** 1.5
    return out * shape / (np.abs(out).max() + 1e-9)

def pop(f0=900, d=0.09):
    n = int(d * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f0 * t * (1 - 0.4 * t / d)) * env(n, 0.002, 0.025)

def thud(d=0.45):
    n = int(d * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (70 - 30 * t / d) * t) * env(n, 0.004, 0.12) + 0.15 * band(rng.standard_normal(n), 200, 900) * env(n, 0.002, 0.03)

def tick(f0=2400):
    n = int(0.02 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f0 * t) * env(n, 0.0005, 0.004)

def riser(d=2.8):
    n = int(d * SR); t = np.arange(n) / SR
    f = 180 + 120 * (t / d) ** 2
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = 0.6 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.15 * band(rng.standard_normal(n), 800, 4000)
    shape = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.4)
    return tone * shape

def chime():
    n = int(1.6 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for k, (f, a) in enumerate([(880, 1), (1318.5, 0.6), (1760, 0.4), (2637, 0.2)]):
        out += a * np.sin(2 * np.pi * f * t) * env(n, 0.003, 0.5 - 0.08 * k)
    return out

# ---- sound effects (relative levels; the bus is set ~14 dB under the voice below)
put(sfx, 0.02, whoosh(0.7, 200, 2500, True), 0.7)          # slice rises
put(sfx, T(8) + 0.05, pop(820), 0.5)                       # "$100 a month."
put(sfx, T(20) + 0.05, pop(980), 0.5)                      # "20 years."
put(sfx, T(44), whoosh(0.35, 1500, 6000, True), 0.45)      # highlight wipe
put(sfx, T(100), whoosh(0.9, 3000, 300, False), 0.8)       # match cut into the logo
put(sfx, T(118), thud(), 0.9)                              # panel lands
put(sfx, T(150), riser(T(265) - T(150)), 0.28)             # line drawing through 2008
put(sfx, T(200), whoosh(0.45, 600, 3000, True), 0.55)      # newspaper slides in
put(sfx, T(218), whoosh(0.3, 2000, 7000, True), 0.35)      # red highlight wipe
put(sfx, T(292), whoosh(0.4, 3000, 600, False), 0.45)      # newspaper out
put(sfx, T(300), whoosh(2.4, 250, 2200, True), 0.55)       # zoom out to 2026
t, gap = T(318), 0.085
while t < T(392):                                          # counter ticks
    put(sfx, t, tick(2400 + rng.integers(-150, 150)), 0.35); t += gap
put(sfx, T(398), chime(), 0.55)                            # "it grew to"

# ---- voice
vo = {"hook_0.wav": 0.25, "crash_0.wav": T(148), "reveal_0.wav": T(330)}
v = np.zeros_like(mix)
for fn, t0 in vo.items():
    a, sr = sf.read(VO + fn, dtype="float64")
    if a.ndim > 1: a = a.mean(1)
    a = resample_poly(a, SR, sr)
    put(v, t0, a)
    print(f"{fn}: {t0:5.2f}s -> {t0 + len(a) / SR:5.2f}s")

rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
v *= 10 ** (-18 / 20) / rms(v)                     # voice around -18 dBFS RMS
sfx *= 10 ** (-32 / 20) / rms(sfx)                 # effects ~14 dB under the voice
mix = v + sfx
mix = mix[: int(DUR * SR)]
peak = np.abs(mix).max()
if peak > 0.89: mix *= 0.89 / peak
sf.write(OUT, np.stack([mix, mix], 1).astype(np.float32), SR)
print("wrote", OUT, f"{len(mix) / SR:.2f}s peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")

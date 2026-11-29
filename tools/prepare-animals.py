# Makes sounds/*.wav from the recordings in tools/sources: hiss down, the loudest moments held back and the rest
# brought up, so each is heard about as loud as the other animals under the same ceiling.
import wave, numpy as np
# name: source, how hard to hold back (0 none), level it starts at, hiss fades below, low cut Hz, soft start s
JOBS = {'frog': ('frog3', .62, .10, .012, 180, .012), 'cat': ('meow', .5, .18, .006, 180, .02), 'penguin': ('penguin1', .35, .3, .006, 180, .02)}
for name, (src, hold, start, hiss, low, rise) in JOBS.items():
    with wave.open(f'tools/sources/{src}.wav') as w: sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768
    X = np.fft.rfft(x, len(x) * 2); f = np.fft.rfftfreq(len(x) * 2, 1 / sr)
    X *= 1 / np.sqrt(1 + (f / 3800) ** 8) / np.sqrt(1 + (low / np.maximum(f, 1)) ** 4); x = np.fft.irfft(X)[:len(x)]; x /= abs(x).max()
    env = np.zeros_like(x); e = 0; a, r = np.exp(-1 / (sr * .0008)), np.exp(-1 / (sr * .018))
    for i, v in enumerate(abs(x)): e = (a if v > e else r) * e + (1 - (a if v > e else r)) * v; env[i] = e
    ahead = int(sr * .0015); env = np.concatenate([env[ahead:], np.full(ahead, env[-1])])
    y = x * np.minimum(1, (np.maximum(env, 1e-4) / start) ** -hold) * np.clip(env / hiss, 0, 1) ** 1.2
    if name == 'frog': y = np.tanh(y / abs(y).max() * 1.6)
    n, m = int(sr * rise), int(sr * .03); y[:n] *= np.linspace(0, 1, n); y[-m:] *= np.linspace(1, 0, m); y *= .98 / abs(y).max()
    with wave.open(f'sounds/{name}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y * 32767).astype('<i2').tobytes())
    print(name, round(len(y) / sr, 2), 's; crest %.1f to %.1f dB' % tuple(20 * np.log10(abs(v).max() / np.sqrt((v ** 2).mean())) for v in (x, y)))

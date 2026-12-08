import numpy as np, subprocess, wave, json, os, sys
SR = 44100; R = np.random.default_rng(7)
K = os.path.expandvars("$HF_WORKFLOWS/katana/scripts/sfx_lib"); S = "/home/user/sfxlib/shorts"
tm = json.load(open("timemap.json")); bp = tm["bp"]
def T(x):
    for k in range(1, len(bp)):
        x1, y1 = bp[k]
        if x <= x1:
            x0, y0 = bp[k - 1]; return y0 + (x - x0) * ((y1 - y0) / (x1 - x0) if x1 > x0 else 0)
    return bp[-1][1] + x - bp[-1][0]
END = round(T(79.85) + 1.4, 3); STOP = T(79.85)
N = int(SR * END)
def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768
cat = {s["file"]: s for s in json.load(open(S + "/catalog.json"))["sounds"]} if os.path.exists(S + "/catalog.json") else {}
def env(n, a=.004, r=.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4))
def note(m): return 440 * 2 ** ((m - 69) / 12)
def shaped_noise(n, lo=0, hi=SR / 2, tilt=0.0):
    X = np.fft.rfft(R.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    if tilt: m = m / np.maximum(f, 20) ** tilt
    y = np.fft.irfft(X * m, n); return y / (np.max(np.abs(y)) + 1e-9)
# ---------- synth sfx ----------
def tick(f=2400): n = int(SR * .045); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, .0005, .008)
def clock_ticks(d):
    out = np.zeros(int(SR * d)); t = 0.05; k = 0
    while t < d - .05:
        b = tick(2400 if k % 2 == 0 else 1900); i = int(t * SR); out[i:i + len(b)] += b[:len(out) - i]
        t += max(.07, .32 * (1 - t / d) ** 1.6); k += 1
    return out
def water_rush(d):
    n = int(SR * d); t = np.arange(n) / SR
    y = shaped_noise(n, 40, 1400, tilt=.5) * np.minimum(1, t / .5) * np.exp(-np.maximum(0, t - d * .45) / (d * .3))
    for _ in range(int(d * 14)):   # bubbles
        s = R.uniform(.2, d - .1); m = int(SR * R.uniform(.03, .07)); tt = np.arange(m) / SR; f0 = R.uniform(250, 600)
        b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.5 * tt / tt[-1])) / SR) * env(m, .002, .02) * .35
        i = int(s * SR); y[i:i + m] += b[:n - i]
    return y / np.max(np.abs(y))
def water_amb(d):
    n = int(SR * d); t = np.arange(n) / SR
    y = shaped_noise(n, 60, 900, tilt=.4) * (.6 + .4 * np.sin(2 * np.pi * .35 * t) ** 2)
    f = int(SR * .4); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y
def wind(d):
    n = int(SR * d); t = np.arange(n) / SR
    lo = shaped_noise(n, 150, 900, tilt=.3); hi = shaped_noise(n, 900, 3500)
    g = .55 + .45 * np.sin(2 * np.pi * .45 * t + 1) * np.sin(2 * np.pi * .13 * t)
    y = (lo * .8 + hi * .35 * g) * g
    f = int(SR * .6); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y / np.max(np.abs(y))
def womp():
    out = np.zeros(int(SR * 1.0))
    for k, (m, d) in enumerate([(55, .22), (54, .22), (53, .5)]):
        n = int(SR * d); t = np.arange(n) / SR; f = note(m) * (1 + .012 * np.sin(2 * np.pi * 6 * t) * (k == 2))
        ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(h * ph) / h for h in range(1, 8)) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .05)
        i = int(SR * [0, .24, .48][k]); out[i:i + n] += y
    return out / np.max(np.abs(out))
def toot():
    n = int(SR * .55); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(np.full(n, note(43)) * (1 - .03 * np.exp(-t * 12))) / SR
    y = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.minimum(1, t / .03) * np.minimum(1, (.55 - t) / .12); return y / np.max(np.abs(y))
def ding():
    n = int(SR * 1.4); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * note(84) * t) + .5 * np.sin(2 * np.pi * note(91) * t) + .25 * np.sin(2 * np.pi * note(84) * 2.76 * t)) * env(n, .002, .4); return y / np.max(np.abs(y))
# ---------- events: (new time, sound, gain, sync) ----------
def lib(p): return load(p)
def sh(f): return (load(f"{S}/{f}"), cat.get(f, {}).get("sync", 0.0))
ev = []
def add(t, snd, g, sync=0.0):
    if isinstance(snd, tuple): snd, sync = snd
    ev.append((t - sync, snd, g))
scene_cuts = {5.4: "whoosh/n10_soft_air_whoosh.ogg", 10.5: "whoosh/mm20_small_swish.ogg", 16.3: "whoosh/mm18_whip_transition.ogg",
              27.6: "whoosh/n10_soft_air_whoosh.ogg", 47.9: "whoosh/mm20_small_swish.ogg", 56.5: "whoosh/mm17_digital_swish.ogg",
              64.8: "whoosh/mm26_soft_sweep.ogg", 71.6: "whoosh/n09_light_air_whoosh.ogg", 75.0: "whoosh/mm20_small_swish.ogg"}
for t0, f in scene_cuts.items(): add(T(t0) - .12, sh(f), .55)
L = lambda t0, loc: T(t0) - .25 + loc   # scene-local time -> new time
POP, POP2, BLIP = sh("pop/n06_neutral_popup.ogg"), sh("pop/mm10_classic_pop.ogg"), sh("pop/mm11_digital_pop.ogg")
STAMP, THUD, HEAVY = sh("impact/mm41_small_stamp.ogg"), sh("impact/ar11_plate_impact_01.ogg"), sh("impact/ar12_plate_impact_02.ogg")
CHIME = sh("feedback/mm35_bright_confirm.ogg")
# S1
add(T(.15), POP, .45); add(T(1.7), THUD, .75); add(T(1.7), POP2, .5); add(T(1.9), BLIP, .4)
# S2 clock
add(L(5.4, .3), POP2, .45); add(T(5.4) - .1, clock_ticks(T(10.5) - T(5.4) + .1), .28)
add(T(7.5), sh("whoosh/ar01_short_swish_01.ogg"), .5); add(T(8.9), STAMP, .65); add(T(9.1), POP, .4)
# S3 day -> dark
add(T(11.5), STAMP, .6); add(T(11.7), POP, .4); add(T(14.6) - .05, lib(f"{K}/powerdown/kint__minimize_002.ogg"), .55)
# S4 speed
add(T(17.0), POP2, .5); add(T(17.3), POP, .38); add(T(19.3), POP, .38)
add(T(20.86) - .6, lib(f"{K}/riser/rs50__synth_misc_12.ogg"), .5); add(T(20.86), sh("whoosh/mm19_sharp_cut.ogg"), .5)
add(T(22.8), HEAVY, .8); add(T(23.0), POP, .38); add(T(25.3), lib(f"{K}/boom/ksci__lowFrequency_explosion_000.ogg"), .7); add(T(25.3), POP2, .4)
add(T(21.2), wind(T(27.6) - T(21.2)), .22)
# S5 weight
add(L(27.6, .4), POP2, .4); add(L(27.6, .6), BLIP, .3); add(T(28.3), CHIME, .45)
add(T(32.0), lib(f"{K}/ui_error/kint__error_003.ogg"), .5); add(T(33.3), STAMP, .65)
add(T(35.6) - .4, lib(f"{K}/ui_blip/kint__toggle_002.ogg"), .5); add(T(39.21) - .02, womp(), .42)
# S6a sea
add(T(40.6), POP, .4); add(T(42.2), sh("whoosh/ar02_short_swish_02.ogg"), .45); add(T(42.35), sh("whoosh/ar02_short_swish_02.ogg"), .35)
add(T(44.3), sh("whoosh/mm22_airy_move.ogg"), .45); add(T(46.1), HEAVY, .7)
# S6b flood
add(L(47.9, .2), POP, .4); add(L(47.9, .3), water_rush(3.6), .55); add(L(47.9, 1.5), water_amb(T(56.5) - T(47.9) - 1.0), .2)
add(T(50.1), THUD, .7); add(T(52.3), POP2, .45); add(T(52.45), toot(), .4)
# S7 storms
add(T(56.5) - .2, wind(T(64.8) - T(56.5) + .3), .3); add(T(57.2), POP, .4); add(T(60.3), HEAVY, .75); add(T(60.5), POP, .38)
# S8a satellite
add(T(65.5), POP, .4)
for k in range(2): add(L(64.8, .3 + k * 1.5), lib(f"{K}/ui_blip/kint__select_002.ogg"), .3)
add(T(68.6), lib(f"{K}/powerdown/kdig__zapThreeToneDown.ogg"), .45); add(T(68.6), sh("whoosh/mm26_soft_sweep.ogg"), .4)
add(T(70.0), lib(f"{K}/ui_error/kint__error_006.ogg"), .45)
# S8b TV static
add(L(71.6, .3), POP, .4)
st = lib(f"{K}/static/fstat__static1_excerpt_10s.ogg"); sd = T(75.0) - T(73.2) + .1; st = st[:int(SR * sd)].copy(); f = int(SR * .15); st[-f:] *= np.linspace(1, 0, f)
add(T(73.2), st, .3); add(T(73.2), THUD, .6)
# S9 end
add(T(76.6), CHIME, .4); add(T(78.6), STAMP, .55); add(T(78.65), ding(), .35)
# ---------- music ----------
def music():
    out = np.zeros(N); bpm = 100; beat = 60 / bpm; bar = 4 * beat
    MAJ = [[53, 57, 60, 64], [50, 53, 57, 60], [46, 50, 53, 57], [48, 52, 55, 58]]       # Fmaj7 Dm7 Bbmaj7 C7
    MIN = [[50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55]]       # Dm7 Bbmaj7 Gm7 A7
    tense0, tense1, fast0, fast1 = T(39.8) - .6, T(75.0) - .6, T(16.3) - .6, T(27.6) - .6
    hat = shaped_noise(int(SR * .05), 6500, 16000); snap = shaped_noise(int(SR * .12), 1200, 9000)
    def put(i, y, g):
        if 0 <= i < N: out[i:i + len(y)] += g * y[:N - i]
    nb = int(STOP / bar) + 1
    for b in range(nb):
        tb = b * bar
        tense = tense0 <= tb < tense1; fast = fast0 <= tb < fast1
        ch = (MIN if tense else MAJ)[b % 4]; s = int(tb * SR)
        e = min(N, int(min(tb + bar, STOP) * SR))
        if e <= s: break
        tt = np.arange(e - s) / SR
        pad = sum(np.sin(2 * np.pi * note(m - (12 if tense else 0)) * tt + .25 * np.sin(2 * np.pi * .3 * tt)) for m in ch) / 4
        out[s:e] += (.07 if tense else .05) * pad * np.minimum(1, tt / .3) * np.minimum(1, (tt[-1] - tt + 1e-3) / .2)
        pat = [0, 2, 1, 3, 2, None, 1, 3] if not tense else [0, None, 2, 1, None, 2, 3, None]
        for k, ix in enumerate(pat):   # marimba
            t = tb + k * beat / 2
            if ix is None or t >= STOP: continue
            m = ch[ix] + (12 if not tense else 0); n = int(SR * .4); tp = np.arange(n) / SR; fr = note(m)
            y = (np.sin(2 * np.pi * fr * tp) + .22 * np.sin(2 * np.pi * fr * 3.93 * tp) * np.exp(-tp * 30)) * env(n, .002, .16)
            put(int(t * SR), y, .11 if not tense else .09)
        for k, (pos, iv) in enumerate([(0, 0), (2, 0), (3.5, 7)]):   # plucked bass
            t = tb + pos * beat
            if t >= STOP: continue
            n = int(SR * .5); tp = np.arange(n) / SR; fr = note(ch[0] - 12 + iv)
            y = (np.sin(2 * np.pi * fr * tp) + .35 * np.sin(4 * np.pi * fr * tp) * np.exp(-tp * 12)) * env(n, .004, .22)
            put(int(t * SR), y, .2)
        for k in range(4):
            t = tb + k * beat
            if t >= STOP: continue
            if k in (0, 2) or (tense and k == 3):   # soft kick
                n = int(SR * .22); tp = np.arange(n) / SR; fr = 95 * np.exp(-tp * 28) + 45
                put(int(t * SR), np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, .001, .08), .26)
            if k in (1, 3): put(int(t * SR), snap * env(len(snap), .001, .03), .07)
        sub = 4 if fast else 2
        for k in range(4 * sub):   # shaker
            t = tb + k * beat / sub
            if t >= STOP: continue
            put(int(t * SR), hat * env(len(hat), .001, .015), .045 if k % 2 else .02)
    # glock sparkles on section changes
    for t in [0.0, T(16.3) - .2, T(27.6) - .2, T(75.0) - .2]:
        n = int(SR * .9); tp = np.arange(n) / SR
        for j, m in enumerate([84, 88, 91]):
            put(int((t + j * .07) * SR), (np.sin(2 * np.pi * note(m) * tp) + .3 * np.sin(2 * np.pi * note(m) * 2.76 * tp)) * env(n, .002, .3), .05)
    # final chord at the last word
    n = N - int(STOP * SR); tp = np.arange(n) / SR
    for j, m in enumerate([41, 53, 57, 60, 64, 69, 72]):
        i = int((STOP + .03 * j) * SR); nn = N - i; tq = np.arange(nn) / SR
        out[i:] += (.14 if m < 50 else .07) * (np.sin(2 * np.pi * note(m) * tq) + .2 * np.sin(2 * np.pi * note(m) * 3.93 * tq) * np.exp(-tq * 20)) * env(nn, .003, .9)
    f = int(SR * .25); out[:f] *= np.linspace(0, 1, f)
    f = int(SR * .5); out[-f:] *= np.linspace(1, 0, f)
    return out
# ---------- mix ----------
v = np.zeros(N); vy = load("voice_tight.wav")[:N]; v[:len(vy)] = vy
m = music(); fx = np.zeros(N)
gate = np.abs(v) > .02; vr = float(np.sqrt(np.mean(v[gate] ** 2))); vpk = float(np.max(np.abs(v)))
mg = np.abs(m) > 1e-4; m *= (vr * 10 ** (-9 / 20)) / float(np.sqrt(np.mean(m[mg] ** 2)))
envv = np.convolve(np.abs(v), np.ones(4410) / 4410, "same"); duck = 1 - .35 * np.clip(envv / (vr + 1e-9), 0, 1); m *= duck
for t, y, g in ev:
    i = int(t * SR); y = y / (np.max(np.abs(y)) + 1e-9) * g * .7 * vpk
    if i < 0: y = y[-i:]; i = 0
    if i < N: fx[i:i + len(y)] += y[:N - i]
mix = v + m + fx; mix /= max(1.0, np.max(np.abs(mix)) / .98)
def wr(p, x):
    with wave.open(p, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
wr("mix_raw.wav", mix); wr("music.wav", m); wr("sfx.wav", fx)
def db(x): return 20 * np.log10(float(np.sqrt(np.mean(x ** 2))) + 1e-12)
print(f"END {END}  STOP {STOP:.2f}  events {len(ev)}  voice gated rms {20*np.log10(vr):.1f} dBFS")
print(f"music rms vs voice (in speech): {db(m[gate]) - 20*np.log10(vr):.1f} dB ; in gaps: {db(m[~gate & (np.arange(N) < len(vy))]) - 20*np.log10(vr):.1f} dB ; sfx peak/voice peak {np.max(np.abs(fx))/vpk:.2f}")

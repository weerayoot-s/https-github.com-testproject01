#!/usr/bin/env python3
"""nfaudio.py - Night Flat music bed + SFX, mixed under the voice-over at -14 LUFS. No AI credits.

usage:
  python3 nfaudio.py list [--cat whoosh]          # browse the SFX libraries
  python3 nfaudio.py mix --voice voice_tight.wav --plan sfx_plan.json [--out mix_final.wav]

The plan (all times in seconds of the FINAL video):
{
  "end": 73.26,              # video length (music fades out here)
  "stop": 71.86,             # the beat stops here and a final chord rings (usually the end of the last word)
  "bpm": 100, "music_db": -9, "duck": 0.35,   # music level vs voice (gated RMS) and extra dip while speaking
  "tense": [[34.4, 66.7]],   # spans in a minor key (worry / danger); default key is a playful F major
  "fast":  [[13.5, 24.1]],   # spans with a 16th-note shaker (speed / excitement)
  "sparkles": [0, 13.3],     # glockenspiel sparkle times (section changes)
  "events": [ {"t": 1.45, "s": "impact/ar11_plate_impact_01", "g": 0.75}, ... ]
}
Event sound "s":
  "<cat>/<file>"         recorded library (shorts set: whoosh, pop, impact, feedback, click, keys, paper,
                         data, glitch, camera); its catalog sync point is placed on t
  "katana:<cat>/<file>"  katana set (boom, powerdown, poweron, riser, static, ui_blip, ui_error, scan, ...)
  "synth:<name>"         clock_ticks, water_rush, water_amb, wind (these take "d" seconds), womp, toot, ding, tick, pop
"g" is loudness 0..1 (1 = peak at 0.7x the voice peak); "d" trims a library sound / sets a synth length.
Writes music.wav, sfx.wav, mix_raw.wav and the normalized 48 kHz stereo --out.
"""
import argparse, hashlib, json, os, subprocess, sys, wave, zipfile
import numpy as np

SR = 44100
R = np.random.default_rng(7)
KAT = os.path.join(os.environ.get("HF_WORKFLOWS", "/home/user/.higgsfield/workflows"), "katana/scripts/sfx_lib")
SH_URL = "https://static-public-media.higgsfield.ai/ai-reels-presets/c1485e0c-e69e-4e3c-9f73-95ed139cf275.zip"
SH_SHA = "f4b1d250eadd1f9f2a90c13f8294095a23c16d4861a6d029de8631c6ebf77779"
SH = os.path.expanduser("~/.cache/nf-sfx/shorts")


def shorts_dir():
    if not os.path.exists(os.path.join(SH, "catalog.json")):
        os.makedirs(SH, exist_ok=True); z = SH + ".zip"
        subprocess.run(["curl", "-sSfL", "-o", z, SH_URL], check=True)   # the CDN refuses urllib's user agent
        if hashlib.sha256(open(z, "rb").read()).hexdigest() != SH_SHA: sys.exit("shorts SFX zip hash mismatch")
        zipfile.ZipFile(z).extractall(SH)
    return SH


def catalog():
    return {s["file"]: s for s in json.load(open(os.path.join(shorts_dir(), "catalog.json")))["sounds"]}


def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768


def env(n, a=.004, r=.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4))


def note(m): return 440 * 2 ** ((m - 69) / 12)


def shaped_noise(n, lo=0, hi=SR / 2, tilt=0.0):
    X = np.fft.rfft(R.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    if tilt: m = m / np.maximum(f, 20) ** tilt
    y = np.fft.irfft(X * m, n); return y / (np.max(np.abs(y)) + 1e-9)

# ---------------- synthesized sfx ----------------
def s_tick(d=None, f=2400): n = int(SR * .045); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, .0005, .008)
def s_pop(d=None):
    n = int(SR * .14); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(900 - 500 * t / .14) / SR) * env(n, .002, .05)
def s_clock_ticks(d=4.0):   # accelerating tick-tock
    out = np.zeros(int(SR * d)); t, k = 0.05, 0
    while t < d - .05:
        b = s_tick(f=2400 if k % 2 == 0 else 1900); i = int(t * SR); out[i:i + len(b)] += b[:len(out) - i]
        t += max(.07, .32 * (1 - t / d) ** 1.6); k += 1
    return out
def s_water_rush(d=3.6):   # flood: low rush + bubbles
    n = int(SR * d); t = np.arange(n) / SR
    y = shaped_noise(n, 40, 1400, tilt=.5) * np.minimum(1, t / .5) * np.exp(-np.maximum(0, t - d * .45) / (d * .3))
    for _ in range(int(d * 14)):
        s = R.uniform(.2, d - .1); m = int(SR * R.uniform(.03, .07)); tt = np.arange(m) / SR; f0 = R.uniform(250, 600)
        b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.5 * tt / tt[-1])) / SR) * env(m, .002, .02) * .35
        i = int(s * SR); y[i:i + m] += b[:n - i]
    return y
def s_water_amb(d=5.0):
    n = int(SR * d); t = np.arange(n) / SR
    y = shaped_noise(n, 60, 900, tilt=.4) * (.6 + .4 * np.sin(2 * np.pi * .35 * t) ** 2)
    f = int(SR * .4); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y
def s_wind(d=5.0):
    n = int(SR * d); t = np.arange(n) / SR
    g = .55 + .45 * np.sin(2 * np.pi * .45 * t + 1) * np.sin(2 * np.pi * .13 * t)
    y = (shaped_noise(n, 150, 900, tilt=.3) * .8 + shaped_noise(n, 900, 3500) * .35 * g) * g
    f = int(SR * .6); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); return y
def s_womp(d=None):   # sad "womp womp womp"
    out = np.zeros(int(SR * 1.0))
    for k, (m, dd) in enumerate([(55, .22), (54, .22), (53, .5)]):
        n = int(SR * dd); t = np.arange(n) / SR; f = note(m) * (1 + .012 * np.sin(2 * np.pi * 6 * t) * (k == 2))
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = sum(np.sin(h * ph) / h for h in range(1, 8)) * np.minimum(1, t / .02) * np.minimum(1, (dd - t) / .05)
        i = int(SR * [0, .24, .48][k]); out[i:i + n] += y
    return out
def s_toot(d=None):   # little boat horn
    n = int(SR * .55); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(np.full(n, note(43)) * (1 - .03 * np.exp(-t * 12))) / SR
    return (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.minimum(1, t / .03) * np.minimum(1, (.55 - t) / .12)
def s_ding(d=None):
    n = int(SR * 1.4); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * note(84) * t) + .5 * np.sin(2 * np.pi * note(91) * t) + .25 * np.sin(2 * np.pi * note(84) * 2.76 * t)) * env(n, .002, .4)
SYNTH = {"tick": s_tick, "pop": s_pop, "clock_ticks": s_clock_ticks, "water_rush": s_water_rush, "water_amb": s_water_amb,
         "wind": s_wind, "womp": s_womp, "toot": s_toot, "ding": s_ding}


def resolve(spec, d=None, cat=None):
    """-> (samples, sync seconds)"""
    if spec.startswith("synth:"):
        fn = SYNTH[spec[6:]]; return (fn(d) if d else fn()), 0.0
    if spec.startswith("katana:"):
        f = spec[7:] if spec.endswith(".ogg") else spec[7:] + ".ogg"; y, sync = load(os.path.join(KAT, f)), 0.0
    else:
        f = spec if spec.endswith(".ogg") else spec + ".ogg"; y = load(os.path.join(shorts_dir(), f))
        sync = (cat or {}).get(f, {}).get("sync", 0.0)
    if d:
        y = y[:int(SR * d)].copy(); fo = min(len(y), int(SR * .15)); y[-fo:] *= np.linspace(1, 0, fo)
    return y, sync

# ---------------- music ----------------
MAJ = [[53, 57, 60, 64], [50, 53, 57, 60], [46, 50, 53, 57], [48, 52, 55, 58]]   # Fmaj7 Dm7 Bbmaj7 C7
MIN = [[50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55]]   # Dm7 Bbmaj7 Gm7 A7


def music(plan, N):
    out = np.zeros(N); beat = 60 / plan.get("bpm", 100); bar = 4 * beat; STOP = plan["stop"]
    inside = lambda t, spans: any(a - .6 <= t < b - .6 for a, b in spans)
    hat = shaped_noise(int(SR * .05), 6500, 16000); snap = shaped_noise(int(SR * .12), 1200, 9000)
    def put(i, y, g):
        if 0 <= i < N: out[i:i + len(y)] += g * y[:N - i]
    for b in range(int(STOP / bar) + 1):
        tb = b * bar; tense = inside(tb, plan.get("tense", [])); fast = inside(tb, plan.get("fast", []))
        ch = (MIN if tense else MAJ)[b % 4]; s = int(tb * SR); e = min(N, int(min(tb + bar, STOP) * SR))
        if e <= s: break
        tt = np.arange(e - s) / SR
        pad = sum(np.sin(2 * np.pi * note(m - (12 if tense else 0)) * tt + .25 * np.sin(2 * np.pi * .3 * tt)) for m in ch) / 4
        out[s:e] += (.07 if tense else .05) * pad * np.minimum(1, tt / .3) * np.minimum(1, (tt[-1] - tt + 1e-3) / .2)
        pat = [0, None, 2, 1, None, 2, 3, None] if tense else [0, 2, 1, 3, 2, None, 1, 3]
        for k, ix in enumerate(pat):   # marimba
            t = tb + k * beat / 2
            if ix is None or t >= STOP: continue
            fr = note(ch[ix] + (0 if tense else 12)); n = int(SR * .4); tp = np.arange(n) / SR
            put(int(t * SR), (np.sin(2 * np.pi * fr * tp) + .22 * np.sin(2 * np.pi * fr * 3.93 * tp) * np.exp(-tp * 30)) * env(n, .002, .16), .09 if tense else .11)
        for pos, iv in [(0, 0), (2, 0), (3.5, 7)]:   # plucked bass
            t = tb + pos * beat
            if t >= STOP: continue
            n = int(SR * .5); tp = np.arange(n) / SR; fr = note(ch[0] - 12 + iv)
            put(int(t * SR), (np.sin(2 * np.pi * fr * tp) + .35 * np.sin(4 * np.pi * fr * tp) * np.exp(-tp * 12)) * env(n, .004, .22), .2)
        for k in range(4):
            t = tb + k * beat
            if t >= STOP: continue
            if k in (0, 2) or (tense and k == 3):   # soft kick
                n = int(SR * .22); tp = np.arange(n) / SR
                put(int(t * SR), np.sin(2 * np.pi * np.cumsum(95 * np.exp(-tp * 28) + 45) / SR) * env(n, .001, .08), .26)
            if k in (1, 3): put(int(t * SR), snap * env(len(snap), .001, .03), .07)
        sub = 4 if fast else 2
        for k in range(4 * sub):   # shaker
            t = tb + k * beat / sub
            if t < STOP: put(int(t * SR), hat * env(len(hat), .001, .015), .045 if k % 2 else .02)
    for t in plan.get("sparkles", []):
        n = int(SR * .9); tp = np.arange(n) / SR
        for j, m in enumerate([84, 88, 91]):
            put(int((t + j * .07) * SR), (np.sin(2 * np.pi * note(m) * tp) + .3 * np.sin(2 * np.pi * note(m) * 2.76 * tp)) * env(n, .002, .3), .05)
    for j, m in enumerate([41, 53, 57, 60, 64, 69, 72]):   # final F chord at STOP
        i = int((STOP + .03 * j) * SR); nn = N - i
        if nn <= 0: continue
        tq = np.arange(nn) / SR
        out[i:] += (.14 if m < 50 else .07) * (np.sin(2 * np.pi * note(m) * tq) + .2 * np.sin(2 * np.pi * note(m) * 3.93 * tq) * np.exp(-tq * 20)) * env(nn, .003, .9)
    f = int(SR * .25); out[:f] *= np.linspace(0, 1, f)
    f = int(SR * .5); out[-f:] *= np.linspace(1, 0, f)
    return out


def wr(p, x):
    with wave.open(p, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def loudnorm(src, dst):
    r = subprocess.run(["ffmpeg", "-nostdin", "-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", src, "-af", af, "-ar", "48000", "-ac", "2", dst], check=True)


def mix(a):
    plan = json.load(open(a.plan)); N = int(SR * plan["end"]); cat = catalog()
    v = np.zeros(N); vy = load(a.voice)[:N]; v[:len(vy)] = vy
    gate = np.abs(v) > .02; vr = float(np.sqrt(np.mean(v[gate] ** 2))); vpk = float(np.max(np.abs(v)))
    if not gate.any():  # silent / no voice-over (music + SFX demo): assume a typical voice level
        gate[:] = False; vr, vpk = 0.08, 0.35
    m = music(plan, N) if plan.get("music", True) else np.zeros(N)
    if np.any(m):
        mg = np.abs(m) > 1e-4; m *= vr * 10 ** (plan.get("music_db", -9) / 20) / float(np.sqrt(np.mean(m[mg] ** 2)))
        envv = np.convolve(np.abs(v), np.ones(4410) / 4410, "same"); m *= 1 - plan.get("duck", .35) * np.clip(envv / (vr + 1e-9), 0, 1)
    fx = np.zeros(N)
    for e in plan["events"]:
        y, sync = resolve(e["s"], e.get("d"), cat); sync = e.get("sync", sync)
        y = y / (np.max(np.abs(y)) + 1e-9) * e.get("g", .5) * .7 * vpk
        i = int((e["t"] - sync) * SR)
        if i < 0: y = y[-i:]; i = 0
        if i < N: fx[i:i + len(y)] += y[:N - i]
    out = v + m + fx; out /= max(1.0, np.max(np.abs(out)) / .98)
    wr("music.wav", m); wr("sfx.wav", fx); wr("mix_raw.wav", out); loudnorm("mix_raw.wav", a.out)
    db = lambda x: 20 * np.log10(float(np.sqrt(np.mean(x ** 2))) + 1e-12)
    print(f"{len(plan['events'])} events | music vs voice: {db(m[gate]) - 20 * np.log10(vr):.1f} dB while speaking, "
          f"{db(m[~gate & (np.arange(N) < len(vy))]) - 20 * np.log10(vr):.1f} dB in pauses | sfx peak/voice peak {np.max(np.abs(fx)) / vpk:.2f} -> {a.out}")


def list_(a):
    cat = catalog(); cats = {}
    for f, s in cat.items(): cats.setdefault(s["cat"], []).append(s)
    for c, ss in sorted(cats.items()):
        if a.cat and a.cat != c: continue
        print(f"== {c} (shorts)")
        for s in ss: print(f"  {s['file'][:-4]:42s} {s['dur']:.2f}s  {s['use']}")
    for c in sorted(os.listdir(KAT)) if os.path.isdir(KAT) else []:
        p = os.path.join(KAT, c)
        if not os.path.isdir(p) or (a.cat and a.cat != c): continue
        print(f"== katana:{c}\n  " + "  ".join(sorted(f[:-4] for f in os.listdir(p) if f.endswith(".ogg"))))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest="cmd", required=True)
    l = sp.add_parser("list"); l.add_argument("--cat")
    x = sp.add_parser("mix"); x.add_argument("--voice", required=True); x.add_argument("--plan", required=True); x.add_argument("--out", default="mix_final.wav")
    a = ap.parse_args(); (list_ if a.cmd == "list" else mix)(a)

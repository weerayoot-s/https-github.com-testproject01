# Soundtrack of the example story (60 s): ambience + SFX (one distinct sound per event) + music at 150 BPM. numpy only.
# python3 audio.py <out_dir>   (tools/build.js runs it with PYTHONPATH=tools)
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import numpy as np, audiokit
audiokit.init(60.0, seed=7)
from audiokit import *
# ---------------- ambience ----------------
cr = crickets()
gc = gate([(0, 0), (.6, 1), (21.3, 1), (21.6, .25), (23.1, .25), (23.3, 1), (28.5, 1), (28.7, 0), (33.5, 0), (33.65, 1.25), (35.75, 1.25), (35.85, 0), (45.8, 0), (46.4, 1), (60, 1)])
amb += cr * gc[:, None] * .05
hum = bp(noise(DUR), 30, 160); hum /= np.abs(hum).max(); amb += np.stack([hum, np.roll(hum, 4801)], 1) * .035 * gate([(0, 0), (.5, 1), (28.6, 1), (29.6, .3), (45.9, .3), (46.5, 1), (59.5, 1), (60, 0)])[:, None]
# wind (sky) + meteor roar
w = bp(noise(DUR), 180, 1100); w /= np.abs(w).max(); wl = bp(noise(DUR), .15, 1.2); wl = .6 + .4 * wl / np.abs(wl).max()
sfx += np.stack([w, np.roll(w, 9001)], 1) * (wl * gate([(29.4, 0), (29.9, .2), (31.2, .26), (33.3, .12), (33.6, 0), (35.8, 0), (36.3, .12), (39.8, .2), (40.4, .12), (44.3, .0)]))[:, None]
ro = bp(noise(DUR), 60, 1500); ro /= np.abs(ro).max(); sfx += np.stack([ro, np.roll(ro, 7001)], 1) * gate([(40.0, 0), (40.4, .12), (42.2, .3), (43.6, .36), (44.28, .6), (44.3, 0)])[:, None]
# ---------------- SFX timeline ----------------
put(sfx, 3.62, swish(.16), .30, .2)                                     # Ton points the racket
put(sfx, 4.95, swish(.12, 2000, 6000), .16, .2)                           # racket back on shoulder
put(sfx, 9.72, swish(.1, 2500, 8000), .14, -.1)                           # toss
HITS = [(10.2, 0, .1), (11.8, 1, -.15), (13.3, 0, .3), (14.8, 1, -.1), (16.0, 0, -.35), (17.0, 1, -.2), (18.0, 0, .25), (18.9, 1, -.25), (20.2, 0, .05)]
for i, (t0, hv, pan) in enumerate(HITS):
    off = i in (6, 7)
    put(sfx, t0 - .09, swish(.13 if not hv else .1), (.34 if not hv else .2) * (.5 if off else 1), pan)
    put(sfx, t0, pok(bool(hv)), (.8 if hv else .7) * (.55 if off else 1) * (1.25 if i == 8 else 1), pan)
put(sfx, 12.82, squeak(), .2, .2); put(sfx, 13.04, thud(90, .14), .5, .3); put(sfx, 13.06, scrape(.22), .16, .3)      # lunge
put(sfx, 15.12, squeak(.06, 2700), .16, 0); put(sfx, 16.1, thud(70, .2), .6, -.3); put(sfx, 16.12, scrape(.34), .26, -.3)  # dive + belly slide
put(sfx, 19.93, squeak(.08, 2200), .2, 0); put(sfx, 20.56, thud(85, .14), .45, 0); put(sfx, 20.86, thud(60, .22, 18), .75, 0); put(sfx, 20.88, scrape(.2), .14, 0)  # jump, land, butt
put(sfx, 21.4, whistle(1.9, 500, 2300, 6, .8, lambda t: np.minimum(1, t / .05) * (1 - t) ** .7), .2, 0)   # shuttle climbs
put(sfx, 24.35, thud(55, .5, 7), .9, 0); put(sfx, 24.33, swish(.1, 300, 2500), .3, 0)                          # the switch flips
put(sfx, 25.7, stomp(), .7, .25); put(sfx, 26.08, stomp(), .75, -.25)                                         # two stomps
rm = bp(noise(2.7), 25, 110); rm /= np.abs(rm).max(); tr = tt(2.7); put(sfx, 26.0, rm * (tr / 2.7) ** 1.6 * (1 + .3 * np.sin(2 * np.pi * 13 * tr)), .8, 0)   # rumble
put(sfx, 26.6, knock(140, .3) * 1.0, .7, 0); put(sfx, 26.6, bn(.5, 300, 3000) * np.exp(-tt(.5) * 9), .4, 0)   # ground cracks
for k in range(34): tk = 26.75 + 1.85 * rng.uniform(0, 1) ** .7; put(sfx, tk, bn(.012, 2500, 9000) * bell(.012), rng.uniform(.06, .16), rng.uniform(-.7, .7))  # pebbles
put(sfx, 28.6, boom(1.6), .68, 0); put(sfx, 28.6, whistle(1.1, 180, 1500, 0, 1.3, lambda t: np.minimum(1, t / .03) * (1 - t) ** 1.2), .22, 0); put(sfx, 28.62, whoosh(.9, 150, 3000, .2), .6, 0)   # launch
put(sfx, 30.45, whoosh(.9, 250, 4200, .45), .8, 0); put(sfx, 30.5, whistle(.8, 900, 380, 0, 1, lambda t: np.sin(np.pi * t) ** 2), .12, 0)      # passes the camera
td = tt(.7); put(sfx, 33.15, (np.sin(2 * np.pi * 2637 * td) + .3 * np.sin(2 * np.pi * 5274 * td)) * dec(.7, 7), .16, .1)                       # twinkle
put(sfx, 38.6, metal([3100, 4700, 6300, 7900], .38, 11), .18, 0); put(sfx, 38.58, swish(.09, 3000, 9000), .14, 0)                            # the eyes
for th in [36.2, 37.2, 38.0, 39.0, 39.45]: put(sfx, th, thud(52, .3, 12), .4, 0)                                                         # slow heartbeat
put(sfx, 39.78, swish(.14, 800, 5000), .5, 0); put(sfx, 39.9, pok(True), 1.0, 0); put(sfx, 39.9, boom(1.1), .58, 0); put(sfx, 39.9, bn(.07, 800, 8000) * np.exp(-tt(.07) * 60), 1.0, 0)  # SMASH
put(sfx, 40.05, whistle(4.25, 2100, 330, 0, 1.25, lambda t: np.minimum(1, t / .02) * (.25 + .75 * t ** 1.5)), .26, 0)                      # falling whistle
put(sfx, 44.3, boom(2.2), .82, 0); put(sfx, 44.3, bn(.5, 300, 5000) * np.exp(-tt(.5) * 9), .5, 0)                                        # IMPACT
for k in range(16): tk = 44.5 + rng.uniform(0, 1.15); put(sfx, tk, knock(rng.uniform(260, 950), .07), rng.uniform(.12, .3), rng.uniform(-.8, .8))   # debris
put(sfx, 44.72, knock(420, .08), .35, -.7); put(sfx, 45.02, knock(610, .08), .3, -.8); put(sfx, 44.9, metal([520, 1340, 2110, 3170], .35, 10), .32, .7)   # stools, bike
tn = tt(2.0); put(sfx, 44.45, np.sin(2 * np.pi * 3800 * tn) * np.minimum(1, tn / .3) * np.exp(-tn * 1.6), .018, 0)                         # ears ringing
put(sfx, 46.2, whistle(1.3, 1500, 600, 7, 1, lambda t: np.sin(np.pi * t) ** 1.5), .07, -.4)                                             # Ton far overhead
put(sfx, 48.72, bn(.22, 250, 2200) * bell(.22, .2, 1), .3, 0); put(sfx, 48.72, thud(80, .1, 40), .25, 0)                                 # Lung touches down
sz = bn(2.4, 3500, 11000) * (.4 + .6 * (rng.random(int(2.4 * SR)) > .97).astype(float)); put(sfx, 50.0, sz * np.exp(-tt(2.4) * .9) * np.minimum(1, tt(2.4) / .05), .07, 0)   # crater sizzle
put(sfx, 51.75, bn(.03, 1800, 5200) * bell(.03), .4, .4); tb = tt(.5); put(sfx, 51.78, (np.sin(2 * np.pi * 1760 * tb) + .35 * np.sin(2 * np.pi * 3520 * tb)) * dec(.5, 9), .2, .4)   # chalk + ding
put(sfx, 52.45, whistle(.65, 1900, 420, 0, 1.2, lambda t: np.minimum(1, t / .05) * (.4 + .6 * t)), .2, 0)                               # Ton falls back
put(sfx, 53.1, thud(62, .3, 12), .8, 0); put(sfx, 53.1, bn(.07, 400, 3200) * np.exp(-tt(.07) * 50), .6, 0); put(sfx, 53.5, thud(70, .14), .35, 0)   # splat + bounce
put(sfx, 54.16, squeak(.05, 3000), .1, 0); put(sfx, 54.64, squeak(.05, 3200), .08, 0)                                                # twitch
k = 0; t0 = 55.35
while t0 < 57.3: put(sfx, t0, tweet(), .13, np.sin(k * 1.3)); put(sfx, t0 + .13, tweet(), .1, np.sin(k * 1.3 + .4)); t0 += .46; k += 1   # dizzy birds
put(sfx, 57.95, swish(.2, 1200, 5000), .2, 0); tw = tt(.14); put(sfx, 58.18, (np.sin(2 * np.pi * 540 * tw) + .5 * np.sin(2 * np.pi * 1090 * tw)) * np.exp(-tw * 42) + bn(.14, 1500, 6000) * np.exp(-tw * 200) * .5, .7, 0); put(sfx, 58.2, boing(), .3, 0)   # racket bonk
put(sfx, 58.62, knock(380, .06), .2, -.2)                                                                                           # racket settles
# ---------------- music ----------------
BARS = {'Am': dict(b=[45, None, 52, None, 57, None, 55, 56], c=[57, 60, 64]), 'Am2': dict(b=[45, None, 52, None, 57, None, 55, 52], c=[57, 60, 64]), 'Dm': dict(b=[50, None, 45, None, 50, None, 53, 52], c=[57, 62, 65]), 'E7': dict(b=[52, None, 47, None, 52, None, 56, 59], c=[56, 62, 64])}
MEL = {'Am': [76, None, 72, None, 69, 72, 76, None], 'Am2': [77, 76, 72, None, 69, None, None, 68], 'Dm': [69, None, 74, None, 77, 74, 72, None], 'E7': [71, 68, 71, 74, 76, None, 80, None]}
SEQ = ['Am', 'Am2', 'Dm', 'E7']
def bar(t0, name, lvl, tr=0, stop=1e9):  # lvl 1: bass+pizz+shaker, 2: +kick, wood, marimba ; 0: bass only (soft)
    B = BARS[name]
    for i in range(8):
        t = t0 + i * .2
        if t >= stop: break
        if B['b'][i] is not None: put(mus, t, bass(B['b'][i] + tr, .36), .3 if lvl else .22, 0)
        if lvl >= 1:
            if i in (2, 6): [put(mus, t + j * .006, pluck(m + tr, .45), .1, -.3 + j * .3) for j, m in enumerate(B['c'])]
            put(mus, t, shaker(), .05 if i % 2 else .028, .4)
        if lvl >= 2:
            if i in (0, 4): put(mus, t, kick(), .42, 0)
            if i in (3, 7): put(mus, t, wood(), .1, -.4)
            if MEL[name][i] is not None: put(mus, t, marimba(MEL[name][i] + tr, .5), .16, .15)
# intro
put(mus, .3, pad([57, 60, 64, 69], 3.0, 1.2, 1.0), .05, 0)
for t0, m in [(.7, 76), (1.5, 72), (2.3, 69), (2.7, 71)]: put(mus, t0, marimba(m, .7), .12, .1)
for i, t0 in enumerate([3.0, 4.6, 6.2]): bar(t0, SEQ[i], 1)
bar(7.8, 'E7', 0, 0, 8.8)
put(mus, 7.62, brass(lambda t: mtof(57) * (mtof(50) / mtof(57)) ** (t ** 1.5), .85, 4), .075, -.2)       # trombone "yawn"
put(mus, 5.95, brass(lambda t: mtof(33) + 0 * t, .5), .11, 0); put(mus, 5.95, kick(), .3, 0)               # tuba note: Lung
for t0 in (9.0, 9.2, 9.3): put(mus, t0, wood(1200), .12, -.3)
for i, t0 in enumerate([9.4, 11.0, 12.6, 14.2, 15.8, 17.4, 19.0, 20.6, 22.2, 23.8]): bar(t0, SEQ[i % 4], 2, 2 if t0 >= 17.39 else 0, 24.34)
for i in range(16): t0 = 17.4 + i * .1 if False else None
# the switch: music cuts, sting
st = brass(lambda t: mtof(33) + 0 * t, 1.3, 0) * np.exp(-tt(1.3) * 2.2) + brass(lambda t: mtof(45) + 0 * t, 1.3, 0) * np.exp(-tt(1.3) * 2.6) * .7 + brass(lambda t: mtof(52) + 0 * t, 1.3, 0) * np.exp(-tt(1.3) * 3) * .5
put(mus, 24.35, st, .2, 0); put(mus, 24.35, kick(), .7, 0)
# charge: drone + timpani roll accelerating
dr = tt(3.4); put(mus, 25.2, (np.sin(2 * np.pi * 55 * dr) + .5 * np.sin(2 * np.pi * 110.4 * dr) + .25 * np.sin(2 * np.pi * 164.8 * dr)) * (dr / 3.4) ** 1.3 * (1 + .35 * np.sin(2 * np.pi * (3 + 3 * dr) * dr)), .16, 0)
t0 = 26.6; iv = .3
while t0 < 28.55: put(mus, t0, thud(82, .25, 14), .16 + .22 * (t0 - 26.6) / 2, 0); iv = max(.055, iv * .88); t0 += iv
rs = bn(2.0, 800, 9000) * (tt(2.0) / 2.0) ** 2.5; put(mus, 26.6, rs, .12, 0)
# ascent: big major swell
put(mus, 29.2, pad([57, 61, 64, 69, 73], 3.9, 1.3, 1.6), .1, 0); put(mus, 29.2, pad([45, 52], 3.9, 1.0, 1.6), .1, 0)
# moon: slow build
put(mus, 35.8, pad([50, 57, 62, 65], 2.4, 1.5, .5), .075, 0); put(mus, 38.0, pad([52, 56, 59, 64, 68], 1.9, .5, .05), .1, 0)
tr_ = tt(1.3); put(mus, 38.6, bn(1.3, 600, 8000) * (tr_ / 1.3) ** 2.2, .1, 0)
# meteor: frantic descending run + tremolo
for i in range(42): put(mus, 40.1 + i * .1, marimba(93 - i + (0 if i % 2 else 3), .2), .1 + .002 * i, np.sin(i * .7) * .4); 
for i in range(42): put(mus, 40.1 + i * .1, pluck(57 - (i // 6) + (i % 2) * 12, .12), .06 + .0025 * i, 0)
tm = tt(4.2); put(mus, 40.1, sum(np.sin(2 * np.pi * mtof(m) * tm) for m in (45, 51, 57, 58)) * (tm / 4.2) ** 1.6 * (.6 + .4 * np.sin(2 * np.pi * 15 * tm)), .045, 0)
# deadpan return
for i, t0 in enumerate([49.0, 50.6, 52.2, 53.8, 55.4]): bar(t0, SEQ[i % 4], 1)
for i, t0 in enumerate(np.arange(55.4, 57.3, .2)): put(mus, t0, marimba([81, 80, 79, 80][i % 4], .25), .07, np.sin(i) * .5)           # dizzy wobble
bar(57.0, 'E7', 0, 0, 57.4)
for t0, ms, g in [(58.6, [45, 57, 60, 64, 69], .2), (59.0, [45, 52, 57, 61, 64, 69], .24)]:
    for j, m in enumerate(ms): put(mus, t0, pluck(m, .9), g * .6, -.4 + j * .16)
    put(mus, t0, bass(33 + 12, .5), .34, 0); put(mus, t0, wood(700), .12, 0); put(mus, t0, kick(), .4, 0)
finish(sys.argv[1] if len(sys.argv) > 1 else '.')

# ส้มตำยายจุก — 30 s soundtrack. One self-made sound per visible event, at the times story.js uses (K below = story T).
# Music: a cocky 150 BPM street groove that dies on the glint (9.85), a drum pulse under the pounding that stops
# just before the mega hit, silence for the plate beat (17.9-20.1), a 4-beat reprise when he bites, a fanfare on the
# firework, a sad slide, and a tiny happy button.          python3 audio.py <out_dir>
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import numpy as np, audiokit
audiokit.init(30.0, seed=11)
from audiokit import *

K = dict(slap=1.5, tap=[4.18, 4.43], air=[4.78, 4.98], chiliUp=5.5, wave=6.95, thump=[7.62, 7.9], ten=8.12,
         glint=9.85, sackUp=11.32, pour0=11.6, pour1=12.5, gulp=13.15, P=[14.05, 14.55, 15.0, 15.95], big=16.95,
         slide=18.0, bite=20.62, chew=[20.8, 20.98, 21.16], flip=21.55, fire=22.75, fireEnd=24.95, burst=25.02,
         cough=26.5, palm=27.0, snack=28.15, crunch=[28.42, 28.68, 28.94], happy=29.2)
U = lambda a, b: rng.uniform(a, b)
def mx(*xs):                                       # sum sounds of different lengths
    y = np.zeros(max(len(x) for x in xs))
    for x in xs: y[:len(x)] += x
    return y

# ---------------- own recipes ----------------
def crunch(n=7, d=.11, lo=1800, hi=9000):          # dry chili crunch: a burst of tiny noise clicks
    y = np.zeros(int(d * SR))
    for _ in range(n):
        c = bn(.007, lo, hi) * dec(.007, 500); i = int(U(0, d - .008) * SR); y[i:i + len(c)] += c * U(.5, 1)
    return y
def neck(n=3):                                     # knuckle-style neck crack: three sharp clicks
    y = np.zeros(int(.12 * SR))
    for k in range(n):
        c = mx(knock(U(1700, 2600), .02), bn(.02, 2500, 9000) * dec(.02, 300) * .8); i = int((k * .028 + U(0, .006)) * SR); y[i:i + len(c)] += c
    return y
def gulp():                                        # a throat "glk": a falling bubble
    d = .22; t = tt(d); return np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, .08, d], [520, 230, 140])) / SR) * bell(d, .25, 1.2)
def roar(d):                                       # fire column: rumble + flickering mid noise + crackle
    t = tt(d); fl = 1 + .3 * np.sin(2 * np.pi * 13 * t) + .2 * np.sin(2 * np.pi * 21.7 * t + 1)
    y = mx(bn(d, 60, 900), bn(d, 400, 3500) * .55 * fl, sweep(d, 62, 44) * .6)
    for _ in range(int(d * 40)):
        c = bn(.012, 1500, 7000) * dec(.012, 260); i = int(U(0, d - .013) * SR); y[i:i + len(c)] += c * U(.3, .9)
    return y * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .3)
def kaching():                                     # cash drawer: thunk + bell
    return mx(np.concatenate([np.zeros(int(.07 * SR)), metal([2093, 2637, 3136, 4186], .7, 4.5)]) * .8, thud(130, .1, 40))
def ching(): return metal([4300, 6150, 7900], .18, 26)   # small Thai finger cymbal
def taiko(f=58, d=.5): t = tt(d); return mx(sweep(d, f * 1.8, f, .5) * np.exp(-t * 7)[:len(sweep(d, f, f))], bn(d, 60, 500)[:len(t)] * np.exp(-t * 30) * .5)
fix = lambda y: y / (np.abs(y).max() + 1e-9)

# ---------------- ambience: night market (low, steady; even lower in the plate beat) ----------------
mur = sum(bp(noise(DUR), lo, hi) * (1 + .5 * np.sin(2 * np.pi * U(.15, .4) * T + U(0, 6))) for lo, hi in [(180, 700), (300, 1400), (600, 2400)])
mur /= np.abs(mur).max(); sz = bp(noise(DUR), 3500, 9000); sz /= np.abs(sz).max()   # far crowd + a grill sizzling next door
gA = gate([(0, 0), (.4, 1), (17.8, 1), (18.1, .45), (20.0, .45), (20.3, 1), (29.6, 1), (30, 0)])
amb += np.stack([mur, np.roll(mur, 7001)], 1) * .03 * gA[:, None] + np.stack([np.roll(sz, 3000), sz], 1) * .006 * gA[:, None]
amb += crickets() * .02
for t0, pan in [(3.0, -.8), (14.4, .7), (27.2, -.5)]:            # far motorbikes passing
    d = 2.2; put(amb, t0, mx(sweep(d, 70, 95) * .5, bn(d, 150, 1200) * .5)[:len(bell(d, .5, 2))] * bell(d, .5, 2), .05, pan)

# ---------------- SFX ----------------
put(sfx, .55, swish(.16, 900, 4500), .12, -.2)                    # his head turns
put(sfx, 1.3, swish(.18, 700, 4000), .2, -.2)                     # hand swings up
put(sfx, K['slap'], mx(thud(95, .18) * .9, bn(.12, 900, 6000) * dec(.12, 45)), .6, -.2)   # palm slaps the counter
for k, f in enumerate([700, 820, 760]): put(sfx, K['slap'] + .04 + k * .035, knock(f, .05), .18, .1 + k * .1)   # limes hop
put(sfx, 2.65, neck(), .4, -.15); put(sfx, 3.05, neck(), .45, .15)  # neck cracks left, right
put(sfx, 3.5, thud(160, .08, 50), .35, 0)                         # thumb to his chest
for t0 in K['tap']: put(sfx, t0, mx(knock(560, .06), wood(1250) * .5), .45, .2)    # finger taps level 5 on the board
for t0 in K['air']: put(sfx, t0, swish(.07, 2500, 8000), .12, .2)               # taps the empty air above it
put(sfx, 5.25, swish(.14, 1200, 5000), .12, .2)                   # granny lifts her hand
put(sfx, K['chiliUp'], pluck(91, .35), .22, .2)                   # ONE chili: a tiny ping
put(sfx, 5.95, wood(1900) * .6, .14, .1)                          # her slow blink
for k, t0 in enumerate(np.arange(6.75, 7.5, .14)):                # he laughs: muted-brass "hah hah hah", no voice
    m = [50, 50, 48, 50, 52, 50][k % 6]; put(sfx, t0, brass(lambda u, m=m: mtof(m) * (1 + .06 * (1 - u)), .11, 0), .16, -.1)
for t0 in [6.9, 7.03, 7.15, 7.27]: put(sfx, t0, swish(.08, 1500, 6000), .07, -.2)    # waving hand
for k, t0 in enumerate(K['thump']): put(sfx, t0, thud(62 - 6 * k, .22), .55, -.1)    # two chest thumps
put(sfx, K['ten'] - .1, whoosh(.2, 500, 4000), .22, 0); put(sfx, K['ten'], boing(.32, 330), .22, 0)   # TEN fingers
put(sfx, 8.6, swish(.3, 300, 1800), .08, .2)                      # granny slowly lowers the chili
# the switch
put(sfx, K['glint'], metal([3520, 5280, 7040, 10560], .55, 6), .32, .1)    # glasses glint "ting"
put(sfx, K['glint'], thud(48, .45, 7), .5, 0)                     # crash push-in: one low hit
# the sack
put(sfx, 11.02, whoosh(.32, 150, 1400, .7), .35, .2)              # heave
put(sfx, K['sackUp'], mx(thud(58, .22), bn(.18, 400, 2500) * dec(.18, 18) * .6), .6, .2)   # sack lands on her palm
put(sfx, K['pour0'] - .12, bn(.2, 500, 3000) * bell(.2, .3, 1), .12, .1)   # sack tips
p1 = K['pour1']; d = p1 - K['pour0'] + .15
put(sfx, K['pour0'], bn(d, 1800, 6500) * np.minimum(1, tt(d) / .05) * np.minimum(1, (d - tt(d)) / .12), .09, .1)   # rain of chilies
for k in range(70): put(sfx, K['pour0'] + .04 + k * (d - .1) / 70 + U(0, .01), knock(U(1300, 2800), .03), U(.05, .12), U(-.1, .3))
put(sfx, K['gulp'], gulp(), .4, -.1)                              # his gulp
# pounding: each one bigger (thud + clay knock + squish)
for i, t0 in enumerate(K['P']):
    s = [.55, .65, .8, 1.0][i]
    put(sfx, t0 - .2, swish(.14, 600, 3500), .1 * s, .2)
    put(sfx, t0, mx(thud(72 - 6 * i, .25) * s, knock(430, .07) * .5, bn(.09, 300, 1600) * dec(.09, 30) * .4), .7 * s, .15)
for k, t0 in enumerate([14.08, 14.6, 15.05, 16.0]): put(sfx, t0, knock(U(650, 900), .05), .12, -.2 + k * .15)   # limes skitter
# the MEGA pound
put(sfx, K['big'] - .32, whoosh(.3, 300, 3000, .8), .3, .15)      # the wind-up
put(sfx, K['big'], mx(boom(1.8) * .9, stomp() * .6), .95, 0)
put(sfx, K['big'], bn(.5, 1500, 9000) * dec(.5, 9), .3, -.1)     # ground cracks
put(sfx, K['big'] + .1, whoosh(.9, 120, 1500, .2), .35, 0)        # dust blast
for k in range(14): put(sfx, K['big'] + .12 + U(0, .7), knock(U(400, 1500), .05), U(.06, .16), U(-.7, .7))   # stools, limes, debris
put(sfx, K['big'] + .15, metal([2900, 3700, 4400], .6, 7), .07, .4)  # string lights jingle
put(sfx, K['big'] + .12, swish(.18, 2500, 8000), .12, -.3)        # his mohawk flattens
# silent beat: only the plate
put(sfx, K['slide'], scrape(.4), .07, .1)                          # plate slides over the counter
put(sfx, K['slide'] + .38, knock(1900, .04), .05, .1)               # and stops
# the bite
put(sfx, 20.3, knock(2400, .03), .06, .1)                          # fork picks it up
put(sfx, K['bite'] - .18, swish(.12, 1500, 6000), .1, .1)
put(sfx, K['bite'], pok(True), .25, 0); put(sfx, K['bite'], crunch(8, .1), .35, 0)   # chomp
for t0 in K['chew']: put(sfx, t0, crunch(5, .07, 1500, 7000), .22, 0)
# the flip: spring + kettle whistle from the ears
put(sfx, K['flip'], boing(.5, 150), .5, 0)
put(sfx, K['flip'] + .05, whistle(.9, 1700, 2900, curve=.5), .14, -.3); put(sfx, K['flip'] + .05, bn(.9, 4000, 9000) * bell(.9, .2, 1), .08, .3)
# FIRE
put(sfx, 22.5, whoosh(.26, 300, 3000, .8), .25, 0)                # head snaps back
put(sfx, K['fire'], stomp(), .6, 0)                                # ground cracks under him
put(sfx, K['fire'], roar(K['fireEnd'] - K['fire'] + .1), .5, 0)
put(sfx, K['fire'] + .08, metal([3100, 4050], .5, 8), .05, .4)     # string lights rattle
# firework
put(sfx, 24.62, whistle(.4, 900, 2700, curve=.7), .14, 0)          # it rises
put(sfx, K['burst'], boom(1.4) * .7, .7, 0)                         # BANG
for k in range(36): put(sfx, K['burst'] + .1 + U(0, .8), mx(knock(U(1600, 3400), .02) * .7, bn(.02, 3000, 9000) * dec(.02, 200)), U(.04, .1), U(-.8, .8))   # crackle
# aftermath
d = 2.0; put(sfx, 25.7, bn(d, 2500, 8000) * np.minimum(1, tt(d) / .2) * np.minimum(1, (d - tt(d)) / .4), .03, .3)   # smoke hiss off his head
put(sfx, K['cough'] - .02, mx(bn(.28, 200, 1800) * dec(.28, 13), knock(140, .06) * .6), .4, .3)   # sooty puff (a smoke ring)
put(sfx, K['palm'] - .25, swish(.15, 1000, 4500), .1, -.2)
put(sfx, K['palm'] - .05, kaching(), .32, -.2)                           # palm out: pay up
# button
put(sfx, 27.9, swish(.15, 1200, 5000), .08, -.1)                  # chili up to her mouth
put(sfx, K['snack'], crunch(6, .06, 2500, 9000), .3, 0)            # snap
for t0 in K['crunch']: put(sfx, t0, crunch(6, .08, 1800, 8000), .26, 0)
put(sfx, K['happy'], mx(pluck(93, .5), pluck(98, .5) * .6), .12, 0)    # happy face: a small pling

# ---------------- music ----------------
B = .4                                                             # 150 BPM
bassl = [38, 38, 45, 43, 41, 41, 45, 36]; mel = [74, 77, 79, 81, 84, 81, 79, 77, 74, 72, 74, 77, 79, 77, 74, 72]
for i, t0 in enumerate(np.arange(0, K['glint'] - .01, B)):          # cocky groove 0 → glint
    put(mus, t0, bass(bassl[i % 8], .36), .32, 0)
    if i % 2 == 0: put(mus, t0, kick(), .45, 0)
    put(mus, t0 + B / 2, ching(), .05, .35); put(mus, t0, shaker(), .03, -.35); put(mus, t0 + B / 2, shaker(), .04, -.35)
    if i >= 4: put(mus, t0, pluck(mel[(2 * i) % 16], .3), .1, .2); put(mus, t0 + B / 2, pluck(mel[(2 * i + 1) % 16], .25), .07, .2)
mus *= gate([(0, 1), (K['glint'] - .005, 1), (K['glint'], 0), (30, 0)])[:, None]   # dead stop on the glint
m2 = np.zeros_like(mus)                                            # drum pulse under the escalation
def M(t, s, g, pan=0):
    put(m2, t, s, g, pan)
for t0 in np.arange(11.0, 13.55, .8): M(t0, taiko(52), .35); M(t0 + .2, taiko(52, .3), .2)   # heartbeat
for i, t0 in enumerate(K['P'][:3]): M(t0, taiko(60), .5)
for t0 in [14.3, 14.78, 15.25, 15.5, 15.72]: M(t0, taiko(66, .3), .3)
t0, k = 16.05, 0
while t0 < 16.72: M(t0, taiko(70, .2), .2 + .2 * k / 8); t0 += max(.07, .14 - .01 * k); k += 1   # accelerating roll, then a gap
for t0 in np.arange(20.15, 21.5, B):                               # cocky reprise as he bites
    put(m2, t0, bass(38 if t0 < 20.9 else 45, .3), .28, 0); put(m2, t0, pluck(74, .22), .07, .2)
m2 *= gate([(0, 1), (K['flip'] - .005, 1), (K['flip'], 0), (22.0, 0), (25.0, 1), (30, 1)])[:, None]
mus += m2
for k, (m, d) in enumerate([(74, .14), (78, .14), (81, .14), (86, .5)]):   # fanfare on the chili firework
    put(mus, K['burst'] + .08 + k * .15, brass(lambda u, m=m: mtof(m), d, 6), .12, 0)
for k, (m, d) in enumerate([(55, .24), (54, .24), (53, .24)]):    # sad slide "wah wah wah" (the cough is the 4th beat)
    put(mus, 25.8 + k * .25, brass(lambda u, m=m: mtof(m) * (1 - .02 * u), d, 0), .16, 0)
for k, m in enumerate([74, 78, 81, 86]): put(mus, K['happy'] + .05 + k * .1, marimba(m, .5), .14, .1)   # happy button
finish(sys.argv[1] if len(sys.argv) > 1 else '.', peak=.83)   # headroom for AAC overshoot

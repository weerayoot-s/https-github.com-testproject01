# TEMPLATE soundtrack (6 s). One distinct sound per visible event, at the same times the shots use.
# python3 audio.py <out_dir>
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import numpy as np, audiokit
audiokit.init(6.0, seed=3)
from audiokit import *
KICK_T = 3.1
# ambience: soft outdoor air
air = bp(noise(DUR), 200, 1800); air /= np.abs(air).max(); amb += np.stack([air, np.roll(air, 5003)], 1) * .02 * gate([(0, 0), (.4, 1), (5.6, 1), (6, 0)])[:, None]
# SFX
put(sfx, 2.45, swish(.18, 900, 5000), .25, -.3)            # leg swings back
put(sfx, KICK_T - .08, swish(.12), .4, -.3)                # leg swings through
put(sfx, KICK_T, thud(110, .14), .9, -.3)                  # the kick
put(sfx, KICK_T + .2, boing(.3, 260), .35, .3)             # ball bounces off the belly
put(sfx, 4.55, knock(180, .2), .5, .2)                     # the head turns: one low knock
# music: 150 BPM = .4 s per beat, bars of 1.6 s; stop dead when the face flips (4.6 s)
for i, t0 in enumerate(np.arange(.4, 4.5, .4)):
    put(mus, t0, bass([45, 52, 57, 52][i % 4], .3), .3, 0); put(mus, t0 + .2, shaker(), .05, .4)
    if i % 2 == 0: put(mus, t0, marimba([76, 72, 69, 72][(i // 2) % 4], .4), .15, .15)
put(mus, 4.6, brass(lambda t: mtof(33) + 0 * t, 1.1, 0) * np.exp(-tt(1.1) * 2.4), .2, 0)
finish(sys.argv[1] if len(sys.argv) > 1 else '.')

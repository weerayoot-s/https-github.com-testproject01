"""The film's single editable timeline.

Writes timeline/timeline.json, which is read by:
  scenes/build_scene.py  (camera, character states, feeder drops, chalk reveals)
  tools/mix_audio.py      (narration placement, sound-effect cues, music)
  tools/captions.py       (word-timed captions)

All times here are FILM seconds. Narration times (measured with faster-whisper word
timestamps on the final take, timeline/words_v2_whisper.json) are shifted by NARR_OFFSET.
Edit a shot here, re-run this script, then re-render only the frames of that shot.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
NARR_OFFSET = 0.5          # narration starts half a second in
DURATION = 80.0            # film length (music bed is 80.0 s)
FEED0, FEED_PERIOD = 3.3, 15.0   # feeder drops every 15 s, phase chosen so a drop lands on "food again"

words = json.load(open(os.path.join(ROOT, 'timeline', 'words_v2_whisper.json')))
W = [{'w': w, 's': round(s + NARR_OFFSET, 3), 'e': round(e + NARR_OFFSET, 3)} for w, s, e, p in words]
def at(word, nth=1):
    """Film time of the start of the nth occurrence of a word (case-insensitive, punctuation ignored)."""
    k = 0
    for x in W:
        if x['w'].lower().strip('.,?:!') == word.lower():
            k += 1
            if k == nth: return x['s']
    raise KeyError(word)

feeds = [round(FEED0 + FEED_PERIOD * k, 3) for k in range(6) if FEED0 + FEED_PERIOD * k < DURATION]

# ------------------------------------------------------------------ places (Blender metres, Z up)
BOX_IN = (0.60, 1.62, 0.955)          # pigeon's floor spot inside the main box
TIMER = (0.60, 1.46, 1.64)            # feeder-timer dial centre on top of the box
BOARD = (-1.70, 3.13, 1.80)           # chalkboard centre on the back wall
SHELF_C = (2.55, 2.90, 1.25)          # shelf of eight boxes
LANE = (30.0, 0.0, 0.0)               # bowling lane origin (separate set)

def cam(t, loc, tgt, lens=35, interp='BEZIER'):
    return {'t': round(t, 3), 'loc': loc, 'tgt': tgt, 'lens': lens, 'interp': interp}

# Camera keys. interp is the interpolation of the segment that STARTS at this key.
# 'CONSTANT' makes a hard cut at the next key.
C = []
# S1 hook: inside the box, pigeon spinning
C += [cam(0.0, (0.63, 1.10, 1.09), (0.60, 1.66, 1.03), 34),
      cam(7.9, (0.60, 1.00, 1.11), (0.60, 1.66, 1.04), 33)]
# S2 "It's 1948": pull back out through the glass to reveal the lab and Skinner
C += [cam(9.0, (0.60, 0.98, 1.12), (0.60, 1.66, 1.05), 33),
      cam(12.2, (-0.15, -2.35, 1.62), (-0.25, 1.60, 1.42), 30),
      cam(16.9, (0.05, -1.25, 1.48), (0.05, 1.50, 1.28), 31)]
# S3 "Inside, a feeder on a timer": push in to the timer dial, then down through the glass
C += [cam(17.5, (0.05, -1.25, 1.48), (0.05, 1.50, 1.28), 31),
      cam(18.15, (0.60, 0.98, 1.64), (0.60, 1.50, 1.64), 38),
      cam(19.9, (0.60, 0.98, 1.64), (0.60, 1.50, 1.64), 38),
      cam(20.9, (0.62, 1.06, 1.13), (0.60, 1.70, 1.03), 32),
      cam(24.6, (0.60, 1.00, 1.17), (0.61, 1.75, 1.10), 31, 'CONSTANT')]
# S4 "Surely." eyeline cut to Skinner
C += [cam(at('so', 1) - 0.05, (-0.24, 0.08, 1.60), (-0.27, 1.12, 1.50), 40),
      cam(at('but', 1) - 0.25, (-0.22, 0.15, 1.58), (-0.27, 1.12, 1.50), 41)]
# S5 whip pan right to the shelf of eight boxes
t5 = at('but', 1) + 0.15
C += [cam(t5, (2.45, 0.55, 1.33), (2.55, 2.90, 1.22), 31),
      cam(at('one', 2) - 0.35, (2.45, 0.55, 1.33), (2.55, 2.90, 1.22), 31),
      cam(at('one', 2) + 0.25, (2.04, 2.05, 1.53), (2.03, 2.95, 1.50), 34),
      cam(at('another') - 0.30, (2.04, 2.05, 1.53), (2.03, 2.95, 1.50), 34),
      cam(at('another') + 0.25, (2.38, 2.05, 1.53), (2.38, 2.95, 1.50), 34),
      cam(at("here's") - 0.35, (2.38, 2.05, 1.53), (2.38, 2.95, 1.50), 34)]
# S6 "Here's how": whip left to the chalkboard
C += [cam(at("here's") + 0.05, (-1.70, 0.35, 1.80), (-1.70, 3.10, 1.78), 33),
      cam(at('fifteen', 2) - 0.75, (-1.70, 0.45, 1.80), (-1.70, 3.10, 1.78), 33),
      cam(at('fifteen', 2) - 0.12, (-1.70, 2.52, 1.90), (-1.70, 3.10, 1.90), 33, 'CONSTANT')]
# S7 graphic match: chalk box -> real box
C += [cam(at('fifteen', 2) - 0.08, (0.60, 1.08, 1.12), (0.60, 1.70, 1.05), 33),
      cam(at('each') - 0.45, (0.60, 0.98, 1.12), (0.60, 1.70, 1.05), 32)]
# S8 whip back to the board: the habit grows
C += [cam(at('each') - 0.05, (-1.70, 0.45, 1.80), (-1.70, 3.10, 1.78), 33),
      cam(at('later', 2) - 0.40, (-1.70, 0.30, 1.80), (-1.70, 3.10, 1.78), 33)]
# S9 pull back: other scientists argue; pan to Skinner at the box
C += [cam(at('later', 2) + 1.2, (-1.45, -1.30, 1.65), (-1.55, 2.60, 1.45), 30),
      cam(at('but', 2) - 0.45, (-1.45, -1.30, 1.65), (-1.55, 2.60, 1.45), 30),
      cam(at('but', 2) + 0.45, (-0.02, -0.45, 1.52), (0.00, 1.50, 1.36), 34),
      cam(at('bowler') - 0.45, (0.03, -0.35, 1.52), (0.05, 1.50, 1.36), 35)]
# S10a whip to the bowling alley (cut hidden inside the whip blur)
tw = at('bowler') - 0.30
C += [cam(tw, (0.03, -0.35, 1.52), (3.50, 1.20, 1.36), 35, 'CONSTANT'),
      cam(tw + 0.034, (31.65, -1.65, 1.22), (27.80, 2.80, 0.95), 30),
      cam(tw + 0.55, (31.65, -1.65, 1.22), (30.20, 3.00, 0.88), 30),
      cam(at('your') - 0.35, (31.50, -1.75, 1.20), (30.20, 3.40, 0.88), 31)]
# S10b lucky socks on the bench
C += [cam(at('your') + 0.05, (32.00, -0.75, 0.92), (31.90, 0.60, 0.52), 40),
      cam(at('next') - 0.30, (31.98, -0.70, 0.90), (31.90, 0.60, 0.52), 41)]
# S10c whip back to the box (cut inside the whip), then up to the timer for the final feed
tb = at('next') - 0.20
C += [cam(tb, (31.98, -0.70, 0.90), (28.60, 0.80, 0.80), 41, 'CONSTANT'),
      cam(tb + 0.034, (0.62, 1.03, 1.13), (1.40, 1.70, 1.07), 33),
      cam(tb + 0.50, (0.62, 1.03, 1.13), (0.60, 1.70, 1.07), 33),
      cam(at('or', 1) - 0.10, (0.60, 1.02, 1.13), (0.60, 1.70, 1.07), 33),
      cam(at('or', 1) + 0.80, (0.60, 0.98, 1.64), (0.60, 1.50, 1.63), 40),
      cam(feeds[5] + 0.05, (0.60, 0.98, 1.64), (0.60, 1.50, 1.63), 40),
      cam(feeds[5] + 0.70, (0.61, 1.05, 1.13), (0.60, 1.70, 1.05), 33),
      cam(DURATION, (0.60, 1.01, 1.14), (0.60, 1.70, 1.05), 32)]

# ------------------------------------------------------------------ character states
# Each entry: (time, state) ; state keys: pose, expr, act ('spin','idle','bob','flap','poke','peck','look')
P1 = [  # the main pigeon in the box
    (0.0, {'act': 'spin', 'expr': 'determined'}),
    (at('it', 1) - 0.05, {'act': 'idle', 'pose': 'stand', 'expr': 'curious', 'face': -1}),
    (at("it's", 2), {'act': 'peck', 'expr': 'neutral'}),
    (at('the', 2) + 1.0, {'act': 'idle', 'pose': 'stand', 'expr': 'neutral'}),
    (feeds[1] + 0.6, {'act': 'peck', 'expr': 'happy'}),
    (at('whatever'), {'act': 'flap', 'expr': 'neutral'}),
    (at('no', 1), {'act': 'look', 'pose': 'stand', 'expr': 'curious'}),
    (at('so', 1), {'act': 'idle', 'pose': 'stand', 'expr': 'neutral'}),
    (at('fifteen', 2) - 0.1, {'act': 'spin', 'expr': 'determined'}),
    (at('to', 4) - 0.25, {'act': 'idle', 'pose': 'stand', 'expr': 'determined', 'face': 1}),
    (at("that's"), {'act': 'idle', 'pose': 'stand', 'expr': 'happy', 'face': -1, 'sparkle': True}),
    (at('each') + 0.1, {'act': 'idle', 'pose': 'stand', 'expr': 'neutral'}),
    (at('next') - 0.1, {'act': 'idle', 'pose': 'stand', 'expr': 'curious', 'face': -1}),
    (at('was'), {'act': 'idle', 'pose': 'point', 'expr': 'curious', 'face': -1}),
    (at('or', 1), {'act': 'idle', 'pose': 'poke', 'expr': 'curious', 'face': 1}),
    (feeds[5] + 0.25, {'act': 'spin', 'expr': 'happy'}),
]
# eight shelf pigeons: six develop a ritual, two do not
t_rit = at('invent') - 0.2
SHELF = [
    {'ritual': 'spin', 'start': t_rit},          # top row 1: spins anticlockwise
    {'ritual': 'poke', 'start': t_rit + 0.3},    # top row 2: pokes head into an upper corner
    {'ritual': 'bob', 'start': t_rit + 0.6},
    {'ritual': 'none', 'start': None},
    {'ritual': 'flap', 'start': t_rit + 0.45},
    {'ritual': 'spin', 'start': t_rit + 0.75},
    {'ritual': 'none', 'start': None},
    {'ritual': 'peck', 'start': t_rit + 0.15},
]
SKINNER = [
    (0.0, {'expr': 'neutral'}),
    (at('psychologist'), {'expr': 'smile'}),
    (at('so', 1), {'expr': 'smug'}),
    (at('surely'), {'expr': 'smug', 'lean': 6}),
    (at('but', 1), {'expr': 'neutral', 'lean': 0}),
    (at('but', 2), {'expr': 'thoughtful'}),
    (at('human') + 0.1, {'expr': 'smile', 'lean': -4}),
]
SCI = [(0.0, {'expr': 'neutral'}), (at('scientists'), {'expr': 'argue'}), (at('exactly'), {'expr': 'frown'})]
BOWLER = [(0.0, {'expr': 'hopeful'}), (at('twisting') - 0.1, {'expr': 'wince', 'twist': True}),
          (at('gone') + 0.25, {'expr': 'smile', 'twist': False})]
BALL_RELEASE = tw + 0.35
PINS_FALL = BALL_RELEASE + 2.35

# chalk layers: name -> list of (t_on, t_off)
CHALK = {
    'year': [(at('1948') - 0.2, at('inside') - 0.5)],
    'axis': [(at("here's") + 0.15, at('each') - 0.2)],
    'food': [(at('food', 3), at('each') - 0.2)],
    'turn1': [(at('turning', 1) - 0.3, at('each') - 0.2)],
    'more': [(at('so', 2), at('each') - 0.2)],
    'box': [(at('more', 1) + 0.15, at('each') - 0.2)],
    'bars1': [(at('lucky', 1), at('later', 2) + 2.5)],
    'bars2': [(at('accident'), at('later', 2) + 2.5)],
    'bars3': [(at('move'), at('later', 2) + 2.5)],
    'bars4': [(at('likely'), at('later', 2) + 2.5)],
    'timer': [(at('timer', 2) - 0.1, at('later', 2) + 2.5)],
    'argue': [(at('scientists') + 0.2, DURATION)],
}
NO_BUTTON = (at('button') - 0.3, at('so', 1) - 0.1)

# ------------------------------------------------------------------ sound cues (film seconds)
SFX = []
for f in feeds:
    SFX += [{'t': f - 0.02, 'file': 'timer_ding.mp3', 'gain_db': -15},
            {'t': f + 0.05, 'file': 'hopper_metal_shake.mp3', 'gain_db': -20, 'dur': 0.9}]
for t in (t5 - 0.25, at("here's") - 0.25, at('each') - 0.30, tw - 0.15, tb - 0.15):
    SFX.append({'t': t, 'file': 'whoosh_soft.mp3', 'gain_db': -18})
for t in (at("here's") + 0.3, at('turning', 1) - 0.25, at('lucky', 1), at('timer', 2)):
    SFX.append({'t': t, 'file': 'chalk_writing.mp3', 'gain_db': -24, 'dur': 1.2})
SFX.append({'t': 0.4, 'file': 'pigeon_wing_flaps.mp3', 'gain_db': -26})
SFX.append({'t': at('whatever'), 'file': 'pigeon_wing_flaps.mp3', 'gain_db': -24})
SFX.append({'t': at('six') + 0.5, 'file': 'pigeon_cage_murring.mp3', 'gain_db': -30, 'dur': 5.5, 'offset': 3.0})
SFX.append({'t': BALL_RELEASE - 0.1, 'file': 'bowling_pin_machinery.mp3', 'gain_db': -24, 'dur': 3.4, 'offset': 0.0})
SFX.append({'t': feeds[5] + 0.3, 'file': 'pigeon_wing_flaps.mp3', 'gain_db': -24})
AMBIENCE = [{'file': 'room_tone_old_clock.mp3', 'gain_db': -36, 'from': 0.0, 'to': tw},
            {'file': 'room_tone_old_clock.mp3', 'gain_db': -36, 'from': tb, 'to': DURATION}]

timeline = {
    'fps': FPS, 'duration': DURATION, 'frames': int(round(DURATION * FPS)),
    'narration': {'file': 'audio/narration_arthur_v2.mp3', 'offset': NARR_OFFSET,
                  'voice': 'Arthur (Higgsfield preset 30fc8796-ceb6-4a66-b3a7-4a145ef7f346), ElevenLabs Eleven v4'},
    'music': {'file': 'assets/music/music_elevenlabs_v2_5.mp3'},
    'words': W, 'feeds': feeds,
    'places': {'box_in': BOX_IN, 'timer': TIMER, 'board': BOARD, 'shelf': SHELF_C, 'lane': LANE},
    'camera': C, 'pigeon_main': P1, 'shelf': SHELF, 'skinner': SKINNER, 'scientists': SCI, 'bowler': BOWLER,
    'ball_release': BALL_RELEASE, 'pins_fall': PINS_FALL, 'chalk': CHALK, 'no_button': NO_BUTTON,
    'sfx': SFX, 'ambience': AMBIENCE,
    'cuts': [c['t'] for c in C if c['interp'] == 'CONSTANT'],
}
for a, b in zip(C, C[1:]):
    assert b['t'] > a['t'], (a['t'], b['t'])
json.dump(timeline, open(os.path.join(ROOT, 'timeline', 'timeline.json'), 'w'), indent=1)
print('timeline written:', len(C), 'camera keys,', len(SFX), 'sfx cues, feeds at', feeds)

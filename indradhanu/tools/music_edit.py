"""Cut Mixkit #834 "It's Love" (Michael Ramir C., 110 BPM, 96.6 s) to the 135.6 s INDRADHANU film.

Usage (from D:\\video-1):  python indradhanu/tools/music_edit.py
Writes indradhanu/output/music_bed.wav (48 kHz stereo, exactly the VO duration), used by tools/cues.py.

Track form, measured per bar with tools/beatgrid.py (bar = 2.1818 s, first downbeat 2.180 s, D(k) = bar k):
  0.0 - D(1)    riser swell
  D(1) - D(9)   pad only, no drums                 -> tense
  D(9) - D(17)  hi-hats/percussion build, no kick  -> tension rising
  D(17) - D(41) full drive (kick + bass), fills at bars 24, 32, 40
  D(41) - end   final hit and 3 s ring-out
Film layout (every cut is on the beat grid, 60 ms equal-power crossfades):
  film 0 .. "Meet" (L6)  : track up to D(17), so the full drop lands on "Meet Indradhanu"
  "Meet" .. +24 bars     : drive D(17)-D(41), its bar-40 fill lands on "Scenario two"
  +8.5 bars              : back to pad + percussion build D(8.5)-D(17) under the drone scenario
  drop again             : D(17) lands at ~98.6 s, on "the internet returns"
  13 bars + fill bar 40  : drive into the control-room / ledger section
  final hit D(41)        : lands in the pause before "Indradhanu" (L22), ring-out + soft pad = calm resolve
"""
import json
import os
import subprocess
import tempfile
import numpy as np
import soundfile as sf

SR = 48000
SRC = "audio/candidates/834.mp3"
OUT = "indradhanu/output/music_bed.wav"
grid = json.load(open("indradhanu/docs/beatgrid_834.json"))
vo = json.load(open("indradhanu/audio/vo/lines.json"))
DUR = vo["duration"]
BAR = 4 * grid["period"]
D = lambda k: grid["first_downbeat"] + k * BAR
MEET = vo["lines"][8]["start"]  # L9 "Meet Indradhanu" (v3)

tmp = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-ac", "2", "-ar", str(SR), tmp], check=True)
x, _ = sf.read(tmp, dtype="float32")
os.remove(tmp)

# v3 (212 s film). (track_start, track_end) played back to back on the film timeline.
# Intro must last exactly until "Meet": riser + pad to D(8), back to D(4), pad + hats build to D(17).
# The build before the second drop and the drive before the final hit are trimmed at their START,
# so the drop lands on line 18 and the hit lands just before line 30 whatever the VO timing is.
DROP2 = vo["lines"][17]["start"]            # L18 "the control room works offline too"
FINAL = vo["lines"][29]["start"] - 0.55     # final hit in the pause before "Indradhanu" (L30)
s0 = D(8) + (17 - 4) * BAR - MEET
head = [
    (s0, D(8)),              # riser + pad (act 1)
    (D(4), D(17)),           # pad again, then hats build; full drop lands on "Meet Indradhanu" (L9)
    (D(17), D(37)),          # drive: scenario one, VLM, model size
    (D(40), D(41)),          # fill bar, ends near "Scenario two" (L15)
]
t_head = sum(b - a for a, b in head)
BEAT = grid["period"]
snap = lambda d: round(d / BEAT) * BEAT     # keep every cut on the beat grid
mid = [(D(17) - snap(DROP2 - t_head), D(17))]   # pad + hats build under the swarm / map matching / balloon
mid += [(D(17), D(41))]                      # second drop on L18, control-room drive
t_mid = t_head + snap(DROP2 - t_head) + (D(41) - D(17))
tail = [(D(40) - snap(FINAL - BAR - t_mid), D(40)),  # drive continues (ledger, use cases)
        (D(40), D(41)),                          # fill bar
        (D(41), len(x) / SR)]                    # final hit + ring-out
segs = head + mid + tail
assert all(a >= 0 and b > a for a, b in segs), segs
XF = 0.06
N = int(DUR * SR)
bed = np.zeros((N + SR, 2), np.float32)
t = 0.0
marks = []
for i, (a, b) in enumerate(segs):
    pre = XF / 2 if i else 0.0
    post = XF / 2 if i < len(segs) - 1 else 0.0
    s = x[int((a - pre) * SR): int((b + post) * SR)].copy()
    n = int(XF * SR)
    ramp = np.sin(np.linspace(0, np.pi / 2, n))[:, None]
    if i:
        s[:n] *= ramp
    if i < len(segs) - 1:
        s[-n:] *= ramp[::-1]
    i0 = int((t - pre) * SR)
    s = s[: len(bed) - i0]
    bed[i0: i0 + len(s)] += s
    marks.append((t, a, b))
    t += b - a

# calm pad under the last line: track pad bars 1-4, faded in after the final hit
hit = marks[-1][0]
p0 = hit + 0.9
pad = x[int((D(1) + 0.3) * SR): int((D(1) + 0.3 + DUR - p0 + 0.1) * SR)].copy()
fi = int(1.8 * SR)
pad[:fi] *= np.linspace(0, 1, fi)[:, None] ** 2
i0 = int(p0 * SR)
bed[i0: i0 + len(pad)] += pad[: len(bed) - i0]

bed = bed[:N]
fo = int(2.5 * SR)
bed[-fo:] *= np.linspace(1, 0, fo)[:, None]
sf.write(OUT, bed, SR, subtype="FLOAT")
for t0, a, b in marks:
    print(f"film {t0:7.2f}s <- track {a:6.2f}-{b:6.2f}s")
print(f"pad from film {p0:.2f}s; wrote {OUT} ({N / SR:.3f}s)")

"""Generate indradhanu/docs/cues.json for tools/mix_audio.py. SFX are anchored to VO word timings
(docs/transcript.json), so they follow the voice if it is re-recorded and re-transcribed.

Usage:  python D:\\video-1\\indradhanu\\tools\\cues.py
Then (from D:\\video-1, cue paths are relative to it):
        python tools/mix_audio.py indradhanu/docs/cues.json indradhanu/output/soundtrack.wav
Music bed: indradhanu/output/music_bed.wav, built by indradhanu/tools/music_edit.py (run here if missing).
"""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]          # D:\video-1
os.chdir(ROOT)
P = "indradhanu/"
vo = json.load(open(P + "audio/vo/lines.json"))
words = [w for s in json.load(open(P + "docs/transcript.json"))["segments"] for w in s["words"]]
L = [l["start"] for l in vo["lines"]]               # L[0] = line 1


def W(word, after=0.0):
    """Start time of the first word at/after `after` that starts with `word` (punctuation ignored)."""
    for w in words:
        k = "".join(c for c in w["word"].lower() if c.isalnum() or c in "$.")
        if w["start"] >= after - 0.01 and k.startswith(word.lower()):
            return w["start"]
    print(f"warning: word '{word}' not found after {after:.2f}s, using {after:.2f}", file=sys.stderr)
    return after


def FIRST(i):
    """Start of the first spoken word of line i (1-based); robust to transcription spelling."""
    return next(w["start"] for w in words if w["start"] >= L[i - 1] - 0.1)


S = "assets/audio/sfx/"
cues = []
add = lambda f, t, g=-18, **kw: cues.append({"file": S + f, "t": round(t, 3), "gain_db": g, **kw})


def burst(f, t0, n, gap, g, fall=0.0):
    for i in range(n):
        add(f, t0 + i * gap, g - fall * i / max(1, n - 1))


# L1 counter rolls to 6,444 and locks: ticks spread out as the counter decelerates, thump on the lock
t1, LOCK = L[0] + 0.05, W("people", L[0]) - 0.04
n = 16
for i in range(n):
    add("tick.wav", t1 + (LOCK - t1) * (i / n) ** 1.5, -22 - 3 * i / n)   # gaps grow 0.05 s -> 0.29 s
add("thump.wav", LOCK, -16)

# L2 survival cards: 75 % on "day one", 5 % on "day four"
add("pop_hi.wav", W("one", L[1]) - 0.02, -16)
add("pop_hi.wav", W("four", W("by", L[1])) - 0.02, -17)

# L3 "the network goes first": towers go dark
DARK = W("first", L[2])
add("whoosh_soft.wav", DARK, -19, max_len=1.2)
add("thump.wav", DARK + 0.02, -13)

# L4 tower grids flip red
burst("tick.wav", W("chennai", L[3]) + 0.05, 8, 0.06, -21, fall=3)
burst("tick.wav", W("himachal", L[3]) + 0.05, 10, 0.06, -21, fall=3)

# L5 WAN / MAN / LAN / LAST MILE rows switch to DOWN, then "blind"
BLIND = W("blind", L[4])
for i in range(4):
    add("click.wav", BLIND - 1.0 + i * 0.25, -16 - 0.5 * i)
add("thump.wav", BLIND, -14)

# L6 "Meet Indradhanu": rainbow arc draws (music drop lands here too)
MEET = W("meet", L[5] - 0.4)                         # transcript puts "Meet" 0.12 s before the line start
add("swoosh_rise.wav", MEET, -13)
add("shimmer.wav", MEET + 0.12, -15)

# L7 "Scenario one" transition into the scenario clip
add("whoosh_soft.wav", W("scenario", L[6]) - 0.15, -16, max_len=1.2)

# L8 SOS, then the message hops phone to phone
add("pop_hi.wav", W("sos", L[7]), -15)
HOPS = W("hops", L[7])
for i in range(4):
    add("pop.wav", HOPS + i * 0.35, -19 - i)

# L9 receipt returns, "Delivered"
add("pop.wav", W("receipt", L[8]), -21)
add("success.wav", W("delivered", L[8]) - 0.05, -16)

# L10 LoRa range ring expands (rise starts on "LoRa"), then tapping / gas / heat
add("swoosh_rise.wav", W("lora", L[9]), -17, align="start")
for w in ("tapping", "gas", "heat"):
    add("tick.wav", W(w, L[9]), -15)

# L11 camera, YOLO boxes, vision model describes
add("click.wav", W("camera", L[10]), -14)
burst("tick.wav", W("yolo", L[10]) + 0.05, 6, 0.07, -20, fall=3)
add("typing_bed.wav", W("describes", L[10]), -20, align="start", trim=[12.9, 13.9])

# L12 photo + description go out over the mesh, in seconds
add("whoosh_fast.wav", W("mesh", L[11]), -17, max_len=0.9)
add("pop.wav", W("seconds", L[11]), -16)

# L13 45 % less GPU time, 2.3 GB
add("thump.wav", W("45", L[12]), -14)
add("pop_hi.wav", W("2", W("gpu", L[12])), -15)

# L14 "Scenario two" transition into the drone clip
add("whoosh_soft.wav", W("scenario", L[13]) - 0.15, -16, max_len=1.2)

# L15 fifty drones launch, a drone calls for help
add("swoosh_rise.wav", W("50", L[14]) + 0.05, -16)
add("pop_hi.wav", W("calling", L[14]), -15)

# L16 map match, 93 %
add("click.wav", W("match", L[15]), -14)
add("success.wav", W("93", L[15]), -16)

# L17 "internet returns": rise peaks with the music's second drop, then shimmer
NET = W("internet", L[16])
add("swoosh_rise.wav", NET - 0.3, -14)
add("shimmer.wav", NET + 0.1, -16)

# L18 agents: verify / score / solve / dispatch
for w, f, g in (("verify", "click.wav", -15), ("score", "pop.wav", -17),
                ("solve", "click.wav", -15), ("dispatch", "pop_hi.wav", -16)):
    add(f, W(w, L[17]), g)

# L19 "a number" stamp, officer approves
add("thump.wav", W("number", L[18]), -14)
add("success.wav", W("approves", L[18]), -15)

# L20 blocks sign and chain on SOS / decision / dispatch, then the ledger seals
for w in ("sos", "decision", "dispatch"):
    burst("tick.wav", W(w, L[19]), 3, 0.08, -19, fall=2)
add("thump.wav", W("ledger", L[19]), -14)

# L21 soft transition to the devices shot
add("whoosh_soft.wav", L[20] - 0.1, -19, max_len=1.2)

# L22 end card "Indradhanu", final soft thump on "need it"
END = FIRST(22)
add("whoosh_soft.wav", END, -15, max_len=1.4)
add("shimmer.wav", END + 0.1, -14)
add("thump.wav", W("need", L[21]), -17)

cues.sort(key=lambda c: c["t"])
BED = P + "output/music_bed.wav"
if not Path(BED).exists():
    subprocess.run([sys.executable, P + "tools/music_edit.py"], check=True)
OUT = P + "docs/cues.json"
json.dump({"duration": vo["duration"],
           "voice": {"file": P + "audio/vo/voiceover.wav", "start": 0, "gain_db": 0},
           "music": {"file": BED, "offset": 0, "gain_db": -20, "duck_db": -6, "fade_out": 1.5},
           "sfx": cues}, open(OUT, "w"), indent=1)
print(len(cues), "cues ->", ROOT / OUT, "duration", vo["duration"])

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


# ---- v3 cue sheet (30 lines). L[n-1] = start of line n. ----
# L1 counter rolls to 6,444 and locks on "people"
t1, LOCK = L[0] + 0.05, W("people", L[0]) - 0.04
n = 14
for i in range(n):
    add("tick.wav", t1 + (LOCK - t1) * (i / n) ** 1.5, -22 - 3 * i / n)
add("thump.wav", LOCK, -16)
add("whoosh_soft.wav", W("disaster", L[0]) - 0.1, -21, max_len=1.0)

# L2 Pune dam article, highlight box
add("click.wav", W("dam", L[1]), -17)
add("click.wav", W("people", W("still", L[1])), -17)

# L3 "Telecom services, down": highlight + DOWN stamp
add("click.wav", W("telecom", L[2]), -15)
add("thump.wav", W("down", L[2]), -12)

# L4 Nepal: camera move, seven towers vanish
add("whoosh_soft.wav", W("nepal", L[3]) - 0.2, -17, max_len=1.2)
burst("tick.wav", W("seven", L[3]), 7, 0.09, -19, fall=3)
add("thump.wav", W("vanished", L[3]), -13)

# L5 Chennai / Himachal red panels
add("pop_hi.wav", W("chennai", L[4]), -16)
add("pop_hi.wav", W("himachal", L[4]), -16)

# L6 WAN / MAN / LAN DOWN stamps, radio crowd
for k, t in enumerate((L[5] + 0.15, W("man", L[5]), W("land", L[5]))):
    add("click.wav", t, -15 - k)
add("thump.wav", W("down", L[5]), -14)
add("pop.wav", W("radio", L[5]), -18)

# L7 control room goes blind, contact lost
add("thump.wav", W("blind", L[6]), -12)
burst("tick.wav", W("saved", L[6]), 4, 0.12, -20, fall=2)

# L8 Eyes / Location / Contact cards
for w in ("eyes", "location", "contact"):
    add("pop_hi.wav", W(w, L[7]), -15)

# L9 "Meet Indradhanu": rainbow draws on the music drop
MEET = W("meet", L[8] - 0.4)
add("swoosh_rise.wav", MEET, -13)
add("shimmer.wav", MEET + 0.12, -15)

# L10 scenario one, SOS, hops
add("whoosh_soft.wav", W("scenario", L[8] + 4) - 0.15, -16, max_len=1.2)
add("pop_hi.wav", W("sos", L[9]), -15)
HOPS = W("hops", L[9])
for i in range(4):
    add("pop.wav", HOPS + i * 0.35, -19 - i)

# L11 messages / locations / photos / voice notes, LoRa ring 10 m -> 10 km
for w in ("messages", "locations", "photos", "voice"):
    add("tick.wav", W(w, L[10]), -17)
add("swoosh_rise.wav", W("lora", L[10]), -17, align="start")
add("thump.wav", W("kilometers", L[10]), -15)

# L12 one or twenty, nearest unit, drone + ambulance paths
add("pop.wav", W("one", L[11]), -18)
add("pop.wav", W("20", L[11]), -18)
add("whoosh_fast.wav", W("drone", L[11]), -18, max_len=0.9)
add("whoosh_fast.wav", W("ambulance", L[11]), -18, max_len=0.9)

# L13 VLM brief, then drone brings medical
add("typing_bed.wav", W("vision", L[12]), -21, align="start", trim=[12.9, 13.9])
add("success.wav", W("medical", L[12]), -17)

# L14 2.3 GB, -45 %
add("thump.wav", W("2", L[13]), -14)
add("pop_hi.wav", W("45", L[13]), -15)

# L15 scenario two, swarm
add("whoosh_soft.wav", W("scenario", L[14]) - 0.15, -16, max_len=1.2)
add("swoosh_rise.wav", W("swarm", L[14]), -17)
add("pop_hi.wav", W("calls", L[14]), -16)

# L16 map match, 93 %
add("click.wav", W("match", L[15]), -14)
add("success.wav", W("93", L[15]), -16)

# L17 laptop / military / balloon cards
for w in ("laptop", "military", "balloon"):
    add("pop.wav", W(w, L[16]), -17)
add("swoosh_rise.wav", W("lora", L[16]), -19, align="start")

# L18 "the control room works offline too": card + OFFLINE / ONLINE pills on the second drop
NET = W("control", L[17] - 0.3)
add("swoosh_rise.wav", NET - 0.3, -15)
add("pop_hi.wav", W("offline", NET), -14)
add("pop_hi.wav", W("too", W("offline", NET)), -15)
add("whoosh_soft.wav", W("live", L[17]) - 0.2, -18, max_len=1.2)

# L19 report in, agent graph lights up
add("pop_hi.wav", W("fire", L[18]), -15)
burst("tick.wav", W("orchestrator", L[18]), 4, 0.16, -19, fall=2)
add("whoosh_fast.wav", W("parallel", L[18]) - 0.3, -18, max_len=0.9)

# L20 evidence sweep
add("swoosh_rise.wav", W("sweeps", L[19]), -18, align="start")
for w in ("camera", "drone", "sensor", "report"):
    add("pop.wav", W(w, L[19] + 0.5), -19)
add("thump.wav", W("600", L[19]), -16)

# L21 repeat callers merge, belief drops below the floor, drone looks
add("whoosh_fast.wav", W("merge", L[20] - 1), -18, max_len=0.8)
add("thump.wav", W("still", L[20]), -15)
add("pop.wav", W("drone", W("still", L[20])), -18)

# L22 solver: travel time / capability / priority
add("click.wav", W("solver", L[21]), -15)
for w in ("travel", "capability", "priority"):
    add("pop.wav", W(w, L[21]), -17)

# L23 route rules, safest route turns green
for w in ("closed", "flooded", "likely"):
    add("click.wav", W(w, L[22]), -16)
add("success.wav", W("water", L[22]) + 0.1, -18)

# L24 bridge down, route redrawn
add("pop_hi.wav", W("crew", L[23]), -16)
add("thump.wav", W("bridge", L[23]), -12)
add("whoosh_fast.wav", W("redrawn", L[23]), -16, max_len=0.9)
add("success.wav", W("same", L[23]), -18)

# L25 duplicate work flagged, cards, officer clicks Approve
add("click.wav", W("flagged", L[24]), -15)
add("whoosh_soft.wav", W("no", W("flagged", L[24])) - 0.35, -18, max_len=1.0)
add("click.wav", W("approves", L[24]), -13)
add("success.wav", W("approves", L[24]) + 0.1, -17)

# L26 dispatched / arrived / delivered, CLOSED WITH PROOF stamp
for w in ("dispatched", "arrived", "delivered"):
    add("pop_hi.wav", W(w, L[25]), -15)
add("thump.wav", W("delivered", L[25]) + 0.1, -13)

# L27 role cards light up
add("whoosh_soft.wav", L[26] - 0.1, -19, max_len=1.0)
for w in ("citizens", "field", "ward", "commissioner"):
    add("pop.wav", W(w, L[26] + 1) - 0.15, -18)

# L28 ledger blocks, tamper, caught, evidence
for w in ("sos", "decision", "dispatch"):
    burst("tick.wav", W(w, L[27]), 3, 0.08, -19, fall=2)
add("success.wav", W("signed", L[27]) + 0.25, -18)
add("typing_bed.wav", W("change", L[27]) + 0.3, -20, align="start", trim=[12.9, 13.9])
add("thump.wav", W("caught", L[27]), -11)
add("whoosh_soft.wav", W("evidence", L[27]) - 0.3, -15, max_len=1.4)

# L29 cities, categories, use-case panels slam in
add("pop.wav", W("cities", L[28]), -18)
burst("tick.wav", W("disasters", L[28]), 9, 0.07, -21, fall=3)
for w in ("floods", "fires", "collapses", "wars", "campuses"):
    add("whoosh_fast.wav", W(w, L[28]) - 0.25, -17, max_len=0.7)

# L30 end card
END = FIRST(30)
add("whoosh_soft.wav", END, -15, max_len=1.4)
add("shimmer.wav", END + 0.1, -14)
add("thump.wav", W("need", L[29]), -17)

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

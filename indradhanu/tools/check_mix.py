"""Numeric listen-check of the INDRADHANU soundtrack.

Usage (from D:\\video-1): python indradhanu/tools/check_mix.py [indradhanu/docs/cues.json] [indradhanu/output/soundtrack.wav]
1. Integrated loudness / true peak of the final file (ffmpeg ebur128).
2. Stem check: rebuilds voice and ducked music exactly as tools/mix_audio.py does and prints, per VO line,
   voice RMS minus music RMS while the voice is speaking (voice-to-music ratio).
3. Final-file check: RMS in speech windows vs RMS in VO gaps (music + any SFX only).
"""
import json
import re
import subprocess
import sys
import tempfile
import numpy as np
import soundfile as sf

SR = 48000
cues_path = sys.argv[1] if len(sys.argv) > 1 else "indradhanu/docs/cues.json"
mix_path = sys.argv[2] if len(sys.argv) > 2 else "indradhanu/output/soundtrack.wav"
cues = json.load(open(cues_path))
lines = json.load(open("indradhanu/audio/vo/lines.json"))["lines"]
db = lambda v: 10 ** (v / 20)
rms_db = lambda x: 20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-12)


def load(path):
    tmp = tempfile.mktemp(suffix=".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ac", "2", "-ar", str(SR), tmp], check=True)
    x, _ = sf.read(tmp, dtype="float32")
    return x


def movavg(x, n):
    c = np.cumsum(np.insert(x, 0, 0.0))
    y = (c[n:] - c[:-n]) / n
    pad = n // 2
    return np.pad(y, (pad, len(x) - len(y) - pad), mode="edge")


r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", mix_path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
summ = r[r.rfind("Summary:"):]
I = re.search(r"I:\s+(-?[\d.]+) LUFS", summ).group(1)
LRA = re.search(r"LRA:\s+(-?[\d.]+) LU", summ).group(1)
TP = re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ).group(1)
print(f"final: integrated {I} LUFS, LRA {LRA} LU, true peak {TP} dBTP")

N = int(cues["duration"] * SR)
voice = load(cues["voice"]["file"])[:N]
voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
m = cues["music"]
music = load(m["file"])[:N]
music = np.pad(music, ((0, N - len(music)), (0, 0)))
env = movavg(np.abs(voice).mean(1), int(0.05 * SR))
active = movavg((env > db(-38)).astype(np.float32), int(0.25 * SR))
gain = db(m["gain_db"]) * (1 - active * (1 - db(m["duck_db"])))
music = music * gain[:, None]
speaking = env > db(-30)

print("\nper line: voice RMS, ducked music RMS (while speaking), ratio")
ratios = []
for l in lines:
    a, b = int(l["start"] * SR), int(l["end"] * SR)
    sp = speaking[a:b]
    v, mu = rms_db(voice[a:b][sp]), rms_db(music[a:b][sp])
    ratios.append(v - mu)
    print(f" L{l['i']:02d} {l['start']:7.2f}s voice {v:6.1f} dB  music {mu:6.1f} dB  ratio {v - mu:5.1f} dB")
print(f"voice-to-music ratio: min {min(ratios):.1f} dB, median {np.median(ratios):.1f} dB")
print(f"music in VO gaps (unducked) {rms_db(music[~speaking & (np.arange(N) > SR)]):.1f} dB vs voice overall {rms_db(voice[speaking]):.1f} dB")

x, _ = sf.read(mix_path, dtype="float32")
print("\nfinal file: speech window vs VO gap")
for (sa, sb), (ga, gb) in [((2.0, 6.0), (6.66, 7.0)), ((12.3, 14.4), (11.86, 12.2)), ((91.6, 94.4), (90.06, 90.4)),
                           ((116.0, 120.8), (129.0, 129.4))]:
    s, g = rms_db(x[int(sa * SR):int(sb * SR)]), rms_db(x[int(ga * SR):int(gb * SR)])
    print(f" speech {sa:6.1f}-{sb:6.1f}s {s:6.1f} dBFS | gap {ga:6.2f}-{gb:6.2f}s {g:6.1f} dBFS | difference {s - g:5.1f} dB")

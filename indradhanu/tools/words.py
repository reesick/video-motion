"""Print transcript words with start times, one voice line per row (uses lines.json for line bounds)."""
import json, sys
base = r'D:\video-1\indradhanu'
tr = json.load(open(base + r'\docs\transcript.json', encoding='utf-8'))
words = [w for s in tr['segments'] for w in s['words']]
lines = json.load(open(base + r'\audio\vo\lines.json', encoding='utf-8'))['lines']
for i, l in enumerate(lines):
    ws = [w for w in words if l['start'] - 0.2 <= w['start'] < l['end'] + 0.1]
    print(f"L{i+1} {l['start']:.2f}: " + ' '.join(f"{w['word'].strip()}@{w['start']:.2f}" for w in ws))

"""Write studio/timing.js (window.VO = lines.json, window.WORDS = flat whisper word list)."""
import json
base = r'D:\video-1\indradhanu'
vo = json.load(open(base + r'\audio\vo\lines.json', encoding='utf-8'))
tr = json.load(open(base + r'\docs\transcript.json', encoding='utf-8'))
words = [{'word': w['word'].strip(), 'start': round(w['start'], 3), 'end': round(w['end'], 3)} for s in tr['segments'] for w in s['words']]
with open(base + r'\studio\timing.js', 'w', encoding='utf-8', newline='\n') as f:
    f.write('window.VO=' + json.dumps(vo, ensure_ascii=False) + ';\nwindow.WORDS=' + json.dumps(words, ensure_ascii=False) + ';\n')
print('timing.js', len(vo['lines']), 'lines', len(words), 'words', vo['duration'], 's')

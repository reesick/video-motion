# Patch the missing LOCATION card (scene 5) into a copy of the film.
# Reads indradhanu_explainer.mp4 + video_silent.mp4 read-only, writes indradhanu_explainer_v2.mp4.
#   python D:\video-1\indradhanu\tools\patch_v2.py
import os, subprocess, sys, shutil

ROOT = r'D:\video-1'
OUT = os.path.join(ROOT, 'indradhanu', 'output')
ORIG = os.path.join(OUT, 'indradhanu_explainer.mp4')   # audio source, never written
SILENT = os.path.join(OUT, 'video_silent.mp4')         # video source, never written
V2 = os.path.join(OUT, 'indradhanu_explainer_v2.mp4')
TMP = os.path.join(OUT, '_patch')
FPS = 60
P0, P1 = 2682, 2832      # frames that changed: 44.70s .. 47.20s (card pops at 44.74, scene ends 47.09)
K0, K1 = 2614, 2864      # keyframes around them in the original: 43.567s .. 47.733s
NV = ['-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', '15', '-b:v', '0', '-pix_fmt', 'yuvj420p']

def run(cmd, **kw):
    print('>', ' '.join(str(c) for c in cmd[:6]), '...')
    subprocess.run(cmd, check=True, **kw)

shutil.rmtree(TMP, ignore_errors=True)
os.makedirs(TMP)
env = dict(os.environ, STUDIO='indradhanu/studio/index.html', SEGMENTS=os.path.join(TMP, 'seg'), RENDER_LOG=os.path.join(TMP, 'render.log'))
patch, mid, vid = (os.path.join(TMP, n) for n in ('patch.mp4', 'mid.mp4', 'video.mp4'))

# 1. render only the changed frames (same 60 fps, 4 subframe motion blur as the full render)
run(['node', 'studio/render.mjs', f'{P0 / FPS:.6f}', f'{P1 / FPS:.6f}', '4', '4', patch], cwd=ROOT, env=env, shell=True)

# 2. re-encode one GOP of the original with the new frames laid over it
# (the head copy ends with frame K0 itself: B-frames before it reference it, so mid starts at K0+1)
M0 = K0 + 1
off = (P0 - M0) / FPS
run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{M0 / FPS:.6f}', '-i', SILENT, '-i', patch,
     '-filter_complex', f'[0:v]setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS+{off:.6f}/TB[b];[a][b]overlay=eof_action=pass:repeatlast=0[v]',
     '-map', '[v]', '-frames:v', str(K1 - M0), '-r', str(FPS), *NV, mid])

# 3. stitch: original frames 0..K0 | new frames K0+1..K1-1 | original from K1 (stream copy, no quality loss)
lst = os.path.join(TMP, 'list.txt')
head = os.path.join(TMP, 'head.mp4')
s = SILENT.replace('\\', '/')
with open(lst, 'w') as f:   # outpoint 2 frames early = the packet set for frames 0..K0 (B-frame reorder)
    f.write(f"file '{s}'\noutpoint {(K0 - 2) / FPS:.6f}\n")
run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', head])
with open(lst, 'w') as f:
    f.write(f"file '{head.replace(chr(92), '/')}'\nfile '{mid.replace(chr(92), '/')}'\nfile '{s}'\ninpoint {K1 / FPS:.6f}\n")
run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', vid])

# 4. original audio, copied untouched
run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-i', ORIG, '-map', '0:v', '-map', '1:a', '-c', 'copy', V2])

o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', V2], capture_output=True, text=True).stdout
fr = sorted(round(float(x.strip(',')) * FPS) for x in o.split() if x.strip(','))
ok = fr == list(range(12683))
print(f'frames: {len(fr)} (original 12683), every frame exactly once: {ok}')
if not ok: sys.exit('frame check FAILED, do not use v2')
shutil.rmtree(TMP, ignore_errors=True)
print('done ->', V2)

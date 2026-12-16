# INDRADHANU explainer: handoff

A 3:31 (211.4 s) 1920x1080 60 fps SaaS explainer for INDRADHANU, an offline-first search, rescue and coordination system.
Everything is code: each frame is HTML drawn by `seek(t)` in `studio/film.js`, Playwright screenshots it, ffmpeg encodes it,
and a Python mixer lays voice, music and SFX at -14 LUFS. The final cut is `indradhanu_explainer_v2.mp4` (GitHub Release).

## Folder map

| Path | What it is |
|---|---|
| `1.md` | The original brief (oral pitch, flow, priorities). Read first. |
| `INDRADHANU_2026_updated.pptx`, `_deck_text.txt` | Source deck and its extracted text. Colours come from here. |
| `Screenshot 2026-11-10 *.png` | Live-app screenshots supplied for v3 (copied into `studio/assets/img/ui_*.png`). |
| `docs/vo_lines.txt` | The 30 voice-over lines. A line starting with `\|0.4` is a pause. **Script source of truth.** |
| `docs/FACTS.md` | Every number and claim in the film, with its source (deck slide, repo file, news outlet). |
| `docs/MEDIA.md` | Media inventory and layout plan. Paths under `research/` are local only (not in git). |
| `docs/TASKS_v3.md`, `PLAN_v2.md` | v2/v3 change lists from client feedback. |
| `docs/transcript.json` | Whisper word timings of the VO. Scene animations anchor to these words. |
| `docs/cues.json`, `beatgrid_834.json` | SFX/music cue sheet (generated) and the music beat grid. |
| `audio/vo/voiceover.wav`, `lines.json` | The joined VO and the start/end time of each line. |
| `studio/index.html` | Page shell, CSS theme. Loads `../../studio/lib.js` (shared engine at repo root). |
| `studio/film.js` | All 28 scenes. `film_v1.js` / `index_v1.html` are the v1 cut, kept for reference. |
| `studio/timing.js` | Generated from `transcript.json` + `lines.json` (`tools/timing.py`). Don't edit by hand. |
| `studio/assets/img/` | Stills: app screens (`ui_*`, `cr_*`), deck slides, drone/VLM/map-match frames, `ext_*` Commons photos. |
| `studio/assets/seq/` | JPEG frame sequences (30 fps) for the video clips. `index.json` lists frames and sizes. |
| `tools/` | Audio, timing, capture and patch scripts (table below). |
| `make.ps1` | One-command build. |

## Build

Setup once (repo root): see the root `README.md` (Node 18+, Python 3.10+, ffmpeg, `npm install`, `npx playwright install chromium`, `pip install numpy soundfile edge-tts openai-whisper pillow`).

Media that is not in git (licence or size). Put it back before a full build:

- Music: Mixkit #834 "It's Love" (Michael Ramir C.) at `audio/candidates/834.mp3` (repo root):
  `python tools/mixkit.py get https://assets.mixkit.co/music/834/834.mp3 audio/candidates/834.mp3`
- SFX: `assets/audio/sfx/*.wav` (repo root), Mixkit IDs listed in `assets/audio/CREDITS.md`.

```powershell
powershell -ExecutionPolicy Bypass -File D:\video-1\indradhanu\make.ps1          # final: 60 fps, 4 subframes, about 30 min on an RTX laptop
powershell -ExecutionPolicy Bypass -File D:\video-1\indradhanu\make.ps1 -Sub 1   # draft, about 4x faster
```

Steps: `music_edit.py` (beat-snapped music bed) -> `cues.py` (SFX cue sheet) -> `tools/mix_audio.py` (-14 LUFS) ->
`studio/render.mjs` -> mux. Output: `indradhanu/output/indradhanu_explainer.mp4`. Progress: `indradhanu/output/render.log`.

Check one frame without rendering (from `D:\video-1`, use a fresh folder each time):

```powershell
$env:STUDIO='indradhanu/studio/index.html'; node studio/stills.mjs indradhanu/output/check_01 45.6 120 200
```

Or open `indradhanu/studio/index.html` in Chrome and call `seek(45.6)` in the console.

## Changing things

**Change a line of the script.** Edit `docs/vo_lines.txt`, then from `D:\video-1`:

```powershell
python tools/tts_lines.py indradhanu/docs/vo_lines.txt indradhanu/audio/vo en-US-AvaNeural +4% 0.34 0.3
python tools/transcribe.py indradhanu/audio/vo/voiceover.wav indradhanu/docs/transcript.json small.en
python indradhanu/tools/timing.py
```

Then rerun `make.ps1`. Scenes, SFX and music cuts follow the new timings by themselves, because they are anchored to
words, not seconds. If you rename a word that a scene anchors on, update the `W('word', ...)` call in `film.js`.

**Change a visual.** Find the scene by its header comment in `film.js` (`// ===== 5. ...`). Each scene is
`scene(start, end, number, build)`: `build` creates the DOM once and returns `(t) => {...}`, which sets every style
from `t` alone (no CSS animations, no state). That is what makes any frame renderable on its own.

Helpers: `L(n)` start of VO line n (1-based), `W(word, after)` start of the first word beginning with `word` after time
`after`, `popIn`, `appear`, `hbox` (red highlight box), `crop`, `shotCard`, `note` (bottom "Note:" source line),
`mode` (top badge), `camAt` (camera moves), `ep(t, a, b, ease)` progress 0..1.

**Fix a few seconds without a full render.** Use `tools/patch_v2.py` as a template. It renders only the changed frames,
re-encodes one GOP around them, stream-copies the rest of `output/video_silent.mp4`, copies the audio from the existing
mp4, and checks that every frame appears exactly once. It took about 20 s for the scene 5 fix. Set `P0/P1` to the changed
frames and `K0/K1` to the keyframes around them (`ffprobe -skip_frame nokey -show_entries frame=pts_time video_silent.mp4`).

## Working method and quality bar

The client reviews the full render and sends short, blunt notes ("location didn't arrive", "balloon is only for LoRa").
He expects every note fixed exactly, nothing else changed, and a command he can run. He renders himself.

**Loop for every note**

1. Restate the note as a concrete change: which VO line, which scene, which on-screen text.
2. Find the cause before editing. For "X didn't appear", check the anchor word in `words.py` output first; most
   misses are whisper timing, not layout.
3. Make the smallest edit in `film.js` (or `vo_lines.txt` if the words change).
4. Render stills of the changed scene at its key beats (entry, each pop-in, mid-hold, exit) into a fresh folder and
   look at every one. Check: centred, nothing clipped or overlapping, text readable, Note line at the bottom only,
   deck colours, the element appears on the spoken word.
5. Check the neighbours: the frame just before the scene starts and just after it ends.
6. Hand over one command. Never overwrite the file he is watching; write a new name (`_v2`, `_v3`).

**Mid-film edits (a few seconds wrong, VO unchanged)**

Don't run `make.ps1`. Fix `film.js`, verify with stills, then splice with `tools/patch_v2.py` into a new file.
Copy the script, set `P0/P1` (changed frames, add 0.1 s either side), `K0/K1` (keyframes around them) and the output
name. It must print `every frame exactly once: True`; if not, the cut would drift the audio, so don't ship it.
The base must be the `video_silent.mp4` from the same render as the mp4 being patched.

**Edits that change the VO** (new words, new line): every later timing moves, so regenerate VO, transcript and
`timing.js`, rerun `make.ps1` fully, then spot-check stills of every scene whose anchors you touched plus scenes 1, 6,
16 and 28 (music drops). Keep the film near 3 minutes; it is 3:31 now and the client accepted that.

**Quality bar**

- Every claim on screen must be in `docs/FACTS.md` with a source. Don't invent numbers.
- Motion lands on the spoken word (anchor with `W()`), not at a guessed second.
- Real product screens over mock-ups. Illustrations are labelled as such.
- No AI-looking filler: no taglines under every title, no decorative subtext, no emoji.
- Audio: -14 LUFS integrated, no clipping (`check_mix.py`); music drops on lines 9, 18 and 30.
- Before handing over, open the final mp4 at each changed timestamp (`ffmpeg -ss <t> -i file.mp4 -frames:v 1 x.png`).

## Scene map (film.js)

| # | Scene | # | Scene |
|---|---|---|---|
| 1 | Counter over the news collage | 15 | Runs on a laptop; tethered balloon lifts the LoRa modules only |
| 2 | Chennai 30 %, Himachal 66 % (red boxes) | 16 | Control room works offline too; fly-over of the real screens |
| 3 | WAN, MAN, LAN go down; radio | 17 | Report in, orchestrator plans, agents in parallel (LangGraph) |
| 4 | Control room goes blind | 18 | Evidence sweep within 600 m |
| 5 | Rescue needs Eyes / Location / Contact | 19 | Duplicates merge; verify first |
| 6 | Meet Indradhanu (rainbow) | 20 | Solver assigns near + free units |
| 7 | Scenario 1: someone taps SOS | 21-22 | Safest route, block, redraw (illustrated map) |
| 8 | Real app: messages, locations, photos, voice | 23 | Two agencies flagged; officer approves |
| 9 | LoRa: 10 m to 10 km | 24 | Proof: dispatched, arrived, delivered |
| 10 | Nearest free unit first (simulator map) | 25 | Role-based access |
| 11 | Drone first / ambulance first | 26 | Offline ledger, tamper caught, war evidence |
| 12 | Light model: 2.3 GB, -45 % GPU time | 27 | Many cities; floods, fires, wars use cases |
| 13 | Scenario 2: nobody has a phone | 28 | End card |
| 14 | Offline map matching, 93 % exact | | |

## Rules the client set (keep them)

- Centre everything. Deck colours only: navy `#13294b`, blue `#1f6fd1`, teal `#0ea5b7`, red `#e03131`, background `#f5f8fc`.
- Sources appear only at the bottom as a "Note: ..." line. No decorative subtext.
- The balloon lifts only the LoRa modules. The control room works offline and online; never frame it as "after the internet returns".
- No live-traffic claim: the routing map is labelled as an illustration.
- External photos only from Wikimedia Commons with free licences, credited in the Note line (`ext_*.jpg`).
- Voice: edge-tts `en-US-AvaNeural`, rate `+4%`.

## Known gotchas

- **Whisper drops or splits words.** If `W()` can't find a word it logs `word not found` in the console and falls back to
  `after`, or it silently matches a later word. That is why "Location" in scene 5 was missing in the first render
  ("locations" in line 10 matched instead). Scene 5 now pins it to the waveform onset (`L(8) + 4.28`). After
  regenerating the VO, run `python indradhanu/tools/words.py` and check the anchors you rely on.
- Stills written into an existing folder can show stale frames. Use a new folder.
- Chromium and ffmpeg write temp files to `%TEMP%` on C:. Keep a few GB free there and write outputs to D:.
- Windows PowerShell 5 corrupts UTF-8 when writing files. Use `[IO.File]::WriteAllText(path, text, (New-Object Text.UTF8Encoding $false))`.
- The renderer uses `h264_nvenc`. On a machine without NVIDIA, swap it for `libx264 -crf 16` in `studio/render.mjs`.

## Tools

| Script | Use |
|---|---|
| `timing.py` | `transcript.json` + `lines.json` -> `studio/timing.js` |
| `words.py` | Print every word with its time (for anchors) |
| `music_edit.py` | Cut the Mixkit track to the film; drops land on VO lines 9, 18 and 30, snapped to beats |
| `cues.py` | Write `docs/cues.json` (SFX + music bed) |
| `check_mix.py` | Loudness and clipping report of `output/soundtrack.wav` |
| `patch_v2.py` | Splice re-rendered frames into a copy of the film (see above) |
| `probe.mjs` | `node indradhanu/tools/probe.mjs "<js expr>" 12 30` evaluates an expression after `seek(t)` |
| `grid.py` | Layout grid overlay for stills |
| `extract_seq.ps1`, `encode_drone.ps1` | Rebuild `studio/assets/seq/` from the raw footage (raw footage not in git) |
| `capture_app.mjs`, `record_live.mjs` | Capture the live app. Login via env vars `LOGIN_EMAIL` / `LOGIN_PASS` |
| `capture_drone.mjs`, `capture_mapmatch.mjs`, `probe_drone.mjs`, `build_img.py`, `commons_fetch.py` | One-off media capture used to build `studio/assets/` |

## Not in git

`research/` (3.5 GB: raw drone and map-match footage, clones of the product repos, deck exports, scenario shorts),
`output/` (renders), `audio/vo_v1/` and per-line `L*.wav`, and `studio/assets/img/bitchat_quake.jpg`
(licence unknown, no longer used). The live app is at https://distro-ruddy.vercel.app.

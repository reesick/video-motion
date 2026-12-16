# Restarting this project after a space cleanup

On 2026-12-12 the following regenerable folders were deleted to free ~3.7 GB. Nothing else was touched (scripts, scenes, audio, outputs, `.git` are intact).

| Deleted | Size | How to get it back |
|---|---|---|
| `node_modules/` (root) | 29 MB | `npm install` in `D:\video-1` |
| `cartoon-shorts/node_modules/` | 515 MB | `npm ci` in `cartoon-shorts` |
| `three-shorts/node_modules/` | 642 MB | `npm ci` in `three-shorts` |
| `indradhanu/research/shorts/proj/node_modules/` | 701 MB | `npm ci` in that folder |
| `bridge-whatif/blender/` | 901 MB | auto-downloads (see below) |
| `whatif-studio/theo/blender/` | 901 MB | auto-downloads (see below) |

## Restore only what you need

Don't reinstall everything. Restore only the sub-project you're working on.

### Root (HTML scenes + Playwright + ffmpeg: `npm run film / intros / madison`)
```powershell
cd D:\video-1
npm install
npx playwright install chromium   # browser binaries live outside the repo (in %LOCALAPPDATA%\ms-playwright)
```

### Remotion projects (`cartoon-shorts`, `three-shorts`, `indradhanu/research/shorts/proj`)
```powershell
cd D:\video-1\cartoon-shorts     # or three-shorts, or indradhanu\research\shorts\proj
npm ci                           # exact versions from package-lock.json
npm run studio                   # remotion studio
```

### Blender (`bridge-whatif`, `whatif-studio`, `naville-norush`)
No manual step. `kit/blender_path.py` finds Blender in this order: `$BLENDER`, PATH, standard install dirs, then `./blender/`. If it finds none, it downloads the official portable build (~350 MB zip, ~900 MB unpacked) into `./blender/`.

**Better:** install Blender 4.2+ once system-wide, or set `$env:BLENDER = 'C:\path\to\blender.exe'`. Then neither project needs its own 900 MB copy.

Note: `naville-norush/RENDER.ps1` looks for `bridge-whatif\blender` first. Run `python bridge-whatif\kit\blender_path.py` once, or set `$env:BLENDER`.

## Keeping it small next time

- `node_modules` is the big recurring cost: ~1.9 GB across 4 copies of nearly the same Remotion/three stack. After finishing a project, delete its `node_modules`.
- Delete every `node_modules` at once:
  ```powershell
  Get-ChildItem D:\video-1 -Directory -Recurse -Force -Filter node_modules -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch '\\node_modules\\.*\\node_modules$' } |
    ForEach-Object { Remove-Item $_.FullName -Recurse -Force }
  ```
- Don't keep rendered frames/footage you can regenerate. The biggest remaining folders hold content, not packages:
  `indradhanu/research/shorts` (~2 GB), `indradhanu/research/footage` (~1.9 GB), `indradhanu/output` (~1.6 GB), `naville-norush` (~1.5 GB), `alos` (~1.3 GB), `whatif-studio` (~0.4 GB left), `output` (~0.4 GB). I did **not** delete those. Check them before removing, since some may be final renders you can't recreate.
- `.git` is only ~80 MB, so no need to touch it.

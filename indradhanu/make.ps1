# INDRADHANU explainer, one command:
#   powershell -ExecutionPolicy Bypass -File D:\video-1\indradhanu\make.ps1            # full quality (60 fps, 4 subframes motion blur)
#   powershell -ExecutionPolicy Bypass -File D:\video-1\indradhanu\make.ps1 -Sub 1     # faster draft (no motion blur)
# Steps: SFX cues + music bed + mix (-14 LUFS) -> render frames (progress in the log) -> mux -> indradhanu\output\indradhanu_explainer.mp4
param([int]$Workers = 6, [int]$Sub = 4)
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)          # D:\video-1 (render engine + mixer live here)
$out = "indradhanu/output"
New-Item -ItemType Directory -Force $out | Out-Null
$dur = [math]::Round((Get-Content indradhanu\audio\vo\lines.json | ConvertFrom-Json).duration + 2.4, 2)

Write-Host "`n[1/3] Audio: music bed, SFX cues, mix (-14 LUFS)" -ForegroundColor Cyan
python indradhanu/tools/music_edit.py
if ($LASTEXITCODE -ne 0) { throw "music edit failed" }
python indradhanu/tools/cues.py
if ($LASTEXITCODE -ne 0) { throw "cues failed" }
python tools/mix_audio.py indradhanu/docs/cues.json "$out/soundtrack.wav"
if ($LASTEXITCODE -ne 0) { throw "mix failed" }

$env:STUDIO     = "indradhanu/studio/index.html"
$env:RENDER_LOG = "$out/render.log"
$env:SEGMENTS   = "$out/_segments"
Remove-Item Env:THEME, Env:INTRO -ErrorAction SilentlyContinue
Write-Host "`n[2/3] Rendering ${dur}s @ 60fps, $Sub subframes, $Workers workers  (log: $out/render.log)" -ForegroundColor Cyan
node studio/render.mjs 0 $dur $Workers $Sub "$out/video_silent.mp4"
if ($LASTEXITCODE -ne 0) { throw "render failed" }

Write-Host "`n[3/3] Muxing" -ForegroundColor Cyan
ffmpeg -v error -stats -y -i "$out/video_silent.mp4" -i "$out/soundtrack.wav" -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 256k -shortest "$out/indradhanu_explainer.mp4"
if ($LASTEXITCODE -ne 0) { throw "mux failed" }
Write-Host "DONE  ->  D:\video-1\indradhanu\output\indradhanu_explainer.mp4" -ForegroundColor Green

$ErrorActionPreference = 'Stop'
$out = 'D:\video-1\indradhanu\research\footage\drone'
$meta = Get-Content "$out\_raw\meta.json" -Raw | ConvertFrom-Json
foreach ($c in $meta.clips) {
  $dur = [Math]::Min(20, $c.end - $c.start)
  $ss = '{0:F2}' -f $c.start; $t = '{0:F2}' -f $dur
  ffmpeg -y -loglevel error -ss $ss -i $c.webm -t $t -vf "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -crf 18 -movflags +faststart -an "$out\$($c.name).mp4"
  Write-Host "encoded $($c.name).mp4 ($t s)"
}
foreach ($h in $meta.hq) {
  Push-Location $h.dir
  ffmpeg -y -loglevel error -f concat -safe 0 -i list.ffconcat -vf "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -crf 16 -movflags +faststart -an "$out\$($h.name)_HQ.mp4"
  Pop-Location
  Write-Host "encoded $($h.name)_HQ.mp4"
}

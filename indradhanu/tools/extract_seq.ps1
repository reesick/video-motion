# Extract JPEG sequences (30 fps, q:v 3, max width 1600) for the HTML studio.
$ErrorActionPreference = 'Stop'
$root = 'D:\video-1\indradhanu'
$seq  = Join-Path $root 'studio\assets\seq'
New-Item -ItemType Directory -Force -Path $seq | Out-Null

$clips = @(
  @{ name='vlm_flood';      src="$root\research\media\kh_video\flood_annotated_ours.mp4"; dur=$null },
  @{ name='vlm_annot';      src="$root\research\media\kh_video\annotated.mp4"; dur=$null },
  @{ name='vlm_raw';        src="$root\research\media\kh_video\WhatsApp Video 2026-10-10 at 11.34.09 AM.mp4"; dur=8 },
  @{ name='drone_overview'; src="$root\research\footage\drone\clip01_rooftop_overview_zoom_HQ.mp4"; dur=12 },
  @{ name='drone_follow';   src="$root\research\footage\drone\clip02_rooftop_follow_drone_HQ.mp4"; dur=10 },
  @{ name='drone_pccoe';    src="$root\research\footage\drone\clip03_pccoe_pawana_top_orbit_HQ.mp4"; dur=10 },
  @{ name='mapmatch';       src="$root\research\footage\mapmatch\mm_clip02_interaction_15s_HQ.mp4"; dur=$null }
)

foreach ($c in $clips) {
  $out = Join-Path $seq $c.name
  if (Test-Path $out) { Remove-Item -Recurse -Force $out }
  New-Item -ItemType Directory -Force -Path $out | Out-Null
  $args = @('-hide_banner','-loglevel','error','-y','-i', $c.src)
  if ($c.dur) { $args += @('-t', "$($c.dur)") }
  $args += @('-vf', "fps=30,scale='min(1600,iw)':-2:flags=lanczos", '-q:v', '3', '-start_number', '1', (Join-Path $out '%04d.jpg'))
  & ffmpeg @args
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed for $($c.name)" }
  Write-Output "$($c.name): $((Get-ChildItem $out -Filter *.jpg).Count) frames"
}

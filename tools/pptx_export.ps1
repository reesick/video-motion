# Export every slide of a .pptx to PNG with PowerPoint (read-only open).
#   powershell -ExecutionPolicy Bypass -File tools\pptx_export.ps1 <deck.pptx> <out_dir> [width=1920]
param([string]$Deck, [string]$Out, [int]$Width = 1920)
$Deck = (Resolve-Path $Deck).Path
New-Item -ItemType Directory -Force $Out | Out-Null
$Out = (Resolve-Path $Out).Path
$pp = New-Object -ComObject PowerPoint.Application
try {
  $p = $pp.Presentations.Open($Deck, $true, $false, $false)   # ReadOnly, Untitled=false, WithWindow=false
  $h = [int]($Width * $p.PageSetup.SlideHeight / $p.PageSetup.SlideWidth)
  foreach ($s in $p.Slides) { $s.Export((Join-Path $Out ('slide_{0:D2}.png' -f $s.SlideIndex)), 'PNG', $Width, $h) }
  "exported $($p.Slides.Count) slides to $Out"
  $p.Close()
} finally { $pp.Quit() }

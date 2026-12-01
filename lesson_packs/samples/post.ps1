# Finishes the sample decks with PowerPoint itself: animations, Fade transition, kiosk mode, .ppsx.
# Called by build.js with a UTF-8 JSON manifest (Arabic paths are not passed on the command line).
param([string]$Manifest)
$jobs = Get-Content -LiteralPath $Manifest -Encoding UTF8 -Raw | ConvertFrom-Json
$ppt = New-Object -ComObject PowerPoint.Application
function Find-Shape($slide, $name) { foreach ($s in $slide.Shapes) { if ($s.Name -eq $name) { return $s } }; return $null }
function Add-Effect($slide, $name, $effect, $trigger, $duration) {
  $shape = Find-Shape $slide $name
  if ($shape) { $e = $slide.TimeLine.MainSequence.AddEffect($shape, [int]$effect, 0, [int]$trigger); $e.Timing.Duration = [double]$duration }
}
foreach ($j in $jobs) {
  $p = $ppt.Presentations.Open($j.src, $false, $false, $false)
  if ($j.fade) { foreach ($s in $p.Slides) { $s.SlideShowTransition.EntryEffect = 1793; $s.SlideShowTransition.Duration = 0.7 } }   # ppEffectFade
  if ($j.effects) { foreach ($e in $j.effects) { Add-Effect $p.Slides.Item(1) $e[0] $e[1] $e[2] $e[3] } }
  if ($j.slideEffects) { foreach ($e in $j.slideEffects) { Add-Effect $p.Slides.Item([int]$e[0]) $e[1] $e[2] $e[3] $e[4] } }
  if ($j.autoAudio) {
    foreach ($s in $p.Slides) { $a = Find-Shape $s $j.autoAudio; if ($a) { $a.AnimationSettings.PlaySettings.PlayOnEntry = -1; $a.AnimationSettings.PlaySettings.HideWhileNotPlaying = -1 } }
  }
  if ($j.kiosk) { $p.SlideShowSettings.ShowType = 3 }   # ppShowTypeKiosk
  $format = 24; if ($j.show) { $format = 28 }             # pptx / ppsx
  $tmp = Join-Path $env:TEMP ("sample_" + [guid]::NewGuid().ToString() + $(if ($j.show) { ".ppsx" } else { ".pptx" }))
  $p.SaveAs($tmp, $format)
  $p.Close()
  Move-Item -LiteralPath $tmp -Destination $j.dst -Force
}
$ppt.Quit()
Write-Output ("finished " + $jobs.Count + " deck(s) with PowerPoint")

# Re-save .pptx files with PowerPoint so the fonts they use (Tajawal) are embedded,
# then the deck displays identically on a classroom PC that lacks the font.
# Usage: powershell -File embed-fonts.ps1 -ListFile decks.txt   (UTF-8, one absolute path per line;
# a list file avoids Arabic file names being mangled on the command line)
param([string]$ListFile)
$files = Get-Content -LiteralPath $ListFile -Encoding UTF8 | Where-Object { $_.Trim() }
$ppt = New-Object -ComObject PowerPoint.Application
foreach ($full in $files) {
  $tmp = Join-Path $env:TEMP ("embed_" + [guid]::NewGuid().ToString() + ".pptx")
  $p = $ppt.Presentations.Open($full, $false, $false, $false)
  $p.SaveAs($tmp, 24, -1)   # ppSaveAsOpenXMLPresentation, EmbedTrueTypeFonts = msoTrue
  $p.Close()
  Move-Item -LiteralPath $tmp -Destination $full -Force
}
$ppt.Quit()
Write-Output ("embedded fonts in " + $files.Count + " deck(s)")

# Install the bundled Tajawal font for the current Windows user (no administrator rights needed).
# Needed on a new computer before building decks: PowerPoint can only embed a font that is installed.
#   powershell -ExecutionPolicy Bypass -File lesson_packs\tools\install-fonts.ps1
$src = Join-Path $PSScriptRoot '..\fonts\Tajawal'
$dst = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
$reg = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
New-Item -ItemType Directory -Force $dst | Out-Null
if (-not (Test-Path $reg)) { New-Item -Path $reg -Force | Out-Null }
Get-ChildItem $src -Filter *.ttf | ForEach-Object {
  $target = Join-Path $dst $_.Name
  if (-not (Test-Path $target)) { Copy-Item $_.FullName $target }
  $name = ($_.BaseName -replace '-', ' ') + ' (TrueType)'
  New-ItemProperty -Path $reg -Name $name -Value $target -PropertyType String -Force | Out-Null
  Write-Output "installed: $($_.Name)"
}
Write-Output 'Done. Restart PowerPoint/Word if they were open.'

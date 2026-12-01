# Convert .docx / .pptx files to PDF with the installed Microsoft Office (for visual checks).
# Usage: powershell -File office-to-pdf.ps1 -OutDir <dir> <file1> <file2> ...
param([string]$OutDir, [Parameter(ValueFromRemainingArguments = $true)][string[]]$Files)
New-Item -ItemType Directory -Force $OutDir | Out-Null
$word = $null; $ppt = $null
foreach ($f in $Files) {
  $full = (Resolve-Path $f).Path
  $name = [IO.Path]::GetFileNameWithoutExtension($full)
  $out = Join-Path (Resolve-Path $OutDir).Path ($name + '.pdf')
  if ($full -like '*.docx') {
    if (-not $word) { $word = New-Object -ComObject Word.Application; $word.Visible = $false; $word.DisplayAlerts = 0 }
    $doc = $word.Documents.Open($full, $false, $true, $false)
    $doc.ExportAsFixedFormat($out, 17)
    $doc.Close([ref]0)
  } elseif ($full -like '*.pptx') {
    if (-not $ppt) { $ppt = New-Object -ComObject PowerPoint.Application }
    $p = $ppt.Presentations.Open($full, $true, $false, $false)
    $p.SaveAs($out, 32)
    $p.Close()
  }
  Write-Output "pdf: $out"
}
if ($word) { $word.Quit() }
if ($ppt) { $ppt.Quit() }

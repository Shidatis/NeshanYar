param([string]$Target = 'C:\NeshanYar')
$ErrorActionPreference = 'Stop'
if (-not (Test-Path (Join-Path $Target 'package.json'))) { throw "Target is not a project root: $Target" }
$src = Join-Path $PSScriptRoot 'files'
Get-ChildItem $src -Recurse -File | ForEach-Object {
  $rel = $_.FullName.Substring($src.Length + 1)
  Copy-Item $_.FullName (Join-Path $Target $rel) -Force
  Write-Host "restored $rel"
}
Get-Content (Join-Path $PSScriptRoot 'new-files.txt') | ForEach-Object {
  $p = Join-Path $Target $_
  if (Test-Path $p) { Remove-Item $p -Force; Write-Host "removed new file $_" }
}
foreach ($d in 'operations\set-item-visibility','operations\reorder-items') {
  $p = Join-Path $Target "src\modules\dashboard\sketch\$d"
  if ((Test-Path $p) -and -not (Get-ChildItem $p -Force)) { Remove-Item $p; Write-Host "removed empty dir $d" }
}

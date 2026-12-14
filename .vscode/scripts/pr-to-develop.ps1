$ErrorActionPreference = "Stop"

$branch = git branch --show-current
if (-not $branch) {
  Write-Error "برنچ فعلی پیدا نشد."
  exit 1
}

if ($branch -eq "develop" -or $branch -eq "main" -or $branch -eq "master") {
  Write-Error "روی برنچ '$branch' هستی. برای PR اول یک برنچ feature بساز."
  exit 1
}

$remote = git remote get-url origin
if (-not $remote) {
  Write-Error "remote با نام origin پیدا نشد."
  exit 1
}

# Support SSH and HTTPS remotes
if ($remote -match "github\.com[:/](?<owner>[^/]+)/(?<repo>[^/.]+)") {
  $owner = $Matches.owner
  $repo = $Matches.repo
} else {
  Write-Error "فقط GitHub remote پشتیبانی می‌شود. origin: $remote"
  exit 1
}

Write-Host "Pushing '$branch' ..."
git push -u origin HEAD
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

$url = "https://github.com/$owner/$repo/compare/develop...${branch}?expand=1"
Write-Host "Opening: $url"
Start-Process $url

# Only this step receives GH_TOKEN. Never execute code from the downloaded TGZ here.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$tag = $env:RELEASE_TAG
if ($tag -cnotmatch '\Av(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}\z') { throw 'Expected a release tag like v1.0.0' }
$version = $tag.Substring(1)
$tgz = "dsh-folio-$version.tgz"

# A published event can precede asset availability. Download both original assets
# by ID from the same release, verifying the event, commit, digests and manifest.
for ($attempt = 1; $attempt -le 5; $attempt++) {
  $dir = Join-Path $env:RUNNER_TEMP "dsh-folio-download-$attempt"
  python -IB -X utf8 .github/scripts/release-tools.py download "$dir"
  if ($LASTEXITCODE -eq 0) { break }
  if ($attempt -eq 5) { throw "Could not verify $tgz and SHA256SUMS.txt for $tag" }
  Write-Warning "Release verification failed on attempt $attempt. Retrying in 15 seconds."
  Start-Sleep -Seconds 15
}
Remove-Item Env:GH_TOKEN

$destination = Join-Path $env:RUNNER_TEMP '画页 Folio'
python -IB -X utf8 scripts/extract-assets.py "$dir" "$destination" "$version"
if ($LASTEXITCODE) { throw 'Failed to verify or extract the published TGZ' }
$root = Join-Path $destination 'package'
$pkg = Get-Content -Raw -Encoding utf8 -LiteralPath (Join-Path $root 'package.json') | ConvertFrom-Json
if ($pkg.name -cne 'dsh-folio' -or $pkg.version -cne $version) { throw "Expected dsh-folio $version in $tgz" }
if ($pkg.meta.title -cne 'Folio · 画页') { throw 'Unexpected plugin title' }
$sha = (Get-FileHash -LiteralPath (Join-Path $dir $tgz) -Algorithm SHA256).Hash.ToLowerInvariant()
Write-Host "Verified $tgz SHA-256 $sha"
"FOLIO_ROOT=$root" >> $env:GITHUB_ENV
"FOLIO_TGZ=$tgz" >> $env:GITHUB_ENV
"FOLIO_SHA256=$sha" >> $env:GITHUB_ENV

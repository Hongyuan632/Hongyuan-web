# ============================================================
#  Package the personal site as "fhy_web"
#  Produces:  .\fhy_web\        (folder with the full site)
#             .\fhy_web.zip     (zip archive, fhy_web/ at root)
#
#  Usage:
#     powershell -ExecutionPolicy Bypass -File .\make_fhy_web.ps1
#
#  Or right-click this file -> "Run with PowerShell".
# ============================================================

$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
if (-not $root) { $root = (Get-Location).Path }

$name    = 'fhy_web'
$dest    = Join-Path $root $name
$zip     = Join-Path $root ($name + '.zip')
$items   = @('index.html', 'css', 'js', 'assets', 'README.md')

Write-Host ''
Write-Host '  Building package: fhy_web' -ForegroundColor White
Write-Host ('  Source: ' + $root) -ForegroundColor DarkGray
Write-Host ''

# ---- 1. Reset previous output (strictly scoped to <root>\fhy_web) ----
if (Test-Path -LiteralPath $dest) {
    $resolved = (Resolve-Path -LiteralPath $dest).Path
    $expected = [System.IO.Path]::GetFullPath($dest)
    if ($resolved -ne $expected) {
        throw "Refusing to delete unexpected path: $resolved"
    }
    Remove-Item -LiteralPath $resolved -Recurse -Force
}
if (Test-Path -LiteralPath $zip) {
    Remove-Item -LiteralPath $zip -Force
}

New-Item -ItemType Directory -Path $dest -Force | Out-Null

# ---- 2. Copy site files ----
foreach ($item in $items) {
    $path = Join-Path $root $item
    if (-not (Test-Path -LiteralPath $path)) {
        Write-Host ('  [skip] not found: ' + $item) -ForegroundColor Yellow
        continue
    }
    Copy-Item -LiteralPath $path -Destination $dest -Recurse -Force
    Write-Host ('  [ok]   ' + $item) -ForegroundColor DarkGray
}

# ---- 3. Remove the scratch file left over from the build check ----
$scratch = Join-Path $root '.site-check.tmp'
if (Test-Path -LiteralPath $scratch) {
    Remove-Item -LiteralPath $scratch -Force
    Write-Host '  [ok]   cleaned up .site-check.tmp' -ForegroundColor DarkGray
}

# ---- 4. Create the zip ----
Compress-Archive -LiteralPath $dest -DestinationPath $zip -Force

# ---- 5. Report ----
$fileCount = (Get-ChildItem -LiteralPath $dest -Recurse -File).Count
$sizeKB    = [math]::Round((Get-Item -LiteralPath $zip).Length / 1KB, 1)

Write-Host ''
Write-Host ('  Folder : ' + $dest) -ForegroundColor Green
Write-Host ('  Archive: ' + $zip)  -ForegroundColor Green
Write-Host ('  Files  : ' + $fileCount + '   Zip size: ' + $sizeKB + ' KB') -ForegroundColor DarkGray
Write-Host ''
Write-Host '  Open the site: double-click fhy_web\index.html' -ForegroundColor White
Write-Host ''

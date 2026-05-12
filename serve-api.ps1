# Starts Laravel on http://127.0.0.1:8000 (matches Vite proxy in frontend/vite.config.js).
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$laravel = Join-Path $root 'bank\bank-deposit'
if (-not (Test-Path (Join-Path $laravel 'artisan'))) {
    Write-Error "Laravel app not found at: $laravel\artisan`nRun this script from the folder that contains the 'bank' directory (your Downloads\bank root)."
}
Set-Location $laravel
php artisan serve --host=127.0.0.1 --port=8000

$ErrorActionPreference = "Stop"
$env:CI = "true"

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")

Write-Host "Running citizen-ui tests..."
npm --prefix "$repoRoot\citizen-ui" test -- --watchAll=false --passWithNoTests

Write-Host "Running dashboard tests..."
npm --prefix "$repoRoot\dashboard" test -- --watchAll=false --passWithNoTests

Write-Host "Running police-ui tests..."
npm --prefix "$repoRoot\police-ui" test -- --watchAll=false --passWithNoTests

Write-Host "Running backend tests..."
Push-Location "$repoRoot\backend"
try {
  .\venv\Scripts\python.exe -m pytest -q
}
finally {
  Pop-Location
}

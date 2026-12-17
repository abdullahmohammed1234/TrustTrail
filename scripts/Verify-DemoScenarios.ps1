<#
.SYNOPSIS
  Exercise curated demo scenarios against the live Flask API.

.DESCRIPTION
  Loads scenario definitions from frontend/src/lib/examples.ts via a tiny
  Node helper, posts each to /api/investigate, and prints severity/score/
  finding counts only — never message bodies.
#>

[CmdletBinding()]
param(
  [string]$ApiBaseUrl = "http://127.0.0.1:5000"
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$ApiBaseUrl = $ApiBaseUrl.TrimEnd("/")
$helper = Join-Path $PSScriptRoot "export-examples.mjs"

Write-Host "TrustTrail demo scenario verification" -ForegroundColor Cyan
Write-Host "API: $ApiBaseUrl"
Write-Host ""

$json = & node $helper
if ($LASTEXITCODE -ne 0) {
  Write-Host "Failed to export examples via Node." -ForegroundColor Red
  exit 1
}

$scenarios = $json | ConvertFrom-Json
$failures = 0

foreach ($s in $scenarios) {
  $payload = @{ mode = $s.mode }
  if ($s.channel) { $payload.channel = $s.channel }
  if ($s.mode -eq "message") { $payload.message = $s.message }
  if ($s.mode -eq "url") { $payload.url = $s.url }

  try {
    $report = Invoke-RestMethod `
      -Uri "$ApiBaseUrl/api/investigate" `
      -Method Post `
      -Body ($payload | ConvertTo-Json -Depth 4) `
      -ContentType "application/json" `
      -TimeoutSec 20

    $findingCount = @($report.findings).Count
    $line = "[{0}] {1,-28} severity={2,-8} score={3,3} findings={4}" -f `
      "OK", $s.title, $report.severity, $report.riskScore, $findingCount
    Write-Host $line -ForegroundColor Green

    if ($s.id -eq "benign" -and [int]$report.riskScore -gt 34) {
      Write-Host "  WARN: benign scenario scored above low band" -ForegroundColor Yellow
    }
    if ($s.id -ne "benign" -and $s.id -ne "url-ip" -and $findingCount -lt 1) {
      Write-Host "  FAIL: expected findings for suspicious scenario" -ForegroundColor Red
      $failures++
    }
  } catch {
    Write-Host "[FAIL] $($s.title) — $($_.Exception.Message)" -ForegroundColor Red
    $failures++
  }
}

Write-Host ""
if ($failures -eq 0) {
  Write-Host "All demo scenarios produced API responses." -ForegroundColor Green
  exit 0
}
Write-Host "$failures scenario failure(s)." -ForegroundColor Red
exit 1

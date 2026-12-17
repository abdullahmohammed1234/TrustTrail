<#
.SYNOPSIS
  Pre-demo health check for a locally running TrustTrail stack.

.DESCRIPTION
  Verifies backend health, frontend availability, API base URL config,
  investigate reachability, demo scenario coverage, and a genuine report
  from the detection engine.

  Does not print submitted message bodies.
  Does not fabricate success.

.EXAMPLE
  .\Check-DemoHealth.ps1
#>

[CmdletBinding()]
param(
  [string]$ApiBaseUrl = "",
  [string]$UiUrl = "http://127.0.0.1:5173"
)

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$FrontendDir = Join-Path $Root "frontend"
$ExamplesPath = Join-Path $FrontendDir "src\lib\examples.ts"
$failures = 0

function Pass([string]$Message) {
  Write-Host "[PASS] $Message" -ForegroundColor Green
}

function Fail([string]$Message) {
  Write-Host "[FAIL] $Message" -ForegroundColor Red
  $script:failures++
}

function Info([string]$Message) {
  Write-Host "[INFO] $Message" -ForegroundColor Gray
}

Write-Host "TrustTrail pre-demo health check" -ForegroundColor Cyan
Write-Host ""

# Resolve API base URL from frontend/.env when not passed.
if (-not $ApiBaseUrl) {
  $envPath = Join-Path $FrontendDir ".env"
  if (Test-Path $envPath) {
    $line = Get-Content $envPath | Where-Object { $_ -match '^\s*VITE_API_BASE_URL\s*=' } | Select-Object -First 1
    if ($line) {
      $ApiBaseUrl = ($line -split "=", 2)[1].Trim().Trim('"').Trim("'")
    }
  }
}
if (-not $ApiBaseUrl) {
  $ApiBaseUrl = "http://127.0.0.1:5000"
}
$ApiBaseUrl = $ApiBaseUrl.TrimEnd("/")

Info "API base URL: $ApiBaseUrl"
Info "UI URL:       $UiUrl"

# 1) Backend health
try {
  $health = Invoke-RestMethod -Uri "$ApiBaseUrl/api/health" -TimeoutSec 5
  if ($health.status -eq "ok") {
    Pass "Backend health OK (service=$($health.service); version=$($health.version))"
  } else {
    Fail "Backend health returned unexpected status: $($health.status)"
  }
} catch {
  Fail "Backend health unreachable at $ApiBaseUrl/api/health — start the API first."
}

# 2) Frontend available
try {
  $ui = Invoke-WebRequest -Uri $UiUrl -UseBasicParsing -TimeoutSec 5
  if ($ui.StatusCode -ge 200 -and $ui.StatusCode -lt 400) {
    Pass "Frontend responds at $UiUrl (HTTP $($ui.StatusCode))"
  } else {
    Fail "Frontend returned HTTP $($ui.StatusCode)"
  }
} catch {
  Fail "Frontend unreachable at $UiUrl — start Vite (npm run dev)."
}

# 3) API base URL sanity vs local default
if ($ApiBaseUrl -match '^https?://(127\.0\.0\.1|localhost)(:\d+)?$') {
  Pass "VITE_API_BASE_URL points at a local API origin"
} else {
  Info "VITE_API_BASE_URL is non-local ($ApiBaseUrl). Ensure that matches your running API."
}

# 4) Demo scenarios present in source
$requiredTitles = @(
  "Campus newsletter",
  "Fake account suspension",
  "Fake scholarship fee",
  "Fraudulent internship",
  "Marketplace payment scam",
  "IP-literal URL",
  "Emoji urgency"
)
if (-not (Test-Path $ExamplesPath)) {
  Fail "Missing examples file: $ExamplesPath"
} else {
  $examplesText = Get-Content $ExamplesPath -Raw
  $missing = @()
  foreach ($title in $requiredTitles) {
    if ($examplesText -notmatch [regex]::Escape($title)) {
      $missing += $title
    }
  }
  if ($missing.Count -eq 0) {
    Pass "Demo scenario titles present in examples.ts ($($requiredTitles.Count))"
  } else {
    Fail ("Demo scenarios missing from examples.ts: " + ($missing -join ", "))
  }
}

# 5) Investigate endpoint — genuine short probe (no body echo)
$probeMessage = "Campus library hours update for Thursday study hall in Room 210."
$body = @{
  mode = "message"
  channel = "email"
  message = $probeMessage
} | ConvertTo-Json

try {
  $report = Invoke-RestMethod -Uri "$ApiBaseUrl/api/investigate" -Method Post -Body $body -ContentType "application/json" -TimeoutSec 15
  if ($null -eq $report.severity -or $null -eq $report.riskScore) {
    Fail "Investigate responded but missing severity/riskScore fields"
  } else {
    Pass ("Investigate OK — severity=$($report.severity); riskScore=$($report.riskScore); findings=$($report.findings.Count)")
    Info "Message body intentionally omitted from this diagnostic output."
  }
  if ($report.disclaimer) {
    Pass "Response includes educational disclaimer"
  }
} catch {
  Fail "Investigate endpoint failed: $($_.Exception.Message)"
}

# 6) Suspicious probe — confirm engine can elevate (still no body echo)
$susBody = @{
  mode = "message"
  channel = "sms"
  message = "IT Desk: Act now within 24 hours or your account will be suspended. Reply with your password."
} | ConvertTo-Json

try {
  $sus = Invoke-RestMethod -Uri "$ApiBaseUrl/api/investigate" -Method Post -Body $susBody -ContentType "application/json" -TimeoutSec 15
  if ([int]$sus.riskScore -ge 20 -and $sus.findings.Count -ge 1) {
    Pass ("Suspicious probe produced findings — severity=$($sus.severity); riskScore=$($sus.riskScore); findings=$($sus.findings.Count)")
  } else {
    Fail "Suspicious probe returned unexpectedly low signal (score=$($sus.riskScore), findings=$($sus.findings.Count))"
  }
} catch {
  Fail "Suspicious investigate probe failed: $($_.Exception.Message)"
}

Write-Host ""
if ($failures -eq 0) {
  Write-Host "All pre-demo checks passed. Open $UiUrl and begin the demo script." -ForegroundColor Green
  exit 0
} else {
  Write-Host "$failures check(s) failed. Fix the issues above before presenting." -ForegroundColor Red
  exit 1
}

<#
.SYNOPSIS
  Start TrustTrail locally for hackathon demos (Flask + Vite).

.DESCRIPTION
  Checks prerequisites, verifies the backend venv and frontend install exist,
  starts both servers, prints URLs, and stops them on Ctrl+C / Enter.

  Does NOT install packages or modify the user environment.

.EXAMPLE
  .\Start-Demo.ps1
#>

[CmdletBinding()]
param(
  [string]$ApiHost = "127.0.0.1",
  [int]$ApiPort = 5000,
  [string]$UiHost = "127.0.0.1",
  [int]$UiPort = 5173,
  # Stop whatever is listening on the demo ports so this launch uses the current repo code.
  [switch]$ReplaceExisting
)

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$BackendDir = Join-Path $Root "backend"
$FrontendDir = Join-Path $Root "frontend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"
$ApiUrl = "http://${ApiHost}:${ApiPort}"
$UiUrl = "http://${UiHost}:${UiPort}"

$PortUtils = Join-Path $Root "scripts\DemoPortUtils.ps1"
if (-not (Test-Path $PortUtils)) {
  Write-Host "ERROR: Missing $PortUtils" -ForegroundColor Red
  exit 1
}
. $PortUtils

function Write-Step([string]$Message) {
  Write-Host ""
  Write-Host "==> $Message" -ForegroundColor Cyan
}

function Write-Fail([string]$Message) {
  Write-Host "ERROR: $Message" -ForegroundColor Red
}

function Test-Command([string]$Name) {
  return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

function Test-TcpOpen([string]$TargetHost, [int]$Port) {
  return Test-DemoTcpOpen -TargetHost $TargetHost -Port $Port -TimeoutMs 400
}

Write-Host "TrustTrail local demo launcher" -ForegroundColor Green
Write-Host "Repository: $Root"

Write-Step "Checking prerequisites"
if (-not (Test-Command "python")) {
  Write-Fail "Python was not found on PATH. Install Python 3.11+ and retry."
  exit 1
}
if (-not (Test-Command "node")) {
  Write-Fail "Node.js was not found on PATH. Install Node.js 20+ and retry."
  exit 1
}
if (-not (Test-Command "npm")) {
  Write-Fail "npm was not found on PATH. Reinstall Node.js (includes npm) and retry."
  exit 1
}

# Prefer .cmd/.exe so Windows PowerShell does not invoke npm.ps1, which reads
# $MyInvocation.Statement (PowerShell 7+ only) and breaks under StrictMode leaks.
function Get-ToolVersionText {
  param(
    [Parameter(Mandatory)][string]$FilePath,
    [Parameter(Mandatory)][string[]]$Arguments
  )
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $output = & $FilePath @Arguments 2>&1 | ForEach-Object {
      if ($_ -is [System.Management.Automation.ErrorRecord]) { $_.ToString() } else { "$_" }
    }
    return (($output | Out-String).Trim())
  } finally {
    $ErrorActionPreference = $prevEap
  }
}
$pythonVersion = Get-ToolVersionText -FilePath "python.exe" -Arguments @("--version")
$nodeVersion = Get-ToolVersionText -FilePath "node.exe" -Arguments @("--version")
$npmCmd = Get-Command "npm.cmd" -ErrorAction SilentlyContinue
if ($npmCmd) {
  $npmVersion = Get-ToolVersionText -FilePath $npmCmd.Source -Arguments @("--version")
} else {
  $npmVersion = Get-ToolVersionText -FilePath "npm.cmd" -Arguments @("--version")
}
Write-Host "  Python: $pythonVersion"
Write-Host "  Node:   $nodeVersion"
Write-Host "  npm:    $npmVersion"

Write-Step "Verifying backend virtual environment"
if (-not (Test-Path $VenvPython)) {
  Write-Fail "Missing backend\.venv. Create it first (no silent install from this script):"
  Write-Host "  cd backend"
  Write-Host "  python -m venv .venv"
  Write-Host "  .\.venv\Scripts\pip install -r requirements.txt"
  exit 1
}

Push-Location $BackendDir
try {
  & $VenvPython -c "import flask; import app"
  if ($LASTEXITCODE -ne 0) { throw "import failed" }
} catch {
  Pop-Location
  Write-Fail "Backend venv exists but Flask/app import failed. Install requirements:"
  Write-Host "  cd backend"
  Write-Host "  .\.venv\Scripts\pip install -r requirements.txt"
  exit 1
}
Pop-Location
Write-Host "  Backend venv OK ($VenvPython)"

Write-Step "Verifying frontend dependencies"
$nodeModules = Join-Path $FrontendDir "node_modules"
if (-not (Test-Path $nodeModules)) {
  Write-Fail "Missing frontend\node_modules. Install dependencies first:"
  Write-Host "  cd frontend"
  Write-Host "  npm install"
  exit 1
}
$envFile = Join-Path $FrontendDir ".env"
$envExample = Join-Path $FrontendDir ".env.example"
if (-not (Test-Path $envFile)) {
  if (Test-Path $envExample) {
    Copy-Item $envExample $envFile
    Write-Host "  Created frontend\.env from .env.example"
  } else {
    Write-Fail "frontend\.env is missing and .env.example was not found."
    exit 1
  }
} else {
  Write-Host "  frontend\.env present"
}
Write-Host "  Frontend node_modules OK"

function Show-PortBusyGuidance([string]$TargetHost, [int]$Port, [string]$Kind) {
  $report = Get-PortListenerReport -Port $Port
  Write-Fail "Port $Port is already in use on $TargetHost."
  if ($Kind -eq "api") {
    Write-Host "  A stale Flask process can serve outdated detection rules and cause score mismatches."
  }
  foreach ($l in @($report.Listeners)) {
    Write-Host (
      "  listener pid={0} exists={1} protected={2} name={3} cmd={4}" -f `
        $l.ProcessId, $l.ProcessExists, $l.Protected, $l.ProcessName,
        $(if ($l.CommandLine) { $l.CommandLine } else { "(unresolved/none)" })
    )
  }
  Write-Host "  Re-run with:  .\Start-Demo.ps1 -ReplaceExisting"
  if ($Kind -eq "api") {
    Write-Host "  Or stop the listener / change -ApiPort."
  } else {
    Write-Host "  Or stop the listener / change -UiPort."
  }
}

$cleanupFailed = $false
if (Test-TcpOpen $ApiHost $ApiPort) {
  if ($ReplaceExisting) {
    Write-Host "  -ReplaceExisting: freeing API port $ApiPort"
    $apiCleanup = Stop-ListenersOnPort -Port $ApiPort -TargetHost $ApiHost -RepoRoot $Root -Role api -TimeoutMs 10000
    if (-not $apiCleanup.Free) {
      Write-PortCleanupFailure -Result $apiCleanup
      $cleanupFailed = $true
    } else {
      Write-Host "  API port $ApiPort is free."
    }
  } else {
    Show-PortBusyGuidance -TargetHost $ApiHost -Port $ApiPort -Kind api
    exit 1
  }
}
if (Test-TcpOpen $UiHost $UiPort) {
  if ($ReplaceExisting) {
    Write-Host "  -ReplaceExisting: freeing UI port $UiPort"
    $uiCleanup = Stop-ListenersOnPort -Port $UiPort -TargetHost $UiHost -RepoRoot $Root -Role ui -TimeoutMs 10000
    if (-not $uiCleanup.Free) {
      Write-PortCleanupFailure -Result $uiCleanup
      $cleanupFailed = $true
    } else {
      Write-Host "  UI port $UiPort is free."
    }
  } else {
    Show-PortBusyGuidance -TargetHost $UiHost -Port $UiPort -Kind ui
    exit 1
  }
}
if ($cleanupFailed -or (Test-TcpOpen $ApiHost $ApiPort) -or (Test-TcpOpen $UiHost $UiPort)) {
  Write-Fail "Demo ports are still busy after cleanup."
  if (Test-TcpOpen $ApiHost $ApiPort) {
    $r = Get-PortListenerReport -Port $ApiPort
    Write-Host "  API ${ApiHost}:$ApiPort still occupied. Listeners=$($r.ListenerCount)"
    foreach ($l in @($r.Listeners)) {
      Write-Host "    pid=$($l.ProcessId) exists=$($l.ProcessExists) protected=$($l.Protected)"
    }
  }
  if (Test-TcpOpen $UiHost $UiPort) {
    $r = Get-PortListenerReport -Port $UiPort
    Write-Host "  UI ${UiHost}:$UiPort still occupied. Listeners=$($r.ListenerCount)"
    foreach ($l in @($r.Listeners)) {
      Write-Host "    pid=$($l.ProcessId) exists=$($l.ProcessExists) protected=$($l.Protected)"
    }
  }
  exit 1
}

Write-Step "Preparing demo log directory"
# PowerShell Start-Process rejects RedirectStandardOutput and RedirectStandardError
# pointing at the same file. Keep separate stdout/stderr logs per process.
$LogDirectory = Join-Path $Root "demo-logs"
if (-not (Test-Path $LogDirectory)) {
  New-Item -ItemType Directory -Path $LogDirectory | Out-Null
}
$backendStdoutLog = Join-Path $LogDirectory "backend.stdout.log"
$backendStderrLog = Join-Path $LogDirectory "backend.stderr.log"
$frontendStdoutLog = Join-Path $LogDirectory "frontend.stdout.log"
$frontendStderrLog = Join-Path $LogDirectory "frontend.stderr.log"
Remove-Item $backendStdoutLog, $backendStderrLog, $frontendStdoutLog, $frontendStderrLog -ErrorAction SilentlyContinue

function Write-LogTail([string]$Label, [string]$Path, [int]$Lines = 20) {
  Write-Host "  $Label : $Path"
  if (-not (Test-Path $Path)) {
    Write-Host "    (file not created)"
    return
  }
  try {
    $tail = Get-Content -Path $Path -Tail $Lines -ErrorAction Stop
    if ($null -eq $tail -or @($tail).Count -eq 0) {
      Write-Host "    (empty)"
      return
    }
    foreach ($line in @($tail)) {
      Write-Host "    $line"
    }
  } catch {
    Write-Host "    (unable to read: $($_.Exception.Message))"
  }
}

function Show-DemoDiagnostics([string]$Reason) {
  Write-Fail $Reason
  if ($null -ne $backend) {
    Write-Host ("  Backend PID: {0} HasExited={1}" -f $backend.Id, $backend.HasExited)
  } else {
    Write-Host "  Backend process: not started"
  }
  if ($null -ne $frontend) {
    Write-Host ("  Frontend PID: {0} HasExited={1}" -f $frontend.Id, $frontend.HasExited)
  } else {
    Write-Host "  Frontend process: not started"
  }
  Write-LogTail "Backend stdout" $backendStdoutLog
  Write-LogTail "Backend stderr" $backendStderrLog
  Write-LogTail "Frontend stdout" $frontendStdoutLog
  Write-LogTail "Frontend stderr" $frontendStderrLog
}

$backend = $null
$frontend = $null

Write-Step "Starting Flask backend"
$backend = Start-Process `
  -FilePath $VenvPython `
  -ArgumentList "wsgi.py" `
  -WorkingDirectory $BackendDir `
  -RedirectStandardOutput $backendStdoutLog `
  -RedirectStandardError $backendStderrLog `
  -PassThru `
  -WindowStyle Hidden

Write-Step "Starting Vite frontend"
$frontend = Start-Process `
  -FilePath "cmd.exe" `
  -ArgumentList @("/c", "npm.cmd run dev -- --host $UiHost --port $UiPort") `
  -WorkingDirectory $FrontendDir `
  -RedirectStandardOutput $frontendStdoutLog `
  -RedirectStandardError $frontendStderrLog `
  -PassThru `
  -WindowStyle Hidden

function Stop-DemoProcesses {
  Write-Host ""
  Write-Host "Stopping demo processes…" -ForegroundColor Yellow
  foreach ($proc in @($frontend, $backend)) {
    if ($null -eq $proc) { continue }
    try {
      if (-not $proc.HasExited) {
        $null = Stop-ProcessTree -ProcessId $proc.Id
      }
    } catch {
      Write-Host "  Warning: could not stop PID $($proc.Id): $($_.Exception.Message)" -ForegroundColor Yellow
    }
  }
  # Vite/Flask often leave child listeners; free demo ports via shared helpers.
  $null = Stop-ListenersOnPort -Port $ApiPort -TargetHost $ApiHost -RepoRoot $Root -Role api -TimeoutMs 8000
  $null = Stop-ListenersOnPort -Port $UiPort -TargetHost $UiHost -RepoRoot $Root -Role ui -TimeoutMs 8000
}

$readyApi = $false
$readyUi = $false
$deadline = (Get-Date).AddSeconds(45)
Write-Step "Waiting for servers"
while ((Get-Date) -lt $deadline) {
  if ($backend.HasExited) {
    Show-DemoDiagnostics "Backend exited early (PID $($backend.Id))."
    Stop-DemoProcesses
    exit 1
  }
  if ($frontend.HasExited) {
    Show-DemoDiagnostics "Frontend exited early (PID $($frontend.Id))."
    Stop-DemoProcesses
    exit 1
  }
  if (-not $readyApi) {
    try {
      $health = Invoke-RestMethod -Uri "$ApiUrl/api/health" -TimeoutSec 2
      if ($health.status -eq "ok") { $readyApi = $true }
    } catch { }
  }
  if (-not $readyUi) {
    try {
      $resp = Invoke-WebRequest -Uri $UiUrl -UseBasicParsing -TimeoutSec 2
      if ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 500) { $readyUi = $true }
    } catch { }
  }
  if ($readyApi -and $readyUi) { break }
  Start-Sleep -Milliseconds 500
}

if (-not $readyApi -or -not $readyUi) {
  Show-DemoDiagnostics "Timed out waiting for servers (API ready=$readyApi, UI ready=$readyUi)."
  Stop-DemoProcesses
  exit 1
}

Write-Host ""
Write-Host "TrustTrail is ready for local demo" -ForegroundColor Green
Write-Host "  Frontend: $UiUrl"
Write-Host "  Backend:  $ApiUrl/api/health"
Write-Host "  Logs:     $LogDirectory"
Write-Host "            backend.stdout.log / backend.stderr.log"
Write-Host "            frontend.stdout.log / frontend.stderr.log"
Write-Host ""
Write-Host "Optional pre-demo check:"
Write-Host "  .\Check-DemoHealth.ps1"
Write-Host ""
Write-Host "Press Enter to stop both servers (or Ctrl+C)." -ForegroundColor Yellow

try {
  [void](Read-Host)
} finally {
  Stop-DemoProcesses
  Write-Host "Demo stopped." -ForegroundColor Green
}

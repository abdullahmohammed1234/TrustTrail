<#
.SYNOPSIS
  Self-contained tests for DemoPortUtils.ps1 (no Pester required).

.EXAMPLE
  powershell -NoProfile -File .\scripts\DemoPortUtils.Tests.ps1
#>

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$here = $PSScriptRoot
. (Join-Path $here "DemoPortUtils.ps1")

$script:Failed = 0
$script:Passed = 0

function Assert-True([bool]$Condition, [string]$Name) {
  if ($Condition) {
    Write-Host "  PASS  $Name" -ForegroundColor Green
    $script:Passed++
  } else {
    Write-Host "  FAIL  $Name" -ForegroundColor Red
    $script:Failed++
  }
}

function Assert-Equal($Expected, $Actual, [string]$Name) {
  if ($Expected -eq $Actual) {
    Write-Host "  PASS  $Name" -ForegroundColor Green
    $script:Passed++
  } else {
    Write-Host "  FAIL  $Name (expected=$Expected actual=$Actual)" -ForegroundColor Red
    $script:Failed++
  }
}

Write-Host "==> DemoPortUtils tests" -ForegroundColor Cyan

# --- Protected PIDs ---
Assert-True (Test-ProtectedProcessId -ProcessId 0) "PID 0 is protected"
Assert-True (Test-ProtectedProcessId -ProcessId 4) "PID 4 is protected"
Assert-True (-not (Test-ProtectedProcessId -ProcessId 12345)) "ordinary PID is not protected"

$prot = Stop-ProcessTree -ProcessId 4
Assert-True $prot.Skipped "protected PID skip"
Assert-Equal "protected/system PID" $prot.SkipReason "protected skip reason"

# --- Already-exited / unresolved PID ---
$missingId = 999999
# Ensure unused
while (Get-Process -Id $missingId -ErrorAction SilentlyContinue) { $missingId++ }
$missing = Resolve-ProcessIdentity -ProcessId $missingId
Assert-True (-not $missing.Exists) "missing PID does not exist"

$stopMissing = Stop-ProcessTree -ProcessId $missingId
Assert-True $stopMissing.Skipped "missing PID is skipped (not claimed terminated)"
Assert-True ($stopMissing.SkipReason -match "does not resolve") "missing skip reason mentions resolve"

# --- Live listener that can be terminated ---
$listener = $null
$job = $null
try {
  $listener = Start-Process `
    -FilePath "powershell.exe" `
    -ArgumentList @(
      "-NoProfile", "-Command",
      '$l = [System.Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0); $l.Start(); $port = ($l.LocalEndpoint).Port; Write-Output $port; while ($true) { Start-Sleep -Seconds 30 }'
    ) `
    -RedirectStandardOutput (Join-Path $env:TEMP "tt-port-test-out.txt") `
    -RedirectStandardError (Join-Path $env:TEMP "tt-port-test-err.txt") `
    -PassThru `
    -WindowStyle Hidden

  # Read bound ephemeral port from stdout
  $ephemeral = $null
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 100
    if (Test-Path (Join-Path $env:TEMP "tt-port-test-out.txt")) {
      $line = Get-Content (Join-Path $env:TEMP "tt-port-test-out.txt") -ErrorAction SilentlyContinue | Select-Object -First 1
      if ($line -match '^\d+$') { $ephemeral = [int]$line; break }
    }
  }
  Assert-True ($null -ne $ephemeral) "ephemeral test listener published a port"

  if ($null -ne $ephemeral) {
    Assert-True (Test-DemoTcpOpen -TargetHost "127.0.0.1" -Port $ephemeral) "ephemeral port accepts before stop"

    $cleanup = Stop-ListenersOnPort -Port $ephemeral -TargetHost "127.0.0.1" -RepoRoot $here -Role any -TimeoutMs 8000
    Assert-True $cleanup.Free "live listener cleanup frees port"
    Assert-True (@($cleanup.Actions | Where-Object { $_.Attempted -and $_.Succeeded }).Count -ge 1) `
      "live listener termination was attempted and succeeded"
    Assert-True (-not (Test-DemoTcpOpen -TargetHost "127.0.0.1" -Port $ephemeral)) "ephemeral port closed after cleanup"
  }
} finally {
  if ($listener -and -not $listener.HasExited) {
    try { Stop-Process -Id $listener.Id -Force -ErrorAction SilentlyContinue } catch { }
  }
}

# --- Unresolved PID path (synthetic report via Stop-ProcessTree behavior) ---
# Covered above: Stop-ProcessTree on missing PID does not claim success.

# --- Multiple listeners simulation: run two sequential binds on different ports ---
$ports = @()
$procs = @()
try {
  foreach ($n in 1..2) {
    $out = Join-Path $env:TEMP "tt-port-multi-$n.txt"
    Remove-Item $out -ErrorAction SilentlyContinue
    $p = Start-Process -FilePath "powershell.exe" -ArgumentList @(
      "-NoProfile", "-Command",
      "`$l=[System.Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0); `$l.Start(); Set-Content -Path '$out' -Value ((`$l.LocalEndpoint).Port); while(`$true){Start-Sleep 30}"
    ) -PassThru -WindowStyle Hidden
    $procs += $p
    $bound = $null
    for ($i = 0; $i -lt 40; $i++) {
      Start-Sleep -Milliseconds 100
      if ((Test-Path $out) -and ((Get-Content $out -ErrorAction SilentlyContinue | Select-Object -First 1) -match '^\d+$')) {
        $bound = [int](Get-Content $out | Select-Object -First 1)
        break
      }
    }
    if ($null -ne $bound) { $ports += $bound }
  }
  Assert-Equal 2 $ports.Count "two ephemeral listeners started"
  foreach ($port in $ports) {
    $r = Stop-ListenersOnPort -Port $port -TargetHost "127.0.0.1" -TimeoutMs 8000
    Assert-True $r.Free "multi-listener port $port freed"
  }
} finally {
  foreach ($p in $procs) {
    if ($p -and -not $p.HasExited) {
      try { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue } catch { }
    }
  }
}

# --- Listener remains after failed terminate (WhatIf + forced failure path) ---
# WhatIfStop should report success without killing — used to exercise action recording.
$tmpOut = Join-Path $env:TEMP "tt-port-whatif.txt"
Remove-Item $tmpOut -ErrorAction SilentlyContinue
$pWhat = Start-Process -FilePath "powershell.exe" -ArgumentList @(
  "-NoProfile", "-Command",
  "`$l=[System.Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,0); `$l.Start(); Set-Content -Path '$tmpOut' -Value ((`$l.LocalEndpoint).Port); while(`$true){Start-Sleep 30}"
) -PassThru -WindowStyle Hidden
try {
  $wp = $null
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 100
    if ((Test-Path $tmpOut) -and ((Get-Content $tmpOut -EA SilentlyContinue | Select-Object -First 1) -match '^\d+$')) {
      $wp = [int](Get-Content $tmpOut | Select-Object -First 1)
      break
    }
  }
  Assert-True ($null -ne $wp) "whatif listener bound"
  if ($null -ne $wp) {
    $r = Stop-ListenersOnPort -Port $wp -TargetHost "127.0.0.1" -WhatIfStop -TimeoutMs 1000
    # WhatIf marks terminate succeeded but does not free the port
    Assert-True (Test-DemoTcpOpen -TargetHost "127.0.0.1" -Port $wp) "whatif does not free live listener"
    Assert-True (-not $r.Free -or $r.StillAccepts) "whatif cleanup reports port still busy/accepting"
  }
} finally {
  if ($pWhat -and -not $pWhat.HasExited) {
    try { $null = Stop-ProcessTree -ProcessId $pWhat.Id } catch { }
  }
}

# --- Normal startup path: free ports report empty ---
$freePort = 59999
# Find a free high port
for ($cand = 58000; $cand -lt 58900; $cand++) {
  if (-not (Test-DemoTcpOpen -TargetHost "127.0.0.1" -Port $cand -TimeoutMs 100)) {
    $owners = @(Get-TcpListenOwners -Port $cand)
    if ($owners.Count -eq 0) { $freePort = $cand; break }
  }
}
$reportFree = Get-PortListenerReport -Port $freePort
Assert-equal 0 $reportFree.ListenerCount "free port has zero listen owners"
Assert-True (-not (Test-DemoTcpOpen -TargetHost "127.0.0.1" -Port $freePort)) "free port does not accept"

# --- StrictMode must not leak into the caller when DemoPortUtils is dot-sourced ---
# (Regression: Start-Demo.ps1 failed on npm.ps1 reading $MyInvocation.Statement under PS 5.1.)
# This test file enables StrictMode for itself; probe in a fresh child process instead.
$utilsPathForProbe = Join-Path $here "DemoPortUtils.ps1"
$probe = @"
`$ErrorActionPreference = 'Stop'
. '$($utilsPathForProbe.Replace("'", "''"))'
# After dot-source, missing InvocationInfo.Statement must not throw (PS 5.1 has no Statement).
try {
  `$null = `$MyInvocation.Statement
  Write-Output 'statement-ok'
} catch {
  if (`$_.FullyQualifiedErrorId -match 'PropertyNotFoundStrict') {
    Write-Output 'statement-strict'
  } else {
    Write-Output ('statement-other:' + `$_.FullyQualifiedErrorId)
  }
}
# VariableIsUndefined StrictMode must also not be active in the caller scope.
try {
  `$null = `$ttNeverDefinedStrictLeakProbe
  Write-Output 'var-ok'
} catch {
  if (`$_.FullyQualifiedErrorId -match 'VariableIsUndefined') {
    Write-Output 'var-strict'
  } else {
    Write-Output ('var-other:' + `$_.FullyQualifiedErrorId)
  }
}
"@
$probeOut = @(
  & powershell.exe -NoProfile -ExecutionPolicy Bypass -Command $probe 2>&1 |
    ForEach-Object { "$_" }
)
$probeJoined = ($probeOut -join "`n")
Assert-True ($probeJoined -match '(?m)^statement-ok$') `
  "child process: missing InvocationInfo.Statement must not throw PropertyNotFoundStrict after utils load"
Assert-True ($probeJoined -notmatch 'statement-strict') `
  "dot-sourcing DemoPortUtils must not leave PropertyNotFoundStrict StrictMode in caller"
Assert-True ($probeJoined -match '(?m)^var-ok$') `
  "child process: undefined variable access must not throw VariableIsUndefined after utils load"
Assert-True ($probeJoined -notmatch 'var-strict') `
  "dot-sourcing DemoPortUtils must not enable VariableIsUndefined StrictMode in caller"

# Positive control: under script-scope StrictMode, Statement access throws on PS 5.1.
$control = @"
Set-StrictMode -Version Latest
`$ErrorActionPreference = 'Stop'
try {
  `$null = `$MyInvocation.Statement
  Write-Output 'control-ok'
} catch {
  if (`$_.FullyQualifiedErrorId -match 'PropertyNotFoundStrict') {
    Write-Output 'control-strict'
  } else {
    Write-Output ('control-other:' + `$_.FullyQualifiedErrorId)
  }
}
"@
$controlOut = @(
  & powershell.exe -NoProfile -ExecutionPolicy Bypass -Command $control 2>&1 |
    ForEach-Object { "$_" }
)
$controlJoined = ($controlOut -join "`n")
Assert-True ($controlJoined -match '(?m)^control-strict$') `
  "positive control: script-scope StrictMode makes missing Statement throw PropertyNotFoundStrict"

# --- Syntax: Start-Demo.ps1 parses ---
try {
  $null = [System.Management.Automation.Language.Parser]::ParseFile(
    (Join-Path (Split-Path $here -Parent) "Start-Demo.ps1"),
    [ref]$null,
    [ref]$null
  )
  # ParseFile returns AST; errors via third ref
  $tokens = $null
  $errors = $null
  $null = [System.Management.Automation.Language.Parser]::ParseFile(
    (Join-Path (Split-Path $here -Parent) "Start-Demo.ps1"),
    [ref]$tokens,
    [ref]$errors
  )
  Assert-equal 0 @($errors).Count "Start-Demo.ps1 has no parse errors"
} catch {
  Write-Host "  FAIL  parse Start-Demo.ps1: $($_.Exception.Message)" -ForegroundColor Red
  $script:Failed++
}

Write-Host ""
Write-Host ("Results: {0} passed, {1} failed" -f $script:Passed, $script:Failed)
if ($script:Failed -gt 0) { exit 1 }
exit 0

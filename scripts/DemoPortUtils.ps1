<#
.SYNOPSIS
  Port-listener helpers for TrustTrail Start-Demo.ps1.

.DESCRIPTION
  Shared cleanup/validation used by the demo launcher. Safe to dot-source from
  tests. Does not start servers or install packages.

  IMPORTANT: Do not call Set-StrictMode at script scope here. Dot-sourcing would
  enable StrictMode in the caller (Start-Demo.ps1) and break Windows PowerShell
  5.1 invocations of npm.ps1, which reads $MyInvocation.Statement (PS7+ only).
  StrictMode is enabled inside each function instead.
#>

function Enable-DemoPortUtilsStrictMode {
  Set-StrictMode -Version Latest
}

function Get-ProtectedProcessIds {
  Enable-DemoPortUtilsStrictMode
  return @(0, 4)
}

function Test-ProtectedProcessId {
  param([Parameter(Mandatory)][int]$ProcessId)
  Enable-DemoPortUtilsStrictMode
  return (Get-ProtectedProcessIds) -contains $ProcessId
}

function Get-TcpListenOwners {
  <#
  .SYNOPSIS
    Return distinct OwningProcess IDs for LISTEN sockets on a port.
  #>
  param([Parameter(Mandatory)][int]$Port)
  Enable-DemoPortUtilsStrictMode

  $owners = @()
  try {
    $conns = @(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
    foreach ($c in $conns) {
      if ($null -eq $c.OwningProcess) { continue }
      $pidValue = [int]$c.OwningProcess
      if ($owners -notcontains $pidValue) {
        $owners += $pidValue
      }
    }
  } catch {
    Write-Verbose "Get-NetTCPConnection failed for port $Port : $($_.Exception.Message)"
  }
  return @($owners)
}

function Get-NetstatListenOwners {
  <#
  .SYNOPSIS
    Parse netstat -ano for LISTENING owners on a TCP port (cross-check).
  #>
  param([Parameter(Mandatory)][int]$Port)
  Enable-DemoPortUtilsStrictMode

  $owners = @()
  try {
    $lines = & netstat.exe -ano -p tcp 2>$null
    $pattern = "^\s*TCP\s+\S+:$Port\s+\S+\s+LISTENING\s+(\d+)\s*$"
    foreach ($line in @($lines)) {
      if ($line -match $pattern) {
        $pidValue = [int]$Matches[1]
        if ($owners -notcontains $pidValue) {
          $owners += $pidValue
        }
      }
    }
  } catch {
    Write-Verbose "netstat parse failed for port $Port : $($_.Exception.Message)"
  }
  return @($owners)
}

function Get-PortListenerReport {
  <#
  .SYNOPSIS
    Build a diagnostic report for who appears to own a listening port.
  #>
  param([Parameter(Mandatory)][int]$Port)
  Enable-DemoPortUtilsStrictMode

  $fromNet = @(Get-TcpListenOwners -Port $Port)
  $fromStat = @(Get-NetstatListenOwners -Port $Port)
  $all = @($fromNet + $fromStat | Select-Object -Unique)

  $entries = New-Object System.Collections.ArrayList
  foreach ($pidValue in $all) {
    $resolved = Resolve-ProcessIdentity -ProcessId $pidValue
    [void]$entries.Add([pscustomobject]@{
        Port           = $Port
        ProcessId      = $pidValue
        SeenByNetTcp   = ($fromNet -contains $pidValue)
        SeenByNetstat  = ($fromStat -contains $pidValue)
        ProcessExists  = [bool]$resolved.Exists
        Protected      = [bool]$resolved.Protected
        ProcessName    = $resolved.ProcessName
        ExecutablePath = $resolved.ExecutablePath
        CommandLine    = $resolved.CommandLine
        ResolveError   = $resolved.Error
      })
  }

  $list = @($entries.ToArray())
  return [pscustomobject]@{
    Port             = $Port
    ListenerCount    = $list.Count
    Listeners        = $list
    HasUnresolvedPid = [bool](@($list | Where-Object { -not $_.ProcessExists -and -not $_.Protected }).Count)
  }
}

function Resolve-ProcessIdentity {
  param([Parameter(Mandatory)][int]$ProcessId)
  Enable-DemoPortUtilsStrictMode

  $result = [pscustomobject]@{
    ProcessId      = $ProcessId
    Exists         = $false
    Protected      = (Test-ProtectedProcessId -ProcessId $ProcessId)
    ProcessName    = $null
    ExecutablePath = $null
    CommandLine    = $null
    Error          = $null
  }

  if ($result.Protected) {
    $result.ProcessName = if ($ProcessId -eq 0) { "Idle" } else { "System" }
    $result.Exists = $true
    return $result
  }

  try {
    $gp = Get-Process -Id $ProcessId -ErrorAction Stop
    $result.Exists = $true
    $result.ProcessName = $gp.ProcessName
    try { $result.ExecutablePath = $gp.Path } catch { }
  } catch {
    $result.Error = $_.Exception.Message
  }

  try {
    $cim = Get-CimInstance Win32_Process -Filter "ProcessId=$ProcessId" -ErrorAction Stop
    if ($cim) {
      $result.Exists = $true
      if (-not $result.ProcessName) { $result.ProcessName = $cim.Name }
      if (-not $result.ExecutablePath) { $result.ExecutablePath = $cim.ExecutablePath }
      $result.CommandLine = $cim.CommandLine
      $result.Error = $null
    }
  } catch {
    if (-not $result.Exists -and -not $result.Error) {
      $result.Error = $_.Exception.Message
    }
  }

  return $result
}

function Stop-ProcessTree {
  <#
  .SYNOPSIS
    Terminate a process and its children. Returns a result object.
  #>
  param(
    [Parameter(Mandatory)][int]$ProcessId,
    [switch]$WhatIfStop
  )
  Enable-DemoPortUtilsStrictMode

  $identity = Resolve-ProcessIdentity -ProcessId $ProcessId
  $outcome = [pscustomobject]@{
    ProcessId       = $ProcessId
    Attempted       = $false
    Succeeded       = $false
    Skipped         = $false
    SkipReason      = $null
    Method          = $null
    Identity        = $identity
    Error           = $null
  }

  if ($identity.Protected) {
    $outcome.Skipped = $true
    $outcome.SkipReason = "protected/system PID"
    return $outcome
  }

  if (-not $identity.Exists) {
    $outcome.Skipped = $true
    $outcome.SkipReason = "PID does not resolve to a live process"
    return $outcome
  }

  if ($WhatIfStop) {
    $outcome.Attempted = $true
    $outcome.Succeeded = $true
    $outcome.Method = "WhatIf"
    return $outcome
  }

  $outcome.Attempted = $true
  try {
    # Prefer taskkill /T so Flask reloader parent+child both die.
    $taskkill = Get-Command taskkill.exe -ErrorAction SilentlyContinue
    if ($taskkill) {
      $output = & taskkill.exe /PID $ProcessId /T /F 2>&1
      $exitCode = $LASTEXITCODE
      $outcome.Method = "taskkill /T /F"
      if ($exitCode -eq 0) {
        $outcome.Succeeded = $true
      } else {
        $text = ($output | Out-String).Trim()
        # 128 / "not found" can mean it exited between resolve and kill.
        if ($text -match 'not found' -or $exitCode -eq 128) {
          $still = Resolve-ProcessIdentity -ProcessId $ProcessId
          if (-not $still.Exists) {
            $outcome.Succeeded = $true
            $outcome.Method = "taskkill (already exited)"
          } else {
            $outcome.Error = $text
          }
        } else {
          $outcome.Error = if ($text) { $text } else { "taskkill exit $exitCode" }
        }
      }
    } else {
      Stop-Process -Id $ProcessId -Force -ErrorAction Stop
      $outcome.Method = "Stop-Process"
      $outcome.Succeeded = $true
    }
  } catch {
    $outcome.Error = $_.Exception.Message
    # Fallback Stop-Process if taskkill failed
    try {
      Stop-Process -Id $ProcessId -Force -ErrorAction Stop
      $outcome.Method = "Stop-Process (fallback)"
      $outcome.Succeeded = $true
      $outcome.Error = $null
    } catch {
      $outcome.Error = $_.Exception.Message
      $outcome.Succeeded = $false
    }
  }

  return $outcome
}

function Get-TrustTrailDemoProcesses {
  <#
  .SYNOPSIS
    Find TrustTrail demo server processes under a repo root (scoped; not global).
  #>
  param(
    [Parameter(Mandatory)][string]$RepoRoot,
    [ValidateSet("api", "ui", "any")]
    [string]$Role = "any"
  )
  Enable-DemoPortUtilsStrictMode

  $rootNorm = [System.IO.Path]::GetFullPath($RepoRoot).TrimEnd('\', '/').ToLowerInvariant()
  $rootAlt = $rootNorm.Replace('\', '/')
  $found = New-Object System.Collections.ArrayList

  try {
    $procs = @(Get-CimInstance Win32_Process -ErrorAction Stop)
  } catch {
    Write-Warning "Unable to enumerate processes: $($_.Exception.Message)"
    return @()
  }

  foreach ($p in $procs) {
    $cmd = [string]$p.CommandLine
    if ([string]::IsNullOrWhiteSpace($cmd)) { continue }
    $cmdLower = $cmd.ToLowerInvariant()

    $underRepo = $cmdLower.Contains($rootNorm) -or $cmdLower.Contains($rootAlt)
    if (-not $underRepo) { continue }

    $isApi = ($cmdLower -match 'wsgi\.py') -or ($cmdLower -match 'flask.*run')
    $isUi = ($cmdLower -match 'vite') -or ($cmdLower -match 'npm(\.cmd)?\s+run\s+dev')

    $roleOk = switch ($Role) {
      "api" { $isApi }
      "ui" { $isUi }
      default { $isApi -or $isUi }
    }
    if (-not $roleOk) { continue }

    $assignedRole = "ui"
    if ($isApi -and $isUi) { $assignedRole = "both" }
    elseif ($isApi) { $assignedRole = "api" }

    [void]$found.Add([pscustomobject]@{
        ProcessId   = [int]$p.ProcessId
        Name        = $p.Name
        CommandLine = $cmd
        Role        = $assignedRole
      })
  }

  return @($found.ToArray())
}

function Wait-PortFree {
  <#
  .SYNOPSIS
    Poll until a host:port stops accepting TCP connects, or timeout.
  #>
  param(
    [Parameter(Mandatory)][string]$TargetHost,
    [Parameter(Mandatory)][int]$Port,
    [int]$TimeoutMs = 8000,
    [int]$PollMs = 250
  )
  Enable-DemoPortUtilsStrictMode

  $deadline = [datetime]::UtcNow.AddMilliseconds($TimeoutMs)
  do {
    if (-not (Test-DemoTcpOpen -TargetHost $TargetHost -Port $Port -TimeoutMs 200)) {
      $owners = @()
      foreach ($id in (@(Get-TcpListenOwners -Port $Port) + @(Get-NetstatListenOwners -Port $Port))) {
        if ($owners -notcontains $id) { $owners += $id }
      }
      # Prefer "no accept + no listen rows" but accept either as free enough to bind.
      if (@($owners).Count -eq 0) {
        return [pscustomobject]@{ Free = $true; TimedOut = $false }
      }
      # Accept-connect failed but stale LISTEN rows remain — treat as not free.
    }
    Start-Sleep -Milliseconds $PollMs
  } while ([datetime]::UtcNow -lt $deadline)

  return [pscustomobject]@{
    Free     = (-not (Test-DemoTcpOpen -TargetHost $TargetHost -Port $Port -TimeoutMs 200))
    TimedOut = $true
  }
}

function Test-DemoTcpOpen {
  param(
    [Parameter(Mandatory)][string]$TargetHost,
    [Parameter(Mandatory)][int]$Port,
    [int]$TimeoutMs = 400
  )
  Enable-DemoPortUtilsStrictMode
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $iar = $client.BeginConnect($TargetHost, $Port, $null, $null)
    $ok = $iar.AsyncWaitHandle.WaitOne($TimeoutMs)
    if ($ok -and $client.Connected) {
      try { $client.EndConnect($iar) | Out-Null } catch { }
      $client.Close()
      return $true
    }
    $client.Close()
  } catch {
    return $false
  }
  return $false
}

function Stop-ListenersOnPort {
  <#
  .SYNOPSIS
    Robustly free a TCP listen port for demo restart.

  .DESCRIPTION
    Validates PIDs, refuses system PIDs, terminates live owners (with children),
    and when OwningProcess is a ghost PID, stops TrustTrail-scoped demo servers
    under RepoRoot that are actually accepting on that role.
  #>
  param(
    [Parameter(Mandatory)][int]$Port,
    [Parameter(Mandatory)][string]$TargetHost,
    [string]$RepoRoot = "",
    [ValidateSet("api", "ui", "any")]
    [string]$Role = "any",
    [int]$TimeoutMs = 8000,
    [switch]$WhatIfStop
  )
  Enable-DemoPortUtilsStrictMode

  $actions = New-Object System.Collections.ArrayList
  $reportBefore = Get-PortListenerReport -Port $Port

  Write-Host ("  Port {0}: {1} listener PID(s) reported" -f $Port, $reportBefore.ListenerCount)

  foreach ($listener in @($reportBefore.Listeners)) {
    $pidValue = [int]$listener.ProcessId
    Write-Host (
      "  PID {0}: exists={1} protected={2} name={3} cmd={4}" -f `
        $pidValue,
        $listener.ProcessExists,
        $listener.Protected,
        $(if ($listener.ProcessName) { $listener.ProcessName } else { "?" }),
        $(if ($listener.CommandLine) { $listener.CommandLine } else { "(none)" })
    )

    if ($listener.Protected) {
      [void]$actions.Add([pscustomobject]@{
          Kind = "protected"; ProcessId = $pidValue; Attempted = $false; Succeeded = $false
          Detail = "Refusing to terminate protected/system PID $pidValue"
        })
      Write-Host "    SKIP protected/system PID $pidValue" -ForegroundColor Yellow
      continue
    }

    if (-not $listener.ProcessExists) {
      [void]$actions.Add([pscustomobject]@{
          Kind = "unresolved"; ProcessId = $pidValue; Attempted = $false; Succeeded = $false
          Detail = "Windows reports listen owner $pidValue but no process table entry exists (stale/ghost PID)."
        })
      Write-Host "    UNRESOLVED: listen owner PID $pidValue has no live process entry." -ForegroundColor Yellow
      continue
    }

    $stop = Stop-ProcessTree -ProcessId $pidValue -WhatIfStop:$WhatIfStop
    [void]$actions.Add([pscustomobject]@{
        Kind      = "terminate"
        ProcessId = $pidValue
        Attempted = $stop.Attempted
        Succeeded = $stop.Succeeded
        Detail    = $(if ($stop.Error) { $stop.Error } else { $stop.Method })
      })
    if ($stop.Succeeded) {
      Write-Host "    Terminated PID $pidValue via $($stop.Method)"
    } else {
      Write-Host "    FAILED to terminate PID $pidValue : $($stop.Error)" -ForegroundColor Red
    }
  }

  # Ghost OwningProcess is common with Flask reloader on Windows; free real demo servers scoped to this repo.
  $accepts = Test-DemoTcpOpen -TargetHost $TargetHost -Port $Port -TimeoutMs 300
  if ($accepts -and $RepoRoot) {
    $scoped = @(Get-TrustTrailDemoProcesses -RepoRoot $RepoRoot -Role $Role)
    if ($scoped.Count -gt 0) {
      Write-Host "  Port $Port still accepts connections; stopping TrustTrail-scoped $Role demo process(es):"
    }
    foreach ($sp in $scoped) {
      Write-Host "    Scoped PID $($sp.ProcessId) [$($sp.Role)] $($sp.CommandLine)"
      $stop = Stop-ProcessTree -ProcessId $sp.ProcessId -WhatIfStop:$WhatIfStop
      [void]$actions.Add([pscustomobject]@{
          Kind      = "scoped-terminate"
          ProcessId = $sp.ProcessId
          Attempted = $stop.Attempted
          Succeeded = $stop.Succeeded
          Detail    = $(if ($stop.Error) { $stop.Error } else { $stop.Method })
        })
      if ($stop.Succeeded) {
        Write-Host "    Terminated scoped PID $($sp.ProcessId)"
      } elseif ($stop.Skipped) {
        Write-Host "    Skipped scoped PID $($sp.ProcessId): $($stop.SkipReason)"
      } else {
        Write-Host "    FAILED scoped PID $($sp.ProcessId): $($stop.Error)" -ForegroundColor Red
      }
    }
  }

  $wait = Wait-PortFree -TargetHost $TargetHost -Port $Port -TimeoutMs $TimeoutMs
  $reportAfter = Get-PortListenerReport -Port $Port
  $stillAccepts = Test-DemoTcpOpen -TargetHost $TargetHost -Port $Port -TimeoutMs 300

  $unresolvedRemaining = @($reportAfter.Listeners | Where-Object { -not $_.ProcessExists -and -not $_.Protected })
  $liveRemaining = @($reportAfter.Listeners | Where-Object { $_.ProcessExists -and -not $_.Protected })
  $protectedRemaining = @($reportAfter.Listeners | Where-Object { $_.Protected })

  $free = (-not $stillAccepts) -and ($liveRemaining.Count -eq 0) -and ($protectedRemaining.Count -eq 0)
  # Ghost LISTEN rows with no accept can still block bind on some stacks — treat unresolved+no-accept carefully.
  if ((-not $stillAccepts) -and ($liveRemaining.Count -eq 0) -and ($protectedRemaining.Count -eq 0) -and ($unresolvedRemaining.Count -gt 0)) {
    # Stale table rows only: usually bind succeeds. Mark free-with-warning.
    $free = $true
  }

  return [pscustomobject]@{
    Port                = $Port
    TargetHost          = $TargetHost
    Free                = $free
    StillAccepts        = $stillAccepts
    WaitTimedOut        = [bool]$wait.TimedOut
    Before              = $reportBefore
    After               = $reportAfter
    Actions             = @($actions.ToArray())
    UnresolvedRemaining = @($unresolvedRemaining)
    LiveRemaining       = @($liveRemaining)
    ProtectedRemaining  = @($protectedRemaining)
  }
}

function Write-PortCleanupFailure {
  param(
    [Parameter(Mandatory)]$Result
  )
  Enable-DemoPortUtilsStrictMode

  Write-Host ("  Port {0} cleanup summary:" -f $Result.Port) -ForegroundColor Red
  Write-Host ("    accepts_connections={0}" -f $Result.StillAccepts)
  Write-Host ("    wait_timed_out={0}" -f $Result.WaitTimedOut)
  foreach ($a in @($Result.Actions)) {
    Write-Host ("    action kind={0} pid={1} attempted={2} succeeded={3} detail={4}" -f `
        $a.Kind, $a.ProcessId, $a.Attempted, $a.Succeeded, $a.Detail)
  }
  foreach ($l in @($Result.After.Listeners)) {
    Write-Host ("    remaining listener pid={0} exists={1} protected={2} name={3}" -f `
        $l.ProcessId, $l.ProcessExists, $l.Protected, $l.ProcessName)
  }
  if (@($Result.UnresolvedRemaining).Count -gt 0 -and $Result.StillAccepts) {
    Write-Host "  Windows reports a LISTEN owner PID with no process table entry, yet the port still accepts TCP connections." -ForegroundColor Yellow
    Write-Host "  This is a known stale-ownership / reloader edge case. Recovery options:"
    Write-Host "    1) End TrustTrail python/node tasks in Task Manager (wsgi.py / vite)."
    Write-Host "    2) Re-run:  .\Start-Demo.ps1 -ReplaceExisting -ApiPort <freePort>"
    Write-Host "    3) As last resort, sign out or reboot to clear the TCP table (not done by this script)."
  } elseif (@($Result.UnresolvedRemaining).Count -gt 0 -and -not $Result.StillAccepts) {
    Write-Host "  Stale LISTEN rows remain in the TCP table but the port no longer accepts connections; bind may still succeed."
  }
  if (@($Result.LiveRemaining).Count -gt 0) {
    Write-Host "  Live process(es) still own the port. Terminate them manually or choose another -ApiPort/-UiPort."
  }
  if (@($Result.ProtectedRemaining).Count -gt 0) {
    Write-Host "  A protected/system process owns the port; choose a different port."
  }
}

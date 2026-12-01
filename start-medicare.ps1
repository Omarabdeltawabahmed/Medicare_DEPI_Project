param(
    [switch]$NoBrowser,
    [switch]$Background
)

$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$SolutionPath = Join-Path $RootDir "MediCare\MediCare.slnx"
$WebProjectPath = Join-Path $RootDir "MediCare\MediCare.Web\MediCare.Web.csproj"
$BackendUrl = "http://localhost:5175"
$HealthUrl = "$BackendUrl/api/health"
$FrontendUrl = "$BackendUrl/login.html"

Write-Host "=== MediCare Startup ===" -ForegroundColor Cyan

# 1. Free port 5175 from any stale or external process (e.g. lingering dotnet / MediCare.Web instances)
function Stop-PortOccupants {
    param([int]$Port)

    $pids = @()
    try {
        $conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
        if ($conns) {
            $pids += ($conns | Select-Object -ExpandProperty OwningProcess -Unique)
        }
    } catch {
        # Fallback to netstat if Get-NetTCPConnection is unavailable
    }

    if (-not $pids -or $pids.Count -eq 0) {
        $lines = netstat -ano | Select-String ":$Port\s+.*LISTENING\s+(\d+)$"
        foreach ($line in $lines) {
            if ($line.Matches.Count -gt 0) {
                $pids += [int]$line.Matches[0].Groups[1].Value
            }
        }
    }

    $pids = $pids | Where-Object { $_ -gt 0 } | Select-Object -Unique
    foreach ($procId in $pids) {
        $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
        if ($proc) {
            Write-Host "Stopping existing process on port ${Port}: $($proc.ProcessName) (PID $procId)..." -ForegroundColor Yellow
            Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
        }
    }

    # Ensure any locked MediCare.Web binary from this repo is also stopped before building
    Get-Process -Name "MediCare.Web" -ErrorAction SilentlyContinue | ForEach-Object {
        Write-Host "Stopping lingering MediCare.Web process (PID $($_.Id))..." -ForegroundColor Yellow
        Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
    }
}

Stop-PortOccupants -Port 5175
Start-Sleep -Milliseconds 500

# 2. Build the ASP.NET Core solution cleanly
Write-Host "Building MediCare backend..." -ForegroundColor Cyan
& dotnet build $SolutionPath --nologo
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: dotnet build failed." -ForegroundColor Red
    exit $LASTEXITCODE
}

# 3. Start MediCare.Web on http://localhost:5175
Write-Host "Starting MediCare.Web on $BackendUrl ..." -ForegroundColor Cyan
$env:ASPNETCORE_ENVIRONMENT = "Development"
$webDir = Split-Path -Parent $WebProjectPath
$runArgs = "run --no-build --no-launch-profile --project `"$WebProjectPath`" --urls `"$BackendUrl`""

if ($Background) {
    $outLog = Join-Path $env:TEMP "medicare-web-stdout.log"
    $errLog = Join-Path $env:TEMP "medicare-web-stderr.log"
    $serverProcess = Start-Process -FilePath "dotnet" -ArgumentList $runArgs -WorkingDirectory $webDir -PassThru -WindowStyle Hidden -RedirectStandardOutput $outLog -RedirectStandardError $errLog
} else {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = "dotnet"
    $psi.Arguments = $runArgs
    $psi.WorkingDirectory = $webDir
    $psi.UseShellExecute = $false
    $serverProcess = [System.Diagnostics.Process]::Start($psi)
}

if (-not $serverProcess) {
    Write-Host "ERROR: Failed to launch MediCare.Web." -ForegroundColor Red
    exit 1
}

try {
    # 4. Wait for /api/health to respond 200 OK
    $ready = $false
    $deadline = (Get-Date).AddSeconds(30)
    Write-Host "Waiting for $HealthUrl ..." -ForegroundColor Gray

    while ((Get-Date) -lt $deadline) {
        if ($serverProcess.HasExited) {
            Write-Host "ERROR: MediCare.Web exited unexpectedly with code $($serverProcess.ExitCode)." -ForegroundColor Red
            exit 1
        }
        try {
            $resp = Invoke-WebRequest -Uri $HealthUrl -UseBasicParsing -TimeoutSec 2
            if ($resp.StatusCode -eq 200) {
                $ready = $true
                break
            }
        } catch {
            Start-Sleep -Milliseconds 400
        }
    }

    if (-not $ready) {
        Write-Host "ERROR: Timed out waiting for $HealthUrl." -ForegroundColor Red
        if (-not $serverProcess.HasExited) {
            Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
        }
        exit 1
    }

    Write-Host "MediCare backend is healthy at $BackendUrl" -ForegroundColor Green

    if (-not $NoBrowser) {
        Write-Host "Opening $FrontendUrl ..." -ForegroundColor Green
        Start-Process $FrontendUrl | Out-Null
    }

    if ($Background) {
        Write-Host "MediCare.Web running in background (PID $($serverProcess.Id))." -ForegroundColor Cyan
        exit 0
    }

    Write-Host "Press Ctrl+C to stop MediCare backend." -ForegroundColor Yellow
    $serverProcess.WaitForExit()
}
finally {
    if (-not $Background -and $serverProcess -and -not $serverProcess.HasExited) {
        Write-Host "Stopping MediCare.Web (PID $($serverProcess.Id))..." -ForegroundColor Yellow
        Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
    }
}

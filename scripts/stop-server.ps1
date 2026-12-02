param(
    [int]$Port = 8000
)

try {
    $listeners = @(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop)
}
catch {
    if ($_.FullyQualifiedErrorId -like "CmdletizationQuery_NotFound,*") {
        Write-Output "No server is listening on port $Port."
        exit 0
    }
    throw
}

if ($listeners.Count -eq 0) {
    Write-Output "No server is listening on port $Port."
    exit 0
}

$processIds = @($listeners | Select-Object -ExpandProperty OwningProcess -Unique)
foreach ($processId in $processIds) {
    $process = Get-CimInstance Win32_Process -Filter "ProcessId = $processId" -ErrorAction Stop
    if ($null -eq $process) {
        Write-Output "The process on port $Port has already stopped."
        continue
    }

    if ($process.Name -notmatch "^python(w)?\.exe$" -or
        $process.CommandLine -notmatch "(?i)(?:^|\s)-m\s+uvicorn\s+backend\.main:app(?:\s|$)") {
        Write-Error "Port $Port is owned by PID $processId, not the mateEngr Uvicorn server. Leaving it running."
        exit 1
    }

    Stop-Process -Id $processId -ErrorAction Stop
    Write-Output "Stopped mateEngr server (PID $processId) on port $Port."
}

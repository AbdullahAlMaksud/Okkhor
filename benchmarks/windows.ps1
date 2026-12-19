# Windows 11, PowerShell 7. Only samples counters for the selected app trees.
param(
    [Parameter(Mandatory)][int]$AvroId,
    [Parameter(Mandatory)][int]$BornoId,
    [Parameter(Mandatory)][int]$OkkhorId,
    [int]$Samples = 31,
    [string]$Output = 'windows-samples.csv'
)
$ErrorActionPreference='Stop'
if ($Samples -lt 2) { throw 'At least two samples required' }
$roots=[ordered]@{Avro=$AvroId;Borno=$BornoId;Okkhor=$OkkhorId}
$members=@{}
$names=@{}
$rows=for($i=0;$i -lt $Samples;$i++){
    if($i){Start-Sleep -Seconds 2}
    $all=Get-CimInstance Win32_Process -Property Name,ProcessId,ParentProcessId
    $perf=@{}
    Get-CimInstance Win32_PerfRawData_PerfProc_Process | ForEach-Object { $perf[$_.IDProcess]=$_ }
    foreach ($app in $roots.Keys){
        $ids=@([uint32]$roots[$app])
        do {
            $children=@($all | Where-Object {$_.ParentProcessId -in $ids -and $_.ProcessId -notin $ids})
            $ids+=@($children | ForEach-Object ProcessId)
        } while ($children.Count)
        $group=($ids | Sort-Object) -join ','
        if($i -and $members[$app] -ne $group){throw "Process tree changed for $app. Retry after warmup."}
        $members[$app]=$group
        foreach($id in $ids){
            $p=$perf[$id]
            if(!$p){throw "Counter unavailable for $app process $id"}
            $name=($all | Where-Object ProcessId -eq $id).Name
            if($name -notin 'Okkhor.exe','OkkhorPhonetic.exe','Okkhor-Portable-x64.exe','msedgewebview2.exe','Avro Keyboard.exe','Borno_Phonetic.exe'){
                throw "Review unexpected child process of $app before attributing its memory."
            }
            if(!$names.ContainsKey($id)){$names[$id]=$names.Count}
            [pscustomobject]@{Sample=$i;App=$app;Process=$name;Slot=$names[$id]
                Tick=[long]$p.Timestamp_Sys100NS;CpuTicks=[long]$p.PercentProcessorTime
                PrivateWorkingSet=[long]$p.WorkingSetPrivate;PrivateBytes=[long]$p.PrivateBytes}
        }
    }
}
$rows | Export-Csv -LiteralPath $Output -NoTypeInformation -Encoding utf8
$rows | Group-Object App | Select-Object Name,Count

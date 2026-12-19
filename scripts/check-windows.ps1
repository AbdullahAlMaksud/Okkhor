# Exercise both packaged binaries on a disposable Windows runner only.
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'Requires a clean Actions runner' }
$dir = "$env:LOCALAPPDATA\Programs\Okkhor"
if (Test-Path $dir) { throw 'Expected a fresh Windows profile' }
function Run-Package([string]$file, [string]$argument) {
    $p = Start-Process -FilePath $file -ArgumentList $argument -Wait -PassThru
    if ($p.ExitCode -ne 0) { throw "$file returned $($p.ExitCode)" }
}
Run-Package '.\build\Okkhor-Portable-x64.exe' '/CHECK'
if (Test-Path $dir) { throw 'Portable created a persistent installation' }
Run-Package '.\build\Okkhor-Setup-x64.exe' '/S'
Set-Content "$dir\keep.txt" 'user file'
Set-Content "$dir\notices\keep.txt" 'user file'
Set-Content "$dir\whisper\keep.dll" 'user file'
Run-Package '.\build\Okkhor-Setup-x64.exe' '/S'
Run-Package "$dir\Okkhor.exe" '--check-package'
Run-Package "$dir\whisper\whisper-cli.exe" '--help'
foreach ($file in 'Okkhor.exe','OkkhorPhonetic.exe','WebView2Loader.dll','whisper\whisper-cli.exe') {
    if ((Get-FileHash "$dir\$file").Hash -ne (Get-FileHash "build\$file").Hash) { throw "$file mismatch" }
}
$shortcut = Join-Path ([Environment]::GetFolderPath('Programs')) 'Okkhor.lnk'
$key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\Okkhor'
if (!(Test-Path $shortcut) -or !(Test-Path $key) -or (Get-ItemProperty $key).InstallLocation -ne $dir) {
    throw 'Missing installer registration'
}
Run-Package "$dir\Uninstall.exe" '/S'
if ((Test-Path "$dir\Okkhor.exe") -or (Test-Path $shortcut) -or (Test-Path $key)) {
    throw 'Uninstall verification failed'
}
foreach ($file in 'keep.txt','notices\keep.txt','whisper\keep.dll') {
    if ((Get-Content "$dir\$file") -ne 'user file') { throw "Uninstall removed $file" }
}

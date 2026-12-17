# Optional TSF profile registration for a trusted Windows test installation.
# The app's built-in editor does not need registration.
param([Parameter(Mandatory)][ValidateSet('Install','Uninstall')] [string]$Action)
$ErrorActionPreference='Stop'
$dll=Join-Path $PSScriptRoot 'OkkhorIME.dll'
if(!(Test-Path -LiteralPath $dll)){throw 'Use the copy of Keyboard.ps1 in the build folder.'}
if(![Environment]::Is64BitProcess){throw 'Run this from 64-bit PowerShell.'}
if($Action -eq 'Install'){
    if((Get-AuthenticodeSignature -FilePath $dll).Status -ne 'Valid'){
        throw 'OkkhorIME.dll requires a trusted code signature for system installation. The standalone editor works without registration.'
    }
    $arguments=@('/s',('"{0}"' -f $dll))
}else{
    $arguments=@('/s','/u',('"{0}"' -f $dll))
}
$process=Start-Process "$env:SystemRoot\System32\regsvr32.exe" -ArgumentList $arguments -PassThru -WindowStyle Hidden -Wait
if($process.ExitCode){throw "Windows registration failed ($($process.ExitCode)). Verify permissions and the language profile."}
Write-Output "Okkhor TSF $Action completed."

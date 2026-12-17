# Package an existing Windows build. Keep the allow-list independent of local user data.
param([string]$BuildDir='build',[string]$Archive='build/Okkhor-Windows-x64.zip')
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$source=(Resolve-Path $BuildDir).Path
$files=@('Okkhor.exe','OkkhorPhonetic.exe','WebView2Loader.dll','OkkhorIME.dll','Keyboard.ps1','notices','whisper')
$guides=@('README.md','Okkhor-BN.md','CHANGELOG.md','CONTRIBUTING.md','THIRD-PARTY.md','VOICE-BN.md','voice-samples.csv','docs','engine/tests/LICENSE-okkhor.txt')
foreach($item in $files+@('whisper/whisper-cli.exe')){
    if(!(Test-Path -LiteralPath (Join-Path $source $item))){throw "Missing $item"}
}
& tar.exe -a -cf $Archive -C $source @files -C $root @guides
if($LASTEXITCODE){throw 'ZIP creation failed'}
Get-FileHash -Algorithm SHA256 -LiteralPath $Archive

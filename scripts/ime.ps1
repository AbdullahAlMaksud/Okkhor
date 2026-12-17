param([string]$Target = $env:CARGO_TARGET_DIR,[string]$OutDir="build")
$ErrorActionPreference='Stop'
if (!$Target) {$Target='target'}
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
& g++ -std=c++17 -O2 -static -shared native/windows/ime.cpp "$Target\debug\libokkhor_engine.a" -o "$OutDir/OkkhorIME.dll" -lole32 -loleaut32 -luuid -lcomctl32 -lgdi32 -lshlwapi -luserenv -lws2_32 -lntdll -lbcrypt -ladvapi32 -lshell32 -lsynchronization -luser32
if($LASTEXITCODE){throw 'TSF build failed'}

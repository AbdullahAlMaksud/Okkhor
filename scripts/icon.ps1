node (Join-Path $PSScriptRoot "icon.mjs")
if ($LASTEXITCODE) { throw "Could not build Okkhor icons" }

# Build on Windows x64 with Node.js, PowerShell and NSIS 3.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid version' }
$files = @('index.html','package.json','main.cjs','preload.cjs','desktop.js','desktop.css','history.cjs','save.cjs','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest','sw.js')
foreach ($f in $files) {
  if (!(Test-Path -LiteralPath $f -PathType Leaf)) { throw "Missing $f" }
  if ($f -match '\.c?js$') { node --check $f; if ($LASTEXITCODE) { throw "Invalid $f" } }
}
node verify.cjs
if ($LASTEXITCODE) { throw 'Component tests failed' }
$nsis = Join-Path (Get-Item 'C:\Program Files (x86)').FullName 'NSIS\makensis.exe'
if (!(Test-Path $nsis)) { $nsis = (Get-Command makensis.exe).Source }
$dist = New-Item -ItemType Directory -Force dist
$dir = Join-Path $dist.FullName 'runtime'
if (Test-Path $dir) { throw 'Move the previous dist/runtime directory before rebuilding.' }
$zip = Join-Path $dist.FullName 'electron.zip'
$uri = 'https://github.com/electron/electron/releases/download/v45.7.0/electron-v45.7.0-win32-x64.zip'
curl.exe -fsSL --retry 3 $uri -o $zip
if ($LASTEXITCODE -or (Get-FileHash $zip).Hash -ne '911cf1d9f6f0af55971f53a3e316b5c22706eaba6c54095f976446932c3cfd82') { throw 'Electron download or SHA-256 failed' }
Expand-Archive $zip $dir
Rename-Item "$dir\electron.exe" 'PDFReader.exe'
Remove-Item -LiteralPath "$dir\resources\default_app.asar"
$appdir = New-Item -ItemType Directory "$dir\resources\app"
Copy-Item -LiteralPath $files -Destination $appdir.FullName
Copy-Item LICENSE "$dir\GPL-3.0.txt"
Copy-Item README.md,CHANGELOG.md -Destination $dir
$png = [IO.File]::ReadAllBytes("$PWD\icon-192.png")
[byte[]]$header = @(0,0,1,0,1,0,192,192,0,0,1,0,32,0)
[IO.File]::WriteAllBytes("$dir\Reader.ico",[byte[]]($header + [BitConverter]::GetBytes([int]$png.Length) + [BitConverter]::GetBytes([int]22) + $png))
Get-ChildItem $dir -Recurse -File | ForEach-Object { '  Delete "$INSTDIR\' + $_.FullName.Substring($dir.Length+1) + '"' } | Set-Content dist\uninstall-files.nsh -Encoding ascii
& $nsis /V2 "/DVERSION=$version" installer.nsi
if ($LASTEXITCODE) { throw 'Installer build failed' }
$setup = "$PWD\dist\PDFReader-Setup-$version.exe"
$sum = (Get-FileHash $setup -Algorithm SHA256).Hash.ToLowerInvariant()
"$sum  PDFReader-Setup-$version.exe" | Set-Content -Encoding ascii "$setup.sha256"
if ($env:GITHUB_ACTIONS -eq 'true') {
  $dest = Join-Path $env:LOCALAPPDATA 'Programs\BaoPDFReader'
  if (Test-Path $dest) { throw 'Expected a clean CI runner' }
  $install = Start-Process $setup -ArgumentList '/S' -Wait -PassThru
  if ($install.ExitCode) { throw 'Installation failed' }
  foreach ($f in $files) {
    if ((Get-FileHash $f).Hash -ne (Get-FileHash "$dest\resources\app\$f").Hash) { throw "Installed file mismatch: $f" }
  }
  $command = (Get-Item 'HKCU:\Software\Classes\BaoPDFReader.PDF\shell\open\command').GetValue('')
  if ($command -ne ('"'+$dest+'\PDFReader.exe" "%1"')) { throw "Wrong PDF association: $command" }
  $p = Start-Process "$dest\PDFReader.exe" -ArgumentList '--self-test' -RedirectStandardOutput "$PWD\dist\test.log" -RedirectStandardError "$PWD\dist\errors.log" -PassThru
  if (!$p.WaitForExit(90000)) { throw 'Electron smoke test timed out' }
  Get-Content dist\test.log,dist\errors.log
  if ($p.ExitCode -ne 0) { throw "Electron test failed: $($p.ExitCode)" }
  Write-Host 'Verified clean install, file hashes, Open With and PDF round trip.'
}

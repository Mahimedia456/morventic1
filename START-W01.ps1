# Morventic Remarketing W01 - Windows PowerShell 5.1+ setup / dev / build
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File .\START-W01.ps1 -Action Setup
param([ValidateSet('Setup','Dev','Build','Check')][string]$Action='Check')
$ErrorActionPreference='Stop'
$Root=$PSScriptRoot
$Front=Join-Path $Root 'frontend'
$Back=Join-Path $Root 'backend'
function Assert-Node {
  $node=Get-Command node -ErrorAction SilentlyContinue
  $npm=Get-Command npm.cmd -ErrorAction SilentlyContinue
  if(-not $node -or -not $npm){throw 'Node.js 20 or later and npm are required: https://nodejs.org/'}
  $version=& node -p "Number(process.versions.node.split('.')[0])"
  if([int]$version -lt 20){throw "Node.js 20 or later required; installed: $(& node -v)"}
  Write-Host "Node $(& node -v), npm $(& npm.cmd -v)" -ForegroundColor Green
}
Assert-Node
if($Action -eq 'Setup'){
  if(-not (Test-Path (Join-Path $Back '.env'))){
    $email=Read-Host 'Owner email (for example owner@morventic.de)'
    if(-not $email -or $email -notmatch '@'){throw 'Valid owner email required'}
    $pwd=Read-Host 'Create owner password (at least 16 characters)' -AsSecureString
    $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($pwd)
    try{$plain=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)}
    if($plain.Length -lt 16){throw 'Owner password must be at least 16 characters'}
    if($plain -match '[\r\n]'){throw 'Password must be on one line'}
    [byte[]]$random=New-Object byte[] 48
    $rng=New-Object System.Security.Cryptography.RNGCryptoServiceProvider
    $rng.GetBytes($random)
    $rng.Dispose()
    $token=[Convert]::ToBase64String($random).TrimEnd('=').Replace('+','-').Replace('/','_')
    $envFile=Get-Content (Join-Path $Back '.env.example') -Raw
    $envFile=$envFile.Replace('ADMIN_EMAIL=owner@morventic.de',"ADMIN_EMAIL=$email")
    $envFile=$envFile.Replace('ADMIN_PASSWORD=',"ADMIN_PASSWORD=$plain")
    $envFile=$envFile.Replace('TOKEN_SECRET=',"TOKEN_SECRET=$token")
    [IO.File]::WriteAllText((Join-Path $Back '.env'),$envFile,[Text.UTF8Encoding]::new($false))
    Remove-Variable plain,envFile -ErrorAction SilentlyContinue
    Write-Host 'Owner settings created in backend/.env. Keep this private and out of git.' -ForegroundColor Yellow
  }else{Write-Host 'Existing backend/.env retained unchanged.'}
  Push-Location $Back;try{& npm.cmd install; if($LASTEXITCODE -ne 0){throw 'Backend npm install failed'}}finally{Pop-Location}
  Push-Location $Front;try{& npm.cmd install; if($LASTEXITCODE -ne 0){throw 'Frontend npm install failed'}}finally{Pop-Location}
  Write-Host 'MORVENTIC_W01_SETUP_PASS' -ForegroundColor Green
  Write-Host 'Next: .\START-W01.ps1 -Action Dev'
}elseif($Action -eq 'Dev'){
  if(-not (Test-Path (Join-Path $Back 'node_modules')) -or -not (Test-Path (Join-Path $Front 'node_modules'))){throw 'Run -Action Setup first'}
  Start-Process powershell -ArgumentList '-NoExit','-NoProfile','-Command',"Set-Location '$Back'; npm.cmd run dev" -WorkingDirectory $Back
  Start-Process powershell -ArgumentList '-NoExit','-NoProfile','-Command',"Set-Location '$Front'; npm.cmd run dev" -WorkingDirectory $Front
  Write-Host 'Website: http://localhost:5173/de' -ForegroundColor Green
  Write-Host 'English: http://localhost:5173/en'
  Write-Host 'Traditional Chinese: http://localhost:5173/zh'
  Write-Host 'Admin: http://localhost:5173/admin'
}elseif($Action -eq 'Build'){
  Push-Location $Front;try{& npm.cmd run build;if($LASTEXITCODE -ne 0){throw 'Build failed'}}finally{Pop-Location}
  Write-Host 'Frontend compiled into frontend/dist' -ForegroundColor Green
  Write-Host 'Single-server production start: cd backend; npm.cmd start'
}elseif($Action -eq 'Check'){
  & node --check (Join-Path $Back 'src/server.js')
  if($LASTEXITCODE -ne 0){throw 'Node syntax check failed'}
  Write-Host 'MORVENTIC_W01_NODE_CHECK_PASS'
}

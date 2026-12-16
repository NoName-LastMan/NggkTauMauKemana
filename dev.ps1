<#
.SYNOPSIS
  Runner cepat Pasar Lokal Pintar untuk Windows PowerShell (DB Prisma Dev + Backend Go + Frontend Next.js).
.EXAMPLE
  .\dev.ps1
  .\dev.ps1 -KillPorts
  .\dev.ps1 -SetupDb
  .\dev.ps1 -ResetDb -RebuildBackend
#>
[CmdletBinding()]
param(
  [switch]$SetupDb,
  [switch]$ResetDb,
  [switch]$RebuildBackend,
  [switch]$KillPorts
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RootDir

function Write-Step([string]$Msg) { Write-Host "[setup] $Msg" -ForegroundColor Cyan }
function Write-Ok([string]$Msg)   { Write-Host "[ok]    $Msg" -ForegroundColor Green }
function Write-Warn([string]$Msg) { Write-Host "[warn]  $Msg" -ForegroundColor Yellow }
function Write-Err([string]$Msg)  { Write-Host "[error] $Msg" -ForegroundColor Red }

function Test-PortOpen([string]$HostName, [int]$Port) {
  $client = New-Object System.Net.Sockets.TcpClient
  try {
    $iar = $client.BeginConnect($HostName, $Port, $null, $null)
    $ok = $iar.AsyncWaitHandle.WaitOne(500, $false)
    if ($ok -and $client.Connected) {
      $client.EndConnect($iar)
      return $true
    }
    return $false
  } catch {
    return $false
  } finally {
    $client.Dispose()
  }
}

function Stop-ProcessOnPort([int]$Port) {
  try {
    $conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conns) {
      if ($c.OwningProcess -gt 0) {
        Write-Warn "Menghentikan proses PID $($c.OwningProcess) di port $Port..."
        Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
      }
    }
  } catch {
    # Fallback jika Get-NetTCPConnection tidak tersedia
  }
}

function Import-DotEnv([string]$EnvPath) {
  Get-Content -Path $EnvPath -Encoding UTF8 | ForEach-Object {
    $line = $_.Trim()
    if (-not $line -or $line.StartsWith("#")) { return }
    $idx = $line.IndexOf("=")
    if ($idx -lt 1) { return }
    $key = $line.Substring(0, $idx).Trim()
    $val = $line.Substring($idx + 1).Trim()
    if (($val.StartsWith('"') -and $val.EndsWith('"')) -or ($val.StartsWith("'") -and $val.EndsWith("'"))) {
      $val = $val.Substring(1, $val.Length - 2)
    }
    [Environment]::SetEnvironmentVariable($key, $val, "Process")
  }
}

# 1. Cek prasyarat CLI
foreach ($cmd in @("node", "npm.cmd", "npx.cmd", "go")) {
  if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
    Write-Err "Perintah '$cmd' tidak ditemukan. Pastikan Node.js (>=20) dan Go (>=1.23) terpasang."
    exit 1
  }
}

# 2. Pastikan .env tersedia & muat variabel ke proses (agar SESSION_SECRET sinkron antara Backend & Frontend)
$envFile = Join-Path $RootDir ".env"
$envExample = Join-Path $RootDir ".env.example"
if (-not (Test-Path $envFile)) {
  if (Test-Path $envExample) {
    Copy-Item $envExample $envFile
    Write-Warn "File .env dibuat otomatis dari .env.example."
  } else {
    Write-Err "File .env dan .env.example tidak ditemukan."
    exit 1
  }
}
Import-DotEnv $envFile

if (-not $env:SESSION_SECRET) {
  $env:SESSION_SECRET = "pasar-lokal-pintar-local-dev-secret-2026"
}
if (-not $env:DATABASE_URL) {
  $env:DATABASE_URL = "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"
}

# 3. Pasang dependensi npm hanya jika folder node_modules belum ada
if (-not (Test-Path (Join-Path $RootDir "node_modules"))) {
  Write-Step "Memasang dependensi root (Prisma & seeder)..."
  & npm.cmd install
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
if (-not (Test-Path (Join-Path $RootDir "frontend\node_modules"))) {
  Write-Step "Memasang dependensi frontend..."
  & npm.cmd --prefix (Join-Path $RootDir "frontend") install
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

# 4. Parse host & port DB, lalu jalankan Prisma Dev jika belum aktif
$dbHost = "127.0.0.1"
$dbPort = 51214
try {
  $dbUri = [System.Uri]$env:DATABASE_URL
  if ($dbUri.Host) { $dbHost = $dbUri.Host }
  if ($dbUri.Port -gt 0) { $dbPort = $dbUri.Port }
} catch { }

$prismaProc = $null
$backendProc = $null

try {
  if (Test-PortOpen $dbHost $dbPort) {
    Write-Ok "PostgreSQL sudah aktif di ${dbHost}:${dbPort}."
  } else {
    Write-Step "Menjalankan PostgreSQL lokal (npx prisma dev)..."
    $prismaLogDir = Join-Path $RootDir "logs"
    if (-not (Test-Path $prismaLogDir)) { New-Item -ItemType Directory -Path $prismaLogDir | Out-Null }
    $prismaProc = Start-Process -FilePath "npx.cmd" `
      -ArgumentList @("prisma", "dev") `
      -WorkingDirectory $RootDir `
      -WindowStyle Hidden `
      -RedirectStandardOutput (Join-Path $prismaLogDir "prisma-dev.log") `
      -RedirectStandardError (Join-Path $prismaLogDir "prisma-dev.err.log") `
      -PassThru

    for ($i = 0; $i -lt 30; $i++) {
      if (Test-PortOpen $dbHost $dbPort) { break }
      Start-Sleep -Seconds 1
    }
    if (-not (Test-PortOpen $dbHost $dbPort)) {
      Write-Err "PostgreSQL tidak merespons di ${dbHost}:${dbPort} setelah 30 detik."
      exit 1
    }
    Write-Ok "PostgreSQL lokal siap di ${dbHost}:${dbPort}."
  }

  # 5. Generate Prisma Client hanya jika belum ada atau schema lebih baru
  $schemaPath = Join-Path $RootDir "prisma\schema.prisma"
  $genClientPath = Join-Path $RootDir "prisma\generated\client.ts"
  if (-not (Test-Path $genClientPath) -or ((Get-Item $schemaPath).LastWriteTime -gt (Get-Item $genClientPath).LastWriteTime)) {
    Write-Step "Menghasilkan Prisma Client..."
    & npm.cmd run db:generate
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  }

  # Cek cepat apakah skema v1 & data admin demo sudah siap
  $needsSync = $SetupDb -or $ResetDb
  if (-not $needsSync) {
    $checkScript = 'const {Client}=require(''pg'');(async()=>{const c=new Client({connectionString:process.env.DATABASE_URL});await c.connect();const r=await c.query(''SELECT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name=\x27Umkm\x27 AND column_name=\x27jumlahKunjungan\x27) AS c, EXISTS(SELECT 1 FROM \x22Pengguna\x22 WHERE email=\x27admin@pasarlokal.id\x27) AS a'');await c.end();process.exit(r.rows[0]&&r.rows[0].c&&r.rows[0].a?0:2)})().catch(()=>process.exit(2));'
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    & node -e $checkScript 2>$null
    $checkCode = $LASTEXITCODE
    $ErrorActionPreference = $prevEap
    if ($checkCode -ne 0) {
      $needsSync = $true
    }
  }

  if ($ResetDb) {
    if ($dbHost -ne "localhost" -and $dbHost -ne "127.0.0.1") {
      Write-Err "-ResetDb hanya diizinkan untuk database lokal, bukan '$dbHost'."
      exit 1
    }
    Write-Warn "Mereset database lokal (db:push --force-reset)..."
    & npx.cmd prisma db push --config prisma7.config.ts --force-reset
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Step "Mengisi data demo (db:seed)..."
    & npm.cmd run db:seed
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  } elseif ($needsSync) {
    Write-Step "Menerapkan skema database (db:push)..."
    & npx.cmd prisma db push --config prisma7.config.ts
    if ($LASTEXITCODE -ne 0) {
      Write-Err "Gagal menerapkan skema. Jika DB lokal memiliki sisa skema lama, jalankan: .\dev.ps1 -ResetDb"
      exit 1
    }
    Write-Step "Memastikan data demo tersedia (db:seed)..."
    & npm.cmd run db:seed
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  } else {
    Write-Ok "Skema database & data demo sudah siap (gunakan -SetupDb atau -ResetDb untuk sinkronisasi ulang)."
  }

  # 6. Tangani port 8080 & 3000
  if ($KillPorts) {
    Stop-ProcessOnPort 8080
    Stop-ProcessOnPort 3000
    Start-Sleep -Milliseconds 400
  }
  if (Test-PortOpen "127.0.0.1" 8080) {
    Write-Err "Port 8080 sudah dipakai proses lain. Hentikan proses tersebut atau jalankan: .\dev.ps1 -KillPorts"
    exit 1
  }
  if (Test-PortOpen "127.0.0.1" 3000) {
    Write-Err "Port 3000 sudah dipakai proses lain. Hentikan proses tersebut atau jalankan: .\dev.ps1 -KillPorts"
    exit 1
  }

  # 7. Build & jalankan Backend Go Fiber (gunakan binary server.exe jika sudah mutakhir)
  $backendDir = Join-Path $RootDir "backend"
  $backendBin = Join-Path $backendDir "server.exe"
  $needsBackendBuild = $RebuildBackend -or (-not (Test-Path $backendBin))
  if (-not $needsBackendBuild) {
    $binTime = (Get-Item $backendBin).LastWriteTime
    $newerGo = Get-ChildItem -Path $backendDir -Recurse -File -Include *.go, go.mod, go.sum |
      Where-Object { $_.LastWriteTime -gt $binTime } |
      Select-Object -First 1
    if ($newerGo) { $needsBackendBuild = $true }
  }

  if ($needsBackendBuild) {
    Write-Step "Membangun backend Go (backend\server.exe)..."
    Push-Location $backendDir
    try {
      & go build -o server.exe main.go
      if ($LASTEXITCODE -ne 0) {
        Write-Err "Gagal build backend Go."
        exit $LASTEXITCODE
      }
    } finally {
      Pop-Location
    }
  } else {
    Write-Ok "Menggunakan backend\server.exe yang sudah mutakhir (pakai -RebuildBackend untuk build ulang)."
  }

  # Tambahkan simple_protocol khusus koneksi backend Go ke Prisma Dev lokal agar bebas SQLSTATE 42P05
  $backendDbUrl = $env:DATABASE_URL
  if (($dbHost -eq "localhost" -or $dbHost -eq "127.0.0.1") -and $dbPort -eq 51214 -and ($backendDbUrl -notmatch "default_query_exec_mode=")) {
    $sep = if ($backendDbUrl.Contains("?")) { "&" } else { "?" }
    $backendDbUrl = "${backendDbUrl}${sep}default_query_exec_mode=simple_protocol"
  }
  $prevDbUrl = $env:DATABASE_URL
  $env:DATABASE_URL = $backendDbUrl

  Write-Step "Menjalankan Backend Go Fiber di http://localhost:8080..."
  $backendProc = Start-Process -FilePath $backendBin `
    -WorkingDirectory $backendDir `
    -NoNewWindow `
    -PassThru

  $env:DATABASE_URL = $prevDbUrl

  for ($i = 0; $i -lt 30; $i++) {
    if (Test-PortOpen "127.0.0.1" 8080) { break }
    if ($backendProc.HasExited) {
      Write-Err "Backend Go berhenti mendadak saat startup."
      exit 1
    }
    Start-Sleep -Seconds 1
  }
  if (-not (Test-PortOpen "127.0.0.1" 8080)) {
    Write-Err "Backend tidak merespons di port 8080."
    exit 1
  }
  Write-Ok "Backend siap di http://localhost:8080"

  # 8. Jalankan Frontend Next.js di foreground (Ctrl+C menghentikan semuanya dengan bersih)
  Write-Host ""
  Write-Ok "Semua layanan aktif! Tekan Ctrl+C untuk menghentikan."
  Write-Host "   Frontend : http://localhost:3000" -ForegroundColor Green
  Write-Host "   UMKM LP  : http://localhost:3000/untuk-umkm" -ForegroundColor Green
  Write-Host "   Kreator  : http://localhost:3000/kreator-lokal" -ForegroundColor Green
  Write-Host "   Backend  : http://localhost:8080/health" -ForegroundColor Green
  Write-Host ""

  & npm.cmd --prefix (Join-Path $RootDir "frontend") run dev
} finally {
  if ($backendProc -and (-not $backendProc.HasExited)) {
    Write-Step "Menghentikan Backend Go..."
    Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue
  }
  if ($prismaProc -and (-not $prismaProc.HasExited)) {
    Write-Step "Menghentikan Prisma Dev lokal..."
    Stop-Process -Id $prismaProc.Id -Force -ErrorAction SilentlyContinue
  }
}

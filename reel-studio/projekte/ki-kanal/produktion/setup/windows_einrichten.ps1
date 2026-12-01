# UNLOOPD – lokale Produktionsumgebung auf Windows pruefen und einrichten (0 EUR, nur freie Software).
# Aufruf (PowerShell im Ordner produktion):  powershell -ExecutionPolicy Bypass -File setup\windows_einrichten.ps1
# Prueft: Blender, Python 3.12, FFmpeg, Rhubarb, Kokoro-Umgebung. Installiert Fehlendes per winget bzw. Download.
$ErrorActionPreference = "Stop"
$Hier = Split-Path -Parent $PSScriptRoot
$Werkzeuge = Join-Path $Hier "werkzeuge"; New-Item -ItemType Directory -Force $Werkzeuge | Out-Null
function Ok($t) { Write-Host "[OK]   $t" -ForegroundColor Green }
function Neu($t) { Write-Host "[NEU]  $t" -ForegroundColor Yellow }

# Hardware (nur Bericht)
$cpu = (Get-CimInstance Win32_Processor | Select-Object -First 1).Name
$ram = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB)
$gpu = (Get-CimInstance Win32_VideoController | ForEach-Object { $_.Name }) -join ", "
Write-Host "Hardware: $cpu | $ram GB RAM | GPU: $gpu"

# Blender
$blender = Get-ChildItem "C:\Program Files\Blender Foundation" -Recurse -Filter blender.exe -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1
if (-not $blender) { Neu "Blender wird installiert"; winget install --id BlenderFoundation.Blender -e --accept-source-agreements --accept-package-agreements
  $blender = Get-ChildItem "C:\Program Files\Blender Foundation" -Recurse -Filter blender.exe | Sort-Object FullName -Descending | Select-Object -First 1 }
Ok "Blender: $($blender.FullName)"

# FFmpeg
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { Neu "FFmpeg wird installiert"; winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
  $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User") }
Ok "FFmpeg vorhanden"

# Python 3.12 (Kokoro braucht <= 3.12)
$py = (& py -3.12 -c "import sys;print(sys.executable)" 2>$null)
if (-not $py) { Neu "Python 3.12 wird installiert"; winget install --id Python.Python.3.12 -e --accept-source-agreements --accept-package-agreements
  $py = (& py -3.12 -c "import sys;print(sys.executable)") }
Ok "Python: $py"

# Kokoro-Umgebung (Stimmen), Whisper (Pruefung)
$venv = Join-Path $Werkzeuge "venv"
if (-not (Test-Path "$venv\Scripts\python.exe")) {
  Neu "Python-Umgebung fuer Stimmen"
  & $py -m venv $venv
  & "$venv\Scripts\python.exe" -m pip install -q --upgrade pip
  & "$venv\Scripts\python.exe" -m pip install -q torch --index-url https://download.pytorch.org/whl/cpu
  & "$venv\Scripts\python.exe" -m pip install -q kokoro soundfile faster-whisper "https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"
}
Ok "Stimmen-Umgebung: $venv"

# Rhubarb Lip Sync
$rh = Join-Path $Werkzeuge "Rhubarb-Lip-Sync-1.14.0-Windows\rhubarb.exe"
if (-not (Test-Path $rh)) { Neu "Rhubarb wird geladen"
  $zip = Join-Path $Werkzeuge "rhubarb.zip"
  Invoke-WebRequest "https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v1.14.0/Rhubarb-Lip-Sync-1.14.0-Windows.zip" -OutFile $zip
  Expand-Archive $zip -DestinationPath $Werkzeuge -Force; Remove-Item $zip }
Ok "Rhubarb: $rh"

@{ blender = $blender.FullName; python = "$venv\Scripts\python.exe"; rhubarb = $rh } | ConvertTo-Json | Set-Content (Join-Path $Werkzeuge "pfade.json")
Write-Host "`nFertig. Produktion starten: powershell -ExecutionPolicy Bypass -File produziere.ps1" -ForegroundColor Cyan

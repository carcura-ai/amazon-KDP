# UNLOOPD – komplette Folge lokal produzieren (Windows). Aufruf im Ordner produktion:
#   powershell -ExecutionPolicy Bypass -File produziere.ps1 [-Engine EEVEE|CYCLES] [-Proz 100] [-Samples 32]
param([string]$Engine = "EEVEE", [int]$Proz = 100, [int]$Samples = 32,
      [string]$Daten = "daten\folge01_spare_key.json", [string]$Ziel = "..\folge-01-spare-key")
$ErrorActionPreference = "Stop"; Set-Location $PSScriptRoot
$p = Get-Content "werkzeuge\pfade.json" | ConvertFrom-Json
& $p.python tools\stimmen.py $Daten out\ton
& $p.python tools\lippen.py out\ton $p.rhubarb
& $p.blender -b --factory-startup -noaudio --python blender\folge01.py -- --ton out\ton --out out\f01 --engine $Engine --proz $Proz --samples $Samples
& $p.python tools\ton.py out\f01\plan.json out\ton out\f01\mix.wav --musik ..\bestand\UNLOOPD_The_Spare_Key_Lounge.mp3
New-Item -ItemType Directory -Force $Ziel | Out-Null
& $p.python tools\schnitt.py out\f01\plan.json out\f01\frames out\f01\mix.wav "$Ziel\UNLOOPD_F01_The_Spare_Key.mp4"
Write-Host "Fertig: $Ziel\UNLOOPD_F01_The_Spare_Key.mp4"

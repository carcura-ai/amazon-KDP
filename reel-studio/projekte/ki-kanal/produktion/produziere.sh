#!/usr/bin/env bash
# UNLOOPD – komplette Folge produzieren (Linux/Container). Werkzeuge: setup/linux_einrichten.sh
set -euo pipefail; cd "$(dirname "$0")"
PY=${PY:-/opt/unl/venv/bin/python}; RH=${RH:-/opt/unl/Rhubarb-Lip-Sync-1.14.0-Linux/rhubarb}
ENGINE=${ENGINE:-CYCLES}; PROZ=${PROZ:-67}; SAMPLES=${SAMPLES:-12}; ZIEL=../folge-01-spare-key
$PY tools/stimmen.py daten/folge01_spare_key.json out/ton
$PY tools/lippen.py out/ton "$RH"
blender -b --factory-startup -noaudio --python blender/folge01.py -- --ton out/ton --out out/f01 --engine $ENGINE --proz $PROZ --samples $SAMPLES
$PY tools/ton.py out/f01/plan.json out/ton out/f01/mix.wav --musik ../bestand/UNLOOPD_The_Spare_Key_Lounge.mp3
mkdir -p $ZIEL; $PY tools/schnitt.py out/f01/plan.json out/f01/frames out/f01/mix.wav $ZIEL/UNLOOPD_F01_The_Spare_Key.mp4

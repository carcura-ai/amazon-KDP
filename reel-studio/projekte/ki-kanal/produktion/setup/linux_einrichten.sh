#!/usr/bin/env bash
# Container-Einrichtung (getestet 01.12.2026): Blender 4.2 LTS, Kokoro (Python 3.12), Rhubarb, FFmpeg, Fluidsynth.
set -euo pipefail
sudo mkdir -p /opt/unl && sudo chown "$(id -u)" /opt/unl && cd /opt/unl
[ -x blender-4.2.3-linux-x64/blender ] || curl -sL https://download.blender.org/release/Blender4.2/blender-4.2.3-linux-x64.tar.xz | tar xJ
sudo ln -sf /opt/unl/blender-4.2.3-linux-x64/blender /usr/local/bin/blender
sudo apt-get install -y -qq libegl1 libgl1-mesa-dri espeak-ng fluidsynth fluid-soundfont-gm ffmpeg >/dev/null
[ -x Rhubarb-Lip-Sync-1.14.0-Linux/rhubarb ] || { curl -sL -o rh.zip https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v1.14.0/Rhubarb-Lip-Sync-1.14.0-Linux.zip && unzip -q rh.zip && rm rh.zip; }
[ -x venv/bin/python ] || { uv venv -q -p python3.12 venv && VIRTUAL_ENV=/opt/unl/venv uv pip install -q --index-url https://download.pytorch.org/whl/cpu torch && VIRTUAL_ENV=/opt/unl/venv uv pip install -q kokoro soundfile faster-whisper pip https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl; }
echo "Einrichtung fertig"

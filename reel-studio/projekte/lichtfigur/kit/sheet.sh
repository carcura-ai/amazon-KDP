#!/bin/bash
# sheet.sh <projekt> <zeiten…>: Standbilder + Kontaktbogen
cd "$(dirname "$0")/$1"; shift; rm -f st/*; node ../kit/render.mjs still "$@"; montage st/*.jpg -resize 270x -tile 12x -geometry +3+3 s.jpg

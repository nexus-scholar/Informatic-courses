#!/usr/bin/env bash
# Render one built lesson pack to JPG pages for visual review.
#   bash lesson_packs/tools/qa.sh <output-subfolder> <prefix e.g. 06-1-نظري> <qa-dir>
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
dir="$here/../output/$1"; pre="$2"; q="$3"
mkdir -p "$q"
rm -f "${q:?}"/*.jpg "${q:?}"/*.pdf "${q:?}"/*.docx "${q:?}"/*.pptx
cp "$dir/$pre-مذكرة.docx" "$q/memo.docx"
cp "$dir/$pre-عرض.pptx" "$q/deck.pptx"
cp "$dir/$pre-درس-الأستاذ.pdf" "$q/t.pdf"
cp "$dir/$pre-درس-التلميذ.pdf" "$q/s.pdf"
cd "$q"
powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$here/office-to-pdf.ps1")" -OutDir . memo.docx deck.pptx >/dev/null
pdftoppm -jpeg -r 80 t.pdf t
pdftoppm -jpeg -r 80 s.pdf s
pdftoppm -jpeg -r 75 memo.pdf memo
pdftoppm -jpeg -r 55 deck.pdf sl
ls *.jpg | tr '\n' ' '

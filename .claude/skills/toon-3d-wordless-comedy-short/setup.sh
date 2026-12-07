#!/usr/bin/env bash
# One-time setup: node modules for the engine + a check of the tools the build needs.
set -e
cd "$(dirname "$0")/engine"
for t in node npm python3 ffmpeg; do command -v $t >/dev/null || { echo "MISSING: $t  (install it first)"; exit 1; }; done
python3 -c "import numpy, PIL" 2>/dev/null || python3 -m pip install --user numpy pillow
[ -d node_modules/three ] || npm install --no-audit --no-fund
node -e "require('./tools/chrome.js')" && echo "engine ready. Try:  cd engine && node tools/prev.js 0 60 2 all"
fc-list 2>/dev/null | grep -qi "loma\|thonburi\|sarabun\|noto sans thai" || echo "note: no Thai font found; Thai signs in the example set fall back to the system font"

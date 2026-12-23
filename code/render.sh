#!/bin/bash
# Mac: double-click -> renders the cafe film on YOUR computer. Windows/Linux: npm install, then npm run preview (or npm run render).
cd "$(dirname "$0")"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
if ! command -v node >/dev/null; then echo "Install Node.js (LTS) from https://nodejs.org, then run this again."; read -p "Press Enter"; exit 1; fi
[ -d node_modules/remotion ] || { echo "First run: installing (a few minutes)..."; npm install || { read -p "npm install failed. Press Enter"; exit 1; }; }
echo "SIZE:  1) Preview (540x960, fast)   2) Full HD (1080x1920)"; read -p "Choose 1 or 2: " c
if [ "$c" = "2" ]; then COMP=Video; SUF=full; else COMP=Preview; SUF=preview; fi
mkdir -p out
N=$(ls out | grep -c "\.mp4$"); N=$(printf "%02d" $((N+1)))
F="out/${N}_cafe_${SUF}.mp4"
echo "== rendering $F =="
npx remotion render src/index.js $COMP "$F" --codec h264 --crf 18 --timeout=240000 --concurrency=2 && echo "Saved: $F"
open out 2>/dev/null
read -p "Done. Press Enter to close."

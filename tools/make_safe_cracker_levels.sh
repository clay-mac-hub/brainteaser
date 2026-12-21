#!/bin/sh
# Makes js/games/safe-cracker-levels.js, several levels at a time. Takes about a minute.
# Uses the JavaScript engine built into macOS. Pass a folder to keep each level in its own file.
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
OUT=${1:-$(mktemp -d)}
seq -w 1 30 | xargs -P 8 -I{} sh -c '[ -s "$1/{}" ] || "$0" -m tools/make_safe_cracker_levels.mjs -- {} 8 level > "$1/{}" || { : > "$1/{}"; echo "Level {} could not be made"; exit 1; }' "$JSC" "$OUT" || { echo "Nothing was changed. The levels that worked are in $OUT"; exit 1; }
{
  echo "// The format is explained in safe-cracker-rules.js. Each level has ten safes, and one is picked at random."
  echo "// Add new levels at the end."
  echo "export default ["
  cat "$OUT"/*
  echo "];"
} > js/games/safe-cracker-levels.js
echo "Levels written"

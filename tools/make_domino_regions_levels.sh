#!/bin/sh
# Makes js/games/domino-regions-levels.js, several levels at a time. Takes about a minute.
# Uses the JavaScript engine built into macOS. Pass a folder to keep each level in its own file.
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
OUT=${1:-$(mktemp -d)}
seq -w 1 30 | xargs -P 8 -I{} sh -c '[ -s "$1/{}" ] || "$0" -m tools/make_domino_regions_levels.mjs -- {} level > "$1/{}" || { : > "$1/{}"; echo "Level {} could not be made"; exit 1; }' "$JSC" "$OUT" || { echo "Nothing was changed. The levels that worked are in $OUT"; exit 1; }
{
  echo "// The format is explained in domino-regions-rules.js. Every level has exactly one solution."
  echo "// Add new levels at the end."
  echo "export default ["
  cat "$OUT"/*
  echo "];"
} > js/games/domino-regions-levels.js
echo "Levels written"

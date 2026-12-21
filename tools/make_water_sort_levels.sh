#!/bin/sh
# Makes js/games/water-sort-levels.js, several levels at a time. Takes about a minute.
# Uses the JavaScript engine built into macOS.
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
OUT=$(mktemp -d) || exit 1
seq -w 1 30 | xargs -P 8 -I{} sh -c '"$0" -m tools/make_water_sort_levels.mjs -- {} level > "$1/{}"' "$JSC" "$OUT" || { echo "Some levels could not be made. Nothing was changed."; exit 1; }
{
  echo '// Each tube is written from bottom to top, one letter per layer, and "" is an empty tube.'
  echo "// Every color must appear exactly 4 times. Letters go from a to h."
  echo "// Special tubes: { layers, only: color }, { layers, lock: color } and { layers, exit: true }."
  echo "// The rules are explained in water-sort-rules.js. Add new levels at the end."
  echo "export default ["
  cat "$OUT"/*
  echo "];"
} > js/games/water-sort-levels.js
echo "Levels written"

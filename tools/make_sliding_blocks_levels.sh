#!/bin/sh
# Makes js/games/sliding-blocks-levels.js, several levels at a time. Takes about a minute.
# Uses the JavaScript engine built into macOS. Pass a folder to keep each level in its own file.
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
OUT=${1:-$(mktemp -d)}
seq -w 1 30 | xargs -P 8 -I{} sh -c '[ -s "$1/{}" ] || "$0" -m tools/make_sliding_blocks_levels.mjs -- {} level > "$1/{}" || { : > "$1/{}"; echo "Level {} could not be made"; exit 1; }' "$JSC" "$OUT" || { echo "Nothing was changed. The levels that worked are in $OUT"; exit 1; }
{
  echo '// Each level is a drawing: "." is empty, "#" is a fixed wall, and each letter is a block.'
  echo "// Block A must slide out of the right side, so keep it in the third row."
  echo "// Add new levels at the end. The app works out the fewest moves by itself."
  echo "export default ["
  cat "$OUT"/*
  echo "];"
} > js/games/sliding-blocks-levels.js
echo "Levels written"

#!/bin/sh
# Makes js/games/logic-grid-levels.js, several levels at a time. Takes under a minute.
# Uses the JavaScript engine built into macOS.
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
OUT=$(mktemp -d) || exit 1
seq -w 1 30 | xargs -P 8 -I{} sh -c '"$0" -m tools/make_logic_grid_levels.mjs -- {} level > "$1/{}"' "$JSC" "$OUT" || { echo "Some levels could not be made. Nothing was changed."; exit 1; }
{
  echo "// size: how many people. cats: the categories, names first (see logic-grid-words.js)."
  echo "// clues: the kinds are listed in logic-grid-words.js. The app writes the sentences and"
  echo "// works out the answer by itself. Add new levels at the end."
  echo "export default ["
  cat "$OUT"/*
  echo "];"
} > js/games/logic-grid-levels.js
echo "Levels written"

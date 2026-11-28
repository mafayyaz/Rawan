#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$(dirname "$ROOT_DIR")"
VERSION="$(node -e "console.log(JSON.parse(require('fs').readFileSync('$ROOT_DIR/manifest.json','utf8')).version)")"

COMMON_FILES=(
  popup.html
  popup.js
  content.js
  content.css
  icon16.png
  icon48.png
  icon128.png
  fonts
)

# 1. Build Chromium package (Chrome, Brave, Edge, Opera, Arc)
CHROME_ZIP="$OUT_DIR/Rawan-chrome-brave-v${VERSION}.zip"
rm -f "$CHROME_ZIP"
(cd "$ROOT_DIR" && zip -9 -r "$CHROME_ZIP" manifest.json "${COMMON_FILES[@]}")

# 2. Build Firefox package (Desktop macOS/Windows/Linux + Firefox for Android)
FIREFOX_ZIP="$OUT_DIR/Rawan-firefox-v${VERSION}.zip"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
cp "$ROOT_DIR/manifest.firefox.json" "$TMP_DIR/manifest.json"
for item in "${COMMON_FILES[@]}"; do
  cp -R "$ROOT_DIR/$item" "$TMP_DIR/$item"
done
rm -f "$FIREFOX_ZIP"
(cd "$TMP_DIR" && zip -9 -r "$FIREFOX_ZIP" manifest.json "${COMMON_FILES[@]}")

echo "Built:"
ls -lh "$CHROME_ZIP" "$FIREFOX_ZIP"

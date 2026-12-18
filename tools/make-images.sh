#!/bin/sh
# Turns captures/chapters/*.png into the WebP files the page loads:
# img/<name>-1600.webp and img/<name>-800.webp. Needs cwebp (brew install webp).
cd "$(dirname "$0")/.."
mkdir -p img
for f in captures/chapters/*.png; do
  n=$(basename "$f" .png)
  cwebp -quiet -q 80 -resize 1600 0 "$f" -o "img/$n-1600.webp"
  cwebp -quiet -q 78 -resize 800 0 "$f" -o "img/$n-800.webp"
done
ls -la img

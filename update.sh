#!/usr/bin/env bash
# Deploy prihodpfbrest.by: pull the repo and copy ONLY the files the site needs into public_html.
# Build tooling (scss/, schedule/, package.json, README) and source files never reach the web root.
set -euo pipefail

REPO="${REPO:-/home/prihodpf/repositories/brestprihodpf}"
WEBROOT="${WEBROOT:-/home/prihodpf/public_html}"

git -C "$REPO" reset --hard
git -C "$REPO" pull --ff-only

rsync -a --chmod=D755,F644 \
  --include='/*.html' \
  --include='/robots.txt' \
  --include='/sitemap.xml' \
  --include='/css/' --include='/css/style.min.css' \
  --include='/js/'  --include='/js/custom.min.js' \
  --include='/data/' --include='/data/*.js' \
  --include='/img/' --include='/img/**/' \
  --include='/img/*.webp' --include='/img/**/*.webp' \
  --include='/img/*.jpg'  --include='/img/**/*.jpg' \
  --include='/img/*.jpeg' --include='/img/**/*.jpeg' \
  --include='/img/*.png'  --include='/img/**/*.png' \
  --include='/img/*.ico'  --include='/img/**/*.ico' \
  --include='/fonts/' --include='/fonts/open-sans/' --include='/fonts/open-sans/*.woff2' --include='/fonts/open-sans/LICENSE.txt' \
  --include='/fonts/miama-nueva/' --include='/fonts/miama-nueva/*.woff2' --include='/fonts/miama-nueva/LICENSE.txt' \
  --exclude='*' \
  "$REPO/" "$WEBROOT/"

# Cleanup of legacy files published by older versions of the site (safe to re-run).
rm -rf "$WEBROOT/schedule" "$WEBROOT/scss" "$WEBROOT/css/vendor" "$WEBROOT/css/default-skin" "$WEBROOT/js/vendor" \
       "$WEBROOT/fonts/icomoon" "$WEBROOT/fonts/icomoon demo" "$WEBROOT/gulpfile.js" "$WEBROOT/package.json" "$WEBROOT/README.txt" \
       "$WEBROOT/css/vendor.min.css" "$WEBROOT/css/styles-merged.css" "$WEBROOT/css/styles-merged.css.map" "$WEBROOT/css/style.css" \
       "$WEBROOT/js/vendor.min.js" "$WEBROOT/js/scripts.js" "$WEBROOT/js/scripts.min.js" "$WEBROOT/js/custom.js" "$WEBROOT/img/favicon.svg" \
       "$WEBROOT/fonts/icomoon/icomoon.eot" "$WEBROOT/fonts/icomoon/icomoon.svg" "$WEBROOT/fonts/icomoon/icomoon.ttf" "$WEBROOT/fonts/icomoon/icomoon.woff"

# Remove moved v2 root square images only when v3 section folders exist.
if [[ -d "$REPO/img/events" || -d "$REPO/img/history" ]]; then
  rm -f "$WEBROOT/img"/img_square_*.webp
fi

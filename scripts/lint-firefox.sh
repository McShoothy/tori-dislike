#!/bin/sh
set -eu

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
temporary_dir=$(mktemp -d "${TMPDIR:-/tmp}/tori-piilottaja-firefox-lint.XXXXXX")
stage_dir="$temporary_dir/package"

mkdir -p "$stage_dir"
cp "$project_dir/background.js" "$stage_dir/"
cp "$project_dir/shared.js" "$stage_dir/"
cp "$project_dir/content.js" "$stage_dir/"
cp "$project_dir/content.css" "$stage_dir/"
cp -R "$project_dir/popup" "$stage_dir/"
cp -R "$project_dir/icons" "$stage_dir/"
node "$project_dir/scripts/write-firefox-manifest.mjs" "$stage_dir/manifest.json"

cd "$project_dir"
npx web-ext lint -s "$stage_dir"

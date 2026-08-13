#!/bin/sh
set -eu

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
version=$(node -p "require('$project_dir/manifest.json').version")
artifact_dir="$project_dir/dist"
artifact="$artifact_dir/tori-piilottaja-firefox-v$version.zip"
temporary_dir=$(mktemp -d "${TMPDIR:-/tmp}/tori-piilottaja-firefox.XXXXXX")
stage_dir="$temporary_dir/package"
temporary_zip="$temporary_dir/package.zip"

mkdir -p "$stage_dir"
cp "$project_dir/background.js" "$stage_dir/"
cp "$project_dir/shared.js" "$stage_dir/"
cp "$project_dir/content.js" "$stage_dir/"
cp "$project_dir/content.css" "$stage_dir/"
cp -R "$project_dir/popup" "$stage_dir/"
cp -R "$project_dir/icons" "$stage_dir/"
node "$project_dir/scripts/write-firefox-manifest.mjs" "$stage_dir/manifest.json"

cd "$stage_dir"
zip -q -r "$temporary_zip" \
    manifest.json background.js shared.js content.js content.css popup icons
mkdir -p "$artifact_dir"
mv -f "$temporary_zip" "$artifact"
unzip -q -t "$artifact"
printf '%s\n' "$artifact"

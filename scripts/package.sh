#!/bin/sh
set -eu

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
version=$(node -p "require('$project_dir/manifest.json').version")
artifact_dir="$project_dir/dist"
artifact="$artifact_dir/tori-listing-hider-v$version.zip"
temporary_dir=$(mktemp -d "${TMPDIR:-/tmp}/tori-listing-hider.XXXXXX")
temporary_zip="$temporary_dir/package.zip"

cd "$project_dir"
zip -q -r "$temporary_zip" \
    manifest.json background.js shared.js content.js content.css popup icons
mkdir -p "$artifact_dir"
mv -f "$temporary_zip" "$artifact"
unzip -q -t "$artifact"
printf '%s\n' "$artifact"

#!/bin/sh
set -eu

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
resource_dir="$project_dir/safari-extension"

mkdir -p "$resource_dir"
rm -rf "$resource_dir/icons" "$resource_dir/popup"
cp "$project_dir/manifest.json" "$resource_dir/"
cp "$project_dir/background.js" "$resource_dir/"
cp "$project_dir/shared.js" "$resource_dir/"
cp "$project_dir/content.js" "$resource_dir/"
cp "$project_dir/content.css" "$resource_dir/"
cp -R "$project_dir/icons" "$resource_dir/"
cp -R "$project_dir/popup" "$resource_dir/"

printf '%s\n' "$resource_dir"

#!/bin/sh
set -eu

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
resource_dir=$("$project_dir/scripts/prepare-safari-resources.sh")
output_dir="$project_dir/safari-app"
project_file="$output_dir/Tori-piilottaja/Tori-piilottaja.xcodeproj/project.pbxproj"
packager_input_dir=$(mktemp -d "${TMPDIR:-/tmp}/tori-safari.XXXXXX")

cleanup() {
    rm -rf "$packager_input_dir"
}

trap cleanup EXIT HUP INT TERM

rm -rf "$output_dir/Tori-piilottaja"
cp -R "$resource_dir/." "$packager_input_dir/"

xcrun safari-web-extension-packager "$packager_input_dir" \
    --project-location "$output_dir" \
    --app-name "Tori-piilottaja" \
    --bundle-identifier "com.mcshoothy.toripiilottaja" \
    --swift \
    --macos-only \
    --copy-resources \
    --no-open \
    --no-prompt \
    --force

perl -pi -e 's/com\.mcshoothy\.Tori-piilottaja/com.mcshoothy.toripiilottaja/g' "$project_file"
perl -pi -e 's/com\.mcshoothy\.toripiilottaja\.Extension/com.mcshoothy.toripiilottaja.extension/g' "$project_file"

printf '%s\n' "$output_dir/Tori-piilottaja/Tori-piilottaja.xcodeproj"

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function assertFile(path) {
    assert(existsSync(join(root, path)), `Missing file: ${path}`);
}

function assertPng(path, expectedWidth, expectedHeight) {
    const data = readFileSync(join(root, path));
    const signature = data.subarray(0, 8).toString('hex');
    assert(signature === '89504e470d0a1a0a', `${path} is not a PNG`);
    assert(data.readUInt32BE(16) === expectedWidth, `${path} must be ${expectedWidth}px wide`);
    assert(data.readUInt32BE(20) === expectedHeight, `${path} must be ${expectedHeight}px high`);
}

assert(manifest.manifest_version === 3, 'Manifest V3 is required');
assert(manifest.name.length <= 75, 'Manifest name exceeds 75 characters');
assert(manifest.short_name.length <= 12, 'Manifest short_name exceeds 12 characters');
assert(manifest.description.length <= 132, 'Manifest description exceeds 132 characters');
assert(manifest.permissions.length === 1 && manifest.permissions[0] === 'storage', 'Unexpected extension permission');

for (const path of Object.values(manifest.icons)) assertFile(path);
assertFile(manifest.action.default_popup);
assertFile(manifest.background.service_worker);
for (const script of manifest.content_scripts) {
    for (const path of [...script.js, ...script.css]) assertFile(path);
}

assertPng('icons/icon-128.png', 128, 128);
assertPng('icons/icon-48.png', 48, 48);
assertPng('icons/icon-16.png', 16, 16);
assertPng('store-assets/small-promo.png', 440, 280);
assertPng('store-assets/screenshot-search.png', 1280, 800);

console.log('Release files validated.');

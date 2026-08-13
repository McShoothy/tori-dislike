import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

const gecko = manifest.browser_specific_settings?.gecko;
assert(gecko, 'Firefox requires browser_specific_settings.gecko for AMO signing');
assert(typeof gecko.id === 'string' && gecko.id.length > 0, 'Firefox add-on ID is required');
assert(typeof gecko.strict_min_version === 'string' && gecko.strict_min_version.length > 0, 'Firefox strict_min_version is required');
assert(Array.isArray(gecko.data_collection_permissions?.required), 'Firefox data collection permissions are required');
assert(
    gecko.data_collection_permissions.required.length === 1 && gecko.data_collection_permissions.required[0] === 'none',
    'Firefox data collection permissions must declare no transmitted data'
);
assert(Array.isArray(manifest.background?.scripts) && manifest.background.scripts.includes('background.js'), 'Firefox requires background.scripts fallback');
assert(manifest.background?.service_worker === 'background.js', 'Cross-browser manifest must retain background.service_worker');

console.log('Firefox manifest validated.');

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(process.argv[2]);
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));

delete manifest.minimum_chrome_version;
manifest.background = {
    scripts: ['background.js']
};

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`);

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(process.cwd());
const OUT_DIR = path.join(PROJECT_ROOT, 'widget');
const ROLLUP_CONFIG = path.join(PROJECT_ROOT, 'rollup.config.mjs');

function main() {
  console.log('[build] Starting Rollup build...');

  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    process.env.NODE_ENV = 'production';
  }

  // Clean output directory.
  if (fs.existsSync(OUT_DIR)) fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Run Rollup with the AMD config.
  const rollupBin = path.join(PROJECT_ROOT, 'node_modules', '.bin', 'rollup');
  const cmd = `"${rollupBin}" -c "${ROLLUP_CONFIG}"`;
  console.log(`[build] Running: ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd: PROJECT_ROOT });

  // Copy manifest.json into widget root (archive root).
  const manifestSrc = path.join(PROJECT_ROOT, 'manifest', 'manifest.json');
  if (fs.existsSync(manifestSrc)) {
    fs.copyFileSync(manifestSrc, path.join(OUT_DIR, 'manifest.json'));
    console.log('[build] Copied manifest.json');
  } else {
    console.warn('[build] manifest/manifest.json not found — skipping');
  }

  // Copy public/ (images, templates sources) into widget root.
  const publicDir = path.join(PROJECT_ROOT, 'public');
  if (fs.existsSync(publicDir)) {
    copyDir(publicDir, OUT_DIR);
    console.log('[build] Copied public/ assets');
  }

  // Rollup's copy-assets plugin already emits style.css into OUT_DIR.
  console.log('[build] Build complete → widget/');
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

main();

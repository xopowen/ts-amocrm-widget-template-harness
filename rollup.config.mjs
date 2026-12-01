import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import * as sass from 'sass';
import { defineConfig } from 'rollup';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import esbuildPlugin from 'rollup-plugin-esbuild';
import terserPlugin from '@rollup/plugin-terser';

const isProd = process.env.NODE_ENV === 'production';
const root = fileURLToPath(import.meta.url);
const projectRoot = path.dirname(root);

// Paths
const SRC = path.join(projectRoot, 'src');
const PUBLIC = path.join(projectRoot, 'public');
const MANIFEST_SRC = path.join(projectRoot, 'manifest', 'manifest.json');
const OUT_DIR = path.join(projectRoot, 'widget');
const ENTRY = path.join(SRC, 'app', 'entrypoints', 'script.ts');
const GLOBAL_STYLE = path.join(SRC, 'app', 'styles', 'main.scss');

// Rollup output for amoCRM must be a single AMD module (define([...])).
// No external JavaScript dependencies — everything is bundled except the SCSS
// which is emitted as a separate style.css asset.
const rollupPlugins = [
  // Resolve bare module specifiers (node_modules).
  resolve({
    browser: true,
    preferBuiltins: false,
  }),
  // Convert any CommonJS dependency to ES modules (e.g. twig in dev/tests).
  commonjs(),
  // Transpile TypeScript to ES modules (esbuild strips types; full type-checking
  // is run separately via `tsc --noEmit` since TS 7 is incompatible with
  // @rollup/plugin-typescript's TS compiler API).
  esbuildPlugin({
    include: /\.ts$/,
    tsconfig: path.join(projectRoot, 'tsconfig.json'),
    target: 'ES2022',
    sourceMap: !isProd,
  }),
];

if (isProd) {
  rollupPlugins.push(terserPlugin({ mangle: true, compress: true, format: { comments: false } }));
}

/**
 * Minimal rollup plugin: compile SCSS entry to a single style.css in the output
 * root and emit it as a separate asset. amoCRM loads /widgets/<code>/style.css.
 *
 * Also intercepts `.scss` imports in JS/TS so Rollup does not try to parse
 * stylesheets as JavaScript (the CSS is emitted separately by this plugin).
 */
function scssPlugin() {
  return {
    name: 'amo-scss',
    buildStart() {
      this.emitFile({
        type: 'asset',
        fileName: 'style.css',
        source: '',
      });
    },
    resolveId(id) {
      if (id.endsWith('.scss')) return id;
    },
    load(id) {
      if (id.endsWith('.scss')) return 'export default "";';
    },
    async generateBundle(options, bundle) {
      const cssAsset = Object.values(bundle).find(
        (f) => f.type === 'asset' && f.fileName === 'style.css'
      );
      if (!cssAsset) return;

      let scss = '';
      try {
        scss = fs.readFileSync(GLOBAL_STYLE, 'utf8');
      } catch {
        // No global stylesheet — leave empty style.css.
      }

      let result;
      try {
        result = sass.compileString(scss, {
          loadPaths: [path.join(SRC, 'shared', 'styles'), SRC],
          sourceMap: !isProd,
          silenceDeprecations: ['import'],
        });
      } catch (err) {
        this.error(`SCSS compile error: ${err.message}`);
      }

      cssAsset.source = result.css;
      if (result.sourceMap && !isProd) {
        cssAsset.sourceMap =
          typeof result.sourceMap === 'string'
            ? JSON.parse(result.sourceMap)
            : result.sourceMap;
      }
    },
  };
}

/**
 * Minimal rollup plugin: copy static assets (public/, manifest.json) into the
 * output root so they end up in the widget archive.
 */
function copyAssetsPlugin() {
  return {
    name: 'amo-copy-assets',
    writeBundle() {
      fs.mkdirSync(OUT_DIR, { recursive: true });

      // Copy public/ contents (images, templates source) into widget root.
      if (fs.existsSync(PUBLIC)) {
        copyDir(PUBLIC, OUT_DIR);
      }

      // Copy manifest into widget root (it lives at archive root too).
      if (fs.existsSync(MANIFEST_SRC)) {
        fs.copyFileSync(MANIFEST_SRC, path.join(OUT_DIR, 'manifest.json'));
      }
    },
  };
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

export default defineConfig({
  input: ENTRY,
  output: {
    dir: OUT_DIR,
    format: 'amd', // Native AMD output: define([...], factory). RequireJS-compatible.
    entryFileNames: 'script.js',
    chunkFileNames: 'script.js', // no code splitting — single module
    assetFileNames: 'style.css',
    sourcemap: !isProd,
    esModule: false,
    // Single bundle — no code splitting, no chunk hashes.
    entryFileNames: 'script.js',
    chunkFileNames: 'script.js',
  },
  plugins: rollupPlugins.concat(scssPlugin(), copyAssetsPlugin()),
  onwarn(warning, warn) {
    warn(warning);
  },
});

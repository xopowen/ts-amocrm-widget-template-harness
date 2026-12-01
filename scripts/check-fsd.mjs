/**
 * Проверка архитектурных ограничений FSD (план §3.1, §3.3).
 *
 * Проверяет:
 *   - Направление зависимостей: app → pages → features → entities → shared
 *   - Срезы одного слоя не импортируют друг друга напрямую
 *   - Для внешнего использования среза применяется публичный API (index.ts)
 *
 * Использует статический анализ импортов (regex по .ts файлам в src/).
 */

import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(process.cwd());
const SRC = path.join(PROJECT_ROOT, 'src');

// Порядок слоев: индекс меньше = выше в иерархии (может импортировать из большего индекса)
const LAYERS = ['app', 'pages', 'features', 'entities', 'shared'];
const layerIndex = {};
LAYERS.forEach((layer, i) => {
  layerIndex[layer] = i;
});

const errors = [];
const warnings = [];

// Регулярное выражение для импортов из src/: from '../../src/shared/amo/page'
const importRegex = /from\s+['"](?:\.\.\/)*src\/([^'"]+)['"]/g;

function walk(dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walk(full));
    } else if (entry.isFile() && full.endsWith('.ts')) {
      results.push(full);
    }
  }
  return results;
}

const files = walk(SRC);

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const relativePath = path.relative(SRC, file);
  const parts = relativePath.split(path.sep);
  const fileLayer = parts[0];

  if (!LAYERS.includes(fileLayer)) continue;

  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const importPath = match[1]; // shared/amo/page
    const importParts = importPath.split('/');
    const importLayer = importParts[0];

    if (!LAYERS.includes(importLayer)) continue;

    // Правило: файл в слое L1 может импортировать только из слоя L2,
    // где index(L2) >= index(L1) (направление app → shared)
    const fileIdx = layerIndex[fileLayer];
    const importIdx = layerIndex[importLayer];

    if (importIdx < fileIdx) {
      errors.push(
        `${relativePath} imports from ${importPath}: layer '${fileLayer}' should not import from '${importLayer}' (direction: app → pages → features → entities → shared)`,
      );
    }

    // Правило: срезы одного слоя не должны импортировать друг друга напрямую
    if (fileLayer === importLayer && fileLayer !== 'shared') {
      const importFile = path.join(SRC, ...importParts);
      const indexFile = path.join(importFile, 'index.ts');
      if (!fs.existsSync(indexFile)) {
        warnings.push(
          `${relativePath} imports from ${importPath}: same-layer imports should go through public API (index.ts)`,
        );
      }
    }
  }
}

if (errors.length > 0) {
  console.error('FSD architecture violations:');
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

if (warnings.length > 0) {
  console.warn('FSD architecture warnings:');
  for (const warn of warnings) {
    console.warn(`  ! ${warn}`);
  }
}

console.log('✓ FSD architecture check passed');

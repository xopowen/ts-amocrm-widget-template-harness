/**
 * Проверка ключей локализации i18n (план §18, Этап 8).
 *
 * Проверяет:
 *   - public/i18n/ru.json и public/i18n/en.json — валидный JSON
 *   - Набор ключей в en.json совпадает с ru.json (плоское сравнение вершин первого уровня и вложенных объектов)
 */

import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(process.cwd());
const RU_PATH = path.join(PROJECT_ROOT, 'public', 'i18n', 'ru.json');
const EN_PATH = path.join(PROJECT_ROOT, 'public', 'i18n', 'en.json');

const errors = [];

function loadJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    throw new Error(`Cannot read/parse ${filePath}: ${err.message}`);
  }
}

function flatKeys(obj, prefix = '') {
  const keys = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    keys.push(fullKey);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...flatKeys(value, fullKey));
    }
  }
  return keys;
}

try {
  const ru = loadJson(RU_PATH);
  const en = loadJson(EN_PATH);

  const ruKeys = flatKeys(ru);
  const enKeys = flatKeys(en);

  const missingInEn = ruKeys.filter((k) => !enKeys.includes(k));
  const extraInEn = enKeys.filter((k) => !ruKeys.includes(k));

  if (missingInEn.length > 0) {
    errors.push(`Keys missing in en.json: ${missingInEn.join(', ')}`);
  }
  if (extraInEn.length > 0) {
    errors.push(`Extra keys in en.json: ${extraInEn.join(', ')}`);
  }

  if (errors.length > 0) {
    console.error('i18n validation errors:');
    for (const err of errors) {
      console.error(`  ✗ ${err}`);
    }
    process.exit(1);
  }

  console.log('✓ i18n validation passed');
} catch (err) {
  console.error(`✗ i18n validation error: ${err.message}`);
  process.exit(1);
}

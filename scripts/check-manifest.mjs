/**
 * Проверка manifest/manifest.json (план §18, Этап 8).
 *
 * Проверяет:
 *   - Валидный JSON
 *   - Обязательные поля: widget.name, widget.version, locations
 *   - Каждая location имеет допустимый суффикс (-0/-1 или без для everywhere/хук-областей)
 *   - init_once — булево значение (если указано)
 */

import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(process.cwd());
const MANIFEST_PATH = path.join(PROJECT_ROOT, 'manifest', 'manifest.json');

const errors = [];

// Допустимые области (из официальной документации amoCRM)
const VALID_AREAS = new Set([
  'lcard', 'ccard', 'cucard', 'comcard',
  'llist', 'clist', 'culist', 'tlist',
  'tline', 'tcalendar',
  'settings', 'advanced_settings',
  'card_sdk', 'catalogs', 'digital_pipeline',
  'lead_sources', 'whatsapp_modal', 'everywhere',
  'sms', 'mobile_card', 'amoforms', 'salesbot_designer',
]);

// Области, которые не принимают суффикс правой колонки
const NO_SUFFIX_AREAS = new Set(['everywhere', 'salesbot_designer']);

function isValidLocation(loc) {
  const suffixMatch = loc.match(/^(.+)-([01])$/);
  if (suffixMatch) {
    const area = suffixMatch[1];
    return VALID_AREAS.has(area) && !NO_SUFFIX_AREAS.has(area);
  }
  return VALID_AREAS.has(loc);
}

try {
  const content = fs.readFileSync(MANIFEST_PATH, 'utf8');
  const manifest = JSON.parse(content);

  // Обязательные поля
  if (!manifest.widget || typeof manifest.widget.name !== 'string') {
    errors.push('manifest.widget.name is required');
  }
  if (!manifest.widget || typeof manifest.widget.version !== 'string') {
    errors.push('manifest.widget.version is required');
  }
  if (!Array.isArray(manifest.locations) || manifest.locations.length === 0) {
    errors.push('manifest.locations is required and must be non-empty');
  } else {
    for (const loc of manifest.locations) {
      if (!isValidLocation(loc)) {
        errors.push(`Invalid location '${loc}': must be a valid area with optional -0/-1 suffix`);
      }
    }
  }

  // init_once должен быть булевым (если указан)
  if (manifest.widget && manifest.widget.init_once !== undefined && typeof manifest.widget.init_once !== 'boolean') {
    errors.push('manifest.widget.init_once must be a boolean');
  }

  if (errors.length > 0) {
    console.error('Manifest validation errors:');
    for (const err of errors) {
      console.error(`  ✗ ${err}`);
    }
    process.exit(1);
  }

  console.log('✓ Manifest validation passed');
} catch (err) {
  console.error(`✗ Manifest read/parse error: ${err.message}`);
  process.exit(1);
}

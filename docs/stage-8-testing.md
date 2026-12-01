# Этап 8. Тестирование — завершён

**Статус:** завершён  
**Ветка:** главная  
**Дата:** 2026-12-01

## Что было сделано

| Пункт плана | Реализация | Статус |
|-------------|------------|--------|
| Unit-тесты | vitest + jsdom, 9 тестовых файлов, 57 тестов | ✅ |
| Integration-тесты | `callbacks.integration.test.ts` — проверка всего жизненного цикла виджета | ✅ |
| Архитектурные проверки | `scripts/check-fsd.mjs` — направление зависимостей, публичный API | ✅ |
| Проверка сборки | `npm run build` → EXIT 0 | ✅ |
| Проверка архива | `widget/script.js`, `widget/style.css`, `widget/manifest.json`, `widget/i18n/` | ✅ |
| Проверка RequireJS-стенда | `scripts/verify-inline.cjs` — AMD загрузка, колбэки, init_once | ✅ |
| Проверка ключей i18n | `scripts/check-i18n.mjs` — ru.json vs en.json ключи синхронизированы | ✅ |
| Проверка manifest | `scripts/check-manifest.mjs` — валидный JSON, обязательные поля, суффиксы locations | ✅ |

## Тестовая инфраструктура

| Файл | Роль |
|------|------|
| `vitest.config.mjs` | Конфигурация vitest (jsdom, globals, setup) |
| `tests/setup.ts` | Моки `self`, `AMOCRM`, `APP`, `process` для Node.js |
| `tests/shared/logger.test.ts` | Logger (production-фильтр, все уровни) |
| `tests/shared/i18n.test.ts` | `t(section, key)`, `diffLocaleKeys` |
| `tests/shared/amo/types/areas.test.ts` | `normalizeArea`, `isValidLocation` |
| `tests/shared/amo/page/base-page.test.ts` | `BasePage` mount/unmount, dispose, on, AbortSignal |
| `tests/app/amo/lifecycle.test.ts` | `WidgetLifecycle` render/init/bind_actions/destroy, init_once |
| `tests/app/amo/registry.test.ts` | `PageRegistry` register/select/invoke |
| `tests/app/amo/callbacks.integration.test.ts` | Интеграция: все колбэки, registerPage, setInitOnce |
| `tests/features/send-record.test.ts` | Feature отправки данных |
| `tests/features/salesbot-step.test.ts` | Feature Salesbot |

## Скрипты проверки

| Файл | Роль | npm script |
|------|------|------------|
| `scripts/check-fsd.mjs` | FSD архитектурные ограничения | `npm run check:fsd` |
| `scripts/check-manifest.mjs` | Валидация manifest.json | `npm run check:manifest` |
| `scripts/check-i18n.mjs` | Синхронизация ключей ru/en | `npm run check:i18n` |
| `scripts/verify-inline.cjs` | AMD загрузка виджета | `node scripts/verify-inline.cjs` |

## Результаты проверок

```
npm run test        → 57 passed, EXIT 0
npm run check:fsd   → passed, EXIT 0
npm run check:manifest → passed, EXIT 0
npm run check:i18n  → passed, EXIT 0
npm run build       → EXIT 0 (Rollup AMD)
npx tsc --noEmit    → EXIT 0
verify-inline.cjs   → ALL CHECKS PASSED, EXIT 0
```

## Следующий этап

Этап 9 — документация (README, инструкции установки, запуска dev, сборки).

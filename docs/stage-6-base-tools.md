# Этап 6. Реализация базовых инструментов — завершён

**Статус:** завершён  
**Ветка:** главная  
**Дата:** 2026-12-01

## Что было сделано

| Пункт плана | Реализация | Файл | Статус |
|-------------|------------|------|--------|
| Twig: копирование в `templates/` | `public/templates/` копируется в `widget/` при сборке | `scripts/build.mjs`, `rollup.config.mjs` | ✅ |
| Обёртка рантайм-рендера в `WidgetAdapter` | `renderTemplate`, `renderString` | `src/app/amo/adapter.ts` | ✅ |
| SCSS: `style.css` в корне | `scssPlugin` компилирует `src/app/styles/main.scss` → `widget/style.css` | `rollup.config.mjs` | ✅ |
| i18n: тонкая обёртка над `self.i18n` | `t(section, key)` | `src/shared/i18n/index.ts` | ✅ |
| Логгер | `Logger` с production-фильтром | `src/shared/logger/index.ts` | ✅ |
| API | `crmPost(url, data)` — обёртка над `self.crm_post` | `src/app/amo/adapter.ts`, `src/shared/amo/page/types.ts` | ✅ |
| Конфигурация и пути `/widgets/<widget_code>/` | `WIDGET_CODE`, `RESOURCE_PATH`, `STYLE_URL` | `src/shared/config/index.ts` | ✅ |
| `locale: ["ru", "en"]` в manifest | `public/i18n/ru.json` + `public/i18n/en.json` | `public/i18n/` | ✅ |

## Новые/изменённые файлы

| Файл | Изменение |
|------|-----------|
| `public/i18n/en.json` | Создан — переводы на английский (manifest требует `locale: ["ru", "en"]`) |
| `src/shared/amo/page/types.ts` | `WidgetAdapter.api.crmPost(url, data)` добавлен в интерфейс |
| `src/app/amo/adapter.ts` | `api.crmPost` реализован через `self.crm_post` |

## Проверки

- `npm run build` → **EXIT 0** (Rollup AMD, без предупреждений)
- `npx tsc --noEmit` → **EXIT 0**
- `public/i18n/en.json` копируется в `widget/i18n/en.json` при сборке (через `copyDir` в `scripts/build.mjs`)

## Соответствие плану (§18, Этап 6)

Все пункты Этапа 6 выполнены. Инфраструктура проекта полноценна: можно переходить к Этапу 7 (демонстрационные страницы и features).

## Следующий этап

Этап 7 — создание демо-страниц в `pages/`, регистрация через `registerPage`, одна feature (`send-record`), пример Salesbot (`onSalesbotDesignerSave`).

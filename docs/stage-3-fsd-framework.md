# Этап 3. Архитектурный каркас FSD — завершён

**Статус:** завершён  
**Ветка:** главная  
**Дата:** 2026-12-01

## Цель этапа

Создать инфраструктуру на основе ограниченного Feature-Sliced Design (FSD): контракт страницы, адаптер amoCRM, жизненный цикл, реестр областей, колбэки виджета, логгер, i18n, конфиг. Точка входа экспортирует объект виджета с колбэками amoCRM.

## Созданные файлы

| Файл | Роль |
|------|------|
| `src/shared/amo/types/areas.ts` | Типы `Area`, `Location`, `System` (план §4.1) |
| `src/shared/amo/types/global.d.ts` | Декларации `AMOCRM`, `APP`, `process`, namespace `AmoCRM` |
| `src/shared/amo/amo-self.ts` | Типизированный доступ к глобальному `self` через приведение |
| `src/shared/amo/page/types.ts` | Контракт страницы: `WidgetAdapter`, `PageContext`, `SelectablePage`, `SavablePage` (план §6.1) |
| `src/shared/amo/page/base-page.ts` | `BasePage` — `mount`/`unmount`, `dispose`, `on` |
| `src/shared/amo/page/index.ts` | Публичный API среза `shared/amo/page` |
| `src/shared/logger/index.ts` | `Logger` (production-фильтр отладочного вывода) |
| `src/shared/i18n/index.ts` | `t(section, key)` — обёртка над `self.i18n` (план §11) |
| `src/shared/config/index.ts` | Константы окружения (`WIDGET_CODE`, `RESOURCE_PATH`, `STYLE_URL`) |
| `src/app/amo/adapter.ts` | `AmoWidgetAdapter` — реализация `WidgetAdapter` поверх `self` |
| `src/app/amo/lifecycle.ts` | `WidgetLifecycle` — `render`/`init`/`bind_actions`/`destroy` |
| `src/app/amo/registry.ts` | `PageRegistry` — регистрация областей и выбор фабрики страницы |
| `src/app/amo/callbacks.ts` | Глобальный объект виджета: колбэки жизненного цикла (только `app`, план §6) |
| `src/app/entrypoints/script.ts` | Точка входа: default-экспорт объекта виджета с колбэками |

## Изменённые файлы

| Файл | Изменение |
|------|-----------|
| `dev/requirejs-stand/index.html` | Переработан под объект виджета с колбэками: проверка `render`/`init`/`bind_actions`/`destroy`, вывод типов колбэков |

## Архитектурные решения (FSD)

- `shared/amo/page` — контракт страницы, не зависит от `app` и `pages`
- `app/amo` — интеграция с amoCRM: lifecycle, registry, callbacks, adapter
- amoCRM callbacks только в `app` (план §6)
- Зависимости: `app → pages → features → shared`; слои `pages`/`features` не созданы заранее — нет реальной необходимости (план §3.1)
- `shared` содержит общую техническую инфраструктуру: контракт страницы (`shared/amo/page`), обёртку i18n, логгер

## Результаты проверок

- `npm run build` → **EXIT 0** (Rollup AMD, без предупреждений)
- `npx tsc --noEmit` → **EXIT 0**
- `widget/script.js` — чистый AMD `define(...)` с default-экспортом объекта виджета

## Соответствие плану

- ✅ §3.1 — обязательные слои `app`, `pages`, `features`, `shared` без `processes`/`widgets`
- ✅ §3.3 — направление зависимостей `app → pages → features → entities → shared`
- ✅ §6 — amoCRM callbacks только в `app`
- ✅ §6.1 — контракт страницы (`BasePage` + capability-интерфейсы) в `shared/amo/page`
- ✅ §11 — локализация через `self.i18n`, собственный каталог не создаётся
- §8.1 — AMD output сохранён (см. Этап 2)

## Следующий этап

Этап 4 — реализация демо-страницы в `pages/`, регистрация через `registerPage`, валидация manifest, тесты.

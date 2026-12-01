# Этап 7. Демонстрационные страницы и features — завершён

**Статус:** завершён  
**Ветка:** главная  
**Дата:** 2026-12-01

## Что было сделано

| Пункт плана | Реализация | Файл | Статус |
|-------------|------------|------|--------|
| Страница карточки (`pages/cards/lead-card`) | `LeadCardPage extends BasePage` | `src/pages/cards/lead-card-page.ts` | ✅ |
| Страница списка (`pages/lists/leads-list`) с `onSelected` | `LeadsListPage extends BasePage implements SelectablePage` | `src/pages/lists/leads-list-page.ts` | ✅ |
| Страница настроек (`pages/settings`) с `onSave` | `SettingsPage extends BasePage implements SavablePage` | `src/pages/settings/settings-page.ts` | ✅ |
| Feature `send-record` (более одной страницы) | `sendRecord(params, api)` — используется в настройках и списке | `src/features/send-record/api.ts` | ✅ |
| Пример Salesbot: `onSalesbotDesignerSave` → `features/salesbot-step` | `handleSalesbotDesignerSave` + вызов из `callbacks.ts` | `src/features/salesbot-step/index.ts` | ✅ |
| Блок `salesbot_designer` в manifest | Добавлено в `locations` | `manifest/manifest.json` | ✅ |
| Регистрация страниц через `registerPage` | `settings`, `llist`, `lcard` | `src/app/entrypoints/script.ts` | ✅ |

## Новые файлы

| Файл | Роль |
|------|------|
| `src/pages/cards/lead-card-page.ts` | Страница карточки сделки (BasePage, без capability-интерфейсов) |
| `src/pages/lists/leads-list-page.ts` | Страница списка сделок (SelectablePage, onSelected → send-record) |
| `src/pages/settings/settings-page.ts` | Страница настроек (SavablePage, onSave → send-record) |
| `src/features/send-record/api.ts` | Feature отправки данных через `widget.api.crmPost` |
| `src/features/send-record/index.ts` | Публичный API feature `send-record` |
| `src/features/salesbot-step/index.ts` | Feature обработки `onSalesbotDesignerSave` |

## Изменённые файлы

| Файл | Изменение |
|------|-----------|
| `src/app/entrypoints/script.ts` | Импорт страниц, регистрация через `registerPage('settings' / 'llist' / 'lcard')` |
| `src/app/amo/callbacks.ts` | `onSalesbotDesignerSave` делегирует в `features/salesbot-step` |
| `manifest/manifest.json` | Добавлена `"salesbot_designer"` в `locations` |

## Архитектурное соответствие (FSD)

- Направление зависимостей: `pages → features → shared` ✅
- Страницы не импортируют друг друга ✅
- Features не зависят от страниц ✅
- amoCRM callbacks только в `app` ✅
- Публичные API через `index.ts` бочек (`features/send-record/index.ts`, `features/salesbot-step/index.ts`) ✅

## Проверки

- `npm run build` → **EXIT 0** (Rollup AMD, без предупреждений)
- `npx tsc --noEmit` → **EXIT 0**
- `manifest/manifest.json` — валидный JSON, locations с суффиксами `-0`/`-1`, `salesbot_designer` без суффикса (как требует документация)

## Следующий этап

Этап 8 — тестирование (unit, integration, архитектурные проверки, проверка сборки, архива, RequireJS-стенда, ключей i18n, manifest).

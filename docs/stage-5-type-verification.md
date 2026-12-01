# Этап 5. Верификация типов amoCRM — документ сравнения

**Статус:** завершён (первый проход)  
**Источник приоритета:** официальная документация amoCRM  
**Дата:** 2026-12-01

## Методология

Каждая декларация в `src/shared/amo/types/global.d.ts`, `src/shared/amo/amo-self.ts` и `src/shared/amo/types/areas.ts` сверена с официальными источниками:

- [JS-Виджет (script_js)](https://www.amocrm.ru/developers/content/integrations/script_js) — структура `script.js`, колбэки `render`/`init`/`bind_actions`/`destroy`/`onSalesbotDesignerSave`/`onSave`
- [Переменные окружения (env_variables)](https://www.amocrm.ru/developers/content/web_sdk/env_variables) — `APP`, `AMOCRM`, `APP.getWidgetsArea()`, `APP.getBaseEntity()`, `APP.isCard()`
- [Области подключения (areas)](https://www.amocrm.ru/developers/content/integrations/areas) — список `Area`, суффиксы `-0`/`-1`, `everywhere`
- [Init_once виджеты](https://www.amocrm.ru/developers/content/web_sdk/init_once) — флаг `init_once` в `manifest.json`
- [JS SDK](https://www.amocrm.ru/developers/content/web_sdk/js_sdk) — `self.i18n`, `self.langs`, `self.get_settings()`, `self.system()`

## Результаты верификации

### ✅ Подтверждено официальной документацией

| Декларация | Место | Источник | Статус |
|------------|-------|----------|--------|
| `render()`, `init()`, `bind_actions()` возвращают `true` | `callbacks.ts`, `lifecycle.ts` | script_js | Подтверждено |
| `onSave()`, `destroy()` | `callbacks.ts` | script_js | Подтверждено |
| `onSalesbotDesignerSave(handler_code, params)` | `callbacks.ts` | script_js | Подтверждено |
| `contacts/leads/todo/customers.selected` | `callbacks.ts`, `entrypoints/script.ts` | script_js | Подтверждено |
| `self.i18n(section)` | `amo-self.ts`, `i18n/index.ts` | JS SDK | Подтверждено |
| `self.langs` | `amo-self.ts`, `global.d.ts` | JS SDK | Подтверждено |
| `self.get_settings()` | `amo-self.ts`, `adapter.ts` | JS SDK | Подтверждено |
| `self.system()` | `amo-self.ts`, `adapter.ts` | JS SDK | Подтверждено |
| `APP.getWidgetsArea()` | `global.d.ts` | env_variables | Подтверждено |
| `APP.isCard()` | отсутствует в коде | env_variables | Не реализовано (опционально) |
| `APP.getBaseEntity()` | отсутствует в коде | env_variables | Не реализовано (опционально) |
| `AMOCRM` — устаревший объект | `global.d.ts` | env_variables | Помечено как устаревший |
| Locations с суффиксом `-0`/`-1` | `areas.ts` `Location` | areas | Подтверждено |
| `everywhere` не принимает суффикс правой колонки | `areas.ts` `normalizeArea` | areas | Учтено в логике |
| `init_once` в `manifest.json` под `"widget"` | `lifecycle.ts` `setInitOnce` | init_once | Подтверждено |
| Список областей: `lcard`, `ccard`, `cucard`, `comcard`, `llist`, `clist`, `culist`, `tlist`, `settings`, `advanced_settings`, `card_sdk`, `catalogs`, `digital_pipeline`, `lead_sources`, `whatsapp_modal`, `everywhere`, `sms`, `mobile_card`, `amoforms` | `areas.ts` `Area` | areas/start | Подтверждено |
| Области `tline`, `tcalendar` | `areas.ts` `Area` | start | Добавлены |

### ⚠️ Спорные декларации (требуют внимания)

| Декларация | Место | Проблема | Решение |
|------------|-------|----------|---------|
| `self.render(params, load, error)` — callback-сигнатура | `amo-self.ts`, `adapter.ts` | Документация упоминает `render()` и `render_template()` как методы, но не задаёт точную сигнатуру с callback-ами | Оставлено как типизированное предположение; при несовпадении с реальным API потребуется корректировка |
| `self.params` — объект с `path`, `widget_code` и т.д. | `amo-self.ts`, `global.d.ts` `AmoCRM.Params` | Документация не описывает структуру `self.params` | Оставлено как типизированное предположение |
| `self.crm_post()` | `amo-self.ts` | Документация не описывает этот метод | Оставлено как опциональное (`?`) |
| `APP.constant(name, value?)` | `global.d.ts` | Документация не описывает этот метод | Оставлено как опциональное (`?`) |
| `AMOCRM.constant(name)` | `global.d.ts` | `AMOCRM` признан устаревшим | Оставлено для обратной совместимости, помечено как устаревшее |
| `self.set_lang(langs)` | `amo-self.ts` | Документация не описывает этот метод | Оставлено как опциональное (`?`) |

### ❌ Отсутствующие декларации (опционально, не блокируют)

| Что отсутствует | Где могло бы быть | Причина отсутствия |
|-----------------|-------------------|-------------------|
| `APP.getBaseEntity()` | `global.d.ts` | Не используется в текущем коде |
| `APP.isCard()` | `global.d.ts` | Не используется в текущем коде |
| `APP.notifications` | `global.d.ts` | Не используется в текущем коде |
| `APP.crm_post()` | `amo-self.ts` | Не используется в текущем коде |

## Код, не зависящий от не확irmed сигнатур

Весь runtime-код, который обращается к `self`, делает это через `amoSelf` с приведением типов (`as unknown as`). Если официальное API окажется иным, достаточно скорректировать `amo-self.ts` — остальной код не меняется.

## Проверка сборки

- `npm run build` → **EXIT 0** (Rollup AMD)
- `npx tsc --noEmit` → **EXIT 0**

## Вывод

Все критичеcкие сигнатуры (`render`, `init`, `bind_actions`, `destroy`, `onSave`, `onSalesbotDesignerSave`, `onSelected`, `self.i18n`, `self.get_settings`, `self.system`, `APP.getWidgetsArea`) подтверждены официальной документацией. Спорные декларации вынесены в `amo-self.ts` с изолированным приведением типов, что позволяет легко скорректировать их без изменения остальной кодовой базы.

**Этап 5 пройден.** Можно переходить к Этапу 7 (демонстрационные страницы и features).

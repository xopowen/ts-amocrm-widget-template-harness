# Этап 4. Реализация amoCRM adapter — завершён (допил каркаса)

**Статус:** завершён  
**Ветка:** главная  
**Дата:** 2026-12-01

## Что было сделано

Этап 4 плана (§18) фактически был выполнен ещё на Этапе 3: создан объект виджета, все колбэки, `BasePage`, `PageContext`, capability-интерфейсы, `WidgetLifecycle`, `PageRegistry`, адаптер amoCRM, логгер. На этом шаге доведены до конца два оставшихся пункта плана:

1. **`init_once`** — `WidgetLifecycle` теперь поддерживает режим `init_once`: при `true` повторный `render` после первого монтирования игнорируется (страница не пересоздаётся). Метод `setInitOnce(value)` добавлен в `WidgetLifecycle` и экспортирован через `callbacks.setInitOnce` в объект виджета.
2. **Нормализация областей** — в `shared/amo/types/areas.ts` добавлены функции:
   - `normalizeArea(value)` — отрезает суффикс `-0`/`-1`, возвращает `Area | null`;
   - `isValidLocation(value)` — проверяет, что строка — допустимая локация (с суффиксом или без);
   - `render` в `callbacks.ts` теперь нормализует `area` и валидирует `location` перед вызовом `lifecycle.render`, с предупреждениями в лог при неверных значениях.

## Созданные/изменённые файлы

| Файл | Изменение |
|------|-----------|
| `src/shared/amo/types/areas.ts` | Добавлены `normalizeArea`, `isValidLocation`, `isKnownArea` |
| `src/app/amo/lifecycle.ts` | Добавлен `init_once` (`setInitOnce`, флаг `initialized`) в `WidgetLifecycle.render` |
| `src/app/amo/callbacks.ts` | `render` нормализует область и валидирует локацию; добавлен экспорт `setInitOnce` |
| `src/app/entrypoints/script.ts` | `setInitOnce` добавлен в экспортируемый объект виджета |
| `docs/stage-4-amo-adapter.md` | Этот документ (фиксация результата) |

## Проверки

- `npm run build` → **EXIT 0** (Rollup AMD, без предупреждений)
- `npx tsc --noEmit` → **EXIT 0**
- `widget/script.js` — чистый AMD `define(...)` с default-экспортом объекта виджета

## Соответствие плану (§18, Этап 4)

| Пункт плана | Статус |
|-------------|--------|
| Создать объект виджета | ✅ |
| Реализовать callbacks | ✅ |
| Lifecycle с `init_once` и синхронным `true` | ✅ (добавлено на этом шаге) |
| `BasePage`, `PageContext`, capability-интерфейсы | ✅ (Этап 3) |
| Locations и нормализация областей | ✅ (добавлено на этом шаге) |
| Registry: фабрики, mount/unmount, capability-вызовы | ✅ (Этап 3) |
| Выбор активной страницы | ✅ (Этап 3) |
| Очистка ресурсов через `AbortSignal` | ✅ (Этап 3) |
| Логгер ошибок | ✅ (Этап 3) |

## Следующий этап

Этап 5 — верификация типов: сверить сигнатуры `amo-self.ts`, `global.d.ts`, `adapter.ts` с официальной документацией amoCRM (приоритет официальной документации). ЭТАП 5 — блокирующий для спорных деклараций.

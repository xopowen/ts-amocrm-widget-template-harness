# amoCRM JS Widget Template

Шаблон современного JS-виджета для amoCRM, собранного с Rollup в нативном AMD-формате без внешних JavaScript-зависимостей. Архитектура построена на ограниченном Feature-Sliced Design (FSD) v2.1.

## Быстрый старт

```bash
# Установка зависимостей
npm install

# Сборка виджета (dev и production одинаковы)
npm run build

# Запуск тестов
npm run test

# Предварительный просмотр (требуется http-server)
npm run preview
```

Собранный виджет попадает в папку `widget/` — её можно загружать в amoCRM как архив виджета.

## Установка зависимостей

Проект использует npm (package-lock.json). pnpm не требуется.

```bash
npm install
```

Установленные dev-зависимости:
- `rollup` + `@rollup/plugin-{commonjs,node-resolve,terser}` — сборка в AMD
- `rollup-plugin-esbuild` — транспиляция TypeScript
- `esbuild`, `terser`, `sass` — трансформация и минификация
- `twig` — шаблоны (используются в `public/templates/`)
- `typescript` — проверка типов (`tsc --noEmit`)
- `vitest`, `jsdom` — тестирование
- `requirejs` — RequireJS-стенд для разработки

## Запуск dev

```bash
npm run dev      # то же самое, что npm run build
npm run build    # сборка в widget/
```

Сборка выполняет:
1. Транспиляцию `src/app/entrypoints/script.ts` → `widget/script.js` (AMD, single module)
2. Компиляцию SCSS → `widget/style.css`
3. Копирование `manifest/manifest.json` → `widget/manifest.json`
4. Копирование `public/` → `widget/` (шаблоны, локали, изображения)

После сборки можно открыть `dev/requirejs-stand/index.html` напрямую в браузере для проверки загрузки виджета через RequireJS.

## Сборка

```bash
npm run build
```

Для production-сборки (с минификацией):

```bash
NODE_ENV=production npm run build
```

Выход: папка `widget/` готова к упаковке в архив и загрузке в amoCRM.

## Тестирование

```bash
npm run test          # один прогон всех тестов (vitest run)
npm run test:watch    # режим наблюдения
```

Тесты находятся в `tests/` и покрывают:
- `shared/logger` — уровни логирования и production-фильтр
- `shared/i18n` — `t(section, key)`, `diffLocaleKeys`
- `shared/amo/types/areas` — `normalizeArea`, `isValidLocation`
- `shared/amo/page/base-page` — `BasePage` (mount/unmount, dispose, on, AbortSignal)
- `app/amo/lifecycle` — `WidgetLifecycle` (render/init/bind_actions/destroy, init_once)
- `app/amo/registry` — `PageRegistry` (register/select/invoke)
- `app/amo/callbacks` — интеграция жизненного цикла виджета
- `features/send-record` — отправка данных через API
- `features/salesbot-step` — обработка `onSalesbotDesignerSave`

## Проверки архитектуры и манифеста

```bash
npm run check:fsd    # направление зависимостей FSD (app → pages → features → shared)
npm run check:manifest  # валидность manifest.json и суффиксы locations
npm run check:i18n   # синхронизация ключей ru.json и en.json
```

## Проверка AMD-загрузки

```bash
node scripts/verify-inline.cjs
```

Проверяет, что `widget/script.js` — корректный AMD-модуль `define([...])` с нулевыми внешними зависимостями, и все колбэки виджета (`init`, `bind_actions`, `render`, `destroy`) возвращают `true` синхронно.

## Структура проекта

```
src/
├── app/
│   ├── amo/                  # интеграция с amoCRM (только здесь колбэки)
│   │   ├── adapter.ts        # WidgetAdapter над self/AMOCRM/APP
│   │   ├── lifecycle.ts      # WidgetLifecycle (render/init/bind_actions/destroy, init_once)
│   │   ├── registry.ts       # PageRegistry (регистрация областей и фабрик страниц)
│   │   └── callbacks.ts      # Глобальный объект виджета (render, init, ...)
│   ├── entrypoints/
│   │   └── script.ts         # Точка входа AMD: default-экспорт объекта виджета
│   └── styles/
│       └── main.scss         # Глобальные стили виджета
├── features/                 # Пользовательские сценарии (не зависят от страниц)
│   ├── send-record/          # Отправка данных через widget.api.crmPost
│   └── salesbot-step/        # Обработка onSalesbotDesignerSave
├── pages/                    # Страницы для контекстов amoCRM
│   ├── cards/lead-card/      # Страница карточки сделки
│   ├── lists/leads-list/     # Страница списка (SelectablePage)
│   └── settings/             # Страница настроек (SavablePage)
└── shared/                   # Общая инфраструктура
    ├── amo/
    │   ├── page/             # Контракт страницы (BasePage, WidgetAdapter, PageContext)
    │   ├── types/
    │   │   ├── areas.ts      # Области подключения (Area, Location)
    │   │   └── global.d.ts   # Декларации AMOCRM, APP, AmoCRM
    │   └── amo-self.ts       # Типизированный доступ к self
    ├── config/               # Константы окружения (WIDGET_CODE, RESOURCE_PATH, ...)
    ├── i18n/                 # Обёртка над self.i18n (t(section, key))
    └── logger/               # Logger с production-фильтром
```

## FSD архитектура

Слои (в порядке зависимости, сверху вниз):
```
app → pages → features → entities → shared
```

Правила:
- **Направление зависимостей**: более верхний слой может импортировать только более нижний. `shared` — самый нижний, не импортирует ничего из проекта.
- **Срезы одного слоя** не импортируют друг друга напрямую; для внешнего использования используется публичный API (`index.ts` бочка).
- **amoCRM колбэки** (`render`, `init`, `bind_actions`, `destroy`, `onSave`, `onSalesbotDesignerSave` и т.п.) находятся только в `app` (файл `src/app/amo/callbacks.ts`).
- **Страницы** (`pages`) описывают композицию интерфейса для контекстов amoCRM. Locations не являются URL-маршрутами.
- **Features** содержат пользовательские сценарии и не зависят от конкретных страниц.
- Слои `entities` и `processes` не используются (не требуются для данного шаблона).

Проверка архитектуры: `npm run check:fsd`.

## amoCRM интеграция

### Глобальные объекты

В runtime amoCRM доступны `self`, `AMOCRM` (устарел), `APP`. Виджет не полагается на jQuery.

- `self.params` — параметры виджета (путь, код, локаль)
- `self.i18n(section)` — переводы секции
- `self.get_settings()` — настройки виджета
- `self.system()` — системная информация (версия, язык)
- `self.render()` / `self.render_template()` — рендеринг Twig-шаблонов
- `self.crm_post(url, data)` — отправка данных на сервер
- `APP.getWidgetsArea()` — текущая область подключения

### Колбэки виджета

Объект виджета (default-экспорт `src/app/entrypoints/script.ts`) должен содержать:
- `render(area, location)` — возвращает `true` синхронно
- `init()` — возвращает `true` синхронно
- `bind_actions()` — возвращает `true` синхронно
- `destroy()` — возвращает `true` синхронно
- `onSave()` — сохранение настроек
- `onSalesbotDesignerSave(handler_code, params)` — сохранение шага Salesbot
- `contacts/leads/todo/customers.selected(selected)` — выбор записей
- `registerPage(area, factory)` — регистрация страницы для области
- `setInitOnce(value)` — режим однократной инициализации

### Области подключения (locations)

Указываются в `manifest/manifest.json` в поле `locations`. Каждая UI-локация имеет суффикс правой колонки `-0` или `-1` (например, `lcard-1`, `llist-0`). Области-хуки (например, `salesbot_designer`) указываются без суффикса.

## manifest.json

Файл `manifest/manifest.json` копируется в корень архива виджета (`widget/manifest.json`). Основные поля:

- `widget.name`, `widget.description`, `widget.short_description` — ключи локализации
- `widget.version` — версия виджета
- `widget.init_once` — `true`/`false`, однократная ли инициализация
- `widget.locale` — поддерживаемые локали (например, `["ru", "en"]`)
- `locations` — области подключения
- `tour` — настройки тура (опционально)

Проверка: `npm run check:manifest`.

## Локализация (i18n)

Переводы находятся в `public/i18n/`. Для каждой локали из `manifest.widget.locale` должен быть отдельный JSON-файл (например, `ru.json`, `en.json`). Ключи в обоих файлах должны совпадать (проверка: `npm run check:i18n`).

В коде используется обёртка `t(section, key)` из `src/shared/i18n`, которая delegates в `self.i18n(section)` amoCRM.

## Разработка новой страницы

1. Создайте класс страницы в `src/pages/<контекст>/<имя>-page.ts`, наследуя `BasePage` из `shared/amo/page`.
2. Переопределите `onMount()` / `onUnmount()`. Ресурсы очищайте через `this.dispose(() => ...)`.
3. Для возможности выбора записей реализуйте `SelectablePage` (`onSelected`). Для сохранения — `SavablePage` (`onSave`).
4. Зарегистрируйте страницу в `src/app/entrypoints/script.ts` через `registerPage('<area>', () => new <Page>())`.
5. Убедитесь, что область добавлена в `manifest/manifest.json` locations.

Пример:
```typescript
import { BasePage } from '../../shared/amo/page';

export class MyPage extends BasePage {
  protected onMount() {
    // инициализация страницы
  }
}
```

## Разработка новой feature

1. Создайте папку `src/features/<имя>/` с `index.ts` (публичный API) и реализацией.
2. Feature не должна зависеть от страниц — только от `shared` и других features.
3. Используйте `widget.api.crmPost` для отправки данных на сервер.

## Требования к publieку в маркетплейсе amoCRM

Перед загрузкой в amoCRM:
- Убедитесь, что нет отладочного вывода и тестовых данных в коде
- Заполните `support.link` и `support.email` в `manifest.json`
- Определите языки для публикации (`widget.locale`)
- Виджет должен быть готов к публикации (проверяется сотрудниками amoCRM)

Подробнее: [Требования к публичным виджетам](https://www.amocrm.ru/developers/content/integrations/requirements).

## Официальная документация amoCRM

- [JS-Виджет (script_js)](https://www.amocrm.ru/developers/content/integrations/script_js)
- [Переменные окружения (env_variables)](https://www.amocrm.ru/developers/content/web_sdk/env_variables)
- [Области подключения (areas)](https://www.amocrm.ru/developers/content/integrations/areas)
- [Init_once виджеты](https://www.amocrm.ru/developers/content/web_sdk/init_once)
- [JS SDK](https://www.amocrm.ru/developers/content/web_sdk/js_sdk)
- [Загрузка виджета](https://www.amocrm.ru/developers/content/integrations/upload)

## Лицензия

Частный шаблон для разработки виджетов amoCRM.

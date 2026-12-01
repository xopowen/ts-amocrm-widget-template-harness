# AGENTS.md

Это шаблон классического amoCRM JS Widget на TypeScript, собранный Rollup в нативном AMD-формате без внешних JavaScript-зависимостей. Сборка формирует папку `widget/` — готовый архив виджета для загрузки в amoCRM.

## Принципы

- Если задачу можно решить без изменений — объясни как.
- Не менять код, если без этого можно получить нужный результат.
- Сложные решения стараться упрощать.
- Если в задаче есть ошибка или упущение — указать на это и предложить решение.
- KISS и DRY: код должен быть кратким и понятным.

## Правила работы с файлами

- Если указана рабочая папка, читать и записывать файлы только внутри неё.
- Не создавать и не изменять файлы за пределами разрешённой директории.
- Если для работы необходим доступ за её пределами — сообщить об этом и запросить разрешение.
- любый изменения файла AGENTS.md требуют потверждения.

## Ограничения доступа

Папка `docs/` закрыта для чтения и записи агентам. 
Не открывайте, не изменяйте и не создавайте файлы внутри `docs/` без прямого разрешения пользователя.

## Архитектура проекта

Используется ограниченный Feature-Sliced Design (FSD).

### Основные правила FSD

- Слои: `app`, `pages`, `features`, `entities`, `shared`.
- Направление зависимостей: `app → pages → features → entities → shared`. Промежуточные слои можно пропускать.
- Срезы одного слоя не должны импортировать друг друга напрямую.
- Для внешнего использования среза применять его публичный API (`index.ts`).
- Не допускать циклических зависимостей и избыточных абстракций.
- Не создавать `features` и `entities`, если для этого нет реальной необходимости.

### Особенности amoCRM

- `app` отвечает за интеграцию с amoCRM, lifecycle и callbacks.
- `pages` описывают композицию интерфейса для контекстов amoCRM. `locations` не являются URL-маршрутами.
- `features` содержат пользовательские сценарии и не должны зависеть от конкретных страниц.
- Регистрацию и обработку callbacks централизовать в `app`.

## Запреты (без исключений)

- **Не разворачивать и не поднимать Docker** без явного разрешения на каждый случай: контейнеры, базы, схемы и тома. Существующие контейнеры — только чтение и только по запросу.
- **Не выполнять изменяющие операции с БД.** Миграции, DDL, DML, `DROP`, `TRUNCATE` — только подготовить в виде файла. Применяет пользователь самостоятельно.
- **Не искать обходные пути при отсутствии доступа.** Если недоступны база, сервис, учётные данные или файл — сообщить об этом и остановиться. Не обращаться к соседним базам, чужим контейнерам и обходным API.

## Команды проекта (валидационный конвейер)

- `npm run build` — сборка в `widget/` (готовый архив виджета).
- `npm run test` — все тесты (vitest + jsdom, 57 тестов).
- `npm run check:fsd` — проверка направления зависимостей FSD.
- `npm run check:manifest` — проверка `manifest/manifest.json` (JSON, поля, суффиксы locations).
- `npm run check:i18n` — синхронизация ключей `ru.json` / `en.json`.
- `npx tsc --noEmit` — проверка типов TypeScript.
- `node scripts/verify-inline.cjs` — проверка AMD-загрузки через RequireJS.

Перед завершением задачи запускайте: `npm run build && npx tsc --noEmit && npm run test`.

## Точка входа и сборка

- `src/app/entrypoints/script.ts` — AMD точка входа виджета. Собирается Rollup в `widget/script.js` как `define([...])` модуль без внешних зависимостей.
- `widget/` — результат сборки (готовый архив виджета). Не править вручную.

## Добавление новой страницы

1. Создайте класс в `src/pages/<контекст>/<имя>-page.ts`, наследуя `BasePage` из `shared/amo/page`.
2. Переопределите `onMount()` / `onUnmount()`. Ресурсы очищайте через `this.dispose(() => ...)`.
3. Зарегистрируйте страницу в `src/app/entrypoints/script.ts` через `registerPage('<area>', () => new <Page>())`.
4. Добавьте область в `manifest/manifest.json` locations (UI-локации с суффиксом `-0`/`-1`, хуки — без).
5. Запустите `npm run check:fsd` и `npm run check:manifest`.

## Добавление новой feature

1. Создайте папку `src/features/<имя>/` с `index.ts` (публичный API) и реализацией.
2. Feature не должна зависеть от конкретных страниц — только от `shared` и других `features`.
3. Используйте `widget.api.crmPost` для отправки данных на сервер.
4. Запустите `npm run check:fsd`.

## Типы amoCRM

- Декларации `self`, `AMOCRM`, `APP` находятся в `src/shared/amo/amo-self.ts` и `src/shared/amo/types/global.d.ts`.
- Не придумывайте новые сигнатуры amoCRM API. Проверяйте официальную документацию или обращайтесь к пользователю.

## Локализация (i18n)

- Переводы находятся в `public/i18n/ru.json` и `public/i18n/en.json`.
- Ключи в обоих файлах должны совпадать (проверяется `npm run check:i18n`).
- В коде используется обёртка `t(section, key)` из `shared/i18n`, которая delegates в `self.i18n(section)` amoCRM.

## Источники документации

При реализации использовать официальную документацию. Если информация расходится, приоритет отдавать актуальной официальной документации.

### amoCRM

- https://www.amocrm.ru/developers/content/integrations/script_js
- https://www.amocrm.ru/developers/content/integrations/structure
- https://www.amocrm.ru/developers/content/integrations/requirements
- https://www.amocrm.ru/developers/content/integrations/upload
- https://www.amocrm.ru/developers/content/web_sdk/mechanics
- https://www.amocrm.ru/developers/content/web_sdk/start

### Feature-Sliced Design

- https://feature-sliced.design/llms-small.txt
- https://feature-sliced.design/docs/get-started/overview
- https://feature-sliced.design/docs/reference/layers
- https://feature-sliced.design/docs/reference/slices-segments
- https://feature-sliced.design/docs/reference/public-api
- https://feature-sliced.design/docs/concepts/low-coupling

### Инструменты сборки и языков

- https://rollupjs.org/
- https://www.typescriptlang.org/docs/
- https://sass-lang.com/documentation/

## Правила использования источников

- Приоритет — официальная документация и фактическое поведение API.
- Не придумывать сигнатуры, типы и возможности библиотек.
- Если поведение не подтверждено документацией, сначала проверить его.
- FSD Skill использовать как справочный материал, не допуская противоречий с правилами архитектуры этого проекта.

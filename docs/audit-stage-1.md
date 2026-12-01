# Этап 1. Инвентаризация старого проекта

**Источник:** `https://github.com/xopowen/ts-shablon-amo-widget`
**Ветка:** `master`
**Коммит:** `444a2634033c0415253cba93cf8109576d5707a1`
**Метод:** read-only чтение через GitHub API/raw. Зависимости не устанавливались, сборка не запускалась.
**Дата:** 2026-11-30

---

## 1. Состав репозитория

| Путь | Роль | Состояние |
|---|---|---|
| `package.json` | зависимости и скрипты gulp | рабочий каркас, без lock-файла |
| `tsconfig.json` | `strict: true`, `module: esnext`, `noEmit: true`, alias `@/*` | не используется gulp-сборкой напрямую |
| `gulpfile.babel.js/` | сборка на gulp 4 | частично рабочая, ключевые таски отключены |
| `src/script.ts` | класс виджета и callbacks | не компилируется в текущем виде (см. §7) |
| `src/script.test.ts` | тест | пустой файл |
| `src/types/widget.types.ts` | типы виджета, callbacks, области | инвентаризация в §7 |
| `src/types/global.types.ts` | `APP`, константы, окружение | инвентаризация в §7 |
| `src/manifest.json` | манифест | есть проблемы (см. §4) |
| `src/i18n/ru.json`, `src/i18n/en.json` | локализация | структура совпадает (см. §6) |
| `src/images/` | 6 логотипов | пригодны как исходники |
| `src/scss/` | токены и миксины | не подключены к сборке (см. §5) |
| `src/twig/` | Twig-страница-заглушка | не является шаблоном виджета (см. §5) |
| `src/fonts/webfonts/del` | пустой маркер | таск шрифтов его не обрабатывает |
| `README.md` | 122 байта | недостаточно |

---

## 2. Сборка

### 2.1. Факты из конфигурации

- `gulpfile.babel.js/index.js` собирает в `./widget`.
- `build` = `clean → fonts → images → i18n → manifest → (scss | ts | libTs)`.
- `twig`-таск **не включён** в `build` (закомментирован).
- `webpack-stream` и `babel` в `tasks/ts.js` закомментированы.
- `tasks/ts.js` вызывает `gts({ declaration: true })` без `createProject('tsconfig.json')`, поэтому `tsconfig.json` может не применяться.
- `tsconfig.json` содержит `noEmit: true`.
- Архив `widget.zip` не формируется.
- Валидация manifest и содержимого архива отсутствует.

### 2.2. Ожидаемый результат и расхождения

| Требование amoCRM/плана | Факт в старом проекте | Вывод |
|---|---|---|
| `script.js` — AMD `define([...])` | нет `define`, экспорт класса, импорт `underscore` | P0: несовместимо с RequireJS |
| внешние зависимости не бандлятся | `underscore` импортируется, но не собирается | P0: `require('underscore')`/`import` не разрешится |
| TypeScript компилируется | в классе объявлены методы без реализации; `import` без типов | P0: проверка типов падает |
| `style.css` в корне | SCSS собирается в `widget/css/main.css` и `main.min.css` | P0: путь и имя не соответствуют |
| `templates/` в архиве | `src/twig` не копируется, twig-таск отключён | P0: шаблонов нет |
| `i18n/` в архиве | копируется | ок |
| `images/` в архиве | копируется + webp | ок |
| нет `.d.ts` и мусора | `declaration: true` добавляет `script.d.ts` | P1 |
| сборка минифицируется | `-min` влияет только на отключённый webpack; CSS минифицируется всегда | P2 |
| шрифты копируются | глоб `src/fonts/*.{...}` не совпадает с `src/fonts/webfonts/del` | P2 |

### 2.3. Ограничение проверки

Фактический запуск gulp не выполнялся: зависимости не устанавливались, старый репозиторий не клонировался. Формат output (ESM/CJS/ошибки компиляции) подтверждается статически и требует проверки на этапе 2 в новом проекте.

---

## 3. Типы: инвентаризация

### 3.1. `src/types/widget.types.ts`

| Сущность | Назначение | Статус |
|---|---|---|
| `CallbacksInterface` | набор callbacks виджета | переписать |
| `CalendarSync` | синхронизация задач | проверить |
| `Areas` (enum) | области подключения | проверить и дополнить |
| `System` | `self.system()` | проверить |
| `Activity` | `Y/N` | сохранить как основу |
| `Statuses` | статусы установки | проверить |
| `Langs = any` | языковой объект | переписать |
| `Settings` | настройки/установка виджета | проверить |
| `Widget` | публичный объект виджета | переписать |
| `Template` | аргумент `render()` | переписать |
| `Render = string` | результат `render()` | сохранить |

### 3.2. `src/types/global.types.ts`

| Сущность | Назначение | Статус |
|---|---|---|
| `Langs` (enum) | языки аккаунта | проверить (дубль имени с `Langs = any`) |
| `Environment` | окружение | проверить (описано только `production`) |
| `TimeFormat` | 24/12 | сохранить после проверки |
| `Constants` (enum) | ключи `APP.constant` | проверить каждый ключ |
| `Entities` | `leads/contacts/customers` | проверить и дополнить |
| `Application` | `APP` | переписать |

### 3.3. Декларации `src/script.ts`

| Сущность | Проблема | Статус |
|---|---|---|
| `class WidgetTemplate implements Widget` | методы `render?`, `system?`, `i18n?` и др. объявлены без реализации | P0: не компилируется |
| `callbacks` | `async () => Promise<boolean>` вместо синхронного `true` | переписать |
| `import { bind } from 'underscore'` | внешняя зависимость без бандла | P0 |
| `declare const AMOCRM` | не используется | кандидат на удаление после проверки |

---

## 4. Manifest

### 4.1. Что есть

- `widget`: `name`, `description`, `short_description`, `version`, `interface_version: 2`, `init_once: false`, `locale: [ru, en]`, `installation: true`, `support`, `is_showcase`.
- `tour`: `is_tour: true`, `tour_images.ru`, `tour_description`.
- `locations`: `ccard-1`, `clist-0`, `lcard-1`, `llist-0`, `settings`.
- Блоки `settings`, `dp`, `advanced`, `salesbot_designer`, `sms`.
- Служебные `_comment`-ключи.

### 4.2. Проблемы

| Проблема | Влияние |
|---|---|
| `dp`, `advanced`, `salesbot_designer`, `sms` есть, а соответствующих locations нет | мёртвые блоки, риск ошибки валидации |
| `tour_images` только `ru` при `locale: [ru, en]` | неполный тур для английской локали |
| `sms.endpoint` пустой | неработоспособный блок |
| `_comment`-ключи и удаление регуляркой `deleteLines` | хрупкая обработка, риск сломать JSON |
| `locations` не содержат `comcard`, хотя enum `Areas` его содержит | расхождение конфигурации и кода |
| нет `advanced_settings` при наличии блока `advanced` | блок не активируется |
| нет проверки обязательных полей/локалей/картинок | архив может не пройти загрузку |
| версия `1.0.1`, lock-файла нет | невоспроизводимость |

Логотипы присутствуют: `logo.png`, `logo_dp.png`, `logo_main.png`, `logo_medium.png`, `logo_min.png`, `logo_small.png`.

---

## 5. Twig и SCSS

### 5.1. Twig

| Факт | Вывод |
|---|---|
| `layout.twig` — полноценный HTML-документ с `/static/css/main.css` и `/static/js/main.js` | не шаблон виджета |
| `index.twig` — демо-страница с `extends`/`include` | не используется виджетом |
| `gulp-twig` компилирует Twig в HTML на сборке | противоречит рантайм-рендеру amoCRM |
| `twig`-таск не включён в `build` | шаблоны в архив не попадают |
| `pictureMixin.twig` дублирует `<source>` | баг шаблона |
| относительные `include` из `src/twig/pages` | не совместимы с плоским `templates/` без переписывания путей |

Пригодно к переносу: идея picture-mixin, структура частичных шаблонов. Требует переписывания под фрагменты виджета.

### 5.2. SCSS

| Факт | Вывод |
|---|---|
| `main.scss` содержит только `.test {}` | реальных стилей нет |
| `color-var.scss` и `screen-mixins.scss` не импортируются | не попадают в сборку |
| `:root { --... }` и `:root[theme='dark']` | глобальные селекторы, нарушают изоляцию виджета |
| вывод в `widget/css/main.css` | не `style.css` в корне |
| autoprefixer без осмысленного target | требует настройки под amoCRM |
| `-min` не управляет CSS-минификацией | поведение режимов не соответствует флагам |

Пригодно к переносу: набор CSS-переменных и медиа-миксинов после ограничения корневым селектором и подключения через `shared/styles`.

---

## 6. Локализация

| Факт | Вывод |
|---|---|
| `ru.json` и `en.json` структурно совпадают | хорошая основа |
| ключи: `widget.*`, `settings.*`, `advanced.title`, `salesbot.*`, `dp.message` | покрывают manifest |
| `en.json`: `"name": "MyWidget"` | косметика |
| `script.ts` не использует `self.i18n` | локализация не задействована |
| проверки совпадения ключей нет | риск рассинхрона |
| `locale: [ru, en]` | соответствует файлам |

---

## 7. Callbacks: текущие декларации и проблемы

| Callback | Текущая декларация | Проблема | Действие на этапе 5 |
|---|---|---|---|
| `settings` | `async ($settings_body, context): Promise<boolean>` | лишние аргументы, Promise вместо `true`/`void` | сверить с докой |
| `init` | `async (): Promise<boolean>` | должен возвращать `true` синхронно | переписать |
| `render` | `async (): Promise<boolean>` | должен возвращать `true` синхронно | переписать |
| `bind_actions` | `async (): Promise<boolean>` | должен возвращать `true` синхронно | переписать |
| `dpSettings` | `?(): Promise<boolean>` | возврат не подтверждён | проверить |
| `advancedSettings` | `?(): Promise<boolean>` | возврат не подтверждён | проверить |
| `destroy` | `?(): Promise<boolean>` | возврат не подтверждён | проверить |
| `onSalesbotDesignerSave` | `?(): Promise<boolean>` | нет аргументов `handler_code`, `params` | переписать |
| `contacts.selected` | `(): Promise<boolean>` | возврат не подтверждён | проверить |
| `leads.selected` | `(): Promise<boolean>` | возврат не подтверждён | проверить |
| `todo.selected` | `(): Promise<boolean>` | возврат не подтверждён | проверить |
| `onSource` | `?: Promise<boolean>` | объявлен как промис, а не функция | переписать |
| `onSave` | `?(): Boolean \| Promise<boolean>` | `Boolean` вместо `boolean`, возврат не подтверждён | проверить |
| `onAddAsSource` | `?(pipelineId: number): Promise<boolean>` | тип аргумента и возврат не подтверждены | проверить |
| `calendarSync` | `?(): CalendarSync` | структура требует сверки | проверить |
| `onInstall` | отсутствует | есть в документации | добавить после проверки |
| `customers.selected` | отсутствует в типах (есть в доке) | не описан | добавить после проверки |

Дополнительно:

- `CalendarSync.onEnable` / `onDisable` описаны как `Promise<Boolean>`, а по смыслу это callback-функции.
- `onSetup: any`.
- `Application.sdk.setCallingStatus` — две перегрузки с разной семантикой.
- `Application.sdk.showUserStatus` — три перегрузки, включая `Record<string, never>`.
- `APP.constant<T = never>(name, value?: never)` — подозрительная сигнатура.
- `Application.data.current_list` — неоднозначный union.
- `Template` не описывает вариант `{ href, base_path, load }`.
- `Widget.crm_post` не типизирован.

---

## 8. Что сохраняем

| Решение | Причина |
|---|---|
| Скелет `manifest.json` (`widget`, `tour`, `locations`, `settings`, `salesbot_designer`) | близок к требованиям, нужна чистка |
| Логотипы `src/images/*` | соответствуют обязательному набору |
| Пары `i18n/ru.json`, `i18n/en.json` | совпадающая структура |
| Enum-идеи `Areas`, `Statuses`, `Constants`, `Environment`, `Entities` | основа инвентаря типов |
| `strict: true`, alias `@/*` | соответствует требованиям |
| Медиа-миксины и CSS-переменные | перенос в `shared/styles` |
| Идея picture-mixin | перенос в Twig-компоненты после исправления |
| Набор gulp-задач для картинок/шрифтов как справка | не переносить как архитектуру |

---

## 9. Проблемы и риски (сводка)

### P0 — блокеры

1. Нет AMD `define`, нет бандлинга; `underscore` не разрешается.
2. `script.ts` не проходит проверку типов.
3. Twig-шаблоны не копируются в архив и не предназначены для рантайма.
4. CSS собирается в `css/main.css`, а не `style.css` в корне.
5. Архив `widget.zip` не формируется, manifest не валидируется.

### P1 — существенные

6. Manifest содержит мёртвые блоки и неполный тур.
7. `_comment` и regex-удаление вместо валидного JSON.
8. Нет тестов; `script.test.ts` пуст.
9. Нет ESLint/Prettier и архитектурных проверок.
10. Нет lock-файла.

### P2 — косметические

11. Пустые/неиспользуемые SCSS, шрифты, demo-Twig.
12. `browserslist: last 5 versions + IE 10`.
13. `package.json`: `sass: latest`, скрипт `build not min`, `-min` не влияет на JS/CSS.
14. README минимальный.

---

## 10. Вход для следующих этапов

- **Этап 2:** подтвердить на новом проекте AMD output, рантайм Twig, CSS, отсутствие чанков; стенд RequireJS.
- **Этап 5:** верифицировать каждый пункт из §3 и §7 по официальной документации; отдельно — `setCallingStatus`, `showUserStatus`, `constant`, `current_list`, `onSource`, `onEnable/onDisable`, `Template`.
- **Этап 7:** Salesbot-пример строить заново: `onSalesbotDesignerSave(handler_code, params)` в `app` → `features/salesbot-step`, без страницы.

---

## 11. Ограничения этапа

- Фактический запуск gulp не выполнялся.
- Поведение amoCRM не проверялось на портале.
- Все выводы по формату output — статические, до подтверждения на этапе 2.

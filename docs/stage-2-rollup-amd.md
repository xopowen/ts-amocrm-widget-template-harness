# Этап 2. Проверка технической основы — Rollup AMD

**Статус:** завершён  
**Ветка:** главная  
**Дата:** 2026-11-30

## Цель этапа

Подтвердить технический прототип сборки amoCRM JS Widget: нативный AMD `define([...])` через Rollup, загрузка через RequireJS, отсутствие динамических чанков, сборка SCSS в `style.css` в корне, формирование `widget/` с manifest.

## Ключевые решения

- **Сборщик:** Rollup с нативным `output.format: 'amd'` (без обходных решений, в отличие от Vite + AMD-плагина).
- **Внешние зависимости:** jQuery полностью удалён из проекта — виджет имеет нулевые внешние JS-зависимости, не бандлит ничего со стороны.
- **Транспиляция TypeScript:** `rollup-plugin-esbuild` (TypeScript 7.0.2 несовместим с `@rollup/plugin-typescript` API компилятора TS); полная типизация проверяется отдельно через `tsc --noEmit`.
- **SCSS:** встроенный плагин `amo-scss` компилирует `src/app/styles/main.scss` в отдельный `style.css` в корне `widget/` и перехватывает `.scss`-импорты в JS.
- **Статические ресурсы:** плагин `amo-copy-assets` копирует `public/` (Twig-шаблоны, i18n) и `manifest/manifest.json` в корень `widget/`.

## Изменённые файлы

| Файл | Действие | Описание |
|------|----------|----------|
| `package.json` | изменён | Заменён `vite` + `vite build` на Rollup + плагины; убраны `@types/jquery` и `@rollup/plugin-typescript` (используется `rollup-plugin-esbuild`); скрипты `dev`/`build`/`preview` |
| `rollup.config.mjs` | создан | Нативный AMD output, нет `external` (нулевые внешние зависимости), SCSS → `style.css`, копирование ресурсов |
| `scripts/build.mjs` | создан | Запуск Rollup + подготовка `widget/` (manifest, public/) |
| `src/entrypoints/script.ts` | удалён | Старая точка входа Vite/UMD |
| `vite.config.ts` | удалён | Конфиг Vite (сборка в UMD) |
| `src/app/entrypoints/script.ts` | создан | Новая точка входа: статические импорты, один экспорт `default`, без динамических импортов, без jQuery |
| `src/types/scss.d.ts` | создан | Объявление модуля `*.scss` для TypeScript |
| `tsconfig.json` | изменён | `baseUrl` удалён, `paths` приведены к относительным (`./src/*`) |
| `manifest/manifest.json` | создан | Валидный JSON: `widget`, `tour`, `locations` с суффиксами `-0`/`-1`, без служебных ключей |
| `dev/requirejs-stand/mock-jquery.js` | удалён | Мок jQuery больше не нужен |
| `dev/requirejs-stand/mock-amocrm.js` | изменён | Убрана зависимость от jquery; моки `self`/`AMOCRM`/`APP` |
| `dev/requirejs-stand/index.html` | изменён | Убран `jquery` из `paths` и зависимостей `requirejs` |
| `scripts/verify-inline.cjs` | создан | Проверка AMD-загрузки без jQuery |
| `scripts/verify-requirejs.cjs` | удалён | Устаревший скрипт проверки с jQuery-зависимостью |

## Результаты проверок

### Сборка
```
npm run build   →  проходит без предупреждений
widget/script.js  →  define((function(){ ... })) — чистый AMD, 0 зависимостей
widget/style.css  →  .poc-widget { ... } — в корне
widget/manifest.json  →  валидный JSON в корне
widget/i18n/ru.json  →  скопировано из public/
widget/templates/poc.twig  →  скопировано из public/
```

### TypeScript
```
npx tsc --noEmit   →  EXIT 0 (ошибок нет)
```

### Загрузка через RequireJS (scripts/verify-inline.cjs)
```
=== RequireJS AMD load verification ===
PASS: script.js defines AMD module
PASS: dependency list = []
PASS: zero external dependencies
PASS: factory is a function
PASS: no dynamic import() in source
PASS: factory returns Widget function
PASS: init returns object
PASS: root class poc-widget
PASS: text Hello, amoCRM!
PASS: data-ready attribute set
Result: ALL CHECKS PASSED   →  EXIT 0
```

## Соответствие плану (§8.1, §8.2, §16)

- ✅ `script.js` — AMD-модуль `define([...])`, совместимый с RequireJS
- ✅ Один модуль, нет code splitting и динамических чанков
- ✅ jQuery не бандлится; нулевые внешние JS-зависимости
- ✅ `style.css` в корне архива
- ✅ `manifest.json`, `i18n/`, `templates/` в корне `widget/`
- ✅ Нет исходников, тестов, `node_modules` в `widget/`

## Следующий этап

Этап 3 plans — создание архитектурного каркаса FSD: каталоги `app`, `pages`, `features`, `shared`, `BasePage`, registry, lifecycle, locations.

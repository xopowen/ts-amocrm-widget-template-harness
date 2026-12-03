---
name: amo-widgets-salesbot
description: Разработка классических JS-виджетов amoCRM для Salesbot: настройка salesbotDesignerSettings и onSalesbotDesignerSave, работа с блоком salesbot_designer в manifest.json.
---

# Skill: amo-widgets-salesbot

Инструкции для разработки классических JS-виджетов amoCRM, интегрирующихся в конструктор Salesbot.

## Когда подключать

Только при работе с Salesbot в amoCRM — создание или изменение виджета с локацией `salesbot_designer`.

## Точка входа

amoCRM ожидает функцию-класс, в контексте которой задаются `this.callbacks` (а не простой объект `{ ... }`):

```js
return function () {
  var crm_widget = this;
  crm_widget.callbacks = {
    init: function () { return true; },
    bind_actions: function () { return true; },
    render: function () { return true; },
    destroy: function () { return true; },
    onSalesbotDesignerSave: function (handler_code, params) { ... },
    salesbotDesignerSettings: function ($body, renderRow, params) { ... },
    contacts: { selected: function () {} },
    leads: { selected: function () {} },
    todo: { selected: function () {} },
    customers: { selected: function () {} },
    onSave: function () { return true; },
    onInstall: function () {},
    onSource: function () {},
  };
  return this;
};
```

## salesbotDesignerSettings($body, renderRow, params)

amoCRM вызывает этот колбэк при добавлении виджета в конструктор ботов.

- `$body` — jQuery-объект кубика виджета (не чистый DOM).
- `renderRow(caption)` — функция, возвращающая разметку поля в стилях конструктора.
- `params` — настройки хендлера (структура amoCRM, может быть вложенной).
- Поля, значения которых amoCRM соберёт при сохранении, должны иметь атрибут `data-field-name="..."`.
- Структура `params` вложенная — реальные значения могут находиться по пути `params.params.params.<имя_поля>`.
- jQuery доступен глобально (`window.jQuery` / `window.$`), внешних JS-зависимостей не нужны.
- Возвращает `{ exits: [{ code: 'success', title: '...' }, { code: 'fail', title: '...' }] }`.

### Про `$body.empty()`

amoCRM не выдвигает единого требования — оба подхода возможны в зависимости от ситуации:

- **Не делать `$body.empty()`** — если вы дополняете существующую разметку или заменяете отдельные поля через `$body.find('[data-field-name="..."]').replaceWith(...)`.
- **Можно делать `$body.empty()`** — если вы рендерите всю форму настроек с нуля и полностью контролируете содержимое `$body`.

Выбор зависит от того, нужно ли сохранить элементы, которые amoCRM или другой код мог отрисовать до вызова колбэка.

Пример из документацииamoCRM:

```js
salesbotDesignerSettings: function ($body, renderRow) {
  $body.find('[data-field-name="sms"]')
    .replaceWith(
      $(renderRow('SMS'))
        .append('Кастомная разметка здесь')
    );

  return {
    exits: [
      { code: 'success', title: 'При успешном выполнении' },
      { code: 'fail', title: 'При ошибке' }
    ]
  };
}
```

## onSalesbotDesignerSave(handler_code, params)

amoCRM вызывает при сохранении шага. Должен вернуть строку JSON с кодом Salesbot.

Извлекает настройки из вложенной структуры `params`, а не из верхнего уровня.

Пример из документацииamoCRM:

```js
onSalesbotDesignerSave: function (handler_code, params) {
  var request_data = {
    // ...
  };
  return JSON.stringify([...]);
}
```

## manifest.json — блок salesbot_designer

Для работы в конструкторе Salesbot виджет должен указать локацию `salesbot_designer` и объект `salesbot_designer` с настройками шага. Полей `url` и `body` нет по умолчанию — они специфичны для конкретного виджета и определяются разработчиком.

## Хранение параметров в query string URL

amoCRM не возвращает произвольные поля из `params` при перезагрузке страницы конструктора. Чтобы параметры не терялись, проверенным решением является дублирование параметров в **query string URL** (например, `https://example.com/webhook?key=value`):

- amoCRM возвращает URL intact при открытии шага на редактирование — параметры восстанавливаются из query string.
- Параметры парсятся из query string при открытии настроек и собираются обратно в URL при изменении таблицы параметров.
- Это не единственно верное решение — возможны и другие подходы (например, хранение в собственном поле manifest или внешнее хранилище), но query string удобен тем, что не требует дополнительных полей в manifest и работает надёжно при перезагрузке.

Пример итоговой структуры:

```json
{
  "handler": "widget_request",
  "params": {
    "url": "https://example.com/endpoint?contact={{contact.name}}&from=widget",
    "data": {
      "contact": "{{contact.name}}",
      "from": "widget"
    }
  }
}
```

`query string` в URL — для отображения и восстановления при редактировании.
`data` — тело POST-запроса при выполнении бота.

## Ссылки

- [amoCRM Salesbot — документация](https://www.amocrm.ru/developers/content/web_sdk/salesbot-2)
- [JS-Виджет amoCRM — функции обратного вызова](https://www.amocrm.ru/developers/content/integrations/script_js)
- [Интеграция виджета в Salesbot](https://www.amocrm.ru/developers/content/integrations/salesbot_widget)
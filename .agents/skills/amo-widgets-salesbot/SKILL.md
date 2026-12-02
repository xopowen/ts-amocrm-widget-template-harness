---
name: amo-widgets-salesbot
description: Разработка amoCRM JS-виджетов для Salesbot: настройка salesbotDesignerSettings и onSalesbotDesignerSave, работа с блоком salesbot_designer в manifest.json.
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
- **Не делать `$body.empty()`** — рендерить форму внутрь `$body`, иначе amoCRM не применит изменения.
- Поля, значения которых amoCRM соберёт при сохранении, должны иметь атрибут `data-field-name="..."`.
- Структура `params` вложенная — реальные значения находятся по пути `params.params.params.<имя_поля>`.
- jQuery доступен глобально (`window.jQuery` / `window.$`), внешних JS-зависимостей не нужны.
- Возвращает `{ exits: [{ code: 'success', title: '...' }, { code: 'fail', title: '...' }] }`.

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

## Ссылки

- [amoCRM Salesbot — документация](https://www.amocrm.ru/developers/content/web_sdk/salesbot-2)
- [JS-Виджет amoCRM — функции обратного вызова](https://www.amocrm.ru/developers/content/integrations/script_js)
- [Интеграция виджета в Salesbot](https://www.amocrm.ru/developers/content/integrations/salesbot_widget)

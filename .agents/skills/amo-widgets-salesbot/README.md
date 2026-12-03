# amo-widgets-salesbot

Инструкции для разработки классических JS-виджетов amoCRM, интегрирующихся в конструктор Salesbot.

Подробные инструкции — в [SKILL.md](./SKILL.md).

## Когда использовать

При создании или изменении виджета с локацией `salesbot_designer` в amoCRM.

## Кратко

- Точка входа — функция-класс с `this.callbacks`.
- `salesbotDesignerSettings` — рендерит форму настроек в конструкторе.
- `onSalesbotDesignerSave` — возвращает JSON-код шага Salesbot.
- Параметры можно хранить в query string URL для восстановления после перезагрузки.